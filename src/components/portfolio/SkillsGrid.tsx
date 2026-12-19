"use client";

import { motion } from "framer-motion";

export default function SkillsGrid({ skills }: { skills: string[] }) {
    if (!skills.length) return null;

    return (
        <div className="flex flex-wrap gap-2.5">
            {skills.map((skill, idx) => (
                <motion.span
                    key={`${skill}-${idx}`}
                    initial={{ opacity: 0, y: 10 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.15 }}
                    transition={{ duration: 0.35, delay: Math.min(idx * 0.035, 0.35) }}
                    whileHover={{ y: -2 }}
                    className="px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200/90 text-xs sm:text-sm font-medium text-slate-700 hover:bg-indigo-50 hover:border-indigo-200 hover:text-indigo-700 transition-colors cursor-default"
                >
                    {skill}
                </motion.span>
            ))}
        </div>
    );
}