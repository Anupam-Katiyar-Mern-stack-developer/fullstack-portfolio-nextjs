import { prisma } from "@/lib/prisma";
import { buildPersonJsonLd, serializeJsonLd } from "@/lib/seo";
import type { ProfileData } from "@/types/portfolio";
import Navbar from "@/components/portfolio/Navbar";
import HeroSection from "@/components/portfolio/HeroSection";
import AboutSection from "@/components/portfolio/AboutSection";

export const dynamic = "force-dynamic";

const FALLBACK_PROFILE: ProfileData = {
  fullName: "Your Name",
  headline: "Full-Stack Developer",
  subHeadline:
    "Admin Panel (/admin/profile) me apna real bio, photo aur links add karte hi ye page live update ho jayega.",
  bio: "Building fast, reliable web applications with Next.js, TypeScript, GraphQL, and PostgreSQL.",
  avatarUrl: null,
  resumeUrl: null,
  location: "India",
  email: "you@example.com",
  skills: ["Next.js", "React", "TypeScript", "Tailwind CSS", "PostgreSQL"],
  githubUrl: null,
  linkedinUrl: null,
  twitterUrl: null,
};

export default async function HomePage() {
  let dbProfile = null;

  try {
    dbProfile = await prisma.profile.findFirst();
    console.log("HOME avatarUrl:", dbProfile?.avatarUrl);
  } catch {
    dbProfile = null;
  }

  const profile: ProfileData = dbProfile ?? FALLBACK_PROFILE;
  const jsonLd = buildPersonJsonLd(dbProfile);

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900 overflow-x-clip">
      {jsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: serializeJsonLd(jsonLd) }}
        />
      )}

      <Navbar name={profile.fullName} />

      <main>
        <HeroSection profile={profile} />
        <AboutSection profile={profile} />
        {/* Part 2: Experience, Projects, Education, Contact & Footer yahan lagenge */}
      </main>
    </div>
  );
}