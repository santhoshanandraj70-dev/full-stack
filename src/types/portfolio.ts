export interface PortfolioProfile {
  id: number;
  fullName: string;
  headline: string;
  bio: string;
  location: string;
  availability: string;
  email: string;
  githubUrl: string;
  linkedinUrl: string;
  heroImageUrl: string;
  yearsExperience: number;
  projectsShipped: number;
  openSourceStars: string;
}

export interface PortfolioProject {
  id: number;
  slug: string;
  title: string;
  category: string;
  year: string;
  clientOrRole: string;
  summary: string;
  architectureNotes: string;
  impactMetric: string;
  techStack: string[];
  imageUrl: string;
  liveUrl: string;
  repoUrl: string;
  featured: boolean;
  sortOrder: number;
}

export interface PortfolioSkill {
  id: number;
  name: string;
  category: string;
  proficiency: number;
  yearsUsed: number;
  highlight: string;
  sortOrder: number;
}

export interface PortfolioExperience {
  id: number;
  role: string;
  organization: string;
  period: string;
  location: string;
  summary: string;
  sortOrder: number;
}

export interface ContactMessage {
  id: number;
  senderName: string;
  senderEmail: string;
  subject: string;
  messageBody: string;
  isRead: boolean;
  createdAt: string;
}

export interface PortfolioPayload {
  profile: PortfolioProfile | null;
  projects: PortfolioProject[];
  skills: PortfolioSkill[];
  experiences: PortfolioExperience[];
}

export interface AuthenticatedUser {
  uid: string;
  email: string;
  role: 'admin' | 'visitor';
}
