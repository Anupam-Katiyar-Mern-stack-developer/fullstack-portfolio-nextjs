import type { MetadataRoute } from "next";
import { prisma } from "@/lib/prisma";
import { SITE_URL } from "@/lib/seo";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
    let lastModified = new Date();

    try {
        const profile = await prisma.profile.findFirst({
            select: { updatedAt: true },
        });

        if (profile?.updatedAt) {
            lastModified = profile.updatedAt;
        }

    } catch (error) {

    }
    return [
        {
            url: SITE_URL,
            lastModified,
            changeFrequency: "weekly",
            priority: 1
        },
    ];

}