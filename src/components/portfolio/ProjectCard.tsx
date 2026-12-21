"use client";

import Image from "next/image";
import { ArrowUpRight, Code2, Sparkles } from "lucide-react";
import type { ProjectData } from "@/types/portfolio";

interface ProjectCardProps {
  project: ProjectData;
  onSelect: (project: ProjectData) => void;
}

const MAX_CARD_TECH = 3;

export default function ProjectCard({ project, onSelect }: ProjectCardProps) {
  const imageUrl = project.imageUrl?.trim() || null;
  const visibleTech = project.techStack.slice(0, MAX_CARD_TECH);
  const extraCount = project.techStack.length - visibleTech.length;

  return (
    <button
      type="button"
      onClick={() => onSelect(project)}
      className="w-full h-full text-left flex flex-col rounded-2xl bg-white border border-slate-200/80 shadow-[0_2px_14px_-6px_rgba(15,23,42,0.06)] hover:border-indigo-300 hover:-translate-y-1 hover:shadow-[0_14px_30px_-14px_rgba(79,70,229,0.22)] transition duration-300 overflow-hidden group cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
    >
      {/* Chhoti Image Height */}
      <div className="relative h-36 sm:h-40 w-full overflow-hidden bg-gradient-to-br from-indigo-50 via-white to-sky-50 border-b border-slate-100 shrink-0">
        {imageUrl ? (
          <Image
            src={imageUrl}
            alt={project.title}
            fill
            unoptimized
            className="object-cover object-top group-hover:scale-105 transition-transform duration-500"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-indigo-400">
            <Code2 className="w-8 h-8" />
          </div>
        )}

        {project.featured && (
          <span className="absolute top-2.5 left-2.5 inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-white/95 backdrop-blur-sm border border-indigo-100 text-indigo-700 text-[10px] font-semibold shadow-sm">
            <Sparkles className="w-2.5 h-2.5" />
            Featured
          </span>
        )}
      </div>

      {/* Minimal Content */}
      <div className="flex-1 flex flex-col p-4 gap-3">
        <div className="space-y-1">
          <h3 className="text-base font-bold text-slate-900 group-hover:text-indigo-600 transition-colors truncate">
            {project.title}
          </h3>
          <p className="text-xs text-slate-500 line-clamp-1">
            {project.summary}
          </p>
        </div>

        {visibleTech.length > 0 && (
          <div className="flex flex-wrap items-center gap-1.5">
            {visibleTech.map((tech, idx) => (
              <span
                key={`${tech}-${idx}`}
                className="px-2 py-0.5 rounded-md bg-slate-50 border border-slate-200/80 text-[11px] font-medium text-slate-600"
              >
                {tech}
              </span>
            ))}
            {extraCount > 0 && (
              <span className="px-1.5 py-0.5 text-[11px] font-semibold text-indigo-600">
                +{extraCount}
              </span>
            )}
          </div>
        )}

        <div className="mt-auto pt-2.5 border-t border-slate-100 flex items-center justify-between text-xs font-semibold text-slate-600 group-hover:text-indigo-600 transition-colors">
          <span>View details</span>
          <ArrowUpRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </div>
      </div>
    </button>
  );
}