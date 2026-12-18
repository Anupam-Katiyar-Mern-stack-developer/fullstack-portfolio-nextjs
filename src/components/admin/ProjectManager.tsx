"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import {
  FolderKanban,
  Plus,
  Trash2,
  Pencil,
  ExternalLink,
  Code2,
  Star,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Save,
  X,
} from "lucide-react";
import { gqlRequest } from "@/lib/graphqlClient";
import type { ProjectData } from "@/types/portfolio";
import MediaUploadField from "./MediaUploadField";

const PROJECT_FIELDS = `
  id
  title
  slug
  summary
  imageUrl
  liveUrl
  githubUrl
  techStack
  featured
  order
`;

const CREATE_PROJECT_MUTATION = `
  mutation CreateProject($input: ProjectInput!) {
    createProject(input: $input) {
      ${PROJECT_FIELDS}
    }
  }
`;

const UPDATE_PROJECT_MUTATION = `
  mutation UpdateProject($id: ID!, $input: ProjectInput!) {
    updateProject(id: $id, input: $input) {
      ${PROJECT_FIELDS}
    }
  }
`;

const DELETE_PROJECT_MUTATION = `
  mutation DeleteProject($id: ID!) {
    deleteProject(id: $id)
  }
`;

interface FormState {
  title: string;
  slug: string;
  summary: string;
  imageUrl: string;
  liveUrl: string;
  githubUrl: string;
  techStackText: string;
  featured: boolean;
  order: string;
}

function getEmptyForm(nextOrder: number): FormState {
  return {
    title: "",
    slug: "",
    summary: "",
    imageUrl: "",
    liveUrl: "",
    githubUrl: "",
    techStackText: "",
    featured: false,
    order: String(nextOrder),
  };
}

function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

function parseTags(text: string): string[] {
  return text
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
}

function sortByOrder(list: ProjectData[]): ProjectData[] {
  return [...list].sort((a, b) => a.order - b.order);
}

export default function ProjectManager({
  initialProjects,
}: {
  initialProjects: ProjectData[];
}) {
  const router = useRouter();
  const formRef = useRef<HTMLFormElement>(null);

  const [projects, setProjects] = useState<ProjectData[]>(
    sortByOrder(initialProjects)
  );
  const [editingId, setEditingId] = useState<string | null>(null);
  const [slugManuallyEdited, setSlugManuallyEdited] = useState(false);
  const [form, setForm] = useState<FormState>(() =>
    getEmptyForm(initialProjects.length)
  );
  const [uploadingImage, setUploadingImage] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [status, setStatus] = useState<{
    type: "success" | "error";
    msg: string;
  } | null>(null);

  const isEditing = editingId !== null;
  const parsedTechStack = parseTags(form.techStackText);

  function handleTitleChange(e: React.ChangeEvent<HTMLInputElement>) {
    const title = e.target.value;
    setForm((prev) => ({
      ...prev,
      title,
      slug: !isEditing && !slugManuallyEdited ? slugify(title) : prev.slug,
    }));
  }

  function handleSlugChange(e: React.ChangeEvent<HTMLInputElement>) {
    setSlugManuallyEdited(true);
    setForm((prev) => ({ ...prev, slug: e.target.value }));
  }

  function handleChange(
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  function handleUploadError(msg: string) {
    if (!msg) {
      setStatus(null);
      return;
    }
    setStatus({ type: "error", msg });
  }

  function handleStartEdit(project: ProjectData) {
    setEditingId(project.id);
    setSlugManuallyEdited(true);
    setConfirmDeleteId(null);
    setStatus(null);
    setForm({
      title: project.title,
      slug: project.slug,
      summary: project.summary,
      imageUrl: project.imageUrl ?? "",
      liveUrl: project.liveUrl ?? "",
      githubUrl: project.githubUrl ?? "",
      techStackText: project.techStack.join(", "),
      featured: project.featured,
      order: String(project.order),
    });
    formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function handleCancelEdit() {
    setEditingId(null);
    setSlugManuallyEdited(false);
    setStatus(null);
    setForm(getEmptyForm(projects.length));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setStatus(null);

    const finalSlug = slugify(form.slug || form.title);
    if (!finalSlug) {
      setStatus({
        type: "error",
        msg: "Valid project title ya slug daalo (letters/numbers).",
      });
      return;
    }

    const parsedOrder = Number.parseInt(form.order, 10);
    const input = {
      title: form.title.trim(),
      slug: finalSlug,
      summary: form.summary.trim(),
      imageUrl: form.imageUrl.trim() || null,
      liveUrl: form.liveUrl.trim() || null,
      githubUrl: form.githubUrl.trim() || null,
      techStack: parsedTechStack,
      featured: form.featured,
      order: Number.isNaN(parsedOrder) ? 0 : parsedOrder,
    };

    setSaving(true);

    try {
      if (isEditing && editingId) {
        const data = await gqlRequest<{ updateProject: ProjectData }>(
          UPDATE_PROJECT_MUTATION,
          { id: editingId, input }
        );
        const updatedList = sortByOrder(
          projects.map((item) =>
            item.id === editingId ? data.updateProject : item
          )
        );
        setProjects(updatedList);
        setEditingId(null);
        setSlugManuallyEdited(false);
        setForm(getEmptyForm(updatedList.length));
        setStatus({
          type: "success",
          msg: "Project updated & live portfolio refreshed!",
        });
      } else {
        const data = await gqlRequest<{ createProject: ProjectData }>(
          CREATE_PROJECT_MUTATION,
          { input }
        );
        const updatedList = sortByOrder([...projects, data.createProject]);
        setProjects(updatedList);
        setSlugManuallyEdited(false);
        setForm(getEmptyForm(updatedList.length));
        setStatus({
          type: "success",
          msg: "New project added successfully!",
        });
      }

      router.refresh();
    } catch (err: unknown) {
      setStatus({
        type: "error",
        msg: err instanceof Error ? err.message : "Failed to save project",
      });
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: string) {
    setDeletingId(id);
    setStatus(null);

    try {
      await gqlRequest<{ deleteProject: boolean }>(DELETE_PROJECT_MUTATION, {
        id,
      });
      const remaining = projects.filter((item) => item.id !== id);
      setProjects(remaining);
      setConfirmDeleteId(null);

      if (editingId === id) {
        setEditingId(null);
        setSlugManuallyEdited(false);
        setForm(getEmptyForm(remaining.length));
      }

      setStatus({ type: "success", msg: "Project deleted." });
      router.refresh();
    } catch (err: unknown) {
      setStatus({
        type: "error",
        msg: err instanceof Error ? err.message : "Failed to delete project",
      });
    } finally {
      setDeletingId(null);
    }
  }

  const inputClass =
    "w-full px-3.5 py-2.5 rounded-xl bg-slate-50/70 border border-slate-200 text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 outline-none text-sm transition";
  const labelClass =
    "block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5";
  const cardClass =
    "p-6 rounded-2xl bg-white border border-slate-200/80 shadow-[0_2px_12px_-4px_rgba(15,23,42,0.05)]";

  return (
    <div className="space-y-8">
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

      {/* Add / Edit Project Form */}
      <form
        ref={formRef}
        onSubmit={handleSubmit}
        className={`${cardClass} space-y-5 scroll-mt-6`}
      >
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-slate-900">
              {isEditing ? "Edit Project" : "Add New Project"}
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Thumbnail Supabase bucket me upload hoga — Order 0 wala project sabse pehle dikhega.
            </p>
          </div>

          {isEditing && (
            <button
              type="button"
              onClick={handleCancelEdit}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 text-slate-600 text-xs font-semibold hover:bg-slate-200 transition cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
              Cancel Edit
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className={labelClass}>Project Title *</label>
            <input
              name="title"
              required
              value={form.title}
              onChange={handleTitleChange}
              placeholder="e.g. Foodie System"
              className={inputClass}
            />
          </div>

          <div>
            <label className={labelClass}>Slug (Unique ID) *</label>
            <input
              name="slug"
              required
              value={form.slug}
              onChange={handleSlugChange}
              placeholder="e.g. foodie-system"
              className={inputClass}
            />
          </div>
        </div>

        <div>
          <label className={labelClass}>Summary / Description *</label>
          <textarea
            name="summary"
            required
            rows={3}
            value={form.summary}
            onChange={handleChange}
            placeholder="Project kya solve karta hai, main features aur tera role short me likho..."
            className={inputClass}
          />
        </div>

        {/* Reusable Supabase Image Uploader */}
        <div className="p-4 rounded-xl bg-slate-50/70 border border-slate-200/80">
          <MediaUploadField
            label="Project Thumbnail (Cover Image)"
            type="image"
            folder="projects"
            value={form.imageUrl}
            onChange={(url) => setForm((prev) => ({ ...prev, imageUrl: url }))}
            onError={handleUploadError}
            onUploadingChange={setUploadingImage}
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className={labelClass}>Live Demo URL</label>
            <input
              name="liveUrl"
              type="url"
              value={form.liveUrl}
              onChange={handleChange}
              placeholder="https://foodie-system.vercel.app"
              className={inputClass}
            />
          </div>

          <div>
            <label className={labelClass}>GitHub Repo URL</label>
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
            <label className={labelClass}>Display Order</label>
            <input
              name="order"
              type="number"
              min={0}
              value={form.order}
              onChange={handleChange}
              placeholder="0"
              className={inputClass}
            />
          </div>
        </div>

        <div>
          <label className={labelClass}>Tech Stack (Comma Separated)</label>
          <input
            name="techStackText"
            value={form.techStackText}
            onChange={handleChange}
            placeholder="React, TypeScript, TailwindCSS, PostgreSQL, Prisma"
            className={inputClass}
          />
          {parsedTechStack.length > 0 && (
            <div className="flex flex-wrap gap-2 mt-3">
              {parsedTechStack.map((tech, idx) => (
                <span
                  key={`${tech}-${idx}`}
                  className="px-2.5 py-1 rounded-lg bg-indigo-50 text-indigo-700 text-xs font-medium border border-indigo-100"
                >
                  {tech}
                </span>
              ))}
            </div>
          )}
        </div>

        <label className="inline-flex items-center gap-2.5 text-sm font-medium text-slate-700 cursor-pointer select-none w-fit">
          <input
            type="checkbox"
            checked={form.featured}
            onChange={(e) =>
              setForm((prev) => ({ ...prev, featured: e.target.checked }))
            }
            className="w-4 h-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 cursor-pointer"
          />
          Mark as Featured Project (Home Page pe highlight hoga)
        </label>

        <div className="flex items-center gap-3 pt-1">
          <button
            type="submit"
            disabled={saving || uploadingImage}
            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700 active:scale-[0.99] transition shadow-sm shadow-indigo-600/20 disabled:opacity-50 cursor-pointer"
          >
            {saving ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : isEditing ? (
              <Save className="w-4 h-4" />
            ) : (
              <Plus className="w-4 h-4" />
            )}
            {saving
              ? isEditing
                ? "Updating..."
                : "Adding..."
              : isEditing
              ? "Update Project"
              : "Add Project"}
          </button>

          {uploadingImage && (
            <span className="text-xs text-slate-500">
              Wait, thumbnail upload complete hone do...
            </span>
          )}
        </div>
      </form>

      {/* Saved Projects Grid */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-slate-900">
            Saved Projects ({projects.length})
          </h2>
          <span className="text-xs text-slate-400">
            Sorted by Display Order (low to high)
          </span>
        </div>

        {projects.length === 0 ? (
          <div className={`${cardClass} text-center py-12 space-y-2`}>
            <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center mx-auto">
              <FolderKanban className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-slate-900">
              Abhi koi project add nahi hua
            </h3>
            <p className="text-sm text-slate-500">
              Upar wale form se apna pehla project thumbnail aur links ke saath add kar.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {projects.map((project) => (
              <div
                key={project.id}
                className={`rounded-2xl bg-white border shadow-[0_2px_12px_-4px_rgba(15,23,42,0.05)] overflow-hidden flex flex-col transition ${
                  editingId === project.id
                    ? "border-indigo-300 ring-2 ring-indigo-500/10"
                    : "border-slate-200/80 hover:border-slate-300"
                }`}
              >
                {/* Thumbnail */}
                <div className="relative h-44 bg-slate-100 border-b border-slate-100 flex items-center justify-center overflow-hidden">
                  {project.imageUrl ? (
                    <Image
                      src={project.imageUrl}
                      alt={project.title}
                      fill
                      unoptimized
                      className="object-cover"
                    />
                  ) : (
                    <FolderKanban className="w-10 h-10 text-slate-300" />
                  )}

                  <div className="absolute top-3 left-3 flex items-center gap-1.5">
                    {project.featured && (
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-50/95 text-amber-700 border border-amber-200 text-[11px] font-semibold backdrop-blur-sm">
                        <Star className="w-3 h-3 fill-amber-500 text-amber-500" />
                        Featured
                      </span>
                    )}
                    <span className="px-2 py-1 rounded-full bg-white/90 text-slate-600 border border-slate-200/80 text-[11px] font-semibold backdrop-blur-sm">
                      Order #{project.order}
                    </span>
                  </div>
                </div>

                {/* Body */}
                <div className="p-5 flex-1 flex flex-col gap-4">
                  <div className="space-y-1">
                    <h3 className="text-base font-bold text-slate-900">
                      {project.title}
                    </h3>
                    <p className="text-[11px] font-mono text-slate-400">
                      /{project.slug}
                    </p>
                    <p className="text-sm text-slate-600 line-clamp-2 pt-1">
                      {project.summary}
                    </p>
                  </div>

                  {project.techStack.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {project.techStack.map((tech, idx) => (
                        <span
                          key={`${project.id}-tech-${idx}`}
                          className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 text-[11px] font-medium"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>
                  )}

                  {/* Links + Actions */}
                  <div className="mt-auto pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-3">
                      {project.liveUrl && (
                        <a
                          href={project.liveUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:underline"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                          Live
                        </a>
                      )}
                      {project.githubUrl && (
                        <a
                          href={project.githubUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 text-xs font-semibold text-slate-600 hover:text-slate-900 hover:underline"
                        >
                          <Code2 className="w-3.5 h-3.5" />
                          Code
                        </a>
                      )}
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleStartEdit(project)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-100 text-slate-700 text-xs font-semibold hover:bg-indigo-50 hover:text-indigo-700 transition cursor-pointer"
                      >
                        <Pencil className="w-3 h-3" />
                        Edit
                      </button>

                      {confirmDeleteId === project.id ? (
                        <>
                          <button
                            type="button"
                            disabled={deletingId === project.id}
                            onClick={() => handleDelete(project.id)}
                            className="px-2.5 py-1.5 rounded-lg bg-rose-600 text-white text-xs font-semibold hover:bg-rose-700 transition disabled:opacity-50 cursor-pointer"
                          >
                            {deletingId === project.id ? "..." : "Confirm"}
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            className="px-2.5 py-1.5 rounded-lg bg-slate-100 text-slate-600 text-xs font-semibold hover:bg-slate-200 transition cursor-pointer"
                          >
                            Cancel
                          </button>
                        </>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(project.id)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-rose-600 hover:bg-rose-50 text-xs font-semibold transition cursor-pointer"
                        >
                          <Trash2 className="w-3 h-3" />
                          Delete
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}