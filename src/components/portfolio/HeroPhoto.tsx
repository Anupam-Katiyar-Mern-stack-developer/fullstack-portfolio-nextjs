"use client";

import Image from "next/image";
import { motion } from "framer-motion";
import { MapPin } from "lucide-react";

interface HeroPhotoProps {
  name: string;
  avatarUrl: string | null;
  location: string | null;
}

export default function HeroPhoto({
  name,
  avatarUrl,
  location,
}: HeroPhotoProps) {
  const initials = name
    .split(" ")
    .map((part) => part.charAt(0))
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9, x: -24 }}
      animate={{ opacity: 1, scale: 1, x: 0 }}
      transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
      className="relative mx-auto w-[280px] h-[280px] sm:w-[340px] sm:h-[340px] flex items-center justify-center"
    >
      {/* Soft ambient gradient glow */}
      <div
        aria-hidden="true"
        className="absolute inset-4 rounded-full bg-gradient-to-tr from-indigo-300/60 via-violet-200/60 to-sky-200/60 blur-2xl -z-10"
      />

      {/* Slowly rotating dashed orbit ring + small orbiting dot */}
      <motion.div
        aria-hidden="true"
        animate={{ rotate: 360 }}
        transition={{ duration: 22, repeat: Infinity, ease: "linear" }}
        className="absolute inset-0 rounded-full border border-dashed border-indigo-300/80"
      >
        <span className="absolute -top-1.5 left-1/2 -translate-x-1/2 w-3 h-3 rounded-full bg-indigo-500 ring-4 ring-white shadow-sm" />
      </motion.div>

      {/* Outer gradient border ring */}
      <div className="relative w-[88%] h-[88%] rounded-full p-2 bg-gradient-to-br from-indigo-500 via-violet-500 to-sky-400 shadow-[0_24px_55px_-18px_rgba(79,70,229,0.32)]">
        {/* Crisp white studio bezel */}
        <div className="relative w-full h-full rounded-full p-1.5 bg-white">
          {/* Circular photo container */}
          <div className="relative w-full h-full rounded-full overflow-hidden bg-gradient-to-br from-indigo-50 via-white to-sky-50">
            {avatarUrl ? (
              <Image
                src={avatarUrl}
                alt={name}
                fill
                priority
                unoptimized
                className="object-cover object-top"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-5xl font-bold text-indigo-600/80 tracking-tight">
                {initials || "AK"}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Floating chip: Open to Work */}
      <motion.div
        animate={{ y: [0, -6, 0] }}
        transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
        className="absolute top-3 -right-1 sm:right-0 px-3.5 py-2 rounded-full bg-white/95 backdrop-blur-sm border border-slate-200/80 shadow-lg flex items-center gap-2"
      >
        <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
        <span className="text-xs font-semibold text-slate-800 whitespace-nowrap">
          Open to Work
        </span>
      </motion.div>

      {/* Floating chip: Location */}
      {location && (
        <motion.div
          animate={{ y: [0, 6, 0] }}
          transition={{
            duration: 4.5,
            repeat: Infinity,
            ease: "easeInOut",
            delay: 0.4,
          }}
          className="absolute bottom-3 -left-1 sm:left-0 px-3.5 py-2 rounded-full bg-white/95 backdrop-blur-sm border border-slate-200/80 shadow-lg flex items-center gap-1.5"
        >
          <MapPin className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
          <span className="text-xs font-semibold text-slate-800 whitespace-nowrap">
            {location}
          </span>
        </motion.div>
      )}
    </motion.div>
  );
}