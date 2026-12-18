import { prisma } from "@/lib/prisma";
import ProjectManager from "@/components/admin/ProjectManager";

export const dynamic = "force-dynamic";

export default async function AdminProjectsPage() {
  const projects = await prisma.project.findMany({
    orderBy: { order: "asc" },
    select: {
      id: true,
      title: true,
      slug: true,
      summary: true,
      imageUrl: true,
      liveUrl: true,
      githubUrl: true,
      techStack: true,
      featured: true,
      order: true,
    },
  });

  const featuredCount = projects.filter((p) => p.featured).length;

  return (
    <div className="max-w-5xl space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Projects Showcase
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Apne best projects thumbnail, live link, aur tech stack ke saath manage karo.
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200 text-xs font-semibold w-fit">
            <span className="w-1.5 h-1.5 rounded-full bg-indigo-500" />
            {projects.length} {projects.length === 1 ? "Project" : "Projects"}
          </span>
          {featuredCount > 0 && (
            <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-amber-50 text-amber-700 border border-amber-200 text-xs font-semibold w-fit">
              {featuredCount} Featured
            </span>
          )}
        </div>
      </div>

      <ProjectManager initialProjects={projects} />
    </div>
  );
}