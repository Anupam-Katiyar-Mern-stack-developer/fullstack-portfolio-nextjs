"use client";

import { motion } from "framer-motion";
import { ArrowRight, Download, Sparkles } from "lucide-react";
import type { ProfileData } from "@/types/portfolio";
import SocialLinks from "./SocialLinks";

const container = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.09, delayChildren: 0.1 },
  },
};

const item = {
  hidden: { opacity: 0, y: 18 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] as const },
  },
};

export default function HeroContent({ profile }: { profile: ProfileData }) {
  return (
    <motion.div
      variants={container}
      initial="hidden"
      animate="show"
      className="space-y-6 text-center lg:text-left"
    >
      <motion.div
        variants={item}
        className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-indigo-50 border border-indigo-100 text-indigo-700 text-xs font-semibold tracking-wide"
      >
        <Sparkles className="w-3.5 h-3.5" />
        {profile.headline}
      </motion.div>

      <motion.h1
        variants={item}
        className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-slate-900 leading-[1.08]"
      >
        Hi, I&apos;m{" "}
        <span className="bg-gradient-to-r from-indigo-600 via-violet-600 to-sky-600 bg-clip-text text-transparent">
          {profile.fullName}
        </span>
      </motion.h1>

      {/* Repeating scale-x 0 -> 100 animation */}
      <motion.div
        variants={item}
        className="max-w-xl mx-auto lg:mx-0 space-y-2.5"
      >
        <motion.p
          initial={{ scaleX: 0, opacity: 0 }}
          animate={{ scaleX: [0, 1, 1, 0], opacity: [0, 1, 1, 0] }}
          transition={{
            duration: 4.5,
            times: [0, 0.25, 0.82, 1],
            repeat: Infinity,
            ease: "easeInOut",
          }}
          className="origin-center lg:origin-left text-base sm:text-lg text-slate-600 leading-relaxed"
        >
          {profile.subHeadline}
        </motion.p>

        {/* Synced thin accent underline */}
        <motion.div
          aria-hidden="true"
          initial={{ scaleX: 0, opacity: 0 }}
          animate={{ scaleX: [0, 1, 1, 0], opacity: [0, 1, 1, 0] }}
          transition={{
            duration: 4.5,
            times: [0, 0.25, 0.82, 1],
            repeat: Infinity,
            ease: "easeInOut",
          }}
          className="origin-center lg:origin-left h-[2px] w-24 mx-auto lg:mx-0 rounded-full bg-gradient-to-r from-indigo-500 via-violet-500 to-sky-400"
        />
      </motion.div>

      <motion.div
        variants={item}
        className="flex flex-wrap items-center justify-center lg:justify-start gap-3 pt-1"
      >
        <a
          href="#projects"
          className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700 hover:-translate-y-0.5 transition shadow-md shadow-indigo-600/20"
        >
          View Projects
          <ArrowRight className="w-4 h-4" />
        </a>

        <a
          href="#contact"
          className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-white text-slate-800 border border-slate-200 text-sm font-semibold hover:border-indigo-300 hover:text-indigo-700 hover:-translate-y-0.5 transition shadow-sm"
        >
          Contact Me
        </a>

        {profile.resumeUrl && (
          <a
            href={profile.resumeUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 px-4 py-3 rounded-xl text-slate-600 text-sm font-semibold hover:text-indigo-600 hover:bg-indigo-50/70 transition"
          >
            <Download className="w-4 h-4" />
            Resume
          </a>
        )}
      </motion.div>

      <motion.div
        variants={item}
        className="flex justify-center lg:justify-start"
      >
        <SocialLinks
          email={profile.email}
          githubUrl={profile.githubUrl}
          linkedinUrl={profile.linkedinUrl}
          twitterUrl={profile.twitterUrl}
        />
      </motion.div>
    </motion.div>
  );
}