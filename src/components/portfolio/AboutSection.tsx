import { ArrowUpRight, FileText, Layers, Mail, MapPin } from "lucide-react";
import type { ProfileData } from "@/types/portfolio";
import MotionReveal from "./MotionReveal";
import SectionHeading from "./SectionHeading";
import SkillsGrid from "./SkillsGrid";

export default function AboutSection({ profile }: { profile: ProfileData }) {
  const paragraphs = profile.bio
    .split(/\n\s*\n/)
    .map((text) => text.trim())
    .filter(Boolean);

  const [leadParagraph, ...restParagraphs] = paragraphs;
  const hasResume = Boolean(profile.resumeUrl?.trim());
  const skillCount = profile.skills.length;

  return (
    <section id="about" className="py-16 lg:py-24 scroll-mt-20">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-10">
        <MotionReveal>
          <SectionHeading
            eyebrow="About Me"
            title="Clean code, practical design."
          />
        </MotionReveal>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          {/* Left: Editorial Bio Card */}
          <MotionReveal delay={0.06} className="lg:col-span-7 h-full">
            <div className="relative h-full flex flex-col overflow-hidden rounded-2xl bg-white border border-slate-200/80 shadow-[0_2px_14px_-6px_rgba(15,23,42,0.06)] hover:border-indigo-200/90 transition duration-300">
              {/* Top subtle editorial hairline */}
              <div
                aria-hidden="true"
                className="h-[2px] w-full bg-gradient-to-r from-indigo-500 via-sky-400 to-transparent"
              />

              <div className="flex-1 flex flex-col p-5 sm:p-7 gap-6">
                {/* Role micro-label */}
                <div className="flex items-center justify-between gap-3">
                  <span className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-indigo-600">
                    <span
                      aria-hidden="true"
                      className="w-1.5 h-1.5 rounded-full bg-indigo-500"
                    />
                    Overview
                  </span>
                  {profile.headline && (
                    <span className="px-2.5 py-0.5 rounded-full bg-slate-50 border border-slate-200/80 text-[11px] font-medium text-slate-600 truncate max-w-[65%]">
                      {profile.headline}
                    </span>
                  )}
                </div>

                {/* Bio typography with clear hierarchy */}
                <div className="space-y-3.5 flex-1">
                  {leadParagraph && (
                    <p className="text-[15px] sm:text-base font-medium text-slate-800 leading-relaxed whitespace-pre-line">
                      {leadParagraph}
                    </p>
                  )}

                  {restParagraphs.map((para, idx) => (
                    <p
                      key={idx}
                      className="text-sm text-slate-600 leading-relaxed whitespace-pre-line"
                    >
                      {para}
                    </p>
                  ))}
                </div>

                {/* Compact contact & location chips */}
                <div className="mt-auto pt-4 border-t border-slate-100 flex flex-wrap items-center gap-2.5">
                  {profile.location && (
                    <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-50 border border-slate-200/80 text-xs font-medium text-slate-700">
                      <MapPin className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
                      {profile.location}
                    </span>
                  )}

                  <a
                    href={`mailto:${profile.email}`}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-50 border border-slate-200/80 text-xs font-medium text-slate-700 hover:bg-indigo-50 hover:border-indigo-200 hover:text-indigo-700 transition max-w-full"
                  >
                    <Mail className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
                    <span className="truncate">{profile.email}</span>
                  </a>
                </div>
              </div>
            </div>
          </MotionReveal>

          {/* Right: Tinted Bento Tech Stack + Optional Resume Strip */}
          <MotionReveal delay={0.12} className="lg:col-span-5 h-full">
            <div className="h-full flex flex-col gap-4">
              <div className="flex-1 rounded-2xl bg-gradient-to-br from-white via-slate-50/70 to-indigo-50/50 border border-slate-200/80 shadow-[0_2px_14px_-6px_rgba(15,23,42,0.05)] p-5 sm:p-6 space-y-5">
                <div className="flex items-center justify-between gap-3 pb-4 border-b border-slate-200/60">
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="w-9 h-9 rounded-xl bg-indigo-50 border border-indigo-100 text-indigo-600 flex items-center justify-center shrink-0">
                      <Layers className="w-4 h-4" />
                    </span>
                    <div className="min-w-0">
                      <h3 className="text-sm sm:text-base font-bold text-slate-900 leading-tight">
                        Core Tech Stack
                      </h3>
                      <p className="text-[11px] text-slate-500 mt-0.5">
                        Tools & technologies I work with
                      </p>
                    </div>
                  </div>

                  {skillCount > 0 && (
                    <span className="px-2 py-0.5 rounded-full bg-white border border-slate-200/80 text-[11px] font-semibold text-slate-600 shrink-0">
                      {skillCount}
                    </span>
                  )}
                </div>

                <SkillsGrid skills={profile.skills} />
              </div>

              {hasResume && (
                <a
                  href={profile.resumeUrl!.trim()}
                  target="_blank"
                  rel="noreferrer"
                  className="group flex items-center justify-between gap-3 px-5 py-3.5 rounded-2xl bg-slate-900 text-white hover:bg-indigo-600 transition shadow-[0_4px_16px_-6px_rgba(15,23,42,0.28)]"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center shrink-0">
                      <FileText className="w-4 h-4" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold leading-tight">
                        View Resume
                      </p>
                      <p className="text-[11px] text-slate-300 group-hover:text-indigo-100 transition-colors">
                        PDF format
                      </p>
                    </div>
                  </div>

                  <ArrowUpRight className="w-4 h-4 shrink-0 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </a>
              )}
            </div>
          </MotionReveal>
        </div>
      </div>
    </section>
  );
}