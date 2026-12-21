"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import {
  Save,
  CheckCircle2,
  AlertCircle,
  Globe,
  Loader2,
  Upload,
  User,
  FileText,
  X,
  ExternalLink,
} from "lucide-react";
import { gqlRequest } from "@/lib/graphqlClient";
import type { ProfileData } from "@/types/portfolio";

const UPSERT_PROFILE_MUTATION = `
  mutation UpsertProfile($input: ProfileInput!) {
    upsertProfile(input: $input) {
      id
      fullName
      headline
      avatarUrl
      resumeUrl
    }
  }
`;

interface UpsertProfileResponse {
  upsertProfile: {
    id: string;
    fullName: string;
    headline: string;
    avatarUrl: string | null;
    resumeUrl: string | null;
  };
}

function isValidHttpUrl(value: string): boolean {
  return /^https?:\/\/.+/.test(value.trim());
}

export default function ProfileForm({
  initialData,
}: {
  initialData: ProfileData | null;
}) {
  const router = useRouter();
  const [profileId, setProfileId] = useState<string | null>(
    initialData?.id ?? null
  );
  const isEditing = Boolean(profileId);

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

  const [uploadingField, setUploadingField] = useState<
    "avatarUrl" | "resumeUrl" | null
  >(null);
  const [deletingField, setDeletingField] = useState<
    "avatarUrl" | "resumeUrl" | null
  >(null);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState<{
    type: "success" | "error";
    msg: string;
  } | null>(null);

  const isUploading = uploadingField !== null;
  const uploadingAvatar = uploadingField === "avatarUrl";
  const uploadingResume = uploadingField === "resumeUrl";

  const isDeleting = deletingField !== null;
  const deletingAvatar = deletingField === "avatarUrl";
  const deletingResume = deletingField === "resumeUrl";

  const isBusy = saving || isUploading || isDeleting;

  const parsedSkills = form.skillsText
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

  function handleChange(
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  }

  async function handleFileUpload(
    e: React.ChangeEvent<HTMLInputElement>,
    field: "avatarUrl" | "resumeUrl",
    folder: "profile" | "resume"
  ) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      setStatus({ type: "error", msg: "File 5 MB se chhoti honi chahiye." });
      return;
    }

    setUploadingField(field);
    setStatus(null);

    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("folder", folder);

      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
        credentials: "include",
      });

      const rawText = await res.text();
      let data: Record<string, unknown> | null = null;
      try {
        data = rawText
          ? (JSON.parse(rawText) as Record<string, unknown>)
          : null;
      } catch {
        data = null;
      }

      if (!res.ok) {
        const errMsg =
          typeof data?.error === "string"
            ? data.error
            : `Upload failed (status ${res.status})`;
        throw new Error(errMsg);
      }

      const nested =
        data && typeof data.data === "object" && data.data !== null
          ? (data.data as Record<string, unknown>)
          : null;

      const uploadedUrl = [
        data?.url,
        data?.publicUrl,
        data?.fileUrl,
        data?.imageUrl,
        data?.secure_url,
        nested?.url,
        nested?.publicUrl,
      ].find(
        (val): val is string =>
          typeof val === "string" && val.trim().length > 0
      );

      if (!uploadedUrl) {
        const keys = data ? Object.keys(data).join(", ") : "empty response";
        throw new Error(
          `Upload hua par URL key nahi mili (server response keys: ${keys})`
        );
      }

      setForm((prev) => ({ ...prev, [field]: uploadedUrl.trim() }));
      setStatus({
        type: "success",
        msg: `${
          field === "avatarUrl" ? "Photo" : "Resume PDF"
        } Supabase me upload ho gayi! Ab DB me save karne ke liye neeche ${
          isEditing ? "Update Profile" : "Create Profile"
        } dabao.`,
      });
    } catch (err: unknown) {
      setStatus({
        type: "error",
        msg: err instanceof Error ? err.message : "File upload failed",
      });
    } finally {
      setUploadingField(null);
    }
  }

  async function handleRemoveFile(field: "avatarUrl" | "resumeUrl") {
    const currentUrl = form[field].trim();
    if (!currentUrl) return;

    const label = field === "avatarUrl" ? "Photo" : "Resume PDF";
    setDeletingField(field);
    setStatus(null);

    try {
      const params = new URLSearchParams({
        field,
        url: currentUrl,
      });
      if (profileId) {
        params.set("profileId", profileId);
      }

      const res = await fetch(`/api/upload?${params.toString()}`, {
        method: "DELETE",
        credentials: "include",
      });

      const rawText = await res.text();
      let data: {
        success?: boolean;
        dbCleared?: boolean;
        storageDeleted?: boolean;
        warning?: string | null;
        error?: string;
      } | null = null;

      try {
        data = rawText ? JSON.parse(rawText) : null;
      } catch {
        data = null;
      }

      if (!res.ok) {
        throw new Error(
          data?.error || rawText || `${label} delete fail hua (HTTP ${res.status})`
        );
      }

      // Server se OK milne par UI field clear karo
      setForm((prev) => ({ ...prev, [field]: "" }));

      if (data?.warning) {
        setStatus({ type: "error", msg: data.warning });
      } else if (data?.storageDeleted && data?.dbCleared) {
        setStatus({
          type: "success",
          msg: `${label} DB aur Supabase bucket dono se delete ho gayi!`,
        });
      } else if (data?.storageDeleted) {
        setStatus({
          type: "success",
          msg: `${label} Supabase bucket se delete ho gayi!`,
        });
      } else if (data?.dbCleared) {
        setStatus({
          type: "success",
          msg: `${label} DB se clear ho gayi!`,
        });
      } else {
        setStatus({
          type: "success",
          msg: `${label} remove ho gayi!`,
        });
      }

      router.refresh();
    } catch (err: unknown) {
      setStatus({
        type: "error",
        msg: err instanceof Error ? err.message : `${label} delete failed`,
      });
    } finally {
      setDeletingField(null);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setStatus(null);

    const sentAvatarUrl = form.avatarUrl.trim() || null;
    const sentResumeUrl = form.resumeUrl.trim() || null;

    const input = {
      fullName: form.fullName.trim(),
      headline: form.headline.trim(),
      subHeadline: form.subHeadline.trim(),
      bio: form.bio.trim(),
      avatarUrl: sentAvatarUrl,
      resumeUrl: sentResumeUrl,
      location: form.location.trim() || null,
      email: form.email.trim(),
      skills: parsedSkills,
      githubUrl: form.githubUrl.trim() || null,
      linkedinUrl: form.linkedinUrl.trim() || null,
      twitterUrl: form.twitterUrl.trim() || null,
    };

    try {
      const data = await gqlRequest<UpsertProfileResponse>(
        UPSERT_PROFILE_MUTATION,
        { input }
      );
      const saved = data?.upsertProfile;

      if (saved?.id) {
        setProfileId(saved.id);
      }

      setForm((prev) => ({
        ...prev,
        avatarUrl: saved?.avatarUrl ?? "",
        resumeUrl: saved?.resumeUrl ?? "",
      }));

      if (
        (sentAvatarUrl && !saved?.avatarUrl) ||
        (sentResumeUrl && !saved?.resumeUrl)
      ) {
        setStatus({
          type: "error",
          msg: "URL form se bheja gaya tha, par DB se null wapas aaya. src/graphql/resolvers.ts ka upsertProfile aur typeDefs.ts check karo.",
        });
        return;
      }

      setStatus({
        type: "success",
        msg: isEditing
          ? "Profile updated & DB me URL save ho gaya!"
          : "Profile created & DB me save ho gaya!",
      });
      router.refresh();
    } catch (err: unknown) {
      setStatus({
        type: "error",
        msg: err instanceof Error ? err.message : "Failed to save profile",
      });
    } finally {
      setSaving(false);
    }
  }

  const inputClass =
    "w-full px-3.5 py-2.5 rounded-xl bg-slate-50/70 border border-slate-200 text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 outline-none text-sm transition";
  const labelClass =
    "block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5";
  const cardClass =
    "p-4 sm:p-6 rounded-2xl bg-white border border-slate-200/80 shadow-[0_2px_12px_-4px_rgba(15,23,42,0.05)] space-y-5";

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
          <label className={labelClass}>
            Sub-Headline (Hero & Meta Description) *
          </label>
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
            Upload karte hi URL box me aa jayega — save karne ke liye Update dabao. Cancel (×) dabane par DB aur Supabase dono se delete hoga.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Avatar Upload */}
          <div className="space-y-3">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Profile Photo (Avatar)
            </p>

            <div className="flex flex-wrap items-center gap-4">
              {isValidHttpUrl(form.avatarUrl) ? (
                <div className="relative">
                  <Image
                    src={form.avatarUrl.trim()}
                    alt="Profile preview"
                    width={68}
                    height={68}
                    unoptimized
                    className="w-[68px] h-[68px] rounded-2xl object-cover border border-slate-200 bg-slate-50"
                  />
                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => handleRemoveFile("avatarUrl")}
                    title="Delete photo from DB & Supabase"
                    className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-white border border-slate-200 text-slate-500 hover:text-rose-600 hover:border-rose-200 shadow-sm flex items-center justify-center transition cursor-pointer disabled:opacity-50"
                  >
                    {deletingAvatar ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <X className="w-3.5 h-3.5" />
                    )}
                  </button>
                </div>
              ) : (
                <div className="w-[68px] h-[68px] rounded-2xl bg-slate-100 border border-dashed border-slate-300 flex items-center justify-center text-slate-400">
                  <User className="w-6 h-6" />
                </div>
              )}

              <div className="space-y-1.5">
                <label
                  className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition cursor-pointer ${
                    isBusy
                      ? "bg-slate-100 text-slate-400 pointer-events-none"
                      : "bg-indigo-50 text-indigo-700 hover:bg-indigo-100"
                  }`}
                >
                  {uploadingAvatar ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Upload className="w-3.5 h-3.5" />
                  )}
                  {uploadingAvatar
                    ? "Uploading..."
                    : form.avatarUrl
                    ? "Change Photo"
                    : "Upload Photo"}
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/avif"
                    className="hidden"
                    disabled={isBusy}
                    onChange={(e) => handleFileUpload(e, "avatarUrl", "profile")}
                  />
                </label>
                <p className="text-[11px] text-slate-400">
                  JPG, PNG, WEBP, AVIF — Max 5 MB
                </p>
              </div>
            </div>

            <input
              name="avatarUrl"
              type="url"
              value={form.avatarUrl}
              onChange={handleChange}
              placeholder="Supabase photo URL yahan dikhega (ya paste karo)"
              className={`${inputClass} text-xs font-mono`}
            />
          </div>

          {/* Resume PDF Upload */}
          <div className="space-y-3">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Resume (PDF)
            </p>

            <div className="flex flex-wrap items-center gap-4">
              <div className="w-[68px] h-[68px] rounded-2xl bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-500">
                <FileText className="w-6 h-6" />
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center gap-3 flex-wrap">
                  <label
                    className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition cursor-pointer ${
                      isBusy
                        ? "bg-slate-100 text-slate-400 pointer-events-none"
                        : "bg-indigo-50 text-indigo-700 hover:bg-indigo-100"
                    }`}
                  >
                    {uploadingResume ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Upload className="w-3.5 h-3.5" />
                    )}
                    {uploadingResume
                      ? "Uploading..."
                      : form.resumeUrl
                      ? "Replace PDF"
                      : "Upload PDF"}
                    <input
                      type="file"
                      accept="application/pdf"
                      className="hidden"
                      disabled={isBusy}
                      onChange={(e) => handleFileUpload(e, "resumeUrl", "resume")}
                    />
                  </label>

                  {isValidHttpUrl(form.resumeUrl) && (
                    <>
                      <a
                        href={form.resumeUrl.trim()}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:underline"
                      >
                        View
                        <ExternalLink className="w-3 h-3" />
                      </a>
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => handleRemoveFile("resumeUrl")}
                        title="Delete PDF from DB & Supabase"
                        className="text-slate-400 hover:text-rose-600 transition cursor-pointer disabled:opacity-50"
                      >
                        {deletingResume ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          <X className="w-4 h-4" />
                        )}
                      </button>
                    </>
                  )}
                </div>
                <p className="text-[11px] text-slate-400">
                  PDF format only — Max 5 MB
                </p>
              </div>
            </div>

            <input
              name="resumeUrl"
              type="url"
              value={form.resumeUrl}
              onChange={handleChange}
              placeholder="Supabase PDF URL yahan dikhega (ya paste karo)"
              className={`${inputClass} text-xs font-mono`}
            />
          </div>
        </div>
      </div>

      {/* Card 3: Social Links */}
      <div className={cardClass}>
        <div>
          <h2 className="text-base font-bold text-slate-900">Social Links</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Ye links Contact section aur Google Person Schema (sameAs) me add honge.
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

      <div className="flex flex-wrap items-center gap-3">
        <button
          type="submit"
          disabled={isBusy}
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

        {isUploading && (
          <span className="text-xs text-slate-500">
            Wait, file upload complete hone do...
          </span>
        )}
        {isDeleting && (
          <span className="text-xs text-slate-500">
            Wait, file DB aur Supabase se delete ho rahi hai...
          </span>
        )}
      </div>
    </form>
  );
}