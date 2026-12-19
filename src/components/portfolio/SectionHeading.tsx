interface SectionHeadingProps {
    eyebrow: string;
    title: string;
    subtitle?: string;
}

export default function SectionHeading({
    eyebrow,
    title,
    subtitle,
}: SectionHeadingProps) {
    return (
        <div className="space-y-2 max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-indigo-600">
                {eyebrow}
            </p>
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900">
                {title}
            </h2>
            {subtitle && (
                <p className="text-sm sm:text-base text-slate-600 leading-relaxed pt-1">
                    {subtitle}
                </p>
            )}
        </div>
    );
}