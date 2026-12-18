import { prisma } from "@/lib/prisma";
import ProfileForm from "@/components/admin/ProfileForm";

export const dynamic = "force-dynamic";

export default async function AdminProfilePage() {
  const profile = await prisma.profile.findFirst({
    select: {
      id: true,
      fullName: true,
      headline: true,
      subHeadline: true,
      bio: true,
      avatarUrl: true,
      resumeUrl: true,
      location: true,
      email: true,
      skills: true,
      githubUrl: true,
      linkedinUrl: true,
      twitterUrl: true,
      updatedAt: true,
    },
  });

  const lastUpdated = profile?.updatedAt
    ? new Intl.DateTimeFormat("en-IN", {
        dateStyle: "medium",
        timeStyle: "short",
        timeZone: "Asia/Kolkata",
      }).format(profile.updatedAt)
    : null;

  const initialData = profile
    ? {
        id: profile.id,
        fullName: profile.fullName,
        headline: profile.headline,
        subHeadline: profile.subHeadline,
        bio: profile.bio,
        avatarUrl: profile.avatarUrl,
        resumeUrl: profile.resumeUrl,
        location: profile.location,
        email: profile.email,
        skills: profile.skills,
        githubUrl: profile.githubUrl,
        linkedinUrl: profile.linkedinUrl,
        twitterUrl: profile.twitterUrl,
      }
    : null;

  return (
    <div className="max-w-4xl space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Profile & About
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Hero section, About bio, skills, Supabase photo aur resume yahan se add ya update karo.
          </p>
        </div>

        <div className="flex flex-col sm:items-end gap-1">
          <span
            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold w-fit ${
              profile
                ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                : "bg-amber-50 text-amber-700 border border-amber-200"
            }`}
          >
            <span
              className={`w-1.5 h-1.5 rounded-full ${
                profile ? "bg-emerald-500" : "bg-amber-500"
              }`}
            />
            {profile ? "Live Profile Saved" : "Not Created Yet"}
          </span>
          {lastUpdated && (
            <span className="text-[11px] text-slate-400">
              Last updated: {lastUpdated}
            </span>
          )}
        </div>
      </div>

      <ProfileForm initialData={initialData} />
    </div>
  );
}