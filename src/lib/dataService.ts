import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  increment,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import {
  DEFAULT_ABOUT_CONTENT,
  DEFAULT_HOME_CONTENT,
  DEFAULT_SITE_SETTINGS,
  STARTER_ARTICLES,
  STARTER_CIRCLE_PROPOSALS,
  STARTER_COMMUNITIES,
  STARTER_EVENTS,
  STARTER_MEDIA_ASSETS,
  STARTER_PROGRAMS,
  STARTER_WHATSAPP_GROUPS,
} from '../data/starterContent';
import {
  estimateReadMinutes,
  isValidEmail,
  normalizeImageUrl,
  slugify,
  type AdminUserRecord,
  type Article,
  type ArticleCategory,
  type ArticleSubmission,
  type ArticleSubmissionStatus,
  type CircleProposal,
  type CircleProposalStatus,
  type Community,
  type Enquiry,
  type EnquiryStatus,
  type EnquiryType,
  type EventFormat,
  type MediaAsset,
  type NewsletterSubscriber,
  type NewsletterSubscriberStatus,
  type Partner,
  type PrashnaArea,
  type PrashnaFormat,
  type PrashnaPost,
  type PrashnaPostStatus,
  type Program,
  type PublishStatus,
  type RelatedEntityType,
  type SitePageContent,
  type SiteSettings,
  type SunflowrEvent,
  type WhatsAppGroup,
  type WhatsAppGroupPrivate,
} from '../types/sunflowr';
import { db, handleFirestoreError, OperationType } from './firebase';
import { deleteUploadedMediaDocIfOwned } from './imageUpload';

export interface PublicSiteBundle {
  settings: SiteSettings;
  homeContent: SitePageContent;
  aboutContent: SitePageContent;
  communities: Community[];
  groups: WhatsAppGroup[];
  programs: Program[];
  events: SunflowrEvent[];
  media: MediaAsset[];
  articles: Article[];
  circleProposals: CircleProposal[];
  partners: Partner[];
  prashnaPosts: PrashnaPost[];
  usingStarterFallback: boolean;
}

export interface AdminSiteBundle {
  settings: SiteSettings;
  homeContent: SitePageContent;
  aboutContent: SitePageContent;
  communities: Community[];
  groups: WhatsAppGroup[];
  privateGroupLinks: Record<string, WhatsAppGroupPrivate>;
  programs: Program[];
  events: SunflowrEvent[];
  enquiries: Enquiry[];
  media: MediaAsset[];
  articles: Article[];
  articleSubmissions: ArticleSubmission[];
  circleProposals: CircleProposal[];
  partners: Partner[];
  prashnaPosts: PrashnaPost[];
  newsletterSubscribers: NewsletterSubscriber[];
  admins: AdminUserRecord[];
  hasDatabaseRecords: boolean;
}

function makeDocId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 9);
  return `${prefix}-${Date.now().toString(36)}-${rand}`;
}

export async function loadPublicSiteData(): Promise<PublicSiteBundle> {
  try {
    const [
      settingsSnap,
      homeSnap,
      aboutSnap,
      commSnap,
      grpSnap,
      progSnap,
      evtSnap,
      mediaSnap,
      articlesSnap,
      circlesSnap,
      partnersSnap,
      prashnaSnap,
    ] = await Promise.all([
      getDoc(doc(db, 'siteSettings', 'main')),
      getDoc(doc(db, 'sitePages', 'home')),
      getDoc(doc(db, 'sitePages', 'about')),
      getDocs(query(collection(db, 'communities'), where('status', '==', 'published'), limit(50))),
      getDocs(query(collection(db, 'whatsappGroups'), where('publishStatus', '==', 'published'), limit(100))),
      getDocs(query(collection(db, 'programs'), where('status', '==', 'published'), limit(100))),
      getDocs(query(collection(db, 'events'), where('publishStatus', '==', 'published'), limit(60))),
      getDocs(query(collection(db, 'media'), limit(60))),
      getDocs(query(collection(db, 'articles'), where('status', '==', 'published'), limit(80))).catch(() => null),
      getDocs(query(collection(db, 'circleProposals'), where('status', 'in', ['open', 'ready', 'live']), limit(60))).catch(() => null),
      getDocs(query(collection(db, 'partners'), where('status', '==', 'published'), limit(60))).catch(() => null),
      getDocs(query(collection(db, 'prashnaPosts'), where('status', '==', 'published'), limit(80))).catch(() => null),
    ]);

    const communities = commSnap.docs
      .map((d) => ({ id: d.id, ...(d.data() as Omit<Community, 'id'>) }))
      .sort((a, b) => (a.sortOrder ?? 99) - (b.sortOrder ?? 99));
    const groups = grpSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<WhatsAppGroup, 'id'>) }));
    const programs = progSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Program, 'id'>) }));
    const events = evtSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<SunflowrEvent, 'id'>) }));
    const media = mediaSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<MediaAsset, 'id'>) }));
    const articles = articlesSnap
      ? articlesSnap.docs
          .map((d) => ({ id: d.id, ...(d.data() as Omit<Article, 'id'>) }))
          .sort((a, b) => {
            if (a.featured !== b.featured) return a.featured ? -1 : 1;
            const at = (a.createdAt as { seconds?: number } | undefined)?.seconds ?? 0;
            const bt = (b.createdAt as { seconds?: number } | undefined)?.seconds ?? 0;
            return bt - at;
          })
      : [];
    const circleProposals = circlesSnap
      ? circlesSnap.docs
          .map((d) => ({ id: d.id, ...(d.data() as Omit<CircleProposal, 'id'>) }))
          .sort((a, b) => {
            if (a.featured !== b.featured) return a.featured ? -1 : 1;
            return (b.handCount ?? 0) - (a.handCount ?? 0);
          })
      : [];

    const partners = partnersSnap
      ? partnersSnap.docs
          .map((d) => ({ id: d.id, ...(d.data() as Omit<Partner, 'id'>) }))
          .sort((a, b) => (a.sortOrder ?? 99) - (b.sortOrder ?? 99))
      : [];

    const prashnaPosts = prashnaSnap
      ? prashnaSnap.docs
          .map((d) => ({ id: d.id, ...(d.data() as Omit<PrashnaPost, 'id'>) }))
          .sort((a, b) => {
            const at = (a.createdAt as { seconds?: number } | undefined)?.seconds ?? 0;
            const bt = (b.createdAt as { seconds?: number } | undefined)?.seconds ?? 0;
            return bt - at;
          })
      : [];

    const dbHasContent =
      communities.length > 0 || programs.length > 0 || events.length > 0 || settingsSnap.exists();

    return {
      settings: settingsSnap.exists()
        ? (settingsSnap.data() as SiteSettings)
        : DEFAULT_SITE_SETTINGS,
      homeContent: homeSnap.exists()
        ? (homeSnap.data() as SitePageContent)
        : DEFAULT_HOME_CONTENT,
      aboutContent: aboutSnap.exists()
        ? (aboutSnap.data() as SitePageContent)
        : DEFAULT_ABOUT_CONTENT,
      communities: dbHasContent ? communities : STARTER_COMMUNITIES,
      groups: dbHasContent ? groups : STARTER_WHATSAPP_GROUPS,
      programs: dbHasContent ? programs : STARTER_PROGRAMS,
      events: dbHasContent ? events : STARTER_EVENTS,
      media: media.length > 0 ? media : STARTER_MEDIA_ASSETS,
      articles: articles.length > 0 ? articles : STARTER_ARTICLES,
      circleProposals: circleProposals.length > 0 ? circleProposals : STARTER_CIRCLE_PROPOSALS,
      partners,
      prashnaPosts,
      usingStarterFallback: !dbHasContent,
    };
  } catch (error) {
    console.warn('Loading starter catalog view:', error);
    return {
      settings: DEFAULT_SITE_SETTINGS,
      homeContent: DEFAULT_HOME_CONTENT,
      aboutContent: DEFAULT_ABOUT_CONTENT,
      communities: STARTER_COMMUNITIES,
      groups: STARTER_WHATSAPP_GROUPS,
      programs: STARTER_PROGRAMS,
      events: STARTER_EVENTS,
      media: STARTER_MEDIA_ASSETS,
      articles: STARTER_ARTICLES,
      circleProposals: STARTER_CIRCLE_PROPOSALS,
      partners: [],
      prashnaPosts: [],
      usingStarterFallback: true,
    };
  }
}

export async function submitPublicEnquiry(payload: {
  fullName: string;
  email: string;
  phone: string;
  enquiryType: EnquiryType;
  subject: string;
  message: string;
  relatedType?: RelatedEntityType;
  relatedId?: string;
  relatedTitle?: string;
}): Promise<void> {
  const id = makeDocId('enq');
  const path = `enquiries/${id}`;
  try {
    await setDoc(doc(db, 'enquiries', id), {
      fullName: payload.fullName.trim().slice(0, 120),
      email: payload.email.trim().slice(0, 200),
      phone: payload.phone.trim().slice(0, 40),
      enquiryType: payload.enquiryType,
      subject: payload.subject.trim().slice(0, 160),
      message: payload.message.trim().slice(0, 2500),
      relatedType: payload.relatedType || 'none',
      relatedId: (payload.relatedId || '').slice(0, 128),
      relatedTitle: (payload.relatedTitle || '').slice(0, 160),
      status: 'new',
      internalNotes: '',
      followUpAction: '',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

// --- Administrator Operations ---

export async function loadAdminSiteData(): Promise<AdminSiteBundle> {
  try {
    const [
      settingsSnap,
      homeSnap,
      aboutSnap,
      commSnap,
      grpSnap,
      privSnap,
      progSnap,
      evtSnap,
      enqSnap,
      mediaSnap,
      articlesSnap,
      articleSubsSnap,
      circlesSnap,
      partnersSnap,
      prashnaSnap,
      newsletterSnap,
      adminsSnap,
    ] = await Promise.all([
      getDoc(doc(db, 'siteSettings', 'main')),
      getDoc(doc(db, 'sitePages', 'home')),
      getDoc(doc(db, 'sitePages', 'about')),
      getDocs(query(collection(db, 'communities'), limit(100))),
      getDocs(query(collection(db, 'whatsappGroups'), limit(200))),
      getDocs(query(collection(db, 'whatsappGroupPrivate'), limit(200))),
      getDocs(query(collection(db, 'programs'), limit(200))),
      getDocs(query(collection(db, 'events'), limit(100))),
      getDocs(query(collection(db, 'enquiries'), limit(200))),
      getDocs(query(collection(db, 'media'), limit(100))),
      getDocs(query(collection(db, 'articles'), limit(150))).catch(() => null),
      getDocs(query(collection(db, 'articleSubmissions'), limit(150))).catch(() => null),
      getDocs(query(collection(db, 'circleProposals'), limit(120))),
      getDocs(query(collection(db, 'partners'), limit(100))),
      getDocs(query(collection(db, 'prashnaPosts'), limit(150))).catch(() => null),
      getDocs(query(collection(db, 'newsletterSubscribers'), limit(300))).catch(() => null),
      getDocs(query(collection(db, 'admins'), limit(50))),
    ]);

    const communities = commSnap.docs
      .map((d) => ({ id: d.id, ...(d.data() as Omit<Community, 'id'>) }))
      .sort((a, b) => (a.sortOrder ?? 99) - (b.sortOrder ?? 99));
    const groups = grpSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<WhatsAppGroup, 'id'>) }));
    const privateGroupLinks: Record<string, WhatsAppGroupPrivate> = {};
    privSnap.docs.forEach((d) => {
      privateGroupLinks[d.id] = d.data() as WhatsAppGroupPrivate;
    });
    const programs = progSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Program, 'id'>) }));
    const events = evtSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<SunflowrEvent, 'id'>) }));
    const enquiries = enqSnap.docs
      .map((d) => ({ id: d.id, ...(d.data() as Omit<Enquiry, 'id'>) }))
      .sort((a, b) => {
        const at = (a.createdAt as { seconds?: number } | undefined)?.seconds ?? 0;
        const bt = (b.createdAt as { seconds?: number } | undefined)?.seconds ?? 0;
        return bt - at;
      });
    const media = mediaSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<MediaAsset, 'id'>) }));
    const articles = articlesSnap
      ? articlesSnap.docs
          .map((d) => ({ id: d.id, ...(d.data() as Omit<Article, 'id'>) }))
          .sort((a, b) => {
            const at = (a.createdAt as { seconds?: number } | undefined)?.seconds ?? 0;
            const bt = (b.createdAt as { seconds?: number } | undefined)?.seconds ?? 0;
            return bt - at;
          })
      : [];
    const articleSubmissions = articleSubsSnap
      ? articleSubsSnap.docs
          .map((d) => ({ id: d.id, ...(d.data() as Omit<ArticleSubmission, 'id'>) }))
          .sort((a, b) => {
            const order: Record<ArticleSubmissionStatus, number> = {
              pending: 0,
              approved: 1,
              declined: 2,
              spam: 3,
            };
            if (order[a.status] !== order[b.status]) return order[a.status] - order[b.status];
            const at = (a.createdAt as { seconds?: number } | undefined)?.seconds ?? 0;
            const bt = (b.createdAt as { seconds?: number } | undefined)?.seconds ?? 0;
            return bt - at;
          })
      : [];
    const circleProposals = circlesSnap.docs
      .map((d) => ({ id: d.id, ...(d.data() as Omit<CircleProposal, 'id'>) }))
      .sort((a, b) => {
        const order: Record<CircleProposalStatus, number> = { pending: 0, ready: 1, open: 2, live: 3, archived: 4 };
        if (order[a.status] !== order[b.status]) return order[a.status] - order[b.status];
        return (b.handCount ?? 0) - (a.handCount ?? 0);
      });
    const partners = partnersSnap.docs
      .map((d) => ({ id: d.id, ...(d.data() as Omit<Partner, 'id'>) }))
      .sort((a, b) => (a.sortOrder ?? 99) - (b.sortOrder ?? 99));
    const prashnaPosts = prashnaSnap
      ? prashnaSnap.docs
          .map((d) => ({ id: d.id, ...(d.data() as Omit<PrashnaPost, 'id'>) }))
          .sort((a, b) => {
            const order: Record<PrashnaPostStatus, number> = {
              pending: 0,
              published: 1,
              archived: 2,
            };
            if (order[a.status] !== order[b.status]) return order[a.status] - order[b.status];
            const at = (a.createdAt as { seconds?: number } | undefined)?.seconds ?? 0;
            const bt = (b.createdAt as { seconds?: number } | undefined)?.seconds ?? 0;
            return bt - at;
          })
      : [];
    const newsletterSubscribers = newsletterSnap
      ? newsletterSnap.docs
          .map((d) => ({ id: d.id, ...(d.data() as Omit<NewsletterSubscriber, 'id'>) }))
          .sort((a, b) => {
            const at = (a.createdAt as { seconds?: number } | undefined)?.seconds ?? 0;
            const bt = (b.createdAt as { seconds?: number } | undefined)?.seconds ?? 0;
            return bt - at;
          })
      : [];
    const admins = adminsSnap.docs.map((d) => {
      const data = d.data() as Partial<AdminUserRecord>;
      return {
        uid: d.id,
        email: data.email || '',
        displayName: data.displayName || 'Co-Admin',
        role: 'admin' as const,
        createdAt: data.createdAt,
      };
    });

    return {
      settings: settingsSnap.exists()
        ? (settingsSnap.data() as SiteSettings)
        : DEFAULT_SITE_SETTINGS,
      homeContent: homeSnap.exists()
        ? (homeSnap.data() as SitePageContent)
        : DEFAULT_HOME_CONTENT,
      aboutContent: aboutSnap.exists()
        ? (aboutSnap.data() as SitePageContent)
        : DEFAULT_ABOUT_CONTENT,
      communities,
      groups,
      privateGroupLinks,
      programs,
      events,
      enquiries,
      media,
      articles,
      articleSubmissions,
      circleProposals,
      partners,
      prashnaPosts,
      newsletterSubscribers,
      admins,
      hasDatabaseRecords:
        settingsSnap.exists() || communities.length > 0 || programs.length > 0 || events.length > 0,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'admin-bundle');
  }
}

export async function seedStarterContentToFirestore(): Promise<void> {
  try {
    const batch = writeBatch(db);
    const now = serverTimestamp();

    batch.set(doc(db, 'siteSettings', 'main'), {
      ...DEFAULT_SITE_SETTINGS,
      updatedAt: now,
    });
    batch.set(doc(db, 'sitePages', 'home'), {
      ...DEFAULT_HOME_CONTENT,
      updatedAt: now,
    });
    batch.set(doc(db, 'sitePages', 'about'), {
      ...DEFAULT_ABOUT_CONTENT,
      updatedAt: now,
    });

    for (const c of STARTER_COMMUNITIES) {
      const { id, ...rest } = c;
      batch.set(doc(db, 'communities', id), { ...rest, createdAt: now, updatedAt: now });
    }
    for (const m of STARTER_MEDIA_ASSETS) {
      const { id, ...rest } = m;
      batch.set(doc(db, 'media', id), { ...rest, createdAt: now });
    }
    await batch.commit();

    const batch2 = writeBatch(db);
    for (const g of STARTER_WHATSAPP_GROUPS) {
      const { id, ...rest } = g;
      batch2.set(doc(db, 'whatsappGroups', id), { ...rest, createdAt: now, updatedAt: now });
    }
    for (const p of STARTER_PROGRAMS) {
      const { id, ...rest } = p;
      batch2.set(doc(db, 'programs', id), { ...rest, createdAt: now, updatedAt: now });
    }
    for (const e of STARTER_EVENTS) {
      const { id, ...rest } = e;
      batch2.set(doc(db, 'events', id), { ...rest, createdAt: now, updatedAt: now });
    }
    for (const a of STARTER_ARTICLES) {
      const { id, ...rest } = a;
      batch2.set(doc(db, 'articles', id), { ...rest, createdAt: now, updatedAt: now });
    }
    for (const p of STARTER_CIRCLE_PROPOSALS) {
      const { id, ...rest } = p;
      batch2.set(doc(db, 'circleProposals', id), { ...rest, createdAt: now, updatedAt: now });
    }
    await batch2.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'seed-starter-content');
  }
}

export async function saveSiteSettings(settings: Omit<SiteSettings, 'updatedAt'>): Promise<void> {
  const path = 'siteSettings/main';
  try {
    const ref = doc(db, 'siteSettings', 'main');
    const existing = await getDoc(ref);
    const payload = {
      platformName: settings.platformName.trim().slice(0, 60),
      tagline: settings.tagline.trim().slice(0, 120),
      shortIntro: settings.shortIntro.trim().slice(0, 500),
      contactEmail: settings.contactEmail.trim().slice(0, 200),
      whatsappContact: settings.whatsappContact.trim().slice(0, 200),
      locationLabel: settings.locationLabel.trim().slice(0, 160),
      instagramUrl: settings.instagramUrl.trim().slice(0, 400),
      linkedinUrl: settings.linkedinUrl.trim().slice(0, 400),
      youtubeUrl: settings.youtubeUrl.trim().slice(0, 400),
      announcementText: settings.announcementText.trim().slice(0, 240),
      updatedAt: serverTimestamp(),
    };
    if (existing.exists()) {
      await updateDoc(ref, payload);
    } else {
      await setDoc(ref, payload);
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function saveSitePage(content: Omit<SitePageContent, 'updatedAt'>): Promise<void> {
  const path = `sitePages/${content.pageKey}`;
  try {
    const ref = doc(db, 'sitePages', content.pageKey);
    const existing = await getDoc(ref);
    const payload = {
      pageKey: content.pageKey,
      heroTitle: content.heroTitle.trim().slice(0, 160),
      heroSubtitle: content.heroSubtitle.trim().slice(0, 600),
      introHeading: content.introHeading.trim().slice(0, 160),
      introBody: content.introBody.trim().slice(0, 2000),
      secondaryHeading: content.secondaryHeading.trim().slice(0, 160),
      secondaryBody: content.secondaryBody.trim().slice(0, 2000),
      missionText: content.missionText.trim().slice(0, 800),
      visionText: content.visionText.trim().slice(0, 800),
      heroImageUrl: normalizeImageUrl(content.heroImageUrl || '').slice(0, 600),
      whoWeAreImageUrl: normalizeImageUrl(content.whoWeAreImageUrl || '').slice(0, 600),
      whatWeDoImage1Url: normalizeImageUrl(content.whatWeDoImage1Url || '').slice(0, 600),
      whatWeDoImage2Url: normalizeImageUrl(content.whatWeDoImage2Url || '').slice(0, 600),
      whatWeDoImage3Url: normalizeImageUrl(content.whatWeDoImage3Url || '').slice(0, 600),
      ctaImageUrl: normalizeImageUrl(content.ctaImageUrl || '').slice(0, 600),
      updatedAt: serverTimestamp(),
    };
    if (existing.exists()) {
      const { pageKey: _pk, ...updateFields } = payload;
      void _pk;
      await updateDoc(ref, updateFields);
    } else {
      await setDoc(ref, payload);
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function upsertCommunity(community: Omit<Community, 'id' | 'createdAt' | 'updatedAt'>, existingId?: string): Promise<string> {
  const id = existingId || makeDocId('comm');
  const path = `communities/${id}`;
  try {
    const ref = doc(db, 'communities', id);
    const fields = {
      slug: community.slug.trim().slice(0, 80),
      name: community.name.trim().slice(0, 120),
      shortDescription: community.shortDescription.trim().slice(0, 320),
      introduction: community.introduction.trim().slice(0, 2000),
      purpose: community.purpose.trim().slice(0, 1000),
      whoShouldJoin: community.whoShouldJoin.trim().slice(0, 800),
      activities: community.activities.map((a) => a.trim()).filter(Boolean).slice(0, 10),
      announcements: community.announcements.trim().slice(0, 1000),
      participationInstructions: community.participationInstructions.trim().slice(0, 1000),
      imageUrl: community.imageUrl.trim().slice(0, 600),
      status: community.status,
      featured: Boolean(community.featured),
      sortOrder: Number(community.sortOrder) || 1,
      updatedAt: serverTimestamp(),
    };
    if (existingId) {
      await updateDoc(ref, fields);
    } else {
      await setDoc(ref, { ...fields, createdAt: serverTimestamp() });
    }
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function removeCommunity(id: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'communities', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `communities/${id}`);
  }
}

export async function upsertWhatsAppGroup(
  group: Omit<WhatsAppGroup, 'id' | 'createdAt' | 'updatedAt'>,
  privateInviteUrl: string,
  internalNotes: string,
  existingId?: string
): Promise<string> {
  const id = existingId || makeDocId('grp');
  const path = `whatsappGroups/${id}`;
  try {
    const ref = doc(db, 'whatsappGroups', id);
    const safeOpenUrl = group.access === 'open' ? group.openInviteUrl.trim().slice(0, 400) : '';
    const fields = {
      communityId: group.communityId.trim().slice(0, 128),
      name: group.name.trim().slice(0, 120),
      description: group.description.trim().slice(0, 600),
      intendedMembers: group.intendedMembers.trim().slice(0, 300),
      topics: group.topics.trim().slice(0, 400),
      rules: group.rules.trim().slice(0, 800),
      language: group.language.trim().slice(0, 80),
      access: group.access,
      groupStatus: group.groupStatus,
      openInviteUrl: safeOpenUrl,
      publishStatus: group.publishStatus,
      updatedAt: serverTimestamp(),
    };
    if (existingId) {
      await updateDoc(ref, fields);
    } else {
      await setDoc(ref, { ...fields, createdAt: serverTimestamp() });
    }

    if (group.access === 'approval' || privateInviteUrl.trim() || internalNotes.trim()) {
      const privRef = doc(db, 'whatsappGroupPrivate', id);
      const privExisting = await getDoc(privRef);
      const privFields = {
        groupId: id,
        privateInviteUrl: privateInviteUrl.trim().slice(0, 400),
        internalNotes: internalNotes.trim().slice(0, 1000),
        updatedAt: serverTimestamp(),
      };
      if (privExisting.exists()) {
        await updateDoc(privRef, {
          privateInviteUrl: privFields.privateInviteUrl,
          internalNotes: privFields.internalNotes,
          updatedAt: privFields.updatedAt,
        });
      } else {
        await setDoc(privRef, privFields);
      }
    }
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function removeWhatsAppGroup(id: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'whatsappGroups', id));
    const privRef = doc(db, 'whatsappGroupPrivate', id);
    const privSnap = await getDoc(privRef);
    if (privSnap.exists()) {
      await deleteDoc(privRef);
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `whatsappGroups/${id}`);
  }
}

export async function upsertProgram(
  program: Omit<Program, 'id' | 'createdAt' | 'updatedAt'>,
  existingId?: string
): Promise<string> {
  const id = existingId || makeDocId('prog');
  const path = `programs/${id}`;
  try {
    const ref = doc(db, 'programs', id);
    const fields = {
      slug: program.slug.trim().slice(0, 100),
      kind: program.kind,
      title: program.title.trim().slice(0, 140),
      category: program.category.trim().slice(0, 80),
      summary: program.summary.trim().slice(0, 360),
      description: program.description.trim().slice(0, 2500),
      speakerOrOrganiser: program.speakerOrOrganiser.trim().slice(0, 160),
      scheduleLabel: program.scheduleLabel.trim().slice(0, 120),
      format: program.format,
      venueOrDetails: program.venueOrDetails.trim().slice(0, 240),
      audience: program.audience.trim().slice(0, 200),
      relatedCommunityId: program.relatedCommunityId.trim().slice(0, 128),
      postSessionUpdates: program.postSessionUpdates.trim().slice(0, 1500),
      imageUrl: program.imageUrl.trim().slice(0, 600),
      status: program.status,
      featured: Boolean(program.featured),
      updatedAt: serverTimestamp(),
    };
    if (existingId) {
      await updateDoc(ref, fields);
    } else {
      await setDoc(ref, { ...fields, createdAt: serverTimestamp() });
    }
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function removeProgram(id: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'programs', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `programs/${id}`);
  }
}

export async function upsertEvent(
  event: Omit<SunflowrEvent, 'id' | 'createdAt' | 'updatedAt'>,
  existingId?: string
): Promise<string> {
  const id = existingId || makeDocId('evt');
  const path = `events/${id}`;
  try {
    const ref = doc(db, 'events', id);
    const fields = {
      slug: event.slug.trim().slice(0, 100),
      title: event.title.trim().slice(0, 140),
      category: event.category.trim().slice(0, 80),
      shortDescription: event.shortDescription.trim().slice(0, 360),
      fullDescription: event.fullDescription.trim().slice(0, 2500),
      purpose: event.purpose.trim().slice(0, 1000),
      schedule: event.schedule.trim().slice(0, 600),
      dateLabel: event.dateLabel.trim().slice(0, 80),
      timeLabel: event.timeLabel.trim().slice(0, 80),
      format: event.format,
      venue: event.venue.trim().slice(0, 240),
      speaker: event.speaker.trim().slice(0, 160),
      participationInfo: event.participationInfo.trim().slice(0, 600),
      eventStatus: event.eventStatus,
      publishStatus: event.publishStatus,
      featured: Boolean(event.featured),
      relatedCommunityId: event.relatedCommunityId.trim().slice(0, 128),
      postUpdates: event.postUpdates.trim().slice(0, 1500),
      imageUrl: event.imageUrl.trim().slice(0, 600),
      updatedAt: serverTimestamp(),
    };
    if (existingId) {
      await updateDoc(ref, fields);
    } else {
      await setDoc(ref, { ...fields, createdAt: serverTimestamp() });
    }
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function removeEvent(id: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'events', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `events/${id}`);
  }
}

export async function updateEnquiryAdmin(
  id: string,
  updates: { status: EnquiryStatus; internalNotes: string; followUpAction: string }
): Promise<void> {
  const path = `enquiries/${id}`;
  try {
    await updateDoc(doc(db, 'enquiries', id), {
      status: updates.status,
      internalNotes: updates.internalNotes.slice(0, 2000),
      followUpAction: updates.followUpAction.slice(0, 400),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function removeEnquiry(id: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'enquiries', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `enquiries/${id}`);
  }
}

export async function addMediaAsset(asset: Omit<MediaAsset, 'id' | 'createdAt'>): Promise<string> {
  const id = makeDocId('media');
  try {
    await setDoc(doc(db, 'media', id), {
      title: asset.title.trim().slice(0, 120),
      url: normalizeImageUrl(asset.url).slice(0, 600),
      altText: asset.altText.trim().slice(0, 240),
      category: asset.category,
      createdAt: serverTimestamp(),
    });
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `media/${id}`);
  }
}

export async function removeMediaAsset(id: string, url?: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'media', id));
    await deleteUploadedMediaDocIfOwned(url);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `media/${id}`);
  }
}

// --- Administrator Access & Quick Publish Controls ---

export async function addAdminUser(input: {
  uid: string;
  email: string;
  displayName: string;
}): Promise<void> {
  const uid = input.uid.trim();
  const email = input.email.trim().toLowerCase();
  const displayName = input.displayName.trim();

  if (!/^[a-zA-Z0-9_-]{1,128}$/.test(uid)) {
    throw new Error('Enter a valid Firebase User ID (letters, numbers, hyphens, or underscores).');
  }
  if (!isValidEmail(email)) {
    throw new Error('Enter a valid Google email address.');
  }
  if (displayName.length < 1 || displayName.length > 120) {
    throw new Error('Enter a display name for this administrator.');
  }

  const path = `admins/${uid}`;
  try {
    await setDoc(doc(db, 'admins', uid), {
      uid,
      email,
      displayName,
      role: 'admin',
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function removeAdminUser(uid: string): Promise<void> {
  const cleanUid = uid.trim();
  if (!/^[a-zA-Z0-9_-]{1,128}$/.test(cleanUid)) {
    throw new Error('Invalid administrator ID.');
  }
  try {
    await deleteDoc(doc(db, 'admins', cleanUid));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `admins/${cleanUid}`);
  }
}

export async function setCommunityStatus(id: string, status: PublishStatus): Promise<void> {
  const path = `communities/${id}`;
  try {
    await updateDoc(doc(db, 'communities', id), {
      status,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function setProgramStatus(id: string, status: PublishStatus): Promise<void> {
  const path = `programs/${id}`;
  try {
    await updateDoc(doc(db, 'programs', id), {
      status,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function setEventPublishStatus(id: string, publishStatus: PublishStatus): Promise<void> {
  const path = `events/${id}`;
  try {
    await updateDoc(doc(db, 'events', id), {
      publishStatus,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function setGroupPublishStatus(id: string, publishStatus: PublishStatus): Promise<void> {
  const path = `whatsappGroups/${id}`;
  try {
    await updateDoc(doc(db, 'whatsappGroups', id), {
      publishStatus,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

// --- Writers & Articles + No-Login Article Submissions ---

export async function submitPublicArticle(payload: {
  title: string;
  category: ArticleCategory;
  summary: string;
  content: string;
  authorName: string;
  authorRole: string;
  authorOrganization: string;
  authorContact: string;
}): Promise<string> {
  const id = makeDocId('artsub');
  const path = `articleSubmissions/${id}`;
  try {
    await setDoc(doc(db, 'articleSubmissions', id), {
      title: payload.title.trim().slice(0, 160),
      category: payload.category,
      summary: payload.summary.trim().slice(0, 400),
      content: payload.content.trim().slice(0, 25000),
      authorName: payload.authorName.trim().slice(0, 100),
      authorRole: payload.authorRole.trim().slice(0, 100),
      authorOrganization: payload.authorOrganization.trim().slice(0, 120),
      authorContact: payload.authorContact.trim().slice(0, 200),
      status: 'pending',
      internalNotes: '',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function upsertArticle(
  article: Omit<Article, 'id' | 'createdAt' | 'updatedAt'>,
  existingId?: string
): Promise<string> {
  const id = existingId || makeDocId('art');
  const path = `articles/${id}`;
  const cleanSlug = (slugify(article.slug || article.title) || id).slice(0, 100);
  const contentClean = article.content.trim().slice(0, 25000);
  try {
    const ref = doc(db, 'articles', id);
    const fields = {
      slug: cleanSlug,
      title: article.title.trim().slice(0, 160),
      summary: article.summary.trim().slice(0, 400),
      content: contentClean,
      category: article.category,
      authorName: article.authorName.trim().slice(0, 100),
      authorRole: article.authorRole.trim().slice(0, 100),
      authorOrganization: article.authorOrganization.trim().slice(0, 120),
      imageUrl: normalizeImageUrl(article.imageUrl || '').slice(0, 600),
      readMinutes: estimateReadMinutes(contentClean),
      featured: Boolean(article.featured),
      status: article.status,
      updatedAt: serverTimestamp(),
    };
    if (existingId) {
      await updateDoc(ref, fields);
    } else {
      await setDoc(ref, { ...fields, createdAt: serverTimestamp() });
    }
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function setArticleStatus(id: string, status: PublishStatus): Promise<void> {
  try {
    await updateDoc(doc(db, 'articles', id), {
      status,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `articles/${id}`);
  }
}

export async function removeArticle(id: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'articles', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `articles/${id}`);
  }
}

export async function approveArticleSubmission(
  submission: ArticleSubmission,
  imageUrl = ''
): Promise<string> {
  // Strictly strip private authorContact before publishing to the public articles collection
  const articleId = makeDocId('art');
  const cleanSummary =
    submission.summary.trim() ||
    submission.content.trim().replace(/\s+/g, ' ').slice(0, 220);
  const cleanSlug = (
    slugify(submission.title) || articleId
  ).slice(0, 90) + `-${articleId.slice(-4)}`;

  try {
    const batch = writeBatch(db);
    const now = serverTimestamp();
    batch.set(doc(db, 'articles', articleId), {
      slug: cleanSlug.slice(0, 100),
      title: submission.title.trim().slice(0, 160),
      summary: cleanSummary.slice(0, 400),
      content: submission.content.trim().slice(0, 25000),
      category: submission.category,
      authorName: submission.authorName.trim().slice(0, 100),
      authorRole: submission.authorRole.trim().slice(0, 100),
      authorOrganization: submission.authorOrganization.trim().slice(0, 120),
      imageUrl: normalizeImageUrl(imageUrl).slice(0, 600),
      readMinutes: estimateReadMinutes(submission.content),
      featured: false,
      status: 'published',
      createdAt: now,
      updatedAt: now,
    });
    batch.update(doc(db, 'articleSubmissions', submission.id), {
      status: 'approved',
      updatedAt: now,
    });
    await batch.commit();
    return articleId;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `articles/${articleId}`);
  }
}

export async function updateArticleSubmissionStatus(
  subId: string,
  status: ArticleSubmissionStatus,
  internalNotes?: string
): Promise<void> {
  try {
    const updates: Record<string, unknown> = {
      status,
      updatedAt: serverTimestamp(),
    };
    if (internalNotes !== undefined) {
      updates.internalNotes = internalNotes.slice(0, 2000);
    }
    await updateDoc(doc(db, 'articleSubmissions', subId), updates);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `articleSubmissions/${subId}`);
  }
}

export async function removeArticleSubmission(subId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'articleSubmissions', subId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `articleSubmissions/${subId}`);
  }
}

export async function seedStarterArticlesToFirestore(): Promise<void> {
  try {
    const batch = writeBatch(db);
    const now = serverTimestamp();
    for (const a of STARTER_ARTICLES) {
      const { id, ...rest } = a;
      batch.set(doc(db, 'articles', id), { ...rest, createdAt: now, updatedAt: now });
    }
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'seed-articles');
  }
}

// --- Raise Your Hand (Circle Proposals) ---

export async function submitPublicCircleProposal(payload: {
  title: string;
  category: string;
  description: string;
  format: EventFormat;
  durationLabel: '30 min' | '45 min' | '60 min';
  proposedBy: string;
  communityId: string;
  targetHands: number;
}): Promise<string> {
  const id = makeDocId('circle');
  const path = `circleProposals/${id}`;
  const clampedTarget = Math.min(100, Math.max(3, Math.round(payload.targetHands || 10)));
  try {
    await setDoc(doc(db, 'circleProposals', id), {
      title: payload.title.trim().slice(0, 120),
      category: payload.category.trim().slice(0, 60),
      description: payload.description.trim().slice(0, 600),
      format: payload.format,
      durationLabel: payload.durationLabel,
      proposedBy: payload.proposedBy.trim().slice(0, 60),
      communityId: (payload.communityId || '').trim().slice(0, 128),
      targetHands: clampedTarget,
      handCount: 1,
      status: 'pending',
      featured: false,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function createAdminCircleProposal(payload: {
  title: string;
  category: string;
  description: string;
  format: EventFormat;
  durationLabel: '30 min' | '45 min' | '60 min';
  proposedBy: string;
  communityId: string;
  targetHands: number;
  featured: boolean;
}): Promise<string> {
  const id = makeDocId('circle');
  const path = `circleProposals/${id}`;
  const clampedTarget = Math.min(100, Math.max(3, Math.round(payload.targetHands || 10)));
  try {
    await setDoc(doc(db, 'circleProposals', id), {
      title: payload.title.trim().slice(0, 120),
      category: payload.category.trim().slice(0, 60),
      description: payload.description.trim().slice(0, 600),
      format: payload.format,
      durationLabel: payload.durationLabel,
      proposedBy: payload.proposedBy.trim().slice(0, 60),
      communityId: (payload.communityId || '').trim().slice(0, 128),
      targetHands: clampedTarget,
      handCount: 1,
      status: 'open',
      featured: Boolean(payload.featured),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function raiseHandForCircle(proposalId: string): Promise<boolean> {
  try {
    await updateDoc(doc(db, 'circleProposals', proposalId), {
      handCount: increment(1),
      updatedAt: serverTimestamp(),
    });
    return true;
  } catch (error) {
    console.warn('Could not persist raised hand (preview item or offline):', error);
    return false;
  }
}

export async function updateCircleProposalModeration(
  proposalId: string,
  updates: { status?: CircleProposalStatus; featured?: boolean }
): Promise<void> {
  const path = `circleProposals/${proposalId}`;
  try {
    await updateDoc(doc(db, 'circleProposals', proposalId), {
      ...updates,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function removeCircleProposal(proposalId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'circleProposals', proposalId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `circleProposals/${proposalId}`);
  }
}

export async function seedCommunityPulseStarter(): Promise<void> {
  try {
    const batch = writeBatch(db);
    const now = serverTimestamp();
    for (const p of STARTER_CIRCLE_PROPOSALS) {
      const { id, ...rest } = p;
      batch.set(doc(db, 'circleProposals', id), { ...rest, createdAt: now, updatedAt: now });
    }
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'seed-community-pulse');
  }
}

// --- Home Page Partners (NGOs, Communities, College Groups, Institutions) ---

export async function upsertPartner(
  partner: Omit<Partner, 'id' | 'createdAt' | 'updatedAt'>,
  existingId?: string
): Promise<string> {
  const id = existingId || makeDocId('partner');
  const path = `partners/${id}`;
  try {
    const ref = doc(db, 'partners', id);
    const fields = {
      name: partner.name.trim().slice(0, 120),
      category: partner.category,
      description: partner.description.trim().slice(0, 280),
      location: partner.location.trim().slice(0, 100),
      logoUrl: partner.logoUrl.trim().slice(0, 600),
      websiteUrl: partner.websiteUrl.trim().slice(0, 400),
      status: partner.status,
      sortOrder: Number.isFinite(Number(partner.sortOrder)) ? Number(partner.sortOrder) : 1,
      updatedAt: serverTimestamp(),
    };
    if (existingId) {
      await updateDoc(ref, fields);
    } else {
      await setDoc(ref, { ...fields, createdAt: serverTimestamp() });
    }
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function setPartnerStatus(id: string, status: PublishStatus): Promise<void> {
  const path = `partners/${id}`;
  try {
    await updateDoc(doc(db, 'partners', id), {
      status,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function removePartner(id: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'partners', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `partners/${id}`);
  }
}

// --- Email-Only Newsletter Subscribers ---

export async function submitNewsletterSubscription(email: string): Promise<string> {
  const cleanEmail = email.trim().toLowerCase().slice(0, 200);
  const id = makeDocId('sub');
  const path = `newsletterSubscribers/${id}`;
  try {
    await setDoc(doc(db, 'newsletterSubscribers', id), {
      email: cleanEmail,
      status: 'active',
      createdAt: serverTimestamp(),
    });
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateNewsletterStatus(
  id: string,
  status: NewsletterSubscriberStatus
): Promise<void> {
  try {
    await updateDoc(doc(db, 'newsletterSubscribers', id), { status });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `newsletterSubscribers/${id}`);
  }
}

export async function removeNewsletterSubscriber(id: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'newsletterSubscribers', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `newsletterSubscribers/${id}`);
  }
}

// --- PRASHNA – The Annual Dialogue Community Posts ---

export async function submitPublicPrashnaPost(payload: {
  title: string;
  message: string;
  area: PrashnaArea;
  format: PrashnaFormat;
  authorName: string;
  authorRole: string;
}): Promise<string> {
  const id = makeDocId('prashna');
  const path = `prashnaPosts/${id}`;
  try {
    await setDoc(doc(db, 'prashnaPosts', id), {
      title: payload.title.trim().slice(0, 140),
      message: payload.message.trim().slice(0, 1500),
      area: payload.area,
      format: payload.format,
      authorName: payload.authorName.trim().slice(0, 80),
      authorRole: payload.authorRole.trim().slice(0, 80),
      status: 'pending',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function setPrashnaPostStatus(
  id: string,
  status: PrashnaPostStatus
): Promise<void> {
  try {
    await updateDoc(doc(db, 'prashnaPosts', id), {
      status,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `prashnaPosts/${id}`);
  }
}

export async function removePrashnaPost(id: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'prashnaPosts', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `prashnaPosts/${id}`);
  }
}
