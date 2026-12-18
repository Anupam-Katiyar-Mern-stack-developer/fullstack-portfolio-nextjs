"use client";

import { useState } from "react";
import Image from "next/image";
import {
    Upload,
    FileText,
    User,
    Loader2,
    X,
    ExternalLink,
} from "lucide-react";

const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5 MB

interface MediaUploadFieldProps {
    label: string;
    type: "image" | "pdf";
    folder: "profile" | "projects" | "resume";
    value: string;
    onChange: (url: string) => void;
    onError: (msg: string) => void;
    onUploadingChange?: (loading: boolean) => void;
}

export default function MediaUploadField({
    label,
    type,
    folder,
    value,
    onChange,
    onError,
    onUploadingChange,
}: MediaUploadFieldProps) {
    const [uploading, setUploading] = useState(false);

    const accept =
        type === "image"
            ? "image/jpeg,image/png,image/webp,image/avif"
            : "application/pdf";

    async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
        const file = e.target.files?.[0];
        e.target.value = ""; // same file dubara select karne pe bhi trigger ho
        if (!file) return;

        if (file.size > MAX_FILE_SIZE) {
            onError("File size must be under 5 MB.");
            return;
        }

        setUploading(true);
        onUploadingChange?.(true);
        onError("");

        try {
            const formData = new FormData();
            formData.append("file", file);
            formData.append("folder", folder);

            const res = await fetch("/api/upload", {
                method: "POST",
                body: formData,
            });

            const data = await res.json();
            if (!res.ok) {
                throw new Error(data.error || "Upload failed");
            }

            onChange(data.url as string);
        } catch (err: unknown) {
            const message =
                err instanceof Error ? err.message : "File upload failed";
            onError(message);
        } finally {
            setUploading(false);
            onUploadingChange?.(false);
        }
    }

    return (
        <div className="space-y-2.5">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                {label}
            </p>

            <div className="flex flex-wrap items-center gap-4">
                {type === "image" ? (
                    value ? (
                        <div className="relative group">
                            <Image
                                src={value}
                                alt={label}
                                width={68}
                                height={68}
                                unoptimized
                                className="w-[68px] h-[68px] rounded-2xl object-cover border border-slate-200 bg-slate-50"
                            />
                            <button
                                type="button"
                                onClick={() => onChange("")}
                                title="Remove photo"
                                className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-white border border-slate-200 text-slate-500 hover:text-rose-600 hover:border-rose-200 shadow-sm flex items-center justify-center transition cursor-pointer"
                            >
                                <X className="w-3.5 h-3.5" />
                            </button>
                        </div>
                    ) : (
                        <div className="w-[68px] h-[68px] rounded-2xl bg-slate-100 border border-dashed border-slate-300 flex items-center justify-center text-slate-400">
                            <User className="w-6 h-6" />
                        </div>
                    )
                ) : (
                    <div className="w-11 h-11 rounded-xl bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-500">
                        <FileText className="w-5 h-5" />
                    </div>
                )}

                <div className="space-y-1.5">
                    <div className="flex items-center gap-3">
                        <label
                            className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition cursor-pointer ${uploading
                                    ? "bg-slate-100 text-slate-400 pointer-events-none"
                                    : "bg-indigo-50 text-indigo-700 hover:bg-indigo-100"
                                }`}
                        >
                            {uploading ? (
                                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            ) : (
                                <Upload className="w-3.5 h-3.5" />
                            )}
                            {uploading
                                ? "Uploading..."
                                : value
                                    ? type === "image"
                                        ? "Change Photo"
                                        : "Replace PDF"
                                    : type === "image"
                                        ? "Upload Photo"
                                        : "Upload PDF"}
                            <input
                                type="file"
                                accept={accept}
                                className="hidden"
                                disabled={uploading}
                                onChange={handleFileChange}
                            />
                        </label>

                        {type === "pdf" && value && (
                            <>
                                <a
                                    href={value}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:underline"
                                >
                                    View PDF
                                    <ExternalLink className="w-3 h-3" />
                                </a>
                                <button
                                    type="button"
                                    onClick={() => onChange("")}
                                    title="Remove PDF"
                                    className="text-slate-400 hover:text-rose-600 transition cursor-pointer"
                                >
                                    <X className="w-4 h-4" />
                                </button>
                            </>
                        )}
                    </div>

                    <p className="text-[11px] text-slate-400">
                        {type === "image"
                            ? "JPG, PNG, WEBP, AVIF — Max 5 MB"
                            : "PDF format only — Max 5 MB"}
                    </p>
                </div>
            </div>
        </div>
    );
}