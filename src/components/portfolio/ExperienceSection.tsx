import type { ExperienceData } from "@/types/portfolio";
import MotionReveal from "./MotionReveal";
import SectionHeading from "./SectionHeading";
import ExperienceCard from "./ExperienceCard";

export default function ExperienceSection({
    experiences,
}: {
    experiences: ExperienceData[];
}) {
    if (!experiences.length) return null;

    return (
        <section id="experience" className="py-16 lg:py-24 scroll-mt-20">
            <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-10">
                <MotionReveal>
                    <SectionHeading
                        eyebrow="Experience"
                        title="Where I've built & shipped."
                        subtitle="Internships aur full-time roles jahan real products pe kaam kiya."
                    />
                </MotionReveal>

                <div className="relative max-w-4xl">
                    {/* Vertical connecting timeline line */}
                    <div
                        aria-hidden="true"
                        className="absolute left-[6px] top-6 bottom-6 w-px bg-gradient-to-b from-indigo-300 via-slate-200 to-transparent"
                    />

                    {experiences.map((exp, idx) => (
                        <MotionReveal key={exp.id} delay={Math.min(idx * 0.08, 0.3)}>
                            <ExperienceCard exp={exp} />
                        </MotionReveal>
                    ))}
                </div>
            </div>
        </section>
    );
}