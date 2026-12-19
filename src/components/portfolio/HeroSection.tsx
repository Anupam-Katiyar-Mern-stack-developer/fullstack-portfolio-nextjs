import type { ProfileData } from "@/types/portfolio";
import HeroPhoto from "./HeroPhoto";
import HeroContent from "./HeroContent";

export default function HeroSection({ profile }: { profile: ProfileData }) {
  return (
    <section className="relative pt-12 pb-20 md:pt-16 lg:pt-20 lg:pb-28">
      {/* Soft ambient background glows */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 right-1/4 w-[420px] h-[420px] rounded-full bg-indigo-100/60 blur-3xl -z-10"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 left-1/4 w-[360px] h-[360px] rounded-full bg-sky-100/50 blur-3xl -z-10"
      />

      <div className="max-w-6xl mx-auto px-4 sm:px-6 grid grid-cols-1 md:grid-cols-12 gap-10 md:gap-8 lg:gap-14 items-center">
        {/* LEFT SIDE: Content (Cols 1-7) */}
        <div className="order-2 md:order-1 md:col-span-7 md:col-start-1">
          <HeroContent profile={profile} />
        </div>

        {/* RIGHT SIDE: Circular Photo (Cols 8-12) */}
        <div className="order-1 md:order-2 md:col-span-5 md:col-start-8 flex justify-center md:justify-end">
          <HeroPhoto
            name={profile.fullName}
            avatarUrl={profile.avatarUrl}
            location={profile.location}
          />
        </div>
      </div>
    </section>
  );
}