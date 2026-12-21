import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { prisma } from "@/lib/prisma";
import { verifyAdminSession } from "@/lib/auth";

export const runtime = "nodejs";

const BUCKET =
  process.env.SUPABASE_BUCKET_NAME ||
  process.env.SUPABASE_BUCKET ||
  "portfolio-assets";

const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5 MB

const ALLOWED_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
  "application/pdf",
]);

const FIELD_FOLDER_MAP = {
  avatarUrl: "profile",
  resumeUrl: "resume",
} as const;

type ProfileMediaField = keyof typeof FIELD_FOLDER_MAP;

function getSupabaseAdmin() {
  const url =
    process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !serviceKey) {
    throw new Error(
      "Supabase env missing: NEXT_PUBLIC_SUPABASE_URL ya SUPABASE_SERVICE_ROLE_KEY check karo"
    );
  }
  return createClient(url, serviceKey);
}

function extractStoragePath(
  publicUrl: string,
  expectedFolder: string
): string | null {
  try {
    const cleanUrl = publicUrl.split("?")[0];
    const marker = `/storage/v1/object/public/${BUCKET}/`;
    const idx = cleanUrl.indexOf(marker);
    if (idx === -1) return null;

    const filePath = decodeURIComponent(
      cleanUrl.slice(idx + marker.length)
    ).replace(/^\/+/, "");

    if (
      !filePath ||
      filePath.includes("..") ||
      !filePath.startsWith(`${expectedFolder}/`)
    ) {
      return null;
    }

    return filePath;
  } catch {
    return null;
  }
}

function getProfileFieldByFolder(folder: string): ProfileMediaField | null {
  if (folder === "profile") return "avatarUrl";
  if (folder === "resume") return "resumeUrl";
  return null;
}

// 1. Upload + Replace Handler (POST /api/upload)
export async function POST(req: Request) {
  try {
    const session = await verifyAdminSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const formData = await req.formData();
    const file = formData.get("file");
    const rawFolder = String(formData.get("folder") || "profile")
      .trim()
      .toLowerCase();
    const oldUrlFromForm = String(formData.get("oldUrl") || "").trim() || null;
    const profileId = String(formData.get("profileId") || "").trim() || null;

    const folder = /^[a-z0-9-]+$/.test(rawFolder) ? rawFolder : "profile";
    const targetField = getProfileFieldByFolder(folder);

    if (!(file instanceof File) || file.size === 0) {
      return NextResponse.json({ error: "File missing hai" }, { status: 400 });
    }

    if (file.size > MAX_FILE_SIZE) {
      return NextResponse.json(
        { error: "File 5 MB se chhoti honi chahiye" },
        { status: 400 }
      );
    }

    if (!ALLOWED_TYPES.has(file.type)) {
      return NextResponse.json(
        { error: `Unsupported file type: ${file.type || "unknown"}` },
        { status: 400 }
      );
    }

    const supabaseAdmin = getSupabaseAdmin();

    // Pehle DB se purana URL read karo (sirf profile/resume uploads ke liye)
    const selectFields = { id: true, avatarUrl: true, resumeUrl: true };
    const existing = targetField
      ? profileId
        ? await prisma.profile.findUnique({
            where: { id: profileId },
            select: selectFields,
          })
        : await prisma.profile.findFirst({ select: selectFields })
      : null;

    // Nayi file unique naam se upload karo
    const rawExt = file.name.split(".").pop()?.toLowerCase() || "bin";
    const ext = rawExt.replace(/[^a-z0-9]/g, "") || "bin";
    const newPath = `${folder}/${Date.now()}-${Math.random()
      .toString(36)
      .slice(2, 8)}.${ext}`;

    const buffer = Buffer.from(await file.arrayBuffer());
    const { error: uploadError } = await supabaseAdmin.storage
      .from(BUCKET)
      .upload(newPath, buffer, {
        contentType: file.type,
        upsert: false,
      });

    if (uploadError) {
      return NextResponse.json(
        { error: uploadError.message },
        { status: 500 }
      );
    }

    const { data: urlData } = supabaseAdmin.storage
      .from(BUCKET)
      .getPublicUrl(newPath);
    const newPublicUrl = urlData.publicUrl;

    // Profile/Resume upload par DB turant update karo; fail hone par nayi file rollback karo
    let dbUpdated = false;
    if (targetField && existing) {
      try {
        await prisma.profile.update({
          where: { id: existing.id },
          data:
            targetField === "avatarUrl"
              ? { avatarUrl: newPublicUrl }
              : { resumeUrl: newPublicUrl },
        });
        dbUpdated = true;
      } catch (dbErr) {
        await supabaseAdmin.storage.from(BUCKET).remove([newPath]);
        return NextResponse.json(
          {
            error: "DB update fail hua, nayi file rollback kar di gayi",
            details: dbErr instanceof Error ? dbErr.message : String(dbErr),
          },
          { status: 500 }
        );
      }
    }

    // DB safe hone ke baad purani file(s) Supabase bucket se delete karo
    let oldDeleted = false;
    let deletedPaths: string[] = [];
    let warning: string | null = null;

    if (targetField) {
      const oldCandidates = [
        existing ? existing[targetField] : null,
        oldUrlFromForm,
      ].filter((u): u is string => Boolean(u && u.trim()));

      const oldPaths = Array.from(
        new Set(
          oldCandidates
            .map((u) => extractStoragePath(u, folder))
            .filter((p): p is string => Boolean(p) && p !== newPath)
        )
      );

      if (oldPaths.length > 0) {
        const { data: removed, error: removeError } =
          await supabaseAdmin.storage.from(BUCKET).remove(oldPaths);

        if (removeError) {
          warning = `Nayi file save ho gayi, par purani delete fail hui: ${removeError.message}`;
        } else if (!removed || removed.length === 0) {
          warning = `Nayi file save ho gayi, par purani file bucket "${BUCKET}" me match nahi hui (${oldPaths.join(", ")}).`;
        } else {
          oldDeleted = true;
          deletedPaths = removed.map((item) => item.name);
        }
      }
    }

    if (dbUpdated) {
      revalidatePath("/");
      revalidatePath("/admin/profile");
    }

    return NextResponse.json({
      url: newPublicUrl,
      dbUpdated,
      oldDeleted,
      deletedPaths,
      warning,
    });
  } catch (err) {
    console.error("[upload POST] failed:", err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Upload failed" },
      { status: 500 }
    );
  }
}

// 2. Delete Handler (DELETE /api/upload?field=avatarUrl&url=...&profileId=...)
export async function DELETE(req: Request) {
  try {
    const session = await verifyAdminSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const rawField = searchParams.get("field") || "";
    const requestedUrl = searchParams.get("url")?.trim() || null;
    const profileId = searchParams.get("profileId")?.trim() || null;

    if (rawField !== "avatarUrl" && rawField !== "resumeUrl") {
      return NextResponse.json(
        { error: "Invalid field (avatarUrl ya resumeUrl hona chahiye)" },
        { status: 400 }
      );
    }

    const field: ProfileMediaField = rawField;
    const expectedFolder = FIELD_FOLDER_MAP[field];

    const selectFields = { id: true, avatarUrl: true, resumeUrl: true };
    const existing = profileId
      ? await prisma.profile.findUnique({
          where: { id: profileId },
          select: selectFields,
        })
      : await prisma.profile.findFirst({ select: selectFields });

    const candidateUrls = [
      existing ? existing[field] : null,
      requestedUrl,
    ].filter((u): u is string => Boolean(u && u.trim()));

    const pathsToDelete = Array.from(
      new Set(
        candidateUrls
          .map((u) => extractStoragePath(u, expectedFolder))
          .filter((p): p is string => Boolean(p))
      )
    );

    let dbCleared = false;
    if (existing) {
      await prisma.profile.update({
        where: { id: existing.id },
        data:
          field === "avatarUrl" ? { avatarUrl: null } : { resumeUrl: null },
      });
      dbCleared = true;
    }

    let storageDeleted = false;
    let deletedPaths: string[] = [];
    let warning: string | null = null;

    if (pathsToDelete.length > 0) {
      const supabaseAdmin = getSupabaseAdmin();
      const { data: removed, error: removeError } = await supabaseAdmin.storage
        .from(BUCKET)
        .remove(pathsToDelete);

      if (removeError) {
        warning = `DB clear ho gaya, par Supabase delete fail hua: ${removeError.message}`;
      } else if (!removed || removed.length === 0) {
        warning = `DB clear ho gaya, par bucket "${BUCKET}" me file nahi mili (${pathsToDelete.join(", ")}).`;
      } else {
        storageDeleted = true;
        deletedPaths = removed.map((item) => item.name);
      }
    }

    if (dbCleared) {
      revalidatePath("/");
      revalidatePath("/admin/profile");
    }

    return NextResponse.json({
      success: true,
      dbCleared,
      storageDeleted,
      deletedPaths,
      warning,
    });
  } catch (err) {
    console.error("[upload DELETE] failed:", err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Delete failed" },
      { status: 500 }
    );
  }
}