import type { EducationData } from "@/types/portfolio";
import MotionReveal from "./MotionReveal";
import SectionHeading from "./SectionHeading";
import EducationCard from "./EducationCard";

export default function EducationSection({
    educations,
}: {
    educations: EducationData[];
}) {
    if (!educations.length) return null;

    return (
        <section id="education" className="py-16 lg:py-24 scroll-mt-20">
            <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-10">
                <MotionReveal>
                    <SectionHeading
                        eyebrow="Education"
                        title="Academic background."
                    />
                </MotionReveal>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {educations.map((edu, idx) => (
                        <MotionReveal
                            key={edu.id}
                            delay={Math.min(idx * 0.08, 0.3)}
                            className="h-full"
                        >
                            <EducationCard edu={edu} />
                        </MotionReveal>
                    ))}
                </div>
            </div>
        </section>
    );
}