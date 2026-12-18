export interface ProfileData {
    id?: string;
    fullName: string;
    headline: string;
    subHeadline: string;
    bio: string;
    avatarUrl: string | null;
    resumeUrl: string | null;
    location: string | null;
    email: string;
    skills: string[];
    githubUrl: string | null;
    linkedinUrl: string | null;
    twitterUrl: string | null;
}

export interface ExperienceData {
    id: string;
    role: string;
    company: string;
    location: string | null;
    startDate: string;
    endDate: string | null;
    isCurrent: boolean;
    description: string[];
    techStack: string[];
    order: number;
}

export interface ProjectData {
  id: string;
  title: string;
  slug: string;
  summary: string;
  imageUrl: string | null;
  liveUrl: string | null;
  githubUrl: string | null;
  techStack: string[];
  featured: boolean;
  order: number;
}

export interface EducationData {
  id: string;
  degree: string;
  institution: string;
  location: string | null;
  startYear: string;
  endYear: string;
  score: string | null;
  order: number;
}