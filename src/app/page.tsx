import { prisma } from "@/lib/prisma";
import { buildPersonJsonLd, serializeJsonLd } from "@/lib/seo";
import type {
  EducationData,
  ExperienceData,
  ProfileData,
  ProjectData,
} from "@/types/portfolio";
import Navbar from "@/components/portfolio/Navbar";
import HeroSection from "@/components/portfolio/HeroSection";
import AboutSection from "@/components/portfolio/AboutSection";
import ExperienceSection from "@/components/portfolio/ExperienceSection";
import ProjectsSection from "@/components/portfolio/ProjectsSection";
import EducationSection from "@/components/portfolio/EducationSection";
import ContactSection from "@/components/portfolio/ContactSection";
import Footer from "@/components/portfolio/Footer";

export const dynamic = "force-dynamic";

import type { Metadata } from "next";

const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"
).replace(/\/+$/, "");

export async function generateMetadata(): Promise<Metadata> {
  let dbProfile = null;
  try {
    dbProfile = await prisma.profile.findFirst();
  } catch (err) {
    console.error("[metadata] profile fetch failed:", err);
  }

  const name = dbProfile?.fullName?.trim() || "Anupam Katiyar";
  const headline = dbProfile?.headline?.trim() || "Full-Stack Developer";
  const description =
    dbProfile?.subHeadline?.trim() ||
    "Full-stack web applications built with Next.js, TypeScript, GraphQL, and PostgreSQL.";
  const avatarUrl = dbProfile?.avatarUrl?.trim() || undefined;
  const title = `${name} — ${headline}`;
  const skills = dbProfile?.skills?.slice(0, 12) ?? [];

  return {
    icons: avatarUrl
      ? {
        icon: [{ url: avatarUrl }],
        shortcut: [avatarUrl],
        apple: [{ url: avatarUrl }],
      }
      : undefined,
    metadataBase: new URL(SITE_URL),
    title,
    description,
    keywords: [
      name,
      `${name} portfolio`,
      headline,
      "Full-Stack Developer India",
      ...skills,
    ],
    authors: [{ name }],
    creator: name,
    alternates: {
      canonical: "/",
    },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        "max-image-preview": "large",
        "max-snippet": -1,
      },
    },
    openGraph: {
      type: "profile",
      locale: "en_IN",
      url: SITE_URL,
      siteName: `${name} — Portfolio`,
      title,
      description,
      images: avatarUrl
        ? [
          {
            url: avatarUrl,
            width: 800,
            height: 800,
            alt: `${name} — ${headline}`,
          },
        ]
        : [],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: avatarUrl ? [avatarUrl] : [],
    },
    verification: process.env.GOOGLE_SITE_VERIFICATION
      ? { google: process.env.GOOGLE_SITE_VERIFICATION }
      : undefined,
  };
}

const FALLBACK_PROFILE: ProfileData = {
  fullName: "Your Name",
  headline: "Full-Stack Developer",
  subHeadline:
    "Admin Panel (/admin/profile) me apna bio, photo aur links add karte hi ye page live update ho jayega.",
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
  let experiences: ExperienceData[] = [];
  let projects: ProjectData[] = [];
  let educations: EducationData[] = [];

  try {
    [dbProfile, experiences, projects, educations] = await Promise.all([
      prisma.profile.findFirst(),
      prisma.experience.findMany({ orderBy: { order: "asc" } }),
      prisma.project.findMany({ orderBy: { order: "asc" } }),
      prisma.education.findMany({ orderBy: { order: "asc" } }),
    ]);
  } catch (err) {
    console.error("[home] Neon DB fetch failed:", err);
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
        <ExperienceSection experiences={experiences} />
        <ProjectsSection projects={projects} />
        <EducationSection educations={educations} />
        <ContactSection profile={profile} />
      </main>

      <Footer profile={profile} />
    </div>
  );
}