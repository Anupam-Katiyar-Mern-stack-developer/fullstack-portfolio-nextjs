import { ArrowUp } from "lucide-react";
import type { ProfileData } from "@/types/portfolio";

const footerLinks = [
    { label: "About", href: "#about" },
    { label: "Experience", href: "#experience" },
    { label: "Projects", href: "#projects" },
    { label: "Education", href: "#education" },
    { label: "Contact", href: "#contact" },
];

export default function Footer({ profile }: { profile: ProfileData }) {
    const year = new Date().getFullYear();
    const initial = profile.fullName.trim().charAt(0).toUpperCase() || "P";

    return (
        <footer className="border-t border-slate-200/80 bg-white mt-8">
            <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 space-y-8">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                    <div className="space-y-1.5">
                        <a href="#" className="inline-flex items-center gap-2.5">
                            <span className="w-8 h-8 rounded-xl bg-indigo-600 text-white text-sm font-bold flex items-center justify-center shadow-sm shadow-indigo-600/25">
                                {initial}
                            </span>
                            <span className="text-sm font-bold tracking-tight text-slate-900">
                                {profile.fullName}
                            </span>
                        </a>
                        <p className="text-xs text-slate-500 max-w-sm">
                            {profile.headline}
                            {profile.location ? ` · ${profile.location}` : ""}
                        </p>
                    </div>

                    <nav className="flex flex-wrap items-center gap-x-6 gap-y-2">
                        {footerLinks.map((link) => (
                            <a
                                key={link.href}
                                href={link.href}
                                className="text-xs sm:text-sm font-medium text-slate-600 hover:text-indigo-600 transition"
                            >
                                {link.label}
                            </a>
                        ))}
                    </nav>
                </div>

                <div className="pt-6 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
                    <p>
                        &copy; {year} {profile.fullName}. All rights reserved.
                    </p>

                    <a
                        href="#"
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-600 font-semibold hover:border-indigo-200 hover:text-indigo-600 transition"
                    >
                        Back to top
                        <ArrowUp className="w-3.5 h-3.5" />
                    </a>
                </div>
            </div>
        </footer>
    );
}