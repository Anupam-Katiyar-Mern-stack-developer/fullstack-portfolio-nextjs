import { FileText, Mail, MapPin } from "lucide-react";
import type { ProfileData } from "@/types/portfolio";
import MotionReveal from "./MotionReveal";
import SectionHeading from "./SectionHeading";
import SocialLinks from "./SocialLinks";
import ContactForm from "./ContactForm";

export default function ContactSection({ profile }: { profile: ProfileData }) {
  return (
    <section id="contact" className="py-16 lg:py-24 scroll-mt-20">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-10">
        <MotionReveal>
          <SectionHeading
            eyebrow="Contact"
            title="Let's build something together."
            subtitle="Koi role, freelance project, ya collaboration ka idea ho toh message chhod do."
          />
        </MotionReveal>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left: Direct Contact Details */}
          <MotionReveal delay={0.08} className="lg:col-span-5">
            <div className="p-6 sm:p-8 rounded-3xl bg-gradient-to-br from-indigo-50/80 via-white to-sky-50/70 border border-slate-200/80 shadow-[0_4px_20px_-8px_rgba(15,23,42,0.06)] space-y-6">
              <div className="space-y-2">
                <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white border border-emerald-200 text-emerald-700 text-xs font-semibold">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                  Available for opportunities
                </span>
                <p className="text-sm text-slate-600 leading-relaxed pt-1">
                  Direct email bhej sakte ho ya bagal wala form fill kar do — message seedha mere inbox aur dashboard me aa jayega.
                </p>
              </div>

              <div className="space-y-3 pt-2 border-t border-slate-200/70 text-sm">
                <a
                  href={`mailto:${profile.email}`}
                  className="flex items-center gap-3 text-slate-700 hover:text-indigo-600 transition group"
                >
                  <span className="w-9 h-9 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-indigo-600 shrink-0 group-hover:border-indigo-200">
                    <Mail className="w-4 h-4" />
                  </span>
                  <span className="truncate font-medium">{profile.email}</span>
                </a>

                {profile.location && (
                  <div className="flex items-center gap-3 text-slate-600">
                    <span className="w-9 h-9 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-indigo-600 shrink-0">
                      <MapPin className="w-4 h-4" />
                    </span>
                    <span>{profile.location}</span>
                  </div>
                )}

                {profile.resumeUrl && (
                  <a
                    href={profile.resumeUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-3 text-slate-700 hover:text-indigo-600 transition group"
                  >
                    <span className="w-9 h-9 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-indigo-600 shrink-0 group-hover:border-indigo-200">
                      <FileText className="w-4 h-4" />
                    </span>
                    <span className="font-medium">Download Resume (PDF)</span>
                  </a>
                )}
              </div>

              <div className="pt-2 border-t border-slate-200/70">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
                  Connect Online
                </p>
                <SocialLinks
                  email={profile.email}
                  githubUrl={profile.githubUrl}
                  linkedinUrl={profile.linkedinUrl}
                  twitterUrl={profile.twitterUrl}
                />
              </div>
            </div>
          </MotionReveal>

          {/* Right: GraphQL Contact Form */}
          <MotionReveal delay={0.14} className="lg:col-span-7">
            <ContactForm />
          </MotionReveal>
        </div>
      </div>
    </section>
  );
}