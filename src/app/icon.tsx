/* eslint-disable @next/next/no-img-element */
import { ImageResponse } from "next/og";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";
export const size = { width: 48, height: 48 };
export const contentType = "image/png";
export const revalidate = 3600;

const SUPPORTED_MIME_TYPES = new Set(["image/jpeg", "image/png", "image/gif"]);

async function fetchAvatarDataUrl(url: string): Promise<string | null> {
    if (!/^https?:\/\/.+/.test(url)) return null;

    try {
        const res = await fetch(url, {
            signal: AbortSignal.timeout(4000),
            next: { revalidate: 3600 },
        });
        if (!res.ok) return null;

        const rawType =
            res.headers.get("content-type")?.split(";")[0].trim().toLowerCase() ?? "";
        const mimeType = rawType === "image/jpg" ? "image/jpeg" : rawType;
        if (!SUPPORTED_MIME_TYPES.has(mimeType)) return null;

        const buffer = Buffer.from(await res.arrayBuffer());
        return `data:${mimeType};base64,${buffer.toString("base64")}`;
    } catch {
        return null;
    }
}

export default async function Icon() {
    let avatarDataUrl: string | null = null;
    let cleanUrl = "";
    let initial = "A";

    try {
        const profile = await prisma.profile.findFirst({
            select: { avatarUrl: true, fullName: true },
        });
        initial = profile?.fullName?.trim().charAt(0).toUpperCase() || "A";
        cleanUrl = profile?.avatarUrl?.trim() || "";

        if (cleanUrl) {
            avatarDataUrl = await fetchAvatarDataUrl(cleanUrl);
        }
    } catch (err) {
        console.error("[icon] Profile fetch failed:", err);
    }

    try {
        return new ImageResponse(
            (
                <div
                    style={{
                        width: "100%",
                        height: "100%",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        borderRadius: 24,
                        overflow: "hidden",
                        background: "#4f46e5",
                        color: "#ffffff",
                        fontSize: 28,
                        fontWeight: 700,
                    }}
                >
                    {avatarDataUrl ? (
                        <img
                            src={avatarDataUrl}
                            alt={initial}
                            width={48}
                            height={48}
                            style={{
                                width: "100%",
                                height: "100%",
                                objectFit: "cover",
                            }}
                        />
                    ) : (
                        <span>{initial}</span>
                    )}
                </div>
            ),
            { ...size }
        );
    } catch (err) {
        console.error("[icon] ImageResponse failed:", err);
        if (/^https?:\/\/.+/.test(cleanUrl)) {
            return Response.redirect(cleanUrl, 307);
        }
        return new Response("Icon generation failed", { status: 500 });
    }
}