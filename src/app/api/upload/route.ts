import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { verifyAdminSession } from "@/lib/auth";

const ALLOWED_FOLDERS = ["profile", "projects", "resume"] as const;
type UploadFolder = (typeof ALLOWED_FOLDERS)[number];

const MIME_TO_EXT: Record<string, string> = {
    "image/jpeg": "jpg",
    "image/png": "png",
    "image/webp": "webp",
    "image/avif": "avif",
    "application/pdf": "pdf",
};

const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5 MB

export async function POST(req: Request) {
    try {
        const session = await verifyAdminSession();
        if (!session) {
            return NextResponse.json(
                { error: "Unauthorized: login admin" },
                { status: 401 },
            );
        }

        const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
        const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
        const bucket = process.env.SUPABASE_BUCKET_NAME || "portfolio-assets";

        if (!supabaseUrl || !supabaseKey) {
            return NextResponse.json(
                { error: "Supabase env keys missing hain (.env check karo)" },
                { status: 500 }
            );
        }

        const formData = await req.formData();
        const file = formData.get("file");
        const rawFolder = String(formData.get("folder") || "projects");
        const folder: UploadFolder = ALLOWED_FOLDERS.includes(
            rawFolder as UploadFolder
        )
            ? (rawFolder as UploadFolder)
            : "projects";

        if (!(file instanceof File)) {
            return NextResponse.json({ error: "koi file nhi hai" }, { status: 400 });

        }

        const ext = MIME_TO_EXT[file.type];

        if (!ext) {
            return NextResponse.json(
                { error: "Sirf JPG, PNG, WEBP, AVIF image ya PDF allowed hai" },
                { status: 400 }
            );
        }

        const supabase = createClient(supabaseUrl, supabaseKey, {
            auth: { autoRefreshToken: false, persistSession: false }
        });

        const filePath = `${folder}/${Date.now()}-${Math.random()
            .toString(36)
            .slice(2, 8)}.${ext}`;

        const buffer = Buffer.from(await file.arrayBuffer());

        const { error: uploadError } = await supabase.storage
            .from(bucket)
            .upload(filePath, buffer, {
                contentType: file.type,
                upsert: false,
            });


        if (uploadError) {
            console.error("[upload] Supabase error:", uploadError);
            return NextResponse.json({ error: uploadError.message }, { status: 500 });
        }

        const { data } = supabase.storage.from(bucket).getPublicUrl(filePath);

        return NextResponse.json({ url: data.publicUrl }, { status: 200 });



    } catch (error: unknown) {
        const message = error instanceof Error ? error.message : "Upload failed";

        console.error("[upload] Server error:", message);
        return NextResponse.json({ error: message }, { status: 500 });
    }
} 