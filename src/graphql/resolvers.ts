import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth"; // <-- NEW
import { sendContactNotificationEmail } from "@/lib/mailer"; // <-- NEW

// <-- NEW: Email validation regex
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// <-- NEW: Prisma Date ko clean ISO String me convert karta hai
function serializeMessage(msg: {
  id: string;
  name: string;
  email: string;
  subject: string | null;
  message: string;
  isRead: boolean;
  createdAt: Date;
}) {
  return {
    ...msg,
    createdAt: msg.createdAt.toISOString(),
  };
}

export const resolvers = {
  Query: {
    profile: async () => prisma.profile.findFirst(),
    experiences: async () =>
      prisma.experience.findMany({ orderBy: { order: "asc" } }),
    projects: async () =>
      prisma.project.findMany({ orderBy: { order: "asc" } }),
    educations: async () =>
      prisma.education.findMany({ orderBy: { order: "asc" } }),

    // <-- UPDATED: Sirf logged-in admin hi messages padh sakta hai
    messages: async () => {
      await requireAdmin();
      const rows = await prisma.contactMessage.findMany({
        orderBy: { createdAt: "desc" },
      });
      return rows.map(serializeMessage);
    },
  },

  Mutation: {
    upsertProfile: async (_: unknown, { input }: { input: any }) => {
      await requireAdmin();
      const existing = await prisma.profile.findFirst();
      const result = existing
        ? await prisma.profile.update({ where: { id: existing.id }, data: input })
        : await prisma.profile.create({ data: input });

      revalidatePath("/");
      return result;
    },

    createExperience: async (_: unknown, { input }: { input: any }) => {
      await requireAdmin();
      const result = await prisma.experience.create({ data: input });
      revalidatePath("/");
      return result;
    },

    deleteExperience: async (_: unknown, { id }: { id: string }) => {
      await requireAdmin();
      await prisma.experience.delete({ where: { id } });
      revalidatePath("/");
      return true;
    },

    createProject: async (_: unknown, { input }: { input: any }) => {
      await requireAdmin();
      const result = await prisma.project.create({ data: input });
      revalidatePath("/");
      return result;
    },

    deleteProject: async (_: unknown, { id }: { id: string }) => {
      await requireAdmin();
      await prisma.project.delete({ where: { id } });
      revalidatePath("/");
      return true;
    },

    createEducation: async (_: unknown, { input }: { input: any }) => {
      await requireAdmin();
      const result = await prisma.education.create({ data: input });
      revalidatePath("/");
      return result;
    },

    deleteEducation: async (_: unknown, { id }: { id: string }) => {
      await requireAdmin();
      await prisma.education.delete({ where: { id } });
      revalidatePath("/");
      return true;
    },

    // <-- UPDATED: Public mutation (visitor contact form se chalega)
    sendContactMessage: async (
      _: unknown,
      {
        input,
      }: {
        input: {
          name: string;
          email: string;
          subject?: string | null;
          message: string;
        };
      }
    ) => {
      const name = input.name.trim();
      const email = input.email.trim();
      const subject = input.subject?.trim() || null;
      const message = input.message.trim();

      // 1. Basic validation
      if (!name || !email || !message) {
        throw new Error("Name, email, and message are required");
      }
      if (!EMAIL_REGEX.test(email)) {
        throw new Error("Please provide a valid email address");
      }
      if (message.length > 3000) {
        throw new Error("Message is too long (max 3000 characters)");
      }

      // 2. Pehle Neon DB me save karo
      const saved = await prisma.contactMessage.create({
        data: { name, email, subject, message },
      });

      // 3. Ab Gmail pe mail bhejo (fail ho to bhi DB record safe rahega)
      try {
        await sendContactNotificationEmail({
          name,
          email,
          subject,
          message,
          createdAt: saved.createdAt,
        });
      } catch (err) {
        console.error("[mailer] Notification email failed:", err);
      }

      // 4. Admin dashboard & inbox ka count refresh karo
      revalidatePath("/admin");
      revalidatePath("/admin/messages");
      return serializeMessage(saved);
    },

    // <-- UPDATED: Admin guard + date serialize + revalidate
    markMessageRead: async (_: unknown, { id }: { id: string }) => {
      await requireAdmin();
      const updated = await prisma.contactMessage.update({
        where: { id },
        data: { isRead: true },
      });
      revalidatePath("/admin");
      revalidatePath("/admin/messages");
      return serializeMessage(updated);
    },

    // <-- NEW: Message delete karne ke liye
    deleteMessage: async (_: unknown, { id }: { id: string }) => {
      await requireAdmin();
      await prisma.contactMessage.delete({ where: { id } });
      revalidatePath("/admin");
      revalidatePath("/admin/messages");
      return true;
    },
  },
};