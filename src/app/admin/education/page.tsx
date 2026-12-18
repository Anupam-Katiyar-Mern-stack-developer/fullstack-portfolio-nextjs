import { prisma } from "@/lib/prisma";
import EducationManager from "@/components/admin/EducationManager";

export const dynamic = "force-dynamic";

export default async function AdminEducationPage() {
  const educations = await prisma.education.findMany({
    orderBy: { order: "asc" },
    select: {
      id: true,
      degree: true,
      institution: true,
      location: true,
      startYear: true,
      endYear: true,
      score: true,
      order: true,
    },
  });

  return (
    <div className="max-w-4xl space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Education
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Apni degrees, college details, aur academic scores yahan manage karo.
          </p>
        </div>

        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-50 text-amber-700 border border-amber-200 text-xs font-semibold w-fit">
          <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
          {educations.length} {educations.length === 1 ? "Degree" : "Degrees"} Added
        </span>
      </div>

      <EducationManager initialEducations={educations} />
    </div>
  );
}