"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Save, CheckCircle2, AlertCircle, Globe, Loader2 } from "lucide-react";
import { gqlRequest } from "@/lib/graphqlClient";
import type { ProfileData } from "@/types/portfolio";
import MediaUploadField from "./MediaUploadField";

const UPSERT_PROFILE_MUTATION = `
  mutation UpsertProfile($input: ProfileInput!) {
    upsertProfile(input: $input) {
      id
      fullName
      headline
    }
  }
`;

export default function ProfileForm({
  initialData,
}: {
  initialData: ProfileData | null;
}) {
  const router = useRouter();
  const isEditing = Boolean(initialData?.id);

  const [form, setForm] = useState({
    fullName: initialData?.fullName ?? "",
    headline: initialData?.headline ?? "",
    subHeadline: initialData?.subHeadline ?? "",
    bio: initialData?.bio ?? "",
    avatarUrl: initialData?.avatarUrl ?? "",
    resumeUrl: initialData?.resumeUrl ?? "",
    location: initialData?.location ?? "",
    email: initialData?.email ?? "",
    skillsText: initialData?.skills?.join(", ") ?? "",
    githubUrl: initialData?.githubUrl ?? "",
    linkedinUrl: initialData?.linkedinUrl ?? "",
    twitterUrl: initialData?.twitterUrl ?? "",
  });

  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [uploadingResume, setUploadingResume] = useState(false);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState<{
    type: "success" | "error";
    msg: string;
  } | null>(null);

  const parsedSkills = form.skillsText
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

  function handleChange(
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  }

  function handleUploadError(msg: string) {
    if (!msg) {
      setStatus(null);
      return;
    }
    setStatus({ type: "error", msg });
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setStatus(null);

    try {
      await gqlRequest(UPSERT_PROFILE_MUTATION, {
        input: {
          fullName: form.fullName.trim(),
          headline: form.headline.trim(),
          subHeadline: form.subHeadline.trim(),
          bio: form.bio.trim(),
          avatarUrl: form.avatarUrl.trim() || null,
          resumeUrl: form.resumeUrl.trim() || null,
          location: form.location.trim() || null,
          email: form.email.trim(),
          skills: parsedSkills,
          githubUrl: form.githubUrl.trim() || null,
          linkedinUrl: form.linkedinUrl.trim() || null,
          twitterUrl: form.twitterUrl.trim() || null,
        },
      });

      setStatus({
        type: "success",
        msg: isEditing
          ? "Profile updated & Home Page SEO refreshed!"
          : "Profile created & saved to database!",
      });
      router.refresh();
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "Failed to save profile";
      setStatus({ type: "error", msg: message });
    } finally {
      setSaving(false);
    }
  }

  const inputClass =
    "w-full px-3.5 py-2.5 rounded-xl bg-slate-50/70 border border-slate-200 text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 outline-none text-sm transition";
  const labelClass =
    "block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5";
  const cardClass =
    "p-6 rounded-2xl bg-white border border-slate-200/80 shadow-[0_2px_12px_-4px_rgba(15,23,42,0.05)] space-y-5";

  const seoTitle = form.fullName.trim()
    ? `${form.fullName.trim()} — ${form.headline.trim() || "Developer Portfolio"}`
    : "Your Name — Full-Stack Developer";
  const seoDesc =
    form.subHeadline.trim() ||
    "Short tagline jo Google search aur LinkedIn/WhatsApp link preview me dikhegi.";

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {status && (
        <div
          className={`p-4 rounded-xl text-sm font-medium flex items-center gap-2.5 border ${
            status.type === "success"
              ? "bg-emerald-50 border-emerald-200 text-emerald-700"
              : "bg-rose-50 border-rose-200 text-rose-600"
          }`}
        >
          {status.type === "success" ? (
            <CheckCircle2 className="w-4 h-4 shrink-0" />
          ) : (
            <AlertCircle className="w-4 h-4 shrink-0" />
          )}
          {status.msg}
        </div>
      )}

      {/* Card 1: Hero & About */}
      <div className={cardClass}>
        <div>
          <h2 className="text-base font-bold text-slate-900">
            Hero & About Details
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Ye details tere Home Page ke Hero, About section aur SEO metadata me use hongi.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className={labelClass}>Full Name *</label>
            <input
              name="fullName"
              required
              value={form.fullName}
              onChange={handleChange}
              placeholder="e.g. Anupam Katiyar"
              className={inputClass}
            />
          </div>

          <div>
            <label className={labelClass}>Public Email *</label>
            <input
              name="email"
              type="email"
              required
              value={form.email}
              onChange={handleChange}
              placeholder="you@example.com"
              className={inputClass}
            />
          </div>

          <div>
            <label className={labelClass}>Headline (Role) *</label>
            <input
              name="headline"
              required
              value={form.headline}
              onChange={handleChange}
              placeholder="e.g. Full-Stack & Next.js Developer"
              className={inputClass}
            />
          </div>

          <div>
            <label className={labelClass}>Location</label>
            <input
              name="location"
              value={form.location}
              onChange={handleChange}
              placeholder="e.g. Kanpur, India"
              className={inputClass}
            />
          </div>
        </div>

        <div>
          <label className={labelClass}>Sub-Headline (Hero & Meta Description) *</label>
          <input
            name="subHeadline"
            required
            value={form.subHeadline}
            onChange={handleChange}
            placeholder="Building fast, scalable web apps with Next.js, TypeScript, GraphQL & PostgreSQL."
            className={inputClass}
          />
        </div>

        <div>
          <label className={labelClass}>About Me (Bio) *</label>
          <textarea
            name="bio"
            required
            rows={5}
            value={form.bio}
            onChange={handleChange}
            placeholder="Apni journey, core stack, strengths aur kis tarah ke projects pasand hain wo likh..."
            className={inputClass}
          />
        </div>

        <div>
          <label className={labelClass}>Skills (Comma Separated)</label>
          <input
            name="skillsText"
            value={form.skillsText}
            onChange={handleChange}
            placeholder="Next.js, React, TypeScript, GraphQL, PostgreSQL, Prisma, Tailwind CSS"
            className={inputClass}
          />
          {parsedSkills.length > 0 && (
            <div className="flex flex-wrap gap-2 mt-3">
              {parsedSkills.map((skill, idx) => (
                <span
                  key={`${skill}-${idx}`}
                  className="px-2.5 py-1 rounded-lg bg-indigo-50 text-indigo-700 text-xs font-medium border border-indigo-100"
                >
                  {skill}
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Live Google SEO Snippet Preview */}
        <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80 space-y-1">
          <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            <Globe className="w-3.5 h-3.5" />
            Live Google Search Preview
          </div>
          <p className="text-sm font-semibold text-indigo-700 truncate pt-1">
            {seoTitle}
          </p>
          <p className="text-xs text-slate-600 line-clamp-2">{seoDesc}</p>
        </div>
      </div>

      {/* Card 2: Supabase Media */}
      <div className={cardClass}>
        <div>
          <h2 className="text-base font-bold text-slate-900">
            Profile Photo & Resume
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Files seedha tere Supabase bucket me upload hokar live CDN URL save karengi.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <MediaUploadField
            label="Profile Photo (Avatar)"
            type="image"
            folder="profile"
            value={form.avatarUrl}
            onChange={(url) => setForm((prev) => ({ ...prev, avatarUrl: url }))}
            onError={handleUploadError}
            onUploadingChange={setUploadingAvatar}
          />

          <MediaUploadField
            label="Resume (PDF)"
            type="pdf"
            folder="resume"
            value={form.resumeUrl}
            onChange={(url) => setForm((prev) => ({ ...prev, resumeUrl: url }))}
            onError={handleUploadError}
            onUploadingChange={setUploadingResume}
          />
        </div>
      </div>

      {/* Card 3: Social Links */}
      <div className={cardClass}>
        <div>
          <h2 className="text-base font-bold text-slate-900">Social Links</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Ye links Contact section aur Google Person Schema (`sameAs`) me add honge.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className={labelClass}>GitHub URL</label>
            <input
              name="githubUrl"
              type="url"
              value={form.githubUrl}
              onChange={handleChange}
              placeholder="https://github.com/..."
              className={inputClass}
            />
          </div>

          <div>
            <label className={labelClass}>LinkedIn URL</label>
            <input
              name="linkedinUrl"
              type="url"
              value={form.linkedinUrl}
              onChange={handleChange}
              placeholder="https://linkedin.com/in/..."
              className={inputClass}
            />
          </div>

          <div>
            <label className={labelClass}>Twitter / X URL</label>
            <input
              name="twitterUrl"
              type="url"
              value={form.twitterUrl}
              onChange={handleChange}
              placeholder="https://x.com/..."
              className={inputClass}
            />
          </div>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <button
          type="submit"
          disabled={saving || uploadingAvatar || uploadingResume}
          className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700 active:scale-[0.99] transition shadow-sm shadow-indigo-600/20 disabled:opacity-50 cursor-pointer"
        >
          {saving ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <Save className="w-4 h-4" />
          )}
          {saving
            ? "Saving..."
            : isEditing
            ? "Update Profile"
            : "Create Profile"}
        </button>

        {(uploadingAvatar || uploadingResume) && (
          <span className="text-xs text-slate-500">
            Wait, file upload complete hone do...
          </span>
        )}
      </div>
    </form>
  );
}