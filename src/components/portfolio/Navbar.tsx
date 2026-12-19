"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Menu, X } from "lucide-react";

const links = [
    { label: "About", href: "#about" },
    { label: "Experience", href: "#experience" },
    { label: "Projects", href: "#projects" },
    { label: "Education", href: "#education" },
];

export default function Navbar({ name }: { name: string }) {
    const [open, setOpen] = useState(false);
    const firstWord = name.split(" ")[0] || name;
    const initial = firstWord.charAt(0).toUpperCase() || "P";

    return (
        <motion.header
            initial={{ y: -16, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="sticky top-0 z-40 border-b border-slate-200/70 bg-[#F8FAFC]/80 backdrop-blur-md"
        >
            <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
                <a href="#" className="flex items-center gap-2.5 group">
                    <span className="w-8 h-8 rounded-xl bg-indigo-600 text-white text-sm font-bold flex items-center justify-center shadow-sm shadow-indigo-600/25 group-hover:rotate-6 transition-transform">
                        {initial}
                    </span>
                    <span className="text-sm font-bold tracking-tight text-slate-900">
                        {firstWord}
                        <span className="text-indigo-600">.</span>
                    </span>
                </a>

                <nav className="hidden md:flex items-center gap-7">
                    {links.map((link) => (
                        <a
                            key={link.href}
                            href={link.href}
                            className="text-sm font-medium text-slate-600 hover:text-indigo-600 transition"
                        >
                            {link.label}
                        </a>
                    ))}
                </nav>

                <div className="hidden md:flex items-center">
                    <a
                        href="#contact"
                        className="px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-semibold hover:bg-indigo-600 transition shadow-sm"
                    >
                        Let&apos;s Talk
                    </a>
                </div>

                <button
                    type="button"
                    onClick={() => setOpen((prev) => !prev)}
                    aria-label="Toggle navigation menu"
                    className="md:hidden w-9 h-9 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-slate-700 cursor-pointer"
                >
                    {open ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
                </button>
            </div>

            <AnimatePresence>
                {open && (
                    <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.2 }}
                        className="md:hidden overflow-hidden border-t border-slate-200/70 bg-white"
                    >
                        <div className="px-4 py-4 flex flex-col gap-2">
                            {links.map((link) => (
                                <a
                                    key={link.href}
                                    href={link.href}
                                    onClick={() => setOpen(false)}
                                    className="px-3 py-2 rounded-xl text-sm font-medium text-slate-700 hover:bg-indigo-50 hover:text-indigo-700 transition"
                                >
                                    {link.label}
                                </a>
                            ))}
                            <a
                                href="#contact"
                                onClick={() => setOpen(false)}
                                className="mt-1 px-4 py-2.5 rounded-xl bg-indigo-600 text-white text-center text-sm font-semibold"
                            >
                                Let&apos;s Talk
                            </a>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </motion.header>
    );
}