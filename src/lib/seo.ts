export const SITE_URL =
    process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ||
    "http://localhost:3000";

interface SeoProfile {
    fullName: string;
    headline: string;
    subHeadline: string;
    bio: string;
    avatarUrl?: string | null;
    location?: string | null;
    skills: string[];
    githubUrl?: string | null;
    linkedinUrl?: string | null;
    twitterUrl?: string | null;
}

export function buildPersonJsonLd(profile: SeoProfile | null) {
    if (!profile) return null;

    const sameAs = [
        profile.githubUrl,
        profile.linkedinUrl,
        profile.twitterUrl,
    ].filter(Boolean);

    return {
        "@context": "https://schema.org",
        "@type": "Person",
        name: profile.fullName,
        jobTitle: profile.headline,
        description: profile.subHeadline || profile.bio,
        url: SITE_URL,
        ...(profile.avatarUrl ? { image: profile.avatarUrl } : {}),
        ...(profile.location
            ? {
                address: {
                    "@type": "PostalAddress",
                    addressLocality: profile.location,
                },
            }
            : {}),
        ...(profile.skills.length ? { knowsAbout: profile.skills } : {}),
        ...(sameAs.length ? { sameAs } : {}),
    };
}

// Safe JSON-LD string for script tag
export function serializeJsonLd(data: object) {
    return JSON.stringify(data).replace(/</g, "\\u003c");
}