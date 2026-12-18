import { prisma } from "@/lib/prisma";
import ExperienceManager from "@/components/admin/ExperienceManager";

export const dynamic = "force-dynamic";

export default async function AdminExperiencePage() {
    const experiences = await prisma.experience.findMany({
        orderBy: { order: "asc" },
        select: {
            id: true,
            role: true,
            company: true,
            location: true,
            startDate: true,
            endDate: true,
            isCurrent: true,
            description: true,
            techStack: true,
            order: true,
        },
    });

    return (
        <div className="max-w-4xl space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight text-slate-900">
                        Work Experience
                    </h1>
                    <p className="text-sm text-slate-500 mt-1">
                        Apni jobs, internships aur roles add/edit karo — yahi timeline live portfolio pe dikhegi.
                    </p>
                </div>

                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-semibold w-fit">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                    {experiences.length} {experiences.length === 1 ? "Role" : "Roles"} Added
                </span>
            </div>

            <ExperienceManager initialExperiences={experiences} />
        </div>
    );
}