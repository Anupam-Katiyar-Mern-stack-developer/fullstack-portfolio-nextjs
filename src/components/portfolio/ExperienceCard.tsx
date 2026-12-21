"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronDown, MapPin } from "lucide-react";
import type { ExperienceData } from "@/types/portfolio";

const PREVIEW_BULLETS = 2;

export default function ExperienceCard({ exp }: { exp: ExperienceData }) {
  const [expanded, setExpanded] = useState(false);

  const duration = `${exp.startDate} — ${
    exp.isCurrent ? "Present" : exp.endDate || "Present"
  }`;
  const companyInitial = exp.company.trim().charAt(0).toUpperCase() || "W";

  const visiblePoints = exp.description.slice(0, PREVIEW_BULLETS);
  const extraPoints = exp.description.slice(PREVIEW_BULLETS);
  const hasMorePoints = extraPoints.length > 0;

  return (
    <article className="relative pl-7 sm:pl-9 pb-6 last:pb-0 group">
      {/* Timeline dot — aligned to company badge center */}
      <span
        aria-hidden="true"
        className={`absolute left-0 top-[29px] sm:top-[33px] w-3.5 h-3.5 rounded-full border-2 border-white shadow-sm transition-transform duration-300 group-hover:scale-110 ${
          exp.isCurrent
            ? "bg-emerald-500 ring-4 ring-emerald-100"
            : "bg-indigo-500 ring-4 ring-indigo-50"
        }`}
      />

      <div className="relative overflow-hidden rounded-2xl bg-white border border-slate-200/80 shadow-[0_2px_14px_-6px_rgba(15,23,42,0.06)] hover:border-indigo-200 hover:-translate-y-0.5 hover:shadow-[0_14px_30px_-16px_rgba(79,70,229,0.2)] transition duration-300">
        {/* Subtle live accent hairline only for current role */}
        {exp.isCurrent && (
          <div
            aria-hidden="true"
            className="h-[2px] w-full bg-gradient-to-r from-emerald-400 via-teal-400 to-indigo-400"
          />
        )}

        <div className="p-4 sm:p-5 space-y-4">
          {/* Header Row */}
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2.5 sm:gap-4">
            <div className="flex items-start gap-3 min-w-0">
              <div
                className={`w-10 h-10 rounded-xl border flex items-center justify-center text-sm font-bold shrink-0 ${
                  exp.isCurrent
                    ? "bg-emerald-50 text-emerald-700 border-emerald-200/80"
                    : "bg-indigo-50 text-indigo-700 border-indigo-100"
                }`}
              >
                {companyInitial}
              </div>

              <div className="min-w-0">
                <h3 className="text-base sm:text-[17px] font-bold text-slate-900 leading-snug group-hover:text-indigo-600 transition-colors">
                  {exp.role}
                </h3>

                <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 mt-0.5 text-xs sm:text-sm">
                  <span className="font-semibold text-slate-700">
                    {exp.company}
                  </span>
                  {exp.location && (
                    <>
                      <span className="text-slate-300" aria-hidden="true">
                        •
                      </span>
                      <span className="inline-flex items-center gap-1 text-xs text-slate-500">
                        <MapPin className="w-3 h-3 text-slate-400 shrink-0" />
                        {exp.location}
                      </span>
                    </>
                  )}
                </div>
              </div>
            </div>

            {/* Unified Date + Live Status Pill */}
            <span
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold border whitespace-nowrap w-fit ml-[52px] sm:ml-0 shrink-0 ${
                exp.isCurrent
                  ? "bg-emerald-50/80 text-emerald-700 border-emerald-200/80"
                  : "bg-slate-50 text-slate-600 border-slate-200/80"
              }`}
            >
              {exp.isCurrent && (
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              )}
              {duration}
            </span>
          </div>

          {/* Scannable Description Bullets */}
          {exp.description.length > 0 && (
            <div>
              <ul className="space-y-1.5 text-xs sm:text-sm text-slate-600 leading-relaxed">
                {visiblePoints.map((point, idx) => (
                  <li key={idx} className="flex items-start gap-2.5">
                    <span
                      aria-hidden="true"
                      className="w-1 h-1 rounded-full bg-slate-400 mt-2 shrink-0"
                    />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>

              <AnimatePresence initial={false}>
                {expanded && hasMorePoints && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                    className="overflow-hidden"
                  >
                    <ul className="space-y-1.5 pt-1.5 text-xs sm:text-sm text-slate-600 leading-relaxed">
                      {extraPoints.map((point, idx) => (
                        <li key={idx} className="flex items-start gap-2.5">
                          <span
                            aria-hidden="true"
                            className="w-1 h-1 rounded-full bg-slate-400 mt-2 shrink-0"
                          />
                          <span>{point}</span>
                        </li>
                      ))}
                    </ul>
                  </motion.div>
                )}
              </AnimatePresence>

              {hasMorePoints && (
                <button
                  type="button"
                  onClick={() => setExpanded((prev) => !prev)}
                  aria-expanded={expanded}
                  className="mt-2.5 inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-700 transition cursor-pointer"
                >
                  {expanded
                    ? "Show less"
                    : `Show ${extraPoints.length} more`}
                  <ChevronDown
                    className={`w-3.5 h-3.5 transition-transform duration-200 ${
                      expanded ? "rotate-180" : ""
                    }`}
                  />
                </button>
              )}
            </div>
          )}

          {/* Clean Tech Stack Footer */}
          {exp.techStack.length > 0 && (
            <div className="pt-3 border-t border-slate-100 flex flex-wrap gap-1.5">
              {exp.techStack.map((tech, idx) => (
                <span
                  key={`${tech}-${idx}`}
                  className="px-2 py-0.5 rounded-md bg-slate-50 border border-slate-200/80 text-[11px] font-medium text-slate-600"
                >
                  {tech}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>
    </article>
  );
}