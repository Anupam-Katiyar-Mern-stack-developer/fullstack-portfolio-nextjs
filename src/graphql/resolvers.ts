import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { sendContactNotificationEmail } from "@/lib/mailer";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

interface ProfileInputArgs {
  fullName: string;
  headline: string;
  subHeadline: string;
  bio: string;
  avatarUrl?: string | null;
  resumeUrl?: string | null;
  location?: string | null;
  email: string;
  skills: string[];
  githubUrl?: string | null;
  linkedinUrl?: string | null;
  twitterUrl?: string | null;
}

interface ExperienceInputArgs {
  role: string;
  company: string;
  location?: string | null;
  startDate: string;
  endDate?: string | null;
  isCurrent?: boolean | null;
  description: string[];
  techStack: string[];
  order?: number | null;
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

interface EducationInputArgs {
  degree: string;
  institution: string;
  location?: string | null;
  startYear: string;
  endYear: string;
  score?: string | null;
  order?: number | null;
}

interface ContactInputArgs {
  name: string;
  email: string;
  subject?: string | null;
  message: string;
}

function cleanString(value?: string | null): string | null {
  const trimmed = value?.trim();
  return trimmed ? trimmed : null;
}

function cleanList(items?: string[] | null): string[] {
  return (items ?? []).map((item) => item.trim()).filter(Boolean);
}

function cleanOrder(order?: number | null): number {
  return typeof order === "number" && !Number.isNaN(order)
    ? Math.max(0, order)
    : 0;
}

function toSlug(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

function isUniqueConstraintError(err: unknown): boolean {
  return (
    typeof err === "object" &&
    err !== null &&
    "code" in err &&
    (err as { code?: string }).code === "P2002"
  );
}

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

function normalizeProfileInput(input: ProfileInputArgs) {
  const fullName = input.fullName.trim();
  const headline = input.headline.trim();
  const subHeadline = input.subHeadline.trim();
  const bio = input.bio.trim();
  const email = input.email.trim();

  if (!fullName || !headline || !subHeadline || !bio || !email) {
    throw new Error(
      "Full name, headline, sub-headline, bio, and email are required"
    );
  }

  return {
    fullName,
    headline,
    subHeadline,
    bio,
    avatarUrl: cleanString(input.avatarUrl),
    resumeUrl: cleanString(input.resumeUrl),
    location: cleanString(input.location),
    email,
    skills: cleanList(input.skills),
    githubUrl: cleanString(input.githubUrl),
    linkedinUrl: cleanString(input.linkedinUrl),
    twitterUrl: cleanString(input.twitterUrl),
  };
}

function normalizeExperienceInput(input: ExperienceInputArgs) {
  const role = input.role.trim();
  const company = input.company.trim();
  const startDate = input.startDate.trim();
  const isCurrent = Boolean(input.isCurrent);

  if (!role || !company || !startDate) {
    throw new Error("Role, company, and start date are required");
  }

  return {
    role,
    company,
    location: cleanString(input.location),
    startDate,
    endDate: isCurrent ? null : cleanString(input.endDate),
    isCurrent,
    description: cleanList(input.description),
    techStack: cleanList(input.techStack),
    order: cleanOrder(input.order),
  };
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
    imageUrl: cleanString(input.imageUrl),
    liveUrl: cleanString(input.liveUrl),
    githubUrl: cleanString(input.githubUrl),
    techStack: cleanList(input.techStack),
    featured: Boolean(input.featured),
    order: cleanOrder(input.order),
  };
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
    location: cleanString(input.location),
    startYear,
    endYear,
    score: cleanString(input.score),
    order: cleanOrder(input.order),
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

    messages: async () => {
      await requireAdmin();
      const rows = await prisma.contactMessage.findMany({
        orderBy: { createdAt: "desc" },
      });
      return rows.map(serializeMessage);
    },
  },

  Mutation: {
    upsertProfile: async (
      _: unknown,
      { input }: { input: ProfileInputArgs }
    ) => {
      await requireAdmin();
      const data = normalizeProfileInput(input);

      console.log("[upsertProfile] incoming:", {
        avatarUrl: data.avatarUrl,
        resumeUrl: data.resumeUrl,
      });

      const existing = await prisma.profile.findFirst();
      const result = existing
        ? await prisma.profile.update({
            where: { id: existing.id },
            data,
          })
        : await prisma.profile.create({ data });

      console.log("[upsertProfile] saved:", {
        id: result.id,
        avatarUrl: result.avatarUrl,
        resumeUrl: result.resumeUrl,
      });

      revalidatePath("/");
      revalidatePath("/admin");
      revalidatePath("/admin/profile");
      return result;
    },

    createExperience: async (
      _: unknown,
      { input }: { input: ExperienceInputArgs }
    ) => {
      await requireAdmin();
      const data = normalizeExperienceInput(input);
      const result = await prisma.experience.create({ data });

      revalidatePath("/");
      revalidatePath("/admin");
      revalidatePath("/admin/experience");
      return result;
    },

    updateExperience: async (
      _: unknown,
      { id, input }: { id: string; input: ExperienceInputArgs }
    ) => {
      await requireAdmin();
      const data = normalizeExperienceInput(input);
      const result = await prisma.experience.update({
        where: { id },
        data,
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
        if (isUniqueConstraintError(err)) {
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
        if (isUniqueConstraintError(err)) {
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

    sendContactMessage: async (
      _: unknown,
      { input }: { input: ContactInputArgs }
    ) => {
      const name = input.name.trim();
      const email = input.email.trim();
      const subject = cleanString(input.subject);
      const message = input.message.trim();

      if (!name || !email || !message) {
        throw new Error("Name, email, and message are required");
      }
      if (!EMAIL_REGEX.test(email)) {
        throw new Error("Please provide a valid email address");
      }
      if (message.length > 3000) {
        throw new Error("Message is too long (max 3000 characters)");
      }

      const saved = await prisma.contactMessage.create({
        data: { name, email, subject, message },
      });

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

      revalidatePath("/admin");
      revalidatePath("/admin/messages");
      return serializeMessage(saved);
    },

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

    deleteMessage: async (_: unknown, { id }: { id: string }) => {
      await requireAdmin();
      await prisma.contactMessage.delete({ where: { id } });

      revalidatePath("/admin");
      revalidatePath("/admin/messages");
      return true;
    },
  },
};