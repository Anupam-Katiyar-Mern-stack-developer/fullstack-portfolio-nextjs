import type { Metadata } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import { prisma } from "@/lib/prisma";
import { SITE_URL } from "@/lib/seo";
import "./globals.css";

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-plus-jakarta",
  display: "swap",
});

export async function generateMetadata(): Promise<Metadata> {
  let profile = null;

  try {
    profile = await prisma.profile.findFirst();
  } catch {
    profile = null;
  }

  const title = profile
    ? `${profile.fullName} — ${profile.headline}`
    : "Anupam Katiyar — Full-Stack Developer Portfolio";
  const description =
    profile?.subHeadline ||
    "Full-stack developer building fast, scalable web apps with Next.js, TypeScript, GraphQL, and PostgreSQL.";
  const keywords = profile?.skills?.length
    ? profile.skills
    : ["Next.js", "TypeScript", "React", "PostgreSQL", "GraphQL", "Portfolio"];
  const ogImage = profile?.avatarUrl || undefined;

  return {
    metadataBase: new URL(SITE_URL),
    title: {
      default: title,
      template: profile ? `%s | ${profile.fullName}` : "%s | Portfolio",
    },
    description,
    keywords,
    authors: [{ name: profile?.fullName || "Anupam Katiyar" }],
    alternates: {
      canonical: "/",
    },
    openGraph: {
      type: "website",
      locale: "en_IN",
      url: SITE_URL,
      title,
      description,
      siteName: profile?.fullName || "Developer Portfolio",
      ...(ogImage ? { images: [{ url: ogImage, alt: title }] } : {}),
    },
    twitter: {
      card: ogImage ? "summary_large_image" : "summary",
      title,
      description,
      ...(ogImage ? { images: [ogImage] } : {}),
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
    ...(process.env.NEXT_PUBLIC_GOOGLE_VERIFICATION
      ? {
        verification: {
          google: process.env.NEXT_PUBLIC_GOOGLE_VERIFICATION,
        },
      }
      : {}),
  };
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${plusJakarta.variable} scroll-smooth`}>
      <body className="font-sans bg-[#F8FAFC] text-slate-900 antialiased">
        {children}
      </body>
    </html>
  );
}