import { ArrowUpRight, Mail } from "lucide-react";

interface SocialLinksProps {
    email: string;
    githubUrl: string | null;
    linkedinUrl: string | null;
    twitterUrl: string | null;
}

export default function SocialLinks({
    email,
    githubUrl,
    linkedinUrl,
    twitterUrl,
}: SocialLinksProps) {
    const socials = [
        { label: "GitHub", href: githubUrl },
        { label: "LinkedIn", href: linkedinUrl },
        { label: "X / Twitter", href: twitterUrl },
    ].filter((item): item is { label: string; href: string } => Boolean(item.href));

    return (
        <div className="flex flex-wrap items-center gap-2.5 pt-2">
            {socials.map((item) => (
                <a
                    key={item.label}
                    href={item.href}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-full bg-white border border-slate-200 text-xs font-semibold text-slate-700 hover:border-indigo-300 hover:text-indigo-700 hover:-translate-y-0.5 transition shadow-sm"
                >
                    {item.label}
                    <ArrowUpRight className="w-3.5 h-3.5 text-slate-400" />
                </a>
            ))}

            <a
                href={`mailto:${email}`}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white border border-slate-200 text-xs font-semibold text-slate-700 hover:border-indigo-300 hover:text-indigo-700 hover:-translate-y-0.5 transition shadow-sm"
            >
                <Mail className="w-3.5 h-3.5 text-slate-400" />
                Email
            </a>
        </div>
    );
}