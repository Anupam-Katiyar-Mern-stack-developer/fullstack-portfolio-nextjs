"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  User,
  Briefcase,
  FolderKanban,
  GraduationCap,
  Mail,
  LogOut,
  ExternalLink,
  Sparkles,
  PanelLeftClose,
  PanelLeftOpen,
  X,
} from "lucide-react";

const navItems = [
  { label: "Overview", href: "/admin", icon: LayoutDashboard },
  { label: "Profile & About", href: "/admin/profile", icon: User },
  { label: "Experience", href: "/admin/experience", icon: Briefcase },
  { label: "Projects", href: "/admin/projects", icon: FolderKanban },
  { label: "Education", href: "/admin/education", icon: GraduationCap },
  { label: "Messages", href: "/admin/messages", icon: Mail },
];

export default function AdminSidebar({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  // Escape key se mobile drawer band karo aur open hone pe background scroll roko
  useEffect(() => {
    if (!mobileOpen) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") setMobileOpen(false);
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [mobileOpen]);

  if (pathname === "/admin/login") {
    return <>{children}</>;
  }

  async function handleLogout() {
    setMobileOpen(false);
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  }

  function renderNavLinks(showLabels: boolean, onNavigate?: () => void) {
    return (
      <nav className="space-y-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.href;

          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onNavigate}
              title={!showLabels ? item.label : undefined}
              aria-label={!showLabels ? item.label : undefined}
              aria-current={isActive ? "page" : undefined}
              className={`flex items-center rounded-xl text-sm font-medium transition ${
                showLabels
                  ? "gap-3 px-3.5 py-2.5"
                  : "w-10 h-10 mx-auto justify-center"
              } ${
                isActive
                  ? "bg-indigo-50 text-indigo-700 shadow-[inset_0_0_0_1px_rgba(99,102,241,0.18)]"
                  : "text-slate-600 hover:text-slate-900 hover:bg-slate-100/70"
              }`}
            >
              <Icon
                className={`w-4 h-4 shrink-0 ${
                  isActive ? "text-indigo-600" : "text-slate-400"
                }`}
              />
              {showLabels && <span className="truncate">{item.label}</span>}
            </Link>
          );
        })}
      </nav>
    );
  }

  function renderFooterActions(showLabels: boolean, onNavigate?: () => void) {
    return (
      <div className="space-y-1.5 pt-4 border-t border-slate-100">
        <Link
          href="/"
          target="_blank"
          onClick={onNavigate}
          title={!showLabels ? "View Live Site" : undefined}
          aria-label={!showLabels ? "View Live Site" : undefined}
          className={`flex items-center rounded-xl text-sm font-medium text-slate-600 hover:text-indigo-600 hover:bg-indigo-50/50 transition ${
            showLabels
              ? "gap-3 px-3.5 py-2.5"
              : "w-10 h-10 mx-auto justify-center"
          }`}
        >
          <ExternalLink className="w-4 h-4 shrink-0" />
          {showLabels && <span className="truncate">View Live Site</span>}
        </Link>

        <button
          type="button"
          onClick={handleLogout}
          title={!showLabels ? "Logout" : undefined}
          aria-label={!showLabels ? "Logout" : undefined}
          className={`flex items-center rounded-xl text-sm font-medium text-rose-600 hover:bg-rose-50 transition cursor-pointer ${
            showLabels
              ? "w-full gap-3 px-3.5 py-2.5"
              : "w-10 h-10 mx-auto justify-center"
          }`}
        >
          <LogOut className="w-4 h-4 shrink-0" />
          {showLabels && <span className="truncate">Logout</span>}
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900 flex">
      {/* Mobile Slim Icon Rail (default visible on phone) */}
      <aside className="md:hidden sticky top-0 h-screen w-14 overflow-y-auto overflow-x-hidden border-r border-slate-200/80 bg-white py-3 px-1.5 flex flex-col justify-between shrink-0 z-20">
        <div className="space-y-4">
          <div className="flex flex-col items-center gap-2">
            <div className="w-9 h-9 rounded-xl bg-indigo-600 text-white flex items-center justify-center shadow-sm shadow-indigo-600/25">
              <Sparkles className="w-4 h-4" />
            </div>
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              title="Open menu"
              aria-label="Open sidebar menu"
              className="w-9 h-9 rounded-xl text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 flex items-center justify-center transition cursor-pointer"
            >
              <PanelLeftOpen className="w-4 h-4" />
            </button>
          </div>

          {renderNavLinks(false)}
        </div>

        {renderFooterActions(false)}
      </aside>

      {/* Mobile Expanded Overlay Drawer */}
      {mobileOpen && (
        <>
          <div
            onClick={() => setMobileOpen(false)}
            aria-hidden="true"
            className="md:hidden fixed inset-0 z-40 bg-slate-900/30 backdrop-blur-[1px]"
          />
          <aside className="md:hidden fixed inset-y-0 left-0 z-50 w-64 max-w-[80vw] bg-white border-r border-slate-200 shadow-2xl p-5 flex flex-col justify-between overflow-y-auto">
            <div>
              <div className="flex items-center justify-between gap-2 mb-8">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-9 h-9 rounded-xl bg-indigo-600 text-white flex items-center justify-center shadow-sm shadow-indigo-600/25 shrink-0">
                    <Sparkles className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <h2 className="text-sm font-bold tracking-tight text-slate-900 truncate">
                      Portfolio Studio
                    </h2>
                    <p className="text-[11px] font-medium text-slate-400">
                      Dynamic CMS
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setMobileOpen(false)}
                  aria-label="Close sidebar menu"
                  className="w-8 h-8 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 flex items-center justify-center transition cursor-pointer shrink-0"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {renderNavLinks(true, () => setMobileOpen(false))}
            </div>

            {renderFooterActions(true, () => setMobileOpen(false))}
          </aside>
        </>
      )}

      {/* Desktop Collapsible Sticky Sidebar */}
      <aside
        className={`hidden md:flex sticky top-0 h-screen overflow-y-auto overflow-x-hidden border-r border-slate-200/80 bg-white flex-col justify-between shrink-0 transition-[width] duration-200 ease-in-out ${
          collapsed ? "w-[76px] p-3" : "w-64 p-5"
        }`}
      >
        <div>
          {collapsed ? (
            <div className="flex flex-col items-center gap-3 mb-7">
              <div className="w-9 h-9 rounded-xl bg-indigo-600 text-white flex items-center justify-center shadow-sm shadow-indigo-600/25">
                <Sparkles className="w-4 h-4" />
              </div>
              <button
                type="button"
                onClick={() => setCollapsed(false)}
                title="Expand sidebar"
                aria-label="Expand sidebar"
                className="w-9 h-9 rounded-xl text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 flex items-center justify-center transition cursor-pointer"
              >
                <PanelLeftOpen className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <div className="flex items-center justify-between gap-2 px-1 mb-8">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-9 h-9 rounded-xl bg-indigo-600 text-white flex items-center justify-center shadow-sm shadow-indigo-600/25 shrink-0">
                  <Sparkles className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <h2 className="text-sm font-bold tracking-tight text-slate-900 truncate">
                    Portfolio Studio
                  </h2>
                  <p className="text-[11px] font-medium text-slate-400">
                    Dynamic CMS
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setCollapsed(true)}
                title="Collapse sidebar"
                aria-label="Collapse sidebar"
                className="w-8 h-8 rounded-lg text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 flex items-center justify-center transition cursor-pointer shrink-0"
              >
                <PanelLeftClose className="w-4 h-4" />
              </button>
            </div>
          )}

          {renderNavLinks(!collapsed)}
        </div>

        {renderFooterActions(!collapsed)}
      </aside>

      {/* Main Content (mobile pe compact padding) */}
      <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-10">{children}</main>
    </div>
  );
}