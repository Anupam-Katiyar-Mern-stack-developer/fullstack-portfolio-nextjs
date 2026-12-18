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