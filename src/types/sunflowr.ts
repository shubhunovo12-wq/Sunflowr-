export type PublishStatus = 'draft' | 'published' | 'archived';

export type ProgramKind =
  | 'session'
  | 'discussion'
  | 'knowledge'
  | 'volunteering'
  | 'learning';

export type ProgramFormat = 'Online' | 'Offline' | 'Hybrid' | 'Ongoing';

export type EventFormat = 'Online' | 'Offline' | 'Hybrid';

export type EventLifecycleStatus =
  | 'upcoming'
  | 'registration_open'
  | 'registration_closed'
  | 'completed'
  | 'cancelled';

export type GroupAccess = 'open' | 'approval';
export type GroupStatus = 'open' | 'full' | 'closed' | 'unavailable';

export type EnquiryType =
  | 'General enquiry'
  | 'Education volunteering'
  | 'Educational session'
  | 'Community participation'
  | 'WhatsApp group access'
  | 'Knowledge-sharing contribution'
  | 'Educational collaboration'
  | 'Event participation'
  | 'Organising an event';

export type EnquiryStatus =
  | 'new'
  | 'reviewing'
  | 'contacted'
  | 'approved'
  | 'declined'
  | 'resolved'
  | 'spam';

export type RelatedEntityType =
  | 'none'
  | 'community'
  | 'whatsapp_group'
  | 'program'
  | 'event';

export interface SiteSettings {
  platformName: string;
  tagline: string;
  shortIntro: string;
  contactEmail: string;
  whatsappContact: string;
  locationLabel: string;
  instagramUrl: string;
  linkedinUrl: string;
  youtubeUrl: string;
  announcementText: string;
  updatedAt?: unknown;
}

export interface SitePageContent {
  pageKey: 'home' | 'about';
  heroTitle: string;
  heroSubtitle: string;
  introHeading: string;
  introBody: string;
  secondaryHeading: string;
  secondaryBody: string;
  missionText: string;
  visionText: string;
  heroImageUrl?: string;
  whoWeAreImageUrl?: string;
  whatWeDoImage1Url?: string;
  whatWeDoImage2Url?: string;
  whatWeDoImage3Url?: string;
  ctaImageUrl?: string;
  updatedAt?: unknown;
}

export interface Community {
  id: string;
  slug: string;
  name: string;
  shortDescription: string;
  introduction: string;
  purpose: string;
  whoShouldJoin: string;
  activities: string[];
  announcements: string;
  participationInstructions: string;
  imageUrl: string;
  status: PublishStatus;
  featured: boolean;
  sortOrder: number;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface WhatsAppGroup {
  id: string;
  communityId: string;
  name: string;
  description: string;
  intendedMembers: string;
  topics: string;
  rules: string;
  language: string;
  access: GroupAccess;
  groupStatus: GroupStatus;
  openInviteUrl: string;
  publishStatus: PublishStatus;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface WhatsAppGroupPrivate {
  groupId: string;
  privateInviteUrl: string;
  internalNotes: string;
  updatedAt?: unknown;
}

export interface Program {
  id: string;
  slug: string;
  kind: ProgramKind;
  title: string;
  category: string;
  summary: string;
  description: string;
  speakerOrOrganiser: string;
  scheduleLabel: string;
  format: ProgramFormat;
  venueOrDetails: string;
  audience: string;
  relatedCommunityId: string;
  postSessionUpdates: string;
  imageUrl: string;
  status: PublishStatus;
  featured: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface SunflowrEvent {
  id: string;
  slug: string;
  title: string;
  category: string;
  shortDescription: string;
  fullDescription: string;
  purpose: string;
  schedule: string;
  dateLabel: string;
  timeLabel: string;
  format: EventFormat;
  venue: string;
  speaker: string;
  participationInfo: string;
  eventStatus: EventLifecycleStatus;
  publishStatus: PublishStatus;
  featured: boolean;
  relatedCommunityId: string;
  postUpdates: string;
  imageUrl: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface Enquiry {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  enquiryType: EnquiryType;
  subject: string;
  message: string;
  relatedType: RelatedEntityType;
  relatedId: string;
  relatedTitle: string;
  status: EnquiryStatus;
  internalNotes: string;
  followUpAction: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface MediaAsset {
  id: string;
  title: string;
  url: string;
  altText: string;
  category: 'hero' | 'about' | 'community' | 'program' | 'event' | 'general';
  createdAt?: unknown;
}

export const ENQUIRY_TYPES: EnquiryType[] = [
  'General enquiry',
  'Education volunteering',
  'Educational session',
  'Community participation',
  'WhatsApp group access',
  'Knowledge-sharing contribution',
  'Educational collaboration',
  'Event participation',
  'Organising an event',
];

export const ENQUIRY_STATUSES: EnquiryStatus[] = [
  'new',
  'reviewing',
  'contacted',
  'approved',
  'declined',
  'resolved',
  'spam',
];

export const EVENT_STATUS_LABELS: Record<EventLifecycleStatus, string> = {
  upcoming: 'Upcoming',
  registration_open: 'Registration Open',
  registration_closed: 'Registration Closed',
  completed: 'Completed',
  cancelled: 'Cancelled',
};

export const GROUP_STATUS_LABELS: Record<GroupStatus, string> = {
  open: 'Open',
  full: 'Full',
  closed: 'Closed',
  unavailable: 'Unavailable',
};

export interface AdminUserRecord {
  uid: string;
  email: string;
  displayName: string;
  role: 'admin';
  createdAt?: unknown;
}

export function isValidEmail(email: string): boolean {
  if (!email || email.length > 200) return false;
  return /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email.trim());
}

export const MEDIA_DOC_PREFIX = 'media-doc:';

export function isValidMediaDocRef(url: string): boolean {
  return /^media-doc:[A-Za-z0-9_-]{3,128}$/.test(url.trim());
}

export function normalizeImageUrl(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return '';
  // Convert Google Drive share links into direct embeddable image URLs
  const driveFileMatch = trimmed.match(/^https:\/\/drive\.google\.com\/file\/d\/([A-Za-z0-9_-]{10,})/);
  if (driveFileMatch) {
    return `https://drive.google.com/thumbnail?id=${driveFileMatch[1]}&sz=w1400`;
  }
  const driveOpenMatch = trimmed.match(/^https:\/\/drive\.google\.com\/open\?id=([A-Za-z0-9_-]{10,})/);
  if (driveOpenMatch) {
    return `https://drive.google.com/thumbnail?id=${driveOpenMatch[1]}&sz=w1400`;
  }
  return trimmed;
}

export function isValidSafeUrl(url: string): boolean {
  if (!url) return true;
  if (isValidMediaDocRef(url)) return true;
  if (/^\/src\/assets\/images\/[A-Za-z0-9_./-]+$/.test(url) && !url.includes('..')) return true;
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export function isValidWhatsAppInviteUrl(url: string): boolean {
  if (!url) return true;
  return /^https:\/\/chat\.whatsapp\.com\/[A-Za-z0-9_-]{10,64}$/.test(url.trim());
}

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .slice(0, 80);
}

export function formatFirestoreTime(val: unknown): string {
  if (!val) return 'Just now';
  if (typeof val === 'object' && val !== null && 'toDate' in val && typeof (val as { toDate: () => Date }).toDate === 'function') {
    const d = (val as { toDate: () => Date }).toDate();
    return d.toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  }
  if (val instanceof Date) {
    return val.toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  }
  return '—';
}

// --- Writers & Articles + No-Login Article Submissions ---

export type ArticleCategory =
  | 'NGOs & Impact'
  | 'Volunteering'
  | 'Corporate & CSR'
  | 'Educational Institutions'
  | 'Student Voices'
  | 'Learning Notes';

export const ARTICLE_CATEGORIES: ArticleCategory[] = [
  'NGOs & Impact',
  'Volunteering',
  'Corporate & CSR',
  'Educational Institutions',
  'Student Voices',
  'Learning Notes',
];

export interface Article {
  id: string;
  slug: string;
  title: string;
  summary: string;
  content: string;
  category: ArticleCategory;
  authorName: string;
  authorRole: string;
  authorOrganization: string;
  imageUrl: string;
  readMinutes: number;
  featured: boolean;
  status: PublishStatus;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export type ArticleSubmissionStatus = 'pending' | 'approved' | 'declined' | 'spam';

export interface ArticleSubmission {
  id: string;
  title: string;
  category: ArticleCategory;
  summary: string;
  content: string;
  authorName: string;
  authorRole: string;
  authorOrganization: string;
  authorContact: string; // Strictly admin-only — never copied into public articles
  status: ArticleSubmissionStatus;
  internalNotes: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export function estimateReadMinutes(text: string): number {
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  return Math.min(60, Math.max(1, Math.round(words / 200)));
}

export type CircleProposalStatus = 'pending' | 'open' | 'ready' | 'live' | 'archived';

export interface CircleProposal {
  id: string;
  title: string;
  category: string;
  description: string;
  format: EventFormat;
  durationLabel: '30 min' | '45 min' | '60 min';
  proposedBy: string;
  communityId: string;
  targetHands: number;
  handCount: number;
  status: CircleProposalStatus;
  featured: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export const CIRCLE_STATUS_LABELS: Record<CircleProposalStatus, string> = {
  pending: 'Awaiting review',
  open: 'Raising hands',
  ready: 'Threshold reached',
  live: 'Scheduled live',
  archived: 'Archived',
};

export type SavedItemKind = 'community' | 'event' | 'program' | 'article' | 'circle';

export interface SavedItem {
  key: string; // `${kind}:${id}`
  kind: SavedItemKind;
  id: string;
  title: string;
  subtitle: string;
  target: string;
  savedAt: number;
}

// --- Home Page Partners (NGOs, Communities, College Groups, Institutions) ---

export type PartnerCategory = 'ngo' | 'community' | 'college_group' | 'institution';

export interface Partner {
  id: string;
  name: string;
  category: PartnerCategory;
  description: string;
  location: string;
  logoUrl: string;
  websiteUrl: string;
  status: PublishStatus;
  sortOrder: number;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export const PARTNER_CATEGORIES: PartnerCategory[] = [
  'ngo',
  'community',
  'college_group',
  'institution',
];

export const PARTNER_CATEGORY_LABELS: Record<PartnerCategory, string> = {
  ngo: 'NGO',
  community: 'Community',
  college_group: 'College Group',
  institution: 'Institution',
};

// --- Email-Only Newsletter Subscribers ---

export type NewsletterSubscriberStatus = 'active' | 'unsubscribed' | 'spam';

export interface NewsletterSubscriber {
  id: string;
  email: string;
  status: NewsletterSubscriberStatus;
  createdAt?: unknown;
}

// --- PRASHNA – The Annual Dialogue (strictly 4 official programme areas, 2 formats) ---

export type PrashnaArea =
  | 'Dialogues & Discussions'
  | 'Workshops'
  | 'Q&A Sessions'
  | 'Exhibitions';

export const PRASHNA_AREAS: PrashnaArea[] = [
  'Dialogues & Discussions',
  'Workshops',
  'Q&A Sessions',
  'Exhibitions',
];

export type PrashnaFormat = 'Annual Dialogue' | 'Campus Dialogue';

export const PRASHNA_FORMATS: PrashnaFormat[] = [
  'Annual Dialogue',
  'Campus Dialogue',
];

export type PrashnaPostStatus = 'pending' | 'published' | 'archived';

export interface PrashnaPost {
  id: string;
  title: string;
  message: string;
  area: PrashnaArea;
  format: PrashnaFormat;
  authorName: string;
  authorRole: string;
  status: PrashnaPostStatus;
  createdAt?: unknown;
  updatedAt?: unknown;
}
