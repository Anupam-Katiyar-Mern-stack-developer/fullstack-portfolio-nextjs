export const SITE_URL = (
    process.env.NEXT_PUBLIC_SITE_URL || "https://anupam-portfolio-nine.vercel.app"
).replace(/\/+$/, "");

export interface SeoProfileInput {
    fullName?: string | null;
    headline?: string | null;
    subHeadline?: string | null;
    bio?: string | null;
    avatarUrl?: string | null;
    location?: string | null;
    skills?: string[] | null;
    githubUrl?: string | null;
    linkedinUrl?: string | null;
    twitterUrl?: string | null;
}

function cleanHttpsUrl(url?: string | null): string | null {
    const trimmed = url?.trim();
    if (!trimmed) return null;
    return /^https?:\/\/.+/.test(trimmed) ? trimmed : null;
}

export function buildPersonJsonLd(profile: SeoProfileInput | null) {
    if (!profile?.fullName?.trim()) return null;

    const fullName = profile.fullName.trim();
    const headline = profile.headline?.trim() || "Full-Stack Developer";
    const description =
        profile.subHeadline?.trim() ||
        profile.bio?.trim() ||
        `${fullName} — ${headline}`;
    const avatarUrl = cleanHttpsUrl(profile.avatarUrl);
    const location = profile.location?.trim() || null;

    const skills = Array.from(
        new Set((profile.skills ?? []).map((s) => s.trim()).filter(Boolean))
    ).slice(0, 20);

    const sameAs = Array.from(
        new Set(
            [
                cleanHttpsUrl(profile.githubUrl),
                cleanHttpsUrl(profile.linkedinUrl),
                cleanHttpsUrl(profile.twitterUrl),
            ].filter((url): url is string => Boolean(url))
        )
    );

    const personId = `${SITE_URL}/#person`;
    const websiteId = `${SITE_URL}/#website`;
    const profilePageId = `${SITE_URL}/#profilepage`;

    const personNode: Record<string, unknown> = {
        "@type": "Person",
        "@id": personId,
        name: fullName,
        alternateName: [`${fullName} Portfolio`, `${fullName} Developer`],
        url: SITE_URL,
        jobTitle: headline,
        description,
        mainEntityOfPage: { "@id": profilePageId },
    };

    if (avatarUrl) personNode.image = avatarUrl;
    if (location) {
        personNode.homeLocation = {
            "@type": "Place",
            name: location,
        };
    }
    if (skills.length > 0) personNode.knowsAbout = skills;
    if (sameAs.length > 0) personNode.sameAs = sameAs;

    return {
        "@context": "https://schema.org",
        "@graph": [
            personNode,
            {
                "@type": "WebSite",
                "@id": websiteId,
                url: SITE_URL,
                name: fullName,
                alternateName: `${fullName} Portfolio`,
                inLanguage: "en-IN",
                publisher: { "@id": personId },
            },
            {
                "@type": "ProfilePage",
                "@id": profilePageId,
                url: SITE_URL,
                name: `${fullName} — ${headline}`,
                description,
                isPartOf: { "@id": websiteId },
                mainEntity: { "@id": personId },
            },
        ],
    };
}

export function serializeJsonLd(data: unknown): string {
    return JSON.stringify(data).replace(/</g, "\\u003c");
}