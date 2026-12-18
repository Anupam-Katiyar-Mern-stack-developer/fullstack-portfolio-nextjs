"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Mail,
  MailOpen,
  Trash2,
  Search,
  CheckCircle2,
  Reply,
  Copy,
  Check,
  Inbox,
  Clock,
  Loader2,
  AlertCircle,
} from "lucide-react";
import { gqlRequest } from "@/lib/graphqlClient";

export interface MessageItem {
  id: string;
  name: string;
  email: string;
  subject: string | null;
  message: string;
  isRead: boolean;
  createdAt: string;
  formattedDate: string;
}

const MARK_READ_MUTATION = `
  mutation MarkMessageRead($id: ID!) {
    markMessageRead(id: $id) {
      id
      isRead
    }
  }
`;

const DELETE_MESSAGE_MUTATION = `
  mutation DeleteMessage($id: ID!) {
    deleteMessage(id: $id)
  }
`;

export default function MessagesInbox({
  initialMessages,
}: {
  initialMessages: MessageItem[];
}) {
  const router = useRouter();
  const [messages, setMessages] = useState<MessageItem[]>(initialMessages);
  const [filter, setFilter] = useState<"all" | "unread" | "read">("all");
  const [search, setSearch] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(
    initialMessages[0]?.id ?? null
  );
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [error, setError] = useState("");

  const unreadCount = messages.filter((m) => !m.isRead).length;
  const readCount = messages.length - unreadCount;

  const filtered = messages.filter((msg) => {
    if (filter === "unread" && msg.isRead) return false;
    if (filter === "read" && !msg.isRead) return false;

    const q = search.trim().toLowerCase();
    if (!q) return true;

    return (
      msg.name.toLowerCase().includes(q) ||
      msg.email.toLowerCase().includes(q) ||
      (msg.subject || "").toLowerCase().includes(q) ||
      msg.message.toLowerCase().includes(q)
    );
  });

  const activeMessage =
    filtered.find((m) => m.id === selectedId) ?? filtered[0] ?? null;

  async function handleMarkRead(id: string) {
    setBusyId(id);
    setError("");

    try {
      await gqlRequest(MARK_READ_MUTATION, { id });
      setMessages((prev) =>
        prev.map((m) => (m.id === id ? { ...m, isRead: true } : m))
      );
      router.refresh();
    } catch (err: unknown) {
      setError(
        err instanceof Error ? err.message : "Failed to mark message as read"
      );
    } finally {
      setBusyId(null);
    }
  }

  async function handleDelete(id: string) {
    setBusyId(id);
    setError("");

    try {
      await gqlRequest(DELETE_MESSAGE_MUTATION, { id });
      const remaining = messages.filter((m) => m.id !== id);
      setMessages(remaining);
      setConfirmDeleteId(null);
      if (selectedId === id) {
        setSelectedId(remaining[0]?.id ?? null);
      }
      router.refresh();
    } catch (err: unknown) {
      setError(
        err instanceof Error ? err.message : "Failed to delete message"
      );
    } finally {
      setBusyId(null);
    }
  }

  async function handleCopyEmail(email: string) {
    try {
      await navigator.clipboard.writeText(email);
      setCopiedEmail(true);
      setTimeout(() => setCopiedEmail(false), 1800);
    } catch {
      setError("Could not copy email address.");
    }
  }

  function buildGmailReplyUrl(msg: MessageItem) {
    const params = new URLSearchParams({
      view: "cm",
      fs: "1",
      to: msg.email,
      su: `Re: ${msg.subject || "Your message from my portfolio"}`,
    });
    return `https://mail.google.com/mail/?${params.toString()}`;
  }

  const tabs: { key: "all" | "unread" | "read"; label: string; count: number }[] = [
    { key: "all", label: "All", count: messages.length },
    { key: "unread", label: "Unread", count: unreadCount },
    { key: "read", label: "Read", count: readCount },
  ];

  return (
    <div className="space-y-5">
      {error && (
        <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-600 text-sm font-medium flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          {error}
        </div>
      )}

      {/* Filters & Search */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-white border border-slate-200/80 w-fit">
          {tabs.map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setFilter(tab.key)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                filter === tab.key
                  ? "bg-indigo-600 text-white shadow-sm"
                  : "text-slate-600 hover:bg-slate-100"
              }`}
            >
              {tab.label} ({tab.count})
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name, email or message..."
            className="w-full pl-10 pr-4 py-2 rounded-xl bg-white border border-slate-200 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 outline-none transition"
          />
        </div>
      </div>

      {/* Empty State */}
      {messages.length === 0 ? (
        <div className="p-14 rounded-2xl bg-white border border-slate-200/80 text-center space-y-2">
          <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center mx-auto">
            <Inbox className="w-6 h-6" />
          </div>
          <h3 className="text-base font-bold text-slate-900">
            Abhi koi inquiry nahi aayi
          </h3>
          <p className="text-sm text-slate-500">
            Jaise hi koi portfolio contact form submit karega, wo tere Gmail aur yahan dono jagah dikhega.
          </p>
        </div>
      ) : filtered.length === 0 ? (
        <div className="p-10 rounded-2xl bg-white border border-slate-200/80 text-center text-sm text-slate-500">
          Is filter ya search se koi message match nahi hua.
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Left: Message List */}
          <div className="lg:col-span-5 space-y-2.5">
            {filtered.map((msg) => {
              const isSelected = activeMessage?.id === msg.id;
              return (
                <button
                  key={msg.id}
                  type="button"
                  onClick={() => {
                    setSelectedId(msg.id);
                    setConfirmDeleteId(null);
                  }}
                  className={`w-full text-left p-4 rounded-2xl border transition cursor-pointer ${
                    isSelected
                      ? "bg-indigo-50/60 border-indigo-300 shadow-[0_6px_20px_-8px_rgba(79,70,229,0.2)]"
                      : "bg-white border-slate-200/80 hover:border-slate-300"
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-2 min-w-0">
                      {!msg.isRead ? (
                        <span className="w-2 h-2 rounded-full bg-indigo-600 shrink-0" />
                      ) : (
                        <MailOpen className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      )}
                      <p
                        className={`text-sm truncate ${
                          !msg.isRead
                            ? "font-bold text-slate-900"
                            : "font-semibold text-slate-700"
                        }`}
                      >
                        {msg.name}
                      </p>
                    </div>
                    <span className="text-[11px] text-slate-400 shrink-0">
                      {msg.formattedDate}
                    </span>
                  </div>

                  <p className="text-xs font-medium text-indigo-600 truncate mt-1">
                    {msg.subject || "Portfolio Inquiry"}
                  </p>
                  <p className="text-xs text-slate-500 line-clamp-2 mt-1">
                    {msg.message}
                  </p>
                </button>
              );
            })}
          </div>

          {/* Right: Message Detail Reader */}
          {activeMessage && (
            <div className="lg:col-span-7 p-6 rounded-2xl bg-white border border-slate-200/80 shadow-[0_2px_12px_-4px_rgba(15,23,42,0.05)] space-y-5 lg:sticky lg:top-8">
              <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-slate-100">
                <div className="space-y-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h2 className="text-lg font-bold text-slate-900">
                      {activeMessage.subject || "Portfolio Inquiry"}
                    </h2>
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                        activeMessage.isRead
                          ? "bg-slate-100 text-slate-600"
                          : "bg-indigo-50 text-indigo-700 border border-indigo-200"
                      }`}
                    >
                      {activeMessage.isRead ? "Read" : "Unread"}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500">
                    <span className="font-semibold text-slate-700">
                      {activeMessage.name}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Mail className="w-3.5 h-3.5" />
                      {activeMessage.email}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" />
                      {activeMessage.formattedDate}
                    </span>
                  </div>
                </div>
              </div>

              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/70 text-sm leading-relaxed text-slate-700 whitespace-pre-wrap min-h-[160px]">
                {activeMessage.message}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <div className="flex flex-wrap items-center gap-2">
                  <a
                    href={buildGmailReplyUrl(activeMessage)}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-semibold hover:bg-indigo-700 transition shadow-sm shadow-indigo-600/20"
                  >
                    <Reply className="w-3.5 h-3.5" />
                    Reply in Gmail
                  </a>

                  <button
                    type="button"
                    onClick={() => handleCopyEmail(activeMessage.email)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-100 text-slate-700 text-xs font-semibold hover:bg-slate-200 transition cursor-pointer"
                  >
                    {copiedEmail ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-600" />
                        Copied
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        Copy Email
                      </>
                    )}
                  </button>

                  {!activeMessage.isRead && (
                    <button
                      type="button"
                      disabled={busyId === activeMessage.id}
                      onClick={() => handleMarkRead(activeMessage.id)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-semibold hover:bg-emerald-100 transition disabled:opacity-50 cursor-pointer"
                    >
                      {busyId === activeMessage.id ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <CheckCircle2 className="w-3.5 h-3.5" />
                      )}
                      Mark as Read
                    </button>
                  )}
                </div>

                {confirmDeleteId === activeMessage.id ? (
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={busyId === activeMessage.id}
                      onClick={() => handleDelete(activeMessage.id)}
                      className="px-3 py-1.5 rounded-lg bg-rose-600 text-white text-xs font-semibold hover:bg-rose-700 transition cursor-pointer disabled:opacity-50"
                    >
                      {busyId === activeMessage.id ? "Deleting..." : "Confirm"}
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(null)}
                      className="px-3 py-1.5 rounded-lg bg-slate-100 text-slate-600 text-xs font-semibold hover:bg-slate-200 transition cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmDeleteId(activeMessage.id)}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-rose-600 hover:bg-rose-50 text-xs font-semibold transition cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Delete
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}