import Link from "next/link";
import { Plus } from "lucide-react";
import { prisma } from "@/lib/prisma";
import DashboardStats from "@/components/admin/DashboardStats";

// export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const [projectsCount, experiencesCount, educationsCount, unreadMessages] =
    await Promise.all([
      prisma.project.count(),
      prisma.experience.count(),
      prisma.education.count(),
      prisma.contactMessage.count({ where: { isRead: false } }),
    ]);

  return (
    <div className="max-w-5xl space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Dashboard Overview
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Apne portfolio ka saara dynamic content yahan se control karo.
          </p>
        </div>

        <Link
          href="/admin/projects"
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700 transition shadow-sm shadow-indigo-600/20 w-fit"
        >
          <Plus className="w-4 h-4" />
          Add New Project
        </Link>
      </div>

      <DashboardStats
        projectsCount={projectsCount}
        experiencesCount={experiencesCount}
        educationsCount={educationsCount}
        unreadMessages={unreadMessages}
      />
    </div>
  );
}