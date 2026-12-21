"use client";

import { useState } from "react";
import { AlertCircle, CheckCircle2, Loader2, Send } from "lucide-react";
import { gqlRequest } from "@/lib/graphqlClient";

const SEND_CONTACT_MUTATION = `
  mutation SendContactMessage($input: ContactInput!) {
    sendContactMessage(input: $input) {
      id
    }
  }
`;

const MAX_MESSAGE_LENGTH = 3000;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

interface FormState {
    name: string;
    email: string;
    subject: string;
    message: string;
    website: string; // Honeypot field (real users ke liye invisible)
}

const INITIAL_FORM: FormState = {
    name: "",
    email: "",
    subject: "",
    message: "",
    website: "",
};

export default function ContactForm() {
    const [form, setForm] = useState<FormState>(INITIAL_FORM);
    const [sending, setSending] = useState(false);
    const [status, setStatus] = useState<{
        type: "success" | "error";
        msg: string;
    } | null>(null);

    function handleChange(
        e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
    ) {
        const { name, value } = e.target;
        setForm((prev) => ({ ...prev, [name]: value }));
    }

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        setStatus(null);

        // Honeypot check: bot ne hidden field bhara ho toh DB/email call skip karo
        if (form.website.trim().length > 0) {
            setForm(INITIAL_FORM);
            setStatus({
                type: "success",
                msg: "Message mil gaya! Main jaldi reply karunga.",
            });
            return;
        }

        const name = form.name.trim();
        const email = form.email.trim();
        const subject = form.subject.trim() || null;
        const message = form.message.trim();

        if (!name || !email || !message) {
            setStatus({
                type: "error",
                msg: "Name, email, aur message zaroori hain.",
            });
            return;
        }

        if (!EMAIL_REGEX.test(email)) {
            setStatus({
                type: "error",
                msg: "Please ek valid email address daalo.",
            });
            return;
        }

        if (message.length > MAX_MESSAGE_LENGTH) {
            setStatus({
                type: "error",
                msg: `Message ${MAX_MESSAGE_LENGTH} characters se chhota hona chahiye.`,
            });
            return;
        }

        setSending(true);

        try {
            await gqlRequest<{ sendContactMessage: { id: string } }>(
                SEND_CONTACT_MUTATION,
                {
                    input: { name, email, subject, message },
                }
            );

            setForm(INITIAL_FORM);
            setStatus({
                type: "success",
                msg: "Message send ho gaya! Main jaldi aapse connect karunga.",
            });
        } catch (err: unknown) {
            setStatus({
                type: "error",
                msg:
                    err instanceof Error
                        ? err.message
                        : "Message send nahi hua. Thodi der baad try karo.",
            });
        } finally {
            setSending(false);
        }
    }

    const inputClass =
        "w-full px-4 py-2.5 rounded-xl bg-slate-50/70 border border-slate-200 text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 outline-none text-sm transition";
    const labelClass =
        "block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5";

    return (
        <form
            onSubmit={handleSubmit}
            className="relative p-5 sm:p-8 rounded-3xl bg-white border border-slate-200/80 shadow-[0_4px_20px_-8px_rgba(15,23,42,0.06)] space-y-5"
        >
            {/* Hidden Honeypot Field (real user/screen reader ignore karega) */}
            <div
                aria-hidden="true"
                className="absolute -left-[9999px] h-0 w-0 overflow-hidden opacity-0 pointer-events-none"
            >
                <label htmlFor="contact-website">Leave this field empty</label>
                <input
                    id="contact-website"
                    name="website"
                    type="text"
                    tabIndex={-1}
                    autoComplete="off"
                    value={form.website}
                    onChange={handleChange}
                />
            </div>

            {status && (
                <div
                    role="status"
                    className={`p-3.5 rounded-xl text-sm font-medium flex items-center gap-2.5 border ${status.type === "success"
                            ? "bg-emerald-50 border-emerald-200 text-emerald-700"
                            : "bg-rose-50 border-rose-200 text-rose-600"
                        }`}
                >
                    {status.type === "success" ? (
                        <CheckCircle2 className="w-4 h-4 shrink-0" />
                    ) : (
                        <AlertCircle className="w-4 h-4 shrink-0" />
                    )}
                    <span>{status.msg}</span>
                </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                    <label htmlFor="contact-name" className={labelClass}>
                        Name *
                    </label>
                    <input
                        id="contact-name"
                        name="name"
                        type="text"
                        required
                        value={form.name}
                        onChange={handleChange}
                        placeholder="Your name"
                        className={inputClass}
                    />
                </div>

                <div>
                    <label htmlFor="contact-email" className={labelClass}>
                        Email *
                    </label>
                    <input
                        id="contact-email"
                        name="email"
                        type="email"
                        required
                        value={form.email}
                        onChange={handleChange}
                        placeholder="you@example.com"
                        className={inputClass}
                    />
                </div>
            </div>

            <div>
                <label htmlFor="contact-subject" className={labelClass}>
                    Subject
                </label>
                <input
                    id="contact-subject"
                    name="subject"
                    type="text"
                    value={form.subject}
                    onChange={handleChange}
                    placeholder="Freelance project / Job opportunity / Say hi"
                    className={inputClass}
                />
            </div>

            <div>
                <div className="flex items-center justify-between gap-2 mb-1.5">
                    <label
                        htmlFor="contact-message"
                        className="text-xs font-semibold uppercase tracking-wider text-slate-500"
                    >
                        Message *
                    </label>
                    <span className="text-[11px] text-slate-400">
                        {form.message.length}/{MAX_MESSAGE_LENGTH}
                    </span>
                </div>
                <textarea
                    id="contact-message"
                    name="message"
                    required
                    rows={5}
                    maxLength={MAX_MESSAGE_LENGTH}
                    value={form.message}
                    onChange={handleChange}
                    placeholder="Project details, role, ya koi bhi sawal yahan likh do..."
                    className={`${inputClass} resize-y`}
                />
            </div>

            <button
                type="submit"
                disabled={sending}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700 hover:-translate-y-0.5 active:scale-[0.99] transition shadow-md shadow-indigo-600/20 disabled:opacity-50 disabled:hover:translate-y-0 cursor-pointer"
            >
                {sending ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                    <Send className="w-4 h-4" />
                )}
                {sending ? "Sending..." : "Send Message"}
            </button>
        </form>
    );
}