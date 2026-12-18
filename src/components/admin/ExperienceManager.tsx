"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
    Briefcase,
    Plus,
    Trash2,
    Pencil,
    MapPin,
    Calendar,
    CheckCircle2,
    AlertCircle,
    Loader2,
    Save,
    X,
} from "lucide-react";
import { gqlRequest } from "@/lib/graphqlClient";
import type { ExperienceData } from "@/types/portfolio";

const EXPERIENCE_FIELDS = `
  id
  role
  company
  location
  startDate
  endDate
  isCurrent
  description
  techStack
  order
`;

const CREATE_EXPERIENCE_MUTATION = `
  mutation CreateExperience($input: ExperienceInput!) {
    createExperience(input: $input) {
      ${EXPERIENCE_FIELDS}
    }
  }
`;

const UPDATE_EXPERIENCE_MUTATION = `
  mutation UpdateExperience($id: ID!, $input: ExperienceInput!) {
    updateExperience(id: $id, input: $input) {
      ${EXPERIENCE_FIELDS}
    }
  }
`;

const DELETE_EXPERIENCE_MUTATION = `
  mutation DeleteExperience($id: ID!) {
    deleteExperience(id: $id)
  }
`;

interface FormState {
    role: string;
    company: string;
    location: string;
    startDate: string;
    endDate: string;
    isCurrent: boolean;
    descriptionText: string;
    techStackText: string;
    order: string;
}

function getEmptyForm(nextOrder: number): FormState {
    return {
        role: "",
        company: "",
        location: "",
        startDate: "",
        endDate: "",
        isCurrent: false,
        descriptionText: "",
        techStackText: "",
        order: String(nextOrder),
    };
}

function parseBullets(text: string): string[] {
    return text
        .split("\n")
        .map((line) => line.replace(/^[-•*]\s+/, "").trim())
        .filter(Boolean);
}

function parseTags(text: string): string[] {
    return text
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean);
}

function sortByOrder(list: ExperienceData[]): ExperienceData[] {
    return [...list].sort((a, b) => a.order - b.order);
}

export default function ExperienceManager({
    initialExperiences,
}: {
    initialExperiences: ExperienceData[];
}) {
    const router = useRouter();
    const formRef = useRef<HTMLFormElement>(null);

    const [experiences, setExperiences] = useState<ExperienceData[]>(
        sortByOrder(initialExperiences)
    );
    const [editingId, setEditingId] = useState<string | null>(null);
    const [form, setForm] = useState<FormState>(() =>
        getEmptyForm(initialExperiences.length)
    );
    const [saving, setSaving] = useState(false);
    const [deletingId, setDeletingId] = useState<string | null>(null);
    const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
    const [status, setStatus] = useState<{
        type: "success" | "error";
        msg: string;
    } | null>(null);

    const isEditing = editingId !== null;
    const parsedBullets = parseBullets(form.descriptionText);
    const parsedTechStack = parseTags(form.techStackText);

    function handleChange(
        e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
    ) {
        const { name, value } = e.target;
        setForm((prev) => ({ ...prev, [name]: value }));
    }

    function handleToggleCurrent(e: React.ChangeEvent<HTMLInputElement>) {
        const checked = e.target.checked;
        setForm((prev) => ({
            ...prev,
            isCurrent: checked,
            endDate: checked ? "" : prev.endDate,
        }));
    }

    function handleStartEdit(exp: ExperienceData) {
        setEditingId(exp.id);
        setConfirmDeleteId(null);
        setStatus(null);
        setForm({
            role: exp.role,
            company: exp.company,
            location: exp.location ?? "",
            startDate: exp.startDate,
            endDate: exp.endDate ?? "",
            isCurrent: exp.isCurrent,
            descriptionText: exp.description.join("\n"),
            techStackText: exp.techStack.join(", "),
            order: String(exp.order),
        });
        formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }

    function handleCancelEdit() {
        setEditingId(null);
        setStatus(null);
        setForm(getEmptyForm(experiences.length));
    }

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        setStatus(null);

        if (parsedBullets.length === 0) {
            setStatus({
                type: "error",
                msg: "Kam se kam 1 work highlight / bullet point add karo.",
            });
            return;
        }

        const parsedOrder = Number.parseInt(form.order, 10);
        const input = {
            role: form.role.trim(),
            company: form.company.trim(),
            location: form.location.trim() || null,
            startDate: form.startDate.trim(),
            endDate: form.isCurrent ? null : form.endDate.trim() || null,
            isCurrent: form.isCurrent,
            description: parsedBullets,
            techStack: parsedTechStack,
            order: Number.isNaN(parsedOrder) ? 0 : parsedOrder,
        };

        setSaving(true);

        try {
            if (isEditing && editingId) {
                const data = await gqlRequest<{ updateExperience: ExperienceData }>(
                    UPDATE_EXPERIENCE_MUTATION,
                    { id: editingId, input }
                );
                const updatedList = sortByOrder(
                    experiences.map((item) =>
                        item.id === editingId ? data.updateExperience : item
                    )
                );
                setExperiences(updatedList);
                setEditingId(null);
                setForm(getEmptyForm(updatedList.length));
                setStatus({
                    type: "success",
                    msg: "Experience updated & live portfolio refreshed!",
                });
            } else {
                const data = await gqlRequest<{ createExperience: ExperienceData }>(
                    CREATE_EXPERIENCE_MUTATION,
                    { input }
                );
                const updatedList = sortByOrder([
                    ...experiences,
                    data.createExperience,
                ]);
                setExperiences(updatedList);
                setForm(getEmptyForm(updatedList.length));
                setStatus({
                    type: "success",
                    msg: "New experience added successfully!",
                });
            }

            router.refresh();
        } catch (err: unknown) {
            setStatus({
                type: "error",
                msg: err instanceof Error ? err.message : "Failed to save experience",
            });
        } finally {
            setSaving(false);
        }
    }

    async function handleDelete(id: string) {
        setDeletingId(id);
        setStatus(null);

        try {
            await gqlRequest<{ deleteExperience: boolean }>(
                DELETE_EXPERIENCE_MUTATION,
                { id }
            );
            const remaining = experiences.filter((item) => item.id !== id);
            setExperiences(remaining);
            setConfirmDeleteId(null);

            if (editingId === id) {
                setEditingId(null);
                setForm(getEmptyForm(remaining.length));
            }

            setStatus({ type: "success", msg: "Experience deleted." });
            router.refresh();
        } catch (err: unknown) {
            setStatus({
                type: "error",
                msg: err instanceof Error ? err.message : "Failed to delete experience",
            });
        } finally {
            setDeletingId(null);
        }
    }

    const inputClass =
        "w-full px-3.5 py-2.5 rounded-xl bg-slate-50/70 border border-slate-200 text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 outline-none text-sm transition disabled:opacity-60 disabled:cursor-not-allowed";
    const labelClass =
        "block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5";
    const cardClass =
        "p-6 rounded-2xl bg-white border border-slate-200/80 shadow-[0_2px_12px_-4px_rgba(15,23,42,0.05)]";

    return (
        <div className="space-y-8">
            {status && (
                <div
                    className={`p-4 rounded-xl text-sm font-medium flex items-center gap-2.5 border ${status.type === "success"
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

            {/* Add / Edit Form */}
            <form
                ref={formRef}
                onSubmit={handleSubmit}
                className={`${cardClass} space-y-5 scroll-mt-6`}
            >
                <div className="flex items-center justify-between gap-3">
                    <div>
                        <h2 className="text-base font-bold text-slate-900">
                            {isEditing ? "Edit Experience" : "Add New Experience"}
                        </h2>
                        <p className="text-xs text-slate-500 mt-0.5">
                            Apni job, internship, ya freelance role yahan add karo — Display Order 0 sabse upar dikhega.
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
                        <label className={labelClass}>Role / Job Title *</label>
                        <input
                            name="role"
                            required
                            value={form.role}
                            onChange={handleChange}
                            placeholder="e.g. React Developer"
                            className={inputClass}
                        />
                    </div>

                    <div>
                        <label className={labelClass}>Company Name *</label>
                        <input
                            name="company"
                            required
                            value={form.company}
                            onChange={handleChange}
                            placeholder="e.g. Expertsofdeals"
                            className={inputClass}
                        />
                    </div>

                    <div>
                        <label className={labelClass}>Location</label>
                        <input
                            name="location"
                            value={form.location}
                            onChange={handleChange}
                            placeholder="e.g. Kanpur, India / Remote"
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

                    <div>
                        <label className={labelClass}>Start Date *</label>
                        <input
                            name="startDate"
                            required
                            value={form.startDate}
                            onChange={handleChange}
                            placeholder="e.g. Jul 2026"
                            className={inputClass}
                        />
                    </div>

                    <div>
                        <label className={labelClass}>End Date</label>
                        <input
                            name="endDate"
                            disabled={form.isCurrent}
                            value={form.isCurrent ? "" : form.endDate}
                            onChange={handleChange}
                            placeholder={form.isCurrent ? "Present" : "e.g. Dec 2026"}
                            className={inputClass}
                        />
                    </div>
                </div>

                <label className="inline-flex items-center gap-2.5 text-sm font-medium text-slate-700 cursor-pointer select-none w-fit">
                    <input
                        type="checkbox"
                        checked={form.isCurrent}
                        onChange={handleToggleCurrent}
                        className="w-4 h-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 cursor-pointer"
                    />
                    Currently working here (shows as &quot;Present&quot;)
                </label>

                <div>
                    <label className={labelClass}>
                        Work Highlights / Responsibilities * (1 bullet per line)
                    </label>
                    <textarea
                        name="descriptionText"
                        required
                        rows={4}
                        value={form.descriptionText}
                        onChange={handleChange}
                        placeholder={
                            "Built responsive UI components using React.js, TypeScript, and TailwindCSS\nIntegrated Node.js and Express REST APIs with Redux Toolkit\nCollaborated on PostgreSQL and MongoDB schema optimization"
                        }
                        className={inputClass}
                    />
                    {parsedBullets.length > 0 && (
                        <ul className="mt-3 p-3.5 rounded-xl bg-slate-50 border border-slate-200/70 space-y-1.5 text-xs text-slate-600 list-disc list-inside">
                            {parsedBullets.map((line, idx) => (
                                <li key={`${idx}-${line.slice(0, 12)}`}>{line}</li>
                            ))}
                        </ul>
                    )}
                </div>

                <div>
                    <label className={labelClass}>Tech Stack (Comma Separated)</label>
                    <input
                        name="techStackText"
                        value={form.techStackText}
                        onChange={handleChange}
                        placeholder="React.js, TypeScript, TailwindCSS, Node.js, PostgreSQL"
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

                <div className="flex items-center gap-3 pt-1">
                    <button
                        type="submit"
                        disabled={saving}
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
                                ? "Update Experience"
                                : "Add Experience"}
                    </button>
                </div>
            </form>

            {/* Saved Experiences List */}
            <div className="space-y-4">
                <div className="flex items-center justify-between">
                    <h2 className="text-base font-bold text-slate-900">
                        Saved Experiences ({experiences.length})
                    </h2>
                    <span className="text-xs text-slate-400">
                        Sorted by Display Order (low to high)
                    </span>
                </div>

                {experiences.length === 0 ? (
                    <div className={`${cardClass} text-center py-12 space-y-2`}>
                        <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto">
                            <Briefcase className="w-6 h-6" />
                        </div>
                        <h3 className="text-base font-bold text-slate-900">
                            Abhi koi experience add nahi hua
                        </h3>
                        <p className="text-sm text-slate-500">
                            Upar wale form se apni pehli job ya internship add kar — yahan turant card banke dikhega.
                        </p>
                    </div>
                ) : (
                    <div className="space-y-4">
                        {experiences.map((exp) => (
                            <div
                                key={exp.id}
                                className={`${cardClass} space-y-4 transition ${editingId === exp.id
                                        ? "border-indigo-300 ring-2 ring-indigo-500/10"
                                        : "hover:border-slate-300"
                                    }`}
                            >
                                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                                    <div className="space-y-1.5">
                                        <div className="flex items-center gap-2 flex-wrap">
                                            <h3 className="text-base font-bold text-slate-900">
                                                {exp.role}
                                            </h3>
                                            {exp.isCurrent && (
                                                <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[11px] font-semibold">
                                                    Current
                                                </span>
                                            )}
                                            <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-500 text-[11px] font-semibold">
                                                Order #{exp.order}
                                            </span>
                                        </div>

                                        <p className="text-sm font-semibold text-indigo-600">
                                            {exp.company}
                                        </p>

                                        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500">
                                            <span className="inline-flex items-center gap-1">
                                                <Calendar className="w-3.5 h-3.5" />
                                                {exp.startDate} —{" "}
                                                {exp.isCurrent ? "Present" : exp.endDate || "N/A"}
                                            </span>
                                            {exp.location && (
                                                <span className="inline-flex items-center gap-1">
                                                    <MapPin className="w-3.5 h-3.5" />
                                                    {exp.location}
                                                </span>
                                            )}
                                        </div>
                                    </div>

                                    {/* Actions */}
                                    <div className="flex items-center gap-2 shrink-0">
                                        <button
                                            type="button"
                                            onClick={() => handleStartEdit(exp)}
                                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 text-slate-700 text-xs font-semibold hover:bg-indigo-50 hover:text-indigo-700 transition cursor-pointer"
                                        >
                                            <Pencil className="w-3.5 h-3.5" />
                                            Edit
                                        </button>

                                        {confirmDeleteId === exp.id ? (
                                            <div className="flex items-center gap-1.5">
                                                <button
                                                    type="button"
                                                    disabled={deletingId === exp.id}
                                                    onClick={() => handleDelete(exp.id)}
                                                    className="px-3 py-1.5 rounded-xl bg-rose-600 text-white text-xs font-semibold hover:bg-rose-700 transition disabled:opacity-50 cursor-pointer"
                                                >
                                                    {deletingId === exp.id ? "Deleting..." : "Confirm"}
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => setConfirmDeleteId(null)}
                                                    className="px-3 py-1.5 rounded-xl bg-slate-100 text-slate-600 text-xs font-semibold hover:bg-slate-200 transition cursor-pointer"
                                                >
                                                    Cancel
                                                </button>
                                            </div>
                                        ) : (
                                            <button
                                                type="button"
                                                onClick={() => setConfirmDeleteId(exp.id)}
                                                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-rose-600 hover:bg-rose-50 text-xs font-semibold transition cursor-pointer"
                                            >
                                                <Trash2 className="w-3.5 h-3.5" />
                                                Delete
                                            </button>
                                        )}
                                    </div>
                                </div>

                                {exp.description.length > 0 && (
                                    <ul className="space-y-1.5 text-sm text-slate-600 list-disc list-inside leading-relaxed">
                                        {exp.description.map((bullet, idx) => (
                                            <li key={`${exp.id}-bullet-${idx}`}>{bullet}</li>
                                        ))}
                                    </ul>
                                )}

                                {exp.techStack.length > 0 && (
                                    <div className="flex flex-wrap gap-2 pt-1">
                                        {exp.techStack.map((tech, idx) => (
                                            <span
                                                key={`${exp.id}-tech-${idx}`}
                                                className="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 text-xs font-medium"
                                            >
                                                {tech}
                                            </span>
                                        ))}
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}