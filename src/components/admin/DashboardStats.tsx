import Link from "next/link";
import {
  FolderKanban,
  Briefcase,
  GraduationCap,
  Mail,
  ArrowUpRight,
} from "lucide-react";

interface DashboardStatsProps {
  projectsCount: number;
  experiencesCount: number;
  educationsCount: number;
  unreadMessages: number;
}

export default function DashboardStats({
  projectsCount,
  experiencesCount,
  educationsCount,
  unreadMessages,
}: DashboardStatsProps) {
  const stats = [
    {
      label: "Total Projects",
      value: projectsCount,
      href: "/admin/projects",
      icon: FolderKanban,
      badge: "bg-indigo-50 text-indigo-600",
    },
    {
      label: "Experiences",
      value: experiencesCount,
      href: "/admin/experience",
      icon: Briefcase,
      badge: "bg-emerald-50 text-emerald-600",
    },
    {
      label: "Education",
      value: educationsCount,
      href: "/admin/education",
      icon: GraduationCap,
      badge: "bg-amber-50 text-amber-600",
    },
    {
      label: "Unread Messages",
      value: unreadMessages,
      href: "/admin/messages",
      icon: Mail,
      badge: "bg-rose-50 text-rose-600",
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
      {stats.map((stat) => {
        const Icon = stat.icon;
        return (
          <Link
            key={stat.label}
            href={stat.href}
            className="group p-6 rounded-2xl bg-white border border-slate-200/80 shadow-[0_2px_12px_-4px_rgba(15,23,42,0.05)] hover:border-indigo-300 hover:shadow-[0_10px_30px_-10px_rgba(79,70,229,0.14)] transition"
          >
            <div className="flex items-center justify-between">
              <div
                className={`w-10 h-10 rounded-xl flex items-center justify-center ${stat.badge}`}
              >
                <Icon className="w-5 h-5" />
              </div>
              <ArrowUpRight className="w-4 h-4 text-slate-300 group-hover:text-indigo-500 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition" />
            </div>

            <div className="mt-5">
              <p className="text-3xl font-bold tracking-tight text-slate-900">
                {stat.value}
              </p>
              <p className="text-sm font-medium text-slate-500 mt-1">
                {stat.label}
              </p>
            </div>
          </Link>
        );
      })}
    </div>
  );
}