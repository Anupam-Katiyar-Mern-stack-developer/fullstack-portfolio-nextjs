import { prisma } from "@/lib/prisma";
import MessagesInbox from "@/components/admin/MessagesInbox";

export const dynamic = "force-dynamic";

export default async function AdminMessagesPage() {
    const rows = await prisma.contactMessage.findMany({
        orderBy: { createdAt: "desc" },
    });

    const dateFormatter = new Intl.DateTimeFormat("en-IN", {
        day: "2-digit",
        month: "short",
        hour: "2-digit",
        minute: "2-digit",
        timeZone: "Asia/Kolkata",
    });

    const initialMessages = rows.map((row) => ({
        id: row.id,
        name: row.name,
        email: row.email,
        subject: row.subject,
        message: row.message,
        isRead: row.isRead,
        createdAt: row.createdAt.toISOString(),
        formattedDate: dateFormatter.format(row.createdAt),
    }));

    const unreadCount = initialMessages.filter((m) => !m.isRead).length;

    return (
        <div className="max-w-6xl space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight text-slate-900">
                        Messages & Inquiries
                    </h1>
                    <p className="text-sm text-slate-500 mt-1">
                        Har contact submission tere Gmail inbox me bhi aata hai aur yahan bhi save rehta hai.
                    </p>
                </div>

                <span
                    className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold w-fit ${unreadCount > 0
                        ? "bg-indigo-50 text-indigo-700 border border-indigo-200"
                        : "bg-emerald-50 text-emerald-700 border border-emerald-200"
                        }`}
                >
                    <span
                        className={`w-1.5 h-1.5 rounded-full ${unreadCount > 0 ? "bg-indigo-500" : "bg-emerald-500"
                            }`}
                    />
                    {unreadCount > 0 ? `${unreadCount} Unread` : "All Caught Up"}
                </span>
            </div>

            <MessagesInbox initialMessages={initialMessages} />
        </div>
    );
}