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

interface ProjectInputArgs {
  title: string;
  slug: string;
  summary: string;
  imageUrl?: string | null;
  liveUrl?: string | null;
  githubUrl?: string | null;
  techStack: string[];
  featured?: boolean | null;
  order?: number | null;
}

function toSlug(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

function normalizeProjectInput(input: ProjectInputArgs) {
  const title = input.title.trim();
  const slug = toSlug(input.slug || input.title);
  const summary = input.summary.trim();

  if (!title || !slug || !summary) {
    throw new Error("Title, slug, and summary are required");
  }

  return {
    title,
    slug,
    summary,
    imageUrl: input.imageUrl?.trim() || null,
    liveUrl: input.liveUrl?.trim() || null,
    githubUrl: input.githubUrl?.trim() || null,
    techStack: input.techStack.map((t) => t.trim()).filter(Boolean),
    featured: Boolean(input.featured),
    order: typeof input.order === "number" ? input.order : 0,
  };
}

interface EducationInputArgs {
  degree: string;
  institution: string;
  location?: string | null;
  startYear: string;
  endYear: string;
  score?: string | null;
  order?: number | null;
}

function normalizeEducationInput(input: EducationInputArgs) {
  const degree = input.degree.trim();
  const institution = input.institution.trim();
  const startYear = input.startYear.trim();
  const endYear = input.endYear.trim();

  if (!degree || !institution || !startYear || !endYear) {
    throw new Error(
      "Degree, institution, start year, and end year are required"
    );
  }

  return {
    degree,
    institution,
    location: input.location?.trim() || null,
    startYear,
    endYear,
    score: input.score?.trim() || null,
    order: typeof input.order === "number" ? Math.max(0, input.order) : 0,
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

    createExperience: async (
      _: unknown,
      {
        input,
      }: {
        input: {
          role: string;
          company: string;
          location?: string | null;
          startDate: string;
          endDate?: string | null;
          isCurrent?: boolean | null;
          description: string[];
          techStack: string[];
          order?: number | null;
        };
      }
    ) => {
      await requireAdmin();
      const isCurrent = Boolean(input.isCurrent);
      const result = await prisma.experience.create({
        data: {
          role: input.role.trim(),
          company: input.company.trim(),
          location: input.location?.trim() || null,
          startDate: input.startDate.trim(),
          endDate: isCurrent ? null : input.endDate?.trim() || null,
          isCurrent,
          description: input.description.map((d) => d.trim()).filter(Boolean),
          techStack: input.techStack.map((t) => t.trim()).filter(Boolean),
          order: typeof input.order === "number" ? input.order : 0,
        },
      });

      revalidatePath("/");
      revalidatePath("/admin");
      revalidatePath("/admin/experience");
      return result;
    },

    updateExperience: async (
      _: unknown,
      {
        id,
        input,
      }: {
        id: string;
        input: {
          role: string;
          company: string;
          location?: string | null;
          startDate: string;
          endDate?: string | null;
          isCurrent?: boolean | null;
          description: string[];
          techStack: string[];
          order?: number | null;
        };
      }
    ) => {
      await requireAdmin();
      const isCurrent = Boolean(input.isCurrent);
      const result = await prisma.experience.update({
        where: { id },
        data: {
          role: input.role.trim(),
          company: input.company.trim(),
          location: input.location?.trim() || null,
          startDate: input.startDate.trim(),
          endDate: isCurrent ? null : input.endDate?.trim() || null,
          isCurrent,
          description: input.description.map((d) => d.trim()).filter(Boolean),
          techStack: input.techStack.map((t) => t.trim()).filter(Boolean),
          order: typeof input.order === "number" ? input.order : 0,
        },
      });

      revalidatePath("/");
      revalidatePath("/admin");
      revalidatePath("/admin/experience");
      return result;
    },

    deleteExperience: async (_: unknown, { id }: { id: string }) => {
      await requireAdmin();
      await prisma.experience.delete({ where: { id } });
      revalidatePath("/");
      revalidatePath("/admin");
      revalidatePath("/admin/experience");
      return true;
    },

    createProject: async (
      _: unknown,
      { input }: { input: ProjectInputArgs }
    ) => {
      await requireAdmin();
      const data = normalizeProjectInput(input);

      try {
        const result = await prisma.project.create({ data });
        revalidatePath("/");
        revalidatePath("/admin");
        revalidatePath("/admin/projects");
        return result;
      } catch (err: unknown) {
        if ((err as { code?: string })?.code === "P2002") {
          throw new Error(
            "Ye slug pehle se exist karta hai. Koi alag slug use karo."
          );
        }
        throw err;
      }
    },

    updateProject: async (
      _: unknown,
      { id, input }: { id: string; input: ProjectInputArgs }
    ) => {
      await requireAdmin();
      const data = normalizeProjectInput(input);

      try {
        const result = await prisma.project.update({
          where: { id },
          data,
        });
        revalidatePath("/");
        revalidatePath("/admin");
        revalidatePath("/admin/projects");
        return result;
      } catch (err: unknown) {
        if ((err as { code?: string })?.code === "P2002") {
          throw new Error(
            "Ye slug kisi aur project me use ho raha hai. Alag slug choose karo."
          );
        }
        throw err;
      }
    },

    deleteProject: async (_: unknown, { id }: { id: string }) => {
      await requireAdmin();
      await prisma.project.delete({ where: { id } });
      revalidatePath("/");
      revalidatePath("/admin");
      revalidatePath("/admin/projects");
      return true;
    },

    createEducation: async (
      _: unknown,
      { input }: { input: EducationInputArgs }
    ) => {
      await requireAdmin();
      const data = normalizeEducationInput(input);
      const result = await prisma.education.create({ data });

      revalidatePath("/");
      revalidatePath("/admin");
      revalidatePath("/admin/education");
      return result;
    },

    updateEducation: async (
      _: unknown,
      { id, input }: { id: string; input: EducationInputArgs }
    ) => {
      await requireAdmin();
      const data = normalizeEducationInput(input);
      const result = await prisma.education.update({
        where: { id },
        data,
      });

      revalidatePath("/");
      revalidatePath("/admin");
      revalidatePath("/admin/education");
      return result;
    },

    deleteEducation: async (_: unknown, { id }: { id: string }) => {
      await requireAdmin();
      await prisma.education.delete({ where: { id } });

      revalidatePath("/");
      revalidatePath("/admin");
      revalidatePath("/admin/education");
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