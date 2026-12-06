export type ProjectCategory =
  | 'aeromodelling'
  | 'aerospace'
  | 'experiment'
  | 'innovation'
  | 'startup'
  | 'team';

export type CertificateCategory =
  | 'certificate'
  | 'academic'
  | 'competition'
  | 'workshop'
  | 'technical'
  | 'leadership';

export type FilePurpose = 'profile' | 'project' | 'certificate' | 'cv';

export type ContactStatus = 'new' | 'read' | 'archived';

export interface ProfileContent {
  brandName: string;
  fullName: string;
  tagline: string;
  greeting: string;
  heroHeadline: string;
  heroIntro: string;
  rotatingRoles: string[];
  profileImageUrl: string;
  profileImageFileId: string;
  cvUrl: string;
  cvFileId: string;
  cvFileName: string;
}

export interface TimelineEntry {
  id: string;
  period: string;
  title: string;
  subtitle: string;
  description: string;
}

export interface StoryContent {
  whoIAm: string;
  educationalBackground: string;
  passions: string;
  mindset: string;
  ambitions: string;
  vision: string;
  timeline: TimelineEntry[];
}

export interface EducationContent {
  institution: string;
  location: string;
  field: string;
  degree: string;
  academicYear: string;
  grades: string;
  coursework: string;
  highlights: string;
}

export interface SkillEntry {
  id: string;
  name: string;
  summary: string;
}

export interface SkillsContent {
  personalStrengths: SkillEntry[];
  technicalSkills: SkillEntry[];
  professionalSkills: SkillEntry[];
}

export interface ConnectContent {
  fullName: string;
  email: string;
  phone: string;
  location: string;
  whatsappUrl: string;
  linkedinUrl: string;
  instagramUrl: string;
  twitterUrl: string;
  threadsUrl: string;
  personalProfileUrl: string;
}

export interface ProjectItem {
  id: string;
  title: string;
  category: ProjectCategory;
  role: string;
  timeframe: string;
  summary: string;
  outcomes: string;
  imageUrl: string;
  imageFileId: string;
  externalUrl: string;
  isFeatured: boolean;
  isPublished: boolean;
  sortOrder: number;
  isDefaultSeed?: boolean;
}

export interface CertificateItem {
  id: string;
  title: string;
  issuer: string;
  category: CertificateCategory;
  dateLabel: string;
  description: string;
  credentialUrl: string;
  fileId: string;
  fileType: 'none' | 'image' | 'pdf';
  fileName: string;
  isPublished: boolean;
  sortOrder: number;
}

export interface UploadedFileRecord {
  id: string;
  fileName: string;
  mimeType: 'image/jpeg' | 'image/png' | 'image/webp' | 'application/pdf';
  purpose: FilePurpose;
  dataUrl: string;
  sizeBytes: number;
}

export interface ContactMessageRecord {
  id: string;
  senderName: string;
  senderEmail: string;
  subject: string;
  message: string;
  status: ContactStatus;
  createdAtLabel: string;
}

export interface InterestItem {
  id: string;
  title: string;
  focus: string;
  description: string;
}

export interface PortfolioState {
  profile: ProfileContent;
  story: StoryContent;
  education: EducationContent;
  skills: SkillsContent;
  connect: ConnectContent;
  projects: ProjectItem[];
  certificates: CertificateItem[];
}

// Validation boundaries synced verbatim with firebase-blueprint.json & firestore.rules
export const FIELD_LIMITS = {
  brandName: 80,
  fullName: 100,
  tagline: 180,
  greeting: 100,
  heroHeadline: 220,
  heroIntro: 1000,
  storyBlock: 1500,
  institution: 140,
  location: 140,
  field: 140,
  degree: 140,
  academicYear: 80,
  grades: 80,
  coursework: 800,
  highlights: 800,
  email: 160,
  phone: 40,
  socialUrl: 300,
  projectTitle: 160,
  projectSummary: 1200,
  projectOutcomes: 1000,
  certTitle: 160,
  certIssuer: 140,
  certDesc: 1000,
  contactNameMin: 2,
  contactNameMax: 100,
  contactSubjectMin: 2,
  contactSubjectMax: 160,
  contactMessageMin: 10,
  contactMessageMax: 2500,
  maxUploadDataUrlChars: 900000,
} as const;

export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
