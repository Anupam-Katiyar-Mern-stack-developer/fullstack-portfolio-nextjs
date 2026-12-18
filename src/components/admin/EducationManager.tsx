"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
    GraduationCap,
    Plus,
    Trash2,
    Pencil,
    MapPin,
    Calendar,
    Award,
    CheckCircle2,
    AlertCircle,
    Loader2,
    Save,
    X,
} from "lucide-react";
import { gqlRequest } from "@/lib/graphqlClient";
import type { EducationData } from "@/types/portfolio";

const EDUCATION_FIELDS = `
  id
  degree
  institution
  location
  startYear
  endYear
  score
  order
`;

const CREATE_EDUCATION_MUTATION = `
  mutation CreateEducation($input: EducationInput!) {
    createEducation(input: $input) {
      ${EDUCATION_FIELDS}
    }
  }
`;

const UPDATE_EDUCATION_MUTATION = `
  mutation UpdateEducation($id: ID!, $input: EducationInput!) {
    updateEducation(id: $id, input: $input) {
      ${EDUCATION_FIELDS}
    }
  }
`;

const DELETE_EDUCATION_MUTATION = `
  mutation DeleteEducation($id: ID!) {
    deleteEducation(id: $id)
  }
`;

interface FormState {
    degree: string;
    institution: string;
    location: string;
    startYear: string;
    endYear: string;
    score: string;
    order: string;
}

function getEmptyForm(nextOrder: number): FormState {
    return {
        degree: "",
        institution: "",
        location: "",
        startYear: "",
        endYear: "",
        score: "",
        order: String(nextOrder),
    };
}

function sortByOrder(list: EducationData[]): EducationData[] {
    return [...list].sort((a, b) => a.order - b.order);
}

export default function EducationManager({
    initialEducations,
}: {
    initialEducations: EducationData[];
}) {
    const router = useRouter();
    const formRef = useRef<HTMLFormElement>(null);

    const [educations, setEducations] = useState<EducationData[]>(
        sortByOrder(initialEducations)
    );
    const [editingId, setEditingId] = useState<string | null>(null);
    const [form, setForm] = useState<FormState>(() =>
        getEmptyForm(initialEducations.length)
    );
    const [saving, setSaving] = useState(false);
    const [deletingId, setDeletingId] = useState<string | null>(null);
    const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
    const [status, setStatus] = useState<{
        type: "success" | "error";
        msg: string;
    } | null>(null);

    const isEditing = editingId !== null;

    function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
        const { name, value } = e.target;
        setForm((prev) => ({ ...prev, [name]: value }));
    }

    function handleStartEdit(edu: EducationData) {
        setEditingId(edu.id);
        setConfirmDeleteId(null);
        setStatus(null);
        setForm({
            degree: edu.degree,
            institution: edu.institution,
            location: edu.location ?? "",
            startYear: edu.startYear,
            endYear: edu.endYear,
            score: edu.score ?? "",
            order: String(edu.order),
        });
        formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }

    function handleCancelEdit() {
        setEditingId(null);
        setStatus(null);
        setForm(getEmptyForm(educations.length));
    }

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        setStatus(null);

        const degree = form.degree.trim();
        const institution = form.institution.trim();
        const startYear = form.startYear.trim();
        const endYear = form.endYear.trim();

        if (!degree || !institution || !startYear || !endYear) {
            setStatus({
                type: "error",
                msg: "Degree, institution, start year, aur end year zaroori hain.",
            });
            return;
        }

        const parsedOrder = Number.parseInt(form.order, 10);
        const input = {
            degree,
            institution,
            location: form.location.trim() || null,
            startYear,
            endYear,
            score: form.score.trim() || null,
            order: Number.isNaN(parsedOrder) ? 0 : Math.max(0, parsedOrder),
        };

        setSaving(true);

        try {
            if (isEditing && editingId) {
                const data = await gqlRequest<{ updateEducation: EducationData }>(
                    UPDATE_EDUCATION_MUTATION,
                    { id: editingId, input }
                );
                const updatedList = sortByOrder(
                    educations.map((item) =>
                        item.id === editingId ? data.updateEducation : item
                    )
                );
                setEducations(updatedList);
                setEditingId(null);
                setForm(getEmptyForm(updatedList.length));
                setStatus({
                    type: "success",
                    msg: "Education entry updated & live portfolio refreshed!",
                });
            } else {
                const data = await gqlRequest<{ createEducation: EducationData }>(
                    CREATE_EDUCATION_MUTATION,
                    { input }
                );
                const updatedList = sortByOrder([...educations, data.createEducation]);
                setEducations(updatedList);
                setForm(getEmptyForm(updatedList.length));
                setStatus({
                    type: "success",
                    msg: "New education added successfully!",
                });
            }

            router.refresh();
        } catch (err: unknown) {
            setStatus({
                type: "error",
                msg: err instanceof Error ? err.message : "Failed to save education",
            });
        } finally {
            setSaving(false);
        }
    }

    async function handleDelete(id: string) {
        setDeletingId(id);
        setStatus(null);

        try {
            await gqlRequest<{ deleteEducation: boolean }>(
                DELETE_EDUCATION_MUTATION,
                { id }
            );
            const remaining = educations.filter((item) => item.id !== id);
            setEducations(remaining);
            setConfirmDeleteId(null);

            if (editingId === id) {
                setEditingId(null);
                setForm(getEmptyForm(remaining.length));
            }

            setStatus({ type: "success", msg: "Education entry deleted." });
            router.refresh();
        } catch (err: unknown) {
            setStatus({
                type: "error",
                msg: err instanceof Error ? err.message : "Failed to delete education",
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

            {/* Add / Edit Education Form */}
            <form
                ref={formRef}
                onSubmit={handleSubmit}
                className={`${cardClass} space-y-5 scroll-mt-6`}
            >
                <div className="flex items-center justify-between gap-3">
                    <div>
                        <h2 className="text-base font-bold text-slate-900">
                            {isEditing ? "Edit Education" : "Add New Education"}
                        </h2>
                        <p className="text-xs text-slate-500 mt-0.5">
                            Apni degree, college/university, years aur CGPA/percentage add karo — Order 0 sabse upar dikhega.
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
                    <div className="md:col-span-2">
                        <label className={labelClass}>Degree / Qualification *</label>
                        <input
                            name="degree"
                            required
                            value={form.degree}
                            onChange={handleChange}
                            placeholder="e.g. Master of Computer Applications (MCA)"
                            className={inputClass}
                        />
                    </div>

                    <div>
                        <label className={labelClass}>Institution / University *</label>
                        <input
                            name="institution"
                            required
                            value={form.institution}
                            onChange={handleChange}
                            placeholder="e.g. Jagran Institute of Management (AKTU)"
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

                    <div>
                        <label className={labelClass}>Start Year *</label>
                        <input
                            name="startYear"
                            required
                            value={form.startYear}
                            onChange={handleChange}
                            placeholder="e.g. 2026"
                            className={inputClass}
                        />
                    </div>

                    <div>
                        <label className={labelClass}>End Year *</label>
                        <input
                            name="endYear"
                            required
                            value={form.endYear}
                            onChange={handleChange}
                            placeholder="e.g. 2028 (Pursuing)"
                            className={inputClass}
                        />
                    </div>

                    <div>
                        <label className={labelClass}>Score / CGPA / Percentage</label>
                        <input
                            name="score"
                            value={form.score}
                            onChange={handleChange}
                            placeholder="e.g. 8.4 CGPA or 82%"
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
                                ? "Update Education"
                                : "Add Education"}
                    </button>
                </div>
            </form>

            {/* Saved Education Cards */}
            <div className="space-y-4">
                <div className="flex items-center justify-between">
                    <h2 className="text-base font-bold text-slate-900">
                        Saved Education ({educations.length})
                    </h2>
                    <span className="text-xs text-slate-400">
                        Sorted by Display Order (low to high)
                    </span>
                </div>

                {educations.length === 0 ? (
                    <div className={`${cardClass} text-center py-12 space-y-2`}>
                        <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center mx-auto">
                            <GraduationCap className="w-6 h-6" />
                        </div>
                        <h3 className="text-base font-bold text-slate-900">
                            Abhi koi education add nahi hui
                        </h3>
                        <p className="text-sm text-slate-500">
                            Upar wale form se apni degree add kar — yahan clean card banke dikhega.
                        </p>
                    </div>
                ) : (
                    <div className="space-y-4">
                        {educations.map((edu) => (
                            <div
                                key={edu.id}
                                className={`${cardClass} transition ${editingId === edu.id
                                        ? "border-indigo-300 ring-2 ring-indigo-500/10"
                                        : "hover:border-slate-300"
                                    }`}
                            >
                                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                                    <div className="flex items-start gap-4">
                                        <div className="w-11 h-11 rounded-xl bg-amber-50 text-amber-600 border border-amber-100 flex items-center justify-center shrink-0 mt-0.5">
                                            <GraduationCap className="w-5 h-5" />
                                        </div>

                                        <div className="space-y-1.5">
                                            <div className="flex items-center gap-2 flex-wrap">
                                                <h3 className="text-base font-bold text-slate-900">
                                                    {edu.degree}
                                                </h3>
                                                <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-500 text-[11px] font-semibold">
                                                    Order #{edu.order}
                                                </span>
                                            </div>

                                            <p className="text-sm font-semibold text-indigo-600">
                                                {edu.institution}
                                            </p>

                                            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500">
                                                <span className="inline-flex items-center gap-1">
                                                    <Calendar className="w-3.5 h-3.5" />
                                                    {edu.startYear} — {edu.endYear}
                                                </span>

                                                {edu.location && (
                                                    <span className="inline-flex items-center gap-1">
                                                        <MapPin className="w-3.5 h-3.5" />
                                                        {edu.location}
                                                    </span>
                                                )}

                                                {edu.score && (
                                                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-700 border border-emerald-100 font-semibold">
                                                        <Award className="w-3.5 h-3.5" />
                                                        {edu.score}
                                                    </span>
                                                )}
                                            </div>
                                        </div>
                                    </div>

                                    {/* Actions */}
                                    <div className="flex items-center gap-2 shrink-0">
                                        <button
                                            type="button"
                                            onClick={() => handleStartEdit(edu)}
                                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 text-slate-700 text-xs font-semibold hover:bg-indigo-50 hover:text-indigo-700 transition cursor-pointer"
                                        >
                                            <Pencil className="w-3.5 h-3.5" />
                                            Edit
                                        </button>

                                        {confirmDeleteId === edu.id ? (
                                            <div className="flex items-center gap-1.5">
                                                <button
                                                    type="button"
                                                    disabled={deletingId === edu.id}
                                                    onClick={() => handleDelete(edu.id)}
                                                    className="px-3 py-1.5 rounded-xl bg-rose-600 text-white text-xs font-semibold hover:bg-rose-700 transition disabled:opacity-50 cursor-pointer"
                                                >
                                                    {deletingId === edu.id ? "Deleting..." : "Confirm"}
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
                                                onClick={() => setConfirmDeleteId(edu.id)}
                                                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-rose-600 hover:bg-rose-50 text-xs font-semibold transition cursor-pointer"
                                            >
                                                <Trash2 className="w-3.5 h-3.5" />
                                                Delete
                                            </button>
                                        )}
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