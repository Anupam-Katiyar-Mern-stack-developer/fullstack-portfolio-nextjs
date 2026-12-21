import { Award, Calendar, GraduationCap, MapPin } from "lucide-react";
import type { EducationData } from "@/types/portfolio";

export default function EducationCard({ edu }: { edu: EducationData }) {
    return (
        <article className="h-full p-5 sm:p-6 rounded-3xl bg-white border border-slate-200/80 shadow-[0_4px_20px_-8px_rgba(15,23,42,0.06)] hover:border-amber-200 hover:-translate-y-0.5 transition duration-300 flex items-start gap-4">
            <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-600 border border-amber-100 flex items-center justify-center shrink-0">
                <GraduationCap className="w-5 h-5" />
            </div>

            <div className="space-y-1.5 min-w-0">
                <h3 className="text-base sm:text-lg font-bold text-slate-900">
                    {edu.degree}
                </h3>
                <p className="text-sm font-semibold text-indigo-600">
                    {edu.institution}
                </p>

                <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 pt-1 text-xs text-slate-500">
                    <span className="inline-flex items-center gap-1.5 font-medium">
                        <Calendar className="w-3.5 h-3.5 text-slate-400" />
                        {edu.startYear} — {edu.endYear}
                    </span>

                    {edu.location && (
                        <span className="inline-flex items-center gap-1.5">
                            <MapPin className="w-3.5 h-3.5 text-slate-400" />
                            {edu.location}
                        </span>
                    )}

                    {edu.score && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-700 border border-emerald-100 font-semibold">
                            <Award className="w-3.5 h-3.5" />
                            {edu.score}
                        </span>
                    )}
                </div>
            </div>
        </article>
    );
}