import { NextResponse } from "next/server";
import { verifyAdminSession } from "@/lib/auth";
import { getSupabaseAdmin, SUPABASE_BUCKET } from "@/lib/supabase";

const ALLOWED_FOLDERS = ["profile", "projects", "resume"];
const ALLOWED_TYPES = [
    "image/jpeg",
    "image/png",
    "image/webp",
    "image/avif",
    "application/pdf",
];
const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5 MB

export async function POST(req: Request) {
    try {
        // 1. Admin auth check
        const session = await verifyAdminSession();
        if (!session) {
            return NextResponse.json(
                { error: "Unauthorized: Please login as admin" },
                { status: 401 }
            );
        }

        // 2. File & folder read karo
        const formData = await req.formData();
        const file = formData.get("file") as File | null;
        const rawFolder = (formData.get("folder") as string) || "projects";
        const folder = ALLOWED_FOLDERS.includes(rawFolder) ? rawFolder : "projects";

        if (!file) {
            return NextResponse.json({ error: "No file provided" }, { status: 400 });
        }

        if (!ALLOWED_TYPES.includes(file.type)) {
            return NextResponse.json(
                { error: "Only JPG, PNG, WEBP, AVIF images or PDF allowed" },
                { status: 400 }
            );
        }

        if (file.size > MAX_FILE_SIZE) {
            return NextResponse.json(
                { error: "File size must be under 5 MB" },
                { status: 400 }
            );
        }

        // 3. Unique filename banake Supabase pe upload karo
        const ext = file.name.split(".").pop()?.toLowerCase() || "bin";
        const fileName = `${folder}/${Date.now()}-${Math.random()
            .toString(36)
            .slice(2, 8)}.${ext}`;

        const buffer = Buffer.from(await file.arrayBuffer());
        const supabase = getSupabaseAdmin();

        const { error } = await supabase.storage
            .from(SUPABASE_BUCKET)
            .upload(fileName, buffer, {
                contentType: file.type,
                upsert: false,
            });

        if (error) {
            return NextResponse.json({ error: error.message }, { status: 500 });
        }

        // 4. Public CDN URL return karo
        const { data } = supabase.storage
            .from(SUPABASE_BUCKET)
            .getPublicUrl(fileName);

        return NextResponse.json(
            { url: data.publicUrl, path: fileName },
            { status: 200 }
        );
    } catch (err: unknown) {
        const message = err instanceof Error ? err.message : "Upload failed";
        return NextResponse.json({ error: message }, { status: 500 });
    }
}