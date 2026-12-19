import { Mail, MapPin } from "lucide-react";
import type { ProfileData } from "@/types/portfolio";
import MotionReveal from "./MotionReveal";
import SectionHeading from "./SectionHeading";
import SkillsGrid from "./SkillsGrid";

export default function AboutSection({ profile }: { profile: ProfileData }) {
    return (
        <section id="about" className="py-16 lg:py-24 scroll-mt-20">
            <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-10">
                <MotionReveal>
                    <SectionHeading
                        eyebrow="About Me"
                        title="Clean code, practical design."
                    />
                </MotionReveal>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                    <MotionReveal delay={0.08} className="lg:col-span-7">
                        <div className="h-full p-6 sm:p-8 rounded-3xl bg-white border border-slate-200/80 shadow-[0_4px_20px_-8px_rgba(15,23,42,0.06)] space-y-6">
                            <p className="text-sm sm:text-base text-slate-600 leading-relaxed whitespace-pre-line">
                                {profile.bio}
                            </p>

                            <div className="pt-4 border-t border-slate-100 flex flex-wrap gap-x-6 gap-y-2 text-xs sm:text-sm text-slate-500">
                                {profile.location && (
                                    <span className="inline-flex items-center gap-1.5">
                                        <MapPin className="w-4 h-4 text-indigo-600" />
                                        {profile.location}
                                    </span>
                                )}
                                <a
                                    href={`mailto:${profile.email}`}
                                    className="inline-flex items-center gap-1.5 hover:text-indigo-600 transition"
                                >
                                    <Mail className="w-4 h-4 text-indigo-600" />
                                    {profile.email}
                                </a>
                            </div>
                        </div>
                    </MotionReveal>

                    <MotionReveal delay={0.14} className="lg:col-span-5">
                        <div className="h-full p-6 sm:p-8 rounded-3xl bg-white border border-slate-200/80 shadow-[0_4px_20px_-8px_rgba(15,23,42,0.06)] space-y-5">
                            <h3 className="text-base font-bold text-slate-900">
                                Core Tech Stack
                            </h3>
                            <SkillsGrid skills={profile.skills} />
                        </div>
                    </MotionReveal>
                </div>
            </div>
        </section>
    );
}