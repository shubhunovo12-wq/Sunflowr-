import { useCallback, useEffect, useRef, useState } from 'react';
import { signOut, type User } from 'firebase/auth';
import {
  BookOpen,
  Calendar,
  Download,
  ExternalLink,
  FileText,
  Handshake,
  Image as ImageIcon,
  Inbox,
  LayoutDashboard,
  Loader2,
  LogOut,
  MessageSquare,
  PenLine,
  Plus,
  Settings,
  ShieldCheck,
  Sparkles,
  Trash2,
  Upload,
  Users,
} from 'lucide-react';
import { BrandMark } from '../../components/BrandMark';
import { ImagePickerField } from '../../components/ImagePickerField';
import { SafeImage } from '../../components/SafeImage';
import {
  addAdminUser,
  addMediaAsset,
  approveArticleSubmission,
  createAdminCircleProposal,
  loadAdminSiteData,
  removeAdminUser,
  removeArticle,
  removeArticleSubmission,
  removeCircleProposal,
  removeCommunity,
  removeEnquiry,
  removeEvent,
  removeMediaAsset,
  removeNewsletterSubscriber,
  removePartner,
  removeProgram,
  removeWhatsAppGroup,
  saveSitePage,
  saveSiteSettings,
  seedCommunityPulseStarter,
  seedStarterArticlesToFirestore,
  seedStarterContentToFirestore,
  setArticleStatus,
  setCommunityStatus,
  setEventPublishStatus,
  setGroupPublishStatus,
  setPartnerStatus,
  setProgramStatus,
  updateArticleSubmissionStatus,
  updateCircleProposalModeration,
  updateEnquiryAdmin,
  updateNewsletterStatus,
  upsertArticle,
  upsertCommunity,
  upsertEvent,
  upsertPartner,
  upsertProgram,
  upsertWhatsAppGroup,
  type AdminSiteBundle,
} from '../../lib/dataService';
import { auth, BOOTSTRAPPED_ADMIN_EMAIL, CO_ADMIN_EMAILS } from '../../lib/firebase';
import { uploadImageToStorage } from '../../lib/imageUpload';
import { useRouter } from '../../lib/router';
import {
  CIRCLE_STATUS_LABELS,
  ENQUIRY_STATUSES,
  EVENT_STATUS_LABELS,
  formatFirestoreTime,
  GROUP_STATUS_LABELS,
  isValidEmail,
  isValidSafeUrl,
  normalizeImageUrl,
  PARTNER_CATEGORIES,
  PARTNER_CATEGORY_LABELS,
  type Article,
  type ArticleSubmission,
  type CircleProposalStatus,
  type Community,
  type Enquiry,
  type EnquiryStatus,
  type EventFormat,
  type MediaAsset,
  type NewsletterSubscriberStatus,
  type Partner,
  type PartnerCategory,
  type Program,
  type PublishStatus,
  type SitePageContent,
  type SiteSettings,
  type SunflowrEvent,
  type WhatsAppGroup,
} from '../../types/sunflowr';
import {
  ArticleEditor,
  CommunityEditor,
  EventEditor,
  ProgramEditor,
  WhatsAppGroupEditor,
} from './AdminContentEditors';

type AdminTab =
  | 'overview'
  | 'pages'
  | 'articles'
  | 'programs'
  | 'communities'
  | 'groups'
  | 'events'
  | 'partners'
  | 'pulse'
  | 'enquiries'
  | 'media'
  | 'security'
  | 'settings';

const SIDEBAR_ITEMS: { id: AdminTab; label: string; icon: typeof LayoutDashboard }[] = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'pages', label: 'Home, About & Images', icon: FileText },
  { id: 'articles', label: 'Writers & Articles', icon: PenLine },
  { id: 'programs', label: 'Education & Volunteering', icon: BookOpen },
  { id: 'communities', label: 'Communities', icon: Users },
  { id: 'groups', label: 'WhatsApp Groups', icon: MessageSquare },
  { id: 'events', label: 'Events & Activities', icon: Calendar },
  { id: 'partners', label: 'Partners', icon: Handshake },
  { id: 'pulse', label: 'Circle Proposals', icon: Sparkles },
  { id: 'enquiries', label: 'Enquiries', icon: Inbox },
  { id: 'media', label: 'Media', icon: ImageIcon },
  { id: 'security', label: 'Security & Admins', icon: ShieldCheck },
  { id: 'settings', label: 'Website Settings', icon: Settings },
];

export function AdminDashboard({
  user,
  onPublicDataChanged,
}: {
  user: User;
  onPublicDataChanged: () => void;
}) {
  const { navigate } = useRouter();
  const [tab, setTab] = useState<AdminTab>('overview');
  const [bundle, setBundle] = useState<AdminSiteBundle | null>(null);
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState('');
  const [seeding, setSeeding] = useState(false);

  // Modal editors
  const [editingComm, setEditingComm] = useState<Community | 'new' | null>(null);
  const [editingGroup, setEditingGroup] = useState<WhatsAppGroup | 'new' | null>(null);
  const [editingProg, setEditingProg] = useState<Program | 'new' | null>(null);
  const [editingEvt, setEditingEvt] = useState<SunflowrEvent | 'new' | null>(null);
  const [editingArticle, setEditingArticle] = useState<Article | 'new' | null>(null);
  const [reviewingSubmission, setReviewingSubmission] = useState<ArticleSubmission | null>(null);
  const [selectedEnquiry, setSelectedEnquiry] = useState<Enquiry | null>(null);
  const [enqStatusFilter, setEnqStatusFilter] = useState<string>('all');
  const [enqCategoryFilter, setEnqCategoryFilter] = useState<
    'all' | 'events' | 'volunteers' | 'communities' | 'partnerships' | 'general' | 'newsletter'
  >('all');

  // Inline page/settings forms
  const [settingsForm, setSettingsForm] = useState<SiteSettings | null>(null);
  const [homeForm, setHomeForm] = useState<SitePageContent | null>(null);
  const [aboutForm, setAboutForm] = useState<SitePageContent | null>(null);
  const homeFormRef = useRef<SitePageContent | null>(null);
  const aboutFormRef = useRef<SitePageContent | null>(null);
  useEffect(() => { homeFormRef.current = homeForm; }, [homeForm]);
  useEffect(() => { aboutFormRef.current = aboutForm; }, [aboutForm]);
  const [newMedia, setNewMedia] = useState({ title: '', url: '', altText: '', category: 'general' as MediaAsset['category'] });
  const [uploadingMediaFile, setUploadingMediaFile] = useState(false);
  const [mediaUploadError, setMediaUploadError] = useState('');
  const [newAdmin, setNewAdmin] = useState({ uid: '', email: '', displayName: '' });
  const [adminError, setAdminError] = useState('');
  const [savingAdmin, setSavingAdmin] = useState(false);
  const [adminCircle, setAdminCircle] = useState({
    title: '',
    category: 'Open Discussion',
    description: '',
    format: 'Online' as EventFormat,
    durationLabel: '45 min' as '30 min' | '45 min' | '60 min',
    proposedBy: 'SUNFLOWR Team',
    communityId: '',
    targetHands: 10,
    featured: false,
  });
  const [editingPartnerId, setEditingPartnerId] = useState<string | null>(null);
  const [partnerForm, setPartnerForm] = useState<{
    name: string;
    category: PartnerCategory;
    description: string;
    location: string;
    logoUrl: string;
    websiteUrl: string;
    status: PublishStatus;
    sortOrder: number;
  }>({
    name: '',
    category: 'ngo',
    description: '',
    location: '',
    logoUrl: '',
    websiteUrl: '',
    status: 'published',
    sortOrder: 1,
  });
  const resetPartnerForm = () => {
    setEditingPartnerId(null);
    setPartnerForm({
      name: '',
      category: 'ngo',
      description: '',
      location: '',
      logoUrl: '',
      websiteUrl: '',
      status: 'published',
      sortOrder: (bundle?.partners.length ?? 0) + 1,
    });
  };
  const [enquiryDraft, setEnquiryDraft] = useState<{ status: EnquiryStatus; internalNotes: string; followUpAction: string }>({
    status: 'new',
    internalNotes: '',
    followUpAction: '',
  });

  const flash = (msg: string) => {
    setFeedback(msg);
    setTimeout(() => setFeedback(''), 3500);
  };

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      const data = await loadAdminSiteData();
      setBundle(data);
      setSettingsForm(data.settings);
      setHomeForm(data.homeContent);
      setAboutForm(data.aboutContent);
      onPublicDataChanged();
    } catch (err) {
      console.error(err);
      flash('Could not load dashboard data. Please check permissions and retry.');
    } finally {
      setLoading(false);
    }
  }, [onPublicDataChanged]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const handleSeed = async () => {
    setSeeding(true);
    try {
      await seedStarterContentToFirestore();
      await refresh();
      flash('Starter SUNFLOWR content saved to your database.');
    } catch (err) {
      console.error(err);
      flash('Could not initialize starter content.');
    } finally {
      setSeeding(false);
    }
  };

  const openEnquiry = (enq: Enquiry) => {
    setSelectedEnquiry(enq);
    setEnquiryDraft({
      status: enq.status,
      internalNotes: enq.internalNotes || '',
      followUpAction: enq.followUpAction || '',
    });
  };

  const saveEnquiry = async () => {
    if (!selectedEnquiry) return;
    await updateEnquiryAdmin(selectedEnquiry.id, enquiryDraft);
    await refresh();
    setSelectedEnquiry(null);
    flash('Enquiry updated.');
  };

  const handleAddMedia = async () => {
    const normalizedUrl = normalizeImageUrl(newMedia.url);
    if (!newMedia.title.trim() || !normalizedUrl) return;
    if (!isValidSafeUrl(normalizedUrl)) {
      flash('Please enter a valid https:// or asset image URL.');
      return;
    }
    await addMediaAsset({ ...newMedia, url: normalizedUrl });
    setNewMedia({ title: '', url: '', altText: '', category: 'general' });
    setMediaUploadError('');
    await refresh();
    flash('Image saved to Media Library.');
  };

  const handleUploadMediaFromDevice = async (file?: File | null) => {
    if (!file) return;
    setMediaUploadError('');
    setUploadingMediaFile(true);
    try {
      const uploaded = await uploadImageToStorage(file, 'media');
      const titleToUse = newMedia.title.trim() || uploaded.suggestedTitle;
      const altToUse = newMedia.altText.trim() || titleToUse;
      await addMediaAsset({
        title: titleToUse,
        url: uploaded.url,
        altText: altToUse,
        category: newMedia.category,
      });
      setNewMedia({ title: '', url: '', altText: '', category: 'general' });
      await refresh();
      flash('Image uploaded from device and added to Media Library.');
    } catch (err) {
      setMediaUploadError(err instanceof Error ? err.message : 'Could not upload image.');
    } finally {
      setUploadingMediaFile(false);
    }
  };

  const handleRegisterUploadedAsset = useCallback(
    async (asset: {
      title: string;
      url: string;
      altText: string;
      category: MediaAsset['category'];
    }) => {
      const id = await addMediaAsset(asset);
      // Append locally instead of calling refresh() so unsaved edits in Home/About/Partner/Modal forms are never wiped out
      setBundle((prev) =>
        prev
          ? {
              ...prev,
              media: [{ id, ...asset, createdAt: new Date() }, ...prev.media],
            }
          : prev
      );
    },
    []
  );

  const applyHomeImageField = useCallback(
    async (
      field:
        | 'heroImageUrl'
        | 'whoWeAreImageUrl'
        | 'whatWeDoImage1Url'
        | 'whatWeDoImage2Url'
        | 'whatWeDoImage3Url'
        | 'ctaImageUrl',
      url: string
    ) => {
      const base = homeFormRef.current;
      if (!base) return;
      const next: SitePageContent = { ...base, [field]: url };
      homeFormRef.current = next;
      setHomeForm(next);
      try {
        if (!isValidSafeUrl(url)) {
          throw new Error('Image link must start with https://');
        }
        await saveSitePage(next);
        onPublicDataChanged();
        flash(url ? 'Image applied live to the Home page.' : 'Image cleared — default photo restored.');
      } catch (err) {
        console.error('Could not apply Home page image:', err);
        flash(err instanceof Error ? err.message : 'Could not save image to Home page.');
        throw err;
      }
    },
    [onPublicDataChanged]
  );

  const applyAboutImageField = useCallback(
    async (field: 'heroImageUrl' | 'whoWeAreImageUrl', url: string) => {
      const base = aboutFormRef.current;
      if (!base) return;
      const next: SitePageContent = { ...base, [field]: url };
      aboutFormRef.current = next;
      setAboutForm(next);
      try {
        if (!isValidSafeUrl(url)) {
          throw new Error('Image link must start with https://');
        }
        await saveSitePage(next);
        onPublicDataChanged();
        flash(url ? 'Image applied live to About Us.' : 'Image cleared — default photo restored.');
      } catch (err) {
        console.error('Could not apply About page image:', err);
        flash(err instanceof Error ? err.message : 'Could not save image to About Us.');
        throw err;
      }
    },
    [onPublicDataChanged]
  );

  const handleAddAdmin = async () => {
    setAdminError('');
    setSavingAdmin(true);
    try {
      await addAdminUser(newAdmin);
      setNewAdmin({ uid: '', email: '', displayName: '' });
      await refresh();
      flash('Co-administrator added.');
    } catch (err) {
      setAdminError(err instanceof Error ? err.message : 'Could not add administrator.');
    } finally {
      setSavingAdmin(false);
    }
  };

  const handleQuickStatusChange = async (
    kind: 'program' | 'community' | 'group' | 'event',
    id: string,
    next: PublishStatus
  ) => {
    try {
      if (kind === 'program') await setProgramStatus(id, next);
      if (kind === 'community') await setCommunityStatus(id, next);
      if (kind === 'group') await setGroupPublishStatus(id, next);
      if (kind === 'event') await setEventPublishStatus(id, next);
      await refresh();
      flash(`Visibility updated to ${next}.`);
    } catch (err) {
      console.error(err);
      flash('Could not update status. Please retry.');
    }
  };

  const publishedCommunitiesCount = bundle?.communities.filter((c) => c.status === 'published').length ?? 0;
  const totalGroupsCount = bundle?.groups.length ?? 0;
  const upcomingEventsCount = bundle?.events.filter((e) => e.publishStatus === 'published' && e.eventStatus !== 'completed' && e.eventStatus !== 'cancelled').length ?? 0;
  const publishedProgramsCount = bundle?.programs.filter((p) => p.status === 'published').length ?? 0;
  const newEnquiriesCount = bundle?.enquiries.filter((e) => e.status === 'new').length ?? 0;
  const pendingArticleSubsCount = bundle?.articleSubmissions.filter((s) => s.status === 'pending').length ?? 0;
  const pendingCirclesCount = bundle?.circleProposals.filter((c) => c.status === 'pending').length ?? 0;
  const pendingPulseCount = pendingCirclesCount;
  const pendingRequestsCount = bundle?.enquiries.filter((e) => (e.status === 'new' || e.status === 'reviewing') && (e.enquiryType === 'WhatsApp group access' || e.enquiryType === 'Education volunteering' || e.enquiryType === 'Event participation')).length ?? 0;
  const approvalGroupsCount = bundle?.groups.filter((g) => g.access === 'approval').length ?? 0;
  const openGroupsMissingLinkCount = bundle?.groups.filter((g) => g.access === 'open' && !g.openInviteUrl.trim()).length ?? 0;
  const hiddenContentCount =
    (bundle?.communities.filter((c) => c.status !== 'published').length ?? 0) +
    (bundle?.programs.filter((p) => p.status !== 'published').length ?? 0) +
    (bundle?.events.filter((e) => e.publishStatus !== 'published').length ?? 0) +
    (bundle?.groups.filter((g) => g.publishStatus !== 'published').length ?? 0);

  const matchesCategory = (e: Enquiry): boolean => {
    if (enqCategoryFilter === 'all') return true;
    if (enqCategoryFilter === 'events') {
      return e.enquiryType === 'Event participation' || e.enquiryType === 'Organising an event';
    }
    if (enqCategoryFilter === 'volunteers') {
      return (
        e.enquiryType === 'Education volunteering' ||
        e.enquiryType === 'Knowledge-sharing contribution'
      );
    }
    if (enqCategoryFilter === 'communities') {
      return (
        e.enquiryType === 'WhatsApp group access' || e.enquiryType === 'Community participation'
      );
    }
    if (enqCategoryFilter === 'partnerships') {
      return e.enquiryType === 'Educational collaboration';
    }
    if (enqCategoryFilter === 'general') {
      return e.enquiryType === 'General enquiry' || e.enquiryType === 'Educational session';
    }
    return false;
  };

  const filteredEnquiries = (bundle?.enquiries || []).filter((e) => {
    if (!matchesCategory(e)) return false;
    return enqStatusFilter === 'all' ? e.status !== 'spam' : e.status === enqStatusFilter;
  });

  // Duplicate detection key: normalized email/phone + enquiryType + relatedId
  const duplicateCounts = new Map<string, number>();
  (bundle?.enquiries || []).forEach((e) => {
    const contactKey = (e.email || e.phone || '').trim().toLowerCase();
    if (!contactKey) return;
    const key = `${contactKey}|${e.enquiryType}|${e.relatedId || ''}`;
    duplicateCounts.set(key, (duplicateCounts.get(key) || 0) + 1);
  });
  const isDuplicateEnquiry = (e: Enquiry) => {
    const contactKey = (e.email || e.phone || '').trim().toLowerCase();
    if (!contactKey) return false;
    return (duplicateCounts.get(`${contactKey}|${e.enquiryType}|${e.relatedId || ''}`) || 0) > 1;
  };

  const csvCell = (raw: unknown): string => {
    const str = String(raw ?? '').replace(/\r?\n/g, ' ');
    const safe = /^[=+\-@\t\r]/.test(str) ? `'${str}` : str;
    return `"${safe.replace(/"/g, '""')}"`;
  };

  const downloadCsv = (filename: string, headers: string[], rows: unknown[][]) => {
    const content = [headers.map(csvCell).join(','), ...rows.map((r) => r.map(csvCell).join(','))].join('\n');
    const blob = new Blob([content], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const subEmailCounts = new Map<string, number>();
  (bundle?.newsletterSubscribers || []).forEach((s) => {
    const key = s.email.trim().toLowerCase();
    subEmailCounts.set(key, (subEmailCounts.get(key) || 0) + 1);
  });

  const communityName = (id: string) =>
    bundle?.communities.find((c) => c.id === id)?.name || 'Unlinked';

  return (
    <div className="min-h-screen bg-[#F5F3FA] flex flex-col lg:flex-row">
      {/* Sidebar */}
      <aside className="w-full lg:w-[260px] bg-[#30245D] text-white shrink-0 flex flex-col">
        <div className="px-6 py-5 border-b border-white/15 flex items-center justify-between">
          <button
            type="button"
            onClick={() => setTab('overview')}
            className="inline-flex items-center gap-2.5 text-base font-extrabold tracking-tight cursor-pointer"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            <BrandMark size={22} variant="light" />
            <span>SUNFLOWR</span>
          </button>
          <span className="text-[11px] text-[#F4C542] font-medium">Admin</span>
        </div>

        <nav className="p-3 flex lg:flex-col gap-1 overflow-x-auto lg:overflow-x-visible">
          {SIDEBAR_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`flex items-center gap-2.5 px-3.5 py-2.5 text-sm font-medium rounded-lg whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  active
                    ? 'bg-white/15 text-[#F4C542]'
                    : 'text-white/80 hover:bg-white/10 hover:text-white'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" strokeWidth={1.75} />
                <span>{item.label}</span>
                {item.id === 'articles' && pendingArticleSubsCount > 0 ? (
                  <span className="ml-auto text-xs font-semibold tabular-nums text-[#F4C542]">
                    {pendingArticleSubsCount}
                  </span>
                ) : null}
                {item.id === 'enquiries' && newEnquiriesCount > 0 ? (
                  <span className="ml-auto text-xs font-semibold tabular-nums text-[#F4C542]">
                    {newEnquiriesCount}
                  </span>
                ) : null}
                {item.id === 'pulse' && pendingPulseCount > 0 ? (
                  <span className="ml-auto text-xs font-semibold tabular-nums text-[#F4C542]">
                    {pendingPulseCount}
                  </span>
                ) : null}
              </button>
            );
          })}
        </nav>

        <div className="mt-auto p-4 border-t border-white/15 hidden lg:block space-y-2 text-xs">
          <p className="text-white/70 truncate">{user.email}</p>
          <button
            type="button"
            onClick={() => navigate('/')}
            className="w-full flex items-center gap-2 py-2 px-3 rounded-lg text-white/85 hover:bg-white/10 cursor-pointer"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            View public website
          </button>
          <button
            type="button"
            onClick={() => signOut(auth)}
            className="w-full flex items-center gap-2 py-2 px-3 rounded-lg text-white/85 hover:bg-white/10 cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            Sign out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 min-w-0 flex flex-col">
        <header className="bg-white border-b border-[#E6E1F0] px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <h1 className="text-lg font-bold text-[#30245D] truncate">
            {SIDEBAR_ITEMS.find((i) => i.id === tab)?.label}
          </h1>
          <div className="flex items-center gap-3 shrink-0">
            {feedback ? (
              <span className="text-xs font-medium text-[#30245D] bg-[#F4C542]/30 px-3 py-1.5 rounded-lg">
                {feedback}
              </span>
            ) : null}
            <button
              type="button"
              onClick={() => navigate('/')}
              className="lg:hidden px-3 py-1.5 text-xs font-semibold border border-[#E6E1F0] text-[#30245D] rounded-lg whitespace-nowrap cursor-pointer"
            >
              Public Site
            </button>
            <button
              type="button"
              onClick={() => signOut(auth)}
              className="lg:hidden px-3 py-1.5 text-xs font-semibold text-[#5C5470] whitespace-nowrap cursor-pointer"
            >
              Sign out
            </button>
          </div>
        </header>

        <div className="p-6 lg:p-8 max-w-6xl w-full space-y-8">
          {loading ? (
            <div className="bg-white border border-[#E6E1F0] rounded-xl p-10 text-sm text-[#5C5470]">
              Loading dashboard records...
            </div>
          ) : null}

          {!loading && bundle && !bundle.hasDatabaseRecords ? (
            <div className="bg-white border border-[#E6E1F0] rounded-xl p-6 sm:p-7 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
              <div>
                <h2 className="text-lg font-bold text-[#30245D]">
                  Initialize starter content in your database
                </h2>
                <p className="mt-1 text-sm text-[#5C5470] max-w-xl">
                  The public website currently previews the starter SUNFLOWR catalog. Save it into Firestore now so you can edit, publish, unpublish, and manage WhatsApp invitation links directly.
                </p>
              </div>
              <button
                type="button"
                disabled={seeding}
                onClick={handleSeed}
                className="px-5 py-2.5 text-sm font-semibold bg-[#F4C542] text-[#201B2B] rounded-lg hover:bg-[#E5B42E] disabled:opacity-60 whitespace-nowrap shrink-0 cursor-pointer"
              >
                {seeding ? 'Saving...' : 'Load Starter Content'}
              </button>
            </div>
          ) : null}

          {/* OVERVIEW */}
          {!loading && bundle && tab === 'overview' ? (
            <div className="space-y-8">
              <div className="grid grid-cols-2 lg:grid-cols-3 gap-5 tabular-nums">
                {[
                  { label: 'Published communities', value: publishedCommunitiesCount },
                  { label: 'WhatsApp groups', value: totalGroupsCount },
                  { label: 'Upcoming events', value: upcomingEventsCount },
                  { label: 'Educational activities', value: publishedProgramsCount },
                  { label: 'New enquiries', value: newEnquiriesCount },
                  { label: 'Pending participation requests', value: pendingRequestsCount },
                ].map((stat) => (
                  <div key={stat.label} className="bg-white border border-[#E6E1F0] rounded-xl p-6">
                    <p className="text-xs font-medium text-[#5C5470]">{stat.label}</p>
                    <p className="mt-2 text-3xl font-bold text-[#30245D]">{stat.value}</p>
                  </div>
                ))}
              </div>

              <div className="bg-white border border-[#E6E1F0] rounded-xl overflow-hidden">
                <div className="px-6 py-4 border-b border-[#E6E1F0] flex items-center justify-between">
                  <h2 className="text-base font-bold text-[#30245D]">Recent Enquiries</h2>
                  <button type="button" onClick={() => setTab('enquiries')} className="text-xs font-semibold text-[#30245D] hover:underline cursor-pointer">
                    View all
                  </button>
                </div>
                {bundle.enquiries.length === 0 ? (
                  <p className="px-6 py-8 text-sm text-[#5C5470]">No visitor enquiries submitted yet.</p>
                ) : (
                  <div className="divide-y divide-[#F5F3FA]">
                    {bundle.enquiries.slice(0, 5).map((enq) => (
                      <div
                        key={enq.id}
                        onClick={() => { setTab('enquiries'); openEnquiry(enq); }}
                        className="px-6 py-4 flex items-center justify-between gap-4 hover:bg-[#F5F3FA]/60 cursor-pointer"
                      >
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-[#30245D] truncate">{enq.subject}</p>
                          <p className="text-xs text-[#5C5470] mt-0.5 truncate">
                            {enq.fullName} · {enq.enquiryType}
                          </p>
                        </div>
                        <span className="text-xs font-medium text-[#5C5470] capitalize shrink-0">
                          {enq.status}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ) : null}

          {/* HOME, ABOUT & PAGE IMAGES */}
          {!loading && bundle && tab === 'pages' && homeForm && aboutForm ? (
            <div className="space-y-8">
              <div className="bg-white border border-[#E6E1F0] rounded-xl p-6 space-y-6">
                <div>
                  <h2 className="text-lg font-bold text-[#30245D]">Homepage Content & Specific Images</h2>
                  <p className="text-xs text-[#5C5470] mt-0.5">
                    Edit the words and upload exact photos for every Home page spot — Hero, Who We Are, What We Do, and Get Involved. Leaving an image empty uses the default SUNFLOWR photo.
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-[#5C5470] mb-1">Hero heading</label>
                    <input className="w-full px-3 py-2 text-sm border border-[#E6E1F0] rounded-lg" value={homeForm.heroTitle} onChange={(e) => setHomeForm({ ...homeForm, heroTitle: e.target.value })} />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#5C5470] mb-1">Hero supporting text</label>
                    <textarea rows={2} className="w-full px-3 py-2 text-sm border border-[#E6E1F0] rounded-lg" value={homeForm.heroSubtitle} onChange={(e) => setHomeForm({ ...homeForm, heroSubtitle: e.target.value })} />
                  </div>
                  <ImagePickerField
                    label="1. Home Hero Banner Image"
                    description="Large main photo on the right side of the Home page top banner · Best fit: 16:10 wide landscape (applies live right away)"
                    value={homeForm.heroImageUrl || ''}
                    onChange={(url) => setHomeForm((prev) => (prev ? { ...prev, heroImageUrl: url } : prev))}
                    onApplyImage={(url) => applyHomeImageField('heroImageUrl', url)}
                    mediaOptions={bundle.media}
                    folder="media"
                    onUploadedToLibrary={handleRegisterUploadedAsset}
                    optional
                  />

                  <div className="pt-5 border-t border-[#E6E1F0] space-y-4">
                    <h3 className="text-sm font-bold text-[#30245D]">Who We Are Section</h3>
                    <div>
                      <label className="block text-xs font-semibold text-[#5C5470] mb-1">Who We Are heading</label>
                      <input className="w-full px-3 py-2 text-sm border border-[#E6E1F0] rounded-lg" value={homeForm.introHeading} onChange={(e) => setHomeForm((prev) => (prev ? { ...prev, introHeading: e.target.value } : prev))} />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#5C5470] mb-1">Who We Are description</label>
                      <textarea rows={3} className="w-full px-3 py-2 text-sm border border-[#E6E1F0] rounded-lg" value={homeForm.introBody} onChange={(e) => setHomeForm((prev) => (prev ? { ...prev, introBody: e.target.value } : prev))} />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#5C5470] mb-1">Short Mission line (shown under Who We Are)</label>
                      <textarea rows={2} className="w-full px-3 py-2 text-sm border border-[#E6E1F0] rounded-lg" value={homeForm.missionText} onChange={(e) => setHomeForm((prev) => (prev ? { ...prev, missionText: e.target.value } : prev))} />
                    </div>
                    <ImagePickerField
                      label="2. Who We Are Section Photo"
                      description="Editorial photo beside the Who We Are story · Best fit: 4:3 horizontal photo showing people, learning, or teamwork"
                      value={homeForm.whoWeAreImageUrl || ''}
                      onChange={(url) => setHomeForm((prev) => (prev ? { ...prev, whoWeAreImageUrl: url } : prev))}
                      onApplyImage={(url) => applyHomeImageField('whoWeAreImageUrl', url)}
                      mediaOptions={bundle.media}
                      folder="media"
                      onUploadedToLibrary={handleRegisterUploadedAsset}
                      optional
                    />
                  </div>

                  <div className="pt-5 border-t border-[#E6E1F0] space-y-4">
                    <h3 className="text-sm font-bold text-[#30245D]">What We Do Section (3 Pillars)</h3>
                    <div>
                      <label className="block text-xs font-semibold text-[#5C5470] mb-1">What We Do heading</label>
                      <input className="w-full px-3 py-2 text-sm border border-[#E6E1F0] rounded-lg" value={homeForm.secondaryHeading} onChange={(e) => setHomeForm((prev) => (prev ? { ...prev, secondaryHeading: e.target.value } : prev))} />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#5C5470] mb-1">What We Do intro text</label>
                      <textarea rows={2} className="w-full px-3 py-2 text-sm border border-[#E6E1F0] rounded-lg" value={homeForm.secondaryBody} onChange={(e) => setHomeForm((prev) => (prev ? { ...prev, secondaryBody: e.target.value } : prev))} />
                    </div>
                    <div className="grid grid-cols-1 gap-4">
                      <ImagePickerField
                        label="3. What We Do — 01 Learning & Discussions"
                        description="Card image for sessions, workshops, and peer discussions · Best fit: 16:10 landscape"
                        value={homeForm.whatWeDoImage1Url || ''}
                        onChange={(url) => setHomeForm((prev) => (prev ? { ...prev, whatWeDoImage1Url: url } : prev))}
                        onApplyImage={(url) => applyHomeImageField('whatWeDoImage1Url', url)}
                        mediaOptions={bundle.media}
                        folder="programs"
                        onUploadedToLibrary={handleRegisterUploadedAsset}
                        optional
                      />
                      <ImagePickerField
                        label="4. What We Do — 02 Volunteering & Impact"
                        description="Card image for teaching support, mentoring, and volunteering drives · Best fit: 16:10 landscape"
                        value={homeForm.whatWeDoImage2Url || ''}
                        onChange={(url) => setHomeForm((prev) => (prev ? { ...prev, whatWeDoImage2Url: url } : prev))}
                        onApplyImage={(url) => applyHomeImageField('whatWeDoImage2Url', url)}
                        mediaOptions={bundle.media}
                        folder="programs"
                        onUploadedToLibrary={handleRegisterUploadedAsset}
                        optional
                      />
                      <ImagePickerField
                        label="5. What We Do — 03 Communities & Circles"
                        description="Card image for Education, Chess, Reading, and Youth communities · Best fit: 16:10 landscape"
                        value={homeForm.whatWeDoImage3Url || ''}
                        onChange={(url) => setHomeForm((prev) => (prev ? { ...prev, whatWeDoImage3Url: url } : prev))}
                        onApplyImage={(url) => applyHomeImageField('whatWeDoImage3Url', url)}
                        mediaOptions={bundle.media}
                        folder="communities"
                        onUploadedToLibrary={handleRegisterUploadedAsset}
                        optional
                      />
                    </div>
                  </div>

                  <div className="pt-5 border-t border-[#E6E1F0]">
                    <ImagePickerField
                      label="6. Bottom “Get Involved” Banner Photo"
                      description="Optional photo behind the bottom callout banner (darkened softly so white text stays easy to read)"
                      value={homeForm.ctaImageUrl || ''}
                      onChange={(url) => setHomeForm((prev) => (prev ? { ...prev, ctaImageUrl: url } : prev))}
                      onApplyImage={(url) => applyHomeImageField('ctaImageUrl', url)}
                      mediaOptions={bundle.media}
                      folder="media"
                      onUploadedToLibrary={handleRegisterUploadedAsset}
                      optional
                    />
                  </div>
                </div>

                <button
                  type="button"
                  onClick={async () => {
                    try {
                      await saveSitePage(homeFormRef.current || homeForm);
                      onPublicDataChanged();
                      flash('Homepage content & images saved.');
                    } catch (err) {
                      console.error(err);
                      flash('Could not save Homepage. Please check your connection and retry.');
                    }
                  }}
                  className="px-5 py-2.5 text-sm font-semibold bg-[#30245D] text-white rounded-lg hover:bg-[#241A47] cursor-pointer"
                >
                  Save Homepage
                </button>
              </div>

              <div className="bg-white border border-[#E6E1F0] rounded-xl p-6 space-y-5">
                <div>
                  <h2 className="text-lg font-bold text-[#30245D]">About Us Content & Images</h2>
                  <p className="text-xs text-[#5C5470] mt-0.5">
                    Update the About page text and choose dedicated photos for the banner and story section.
                  </p>
                </div>
                <div className="grid grid-cols-1 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-[#5C5470] mb-1">Page heading</label>
                    <input className="w-full px-3 py-2 text-sm border border-[#E6E1F0] rounded-lg" value={aboutForm.heroTitle} onChange={(e) => setAboutForm((prev) => (prev ? { ...prev, heroTitle: e.target.value } : prev))} />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#5C5470] mb-1">Supporting text</label>
                    <textarea rows={2} className="w-full px-3 py-2 text-sm border border-[#E6E1F0] rounded-lg" value={aboutForm.heroSubtitle} onChange={(e) => setAboutForm((prev) => (prev ? { ...prev, heroSubtitle: e.target.value } : prev))} />
                  </div>
                  <ImagePickerField
                    label="About Us Banner Image"
                    description="Top photo beside the About SUNFLOWR heading · Best fit: 4:3 or 16:10 photo"
                    value={aboutForm.heroImageUrl || ''}
                    onChange={(url) => setAboutForm((prev) => (prev ? { ...prev, heroImageUrl: url } : prev))}
                    onApplyImage={(url) => applyAboutImageField('heroImageUrl', url)}
                    mediaOptions={bundle.media}
                    folder="media"
                    onUploadedToLibrary={handleRegisterUploadedAsset}
                    optional
                  />
                  <div>
                    <label className="block text-xs font-semibold text-[#5C5470] mb-1">Our Story</label>
                    <textarea rows={3} className="w-full px-3 py-2 text-sm border border-[#E6E1F0] rounded-lg" value={aboutForm.introBody} onChange={(e) => setAboutForm((prev) => (prev ? { ...prev, introBody: e.target.value } : prev))} />
                  </div>
                  <ImagePickerField
                    label="Our Story Photo"
                    description="Optional wide photo placed right below the Our Story paragraph · Best fit: 16:9 landscape"
                    value={aboutForm.whoWeAreImageUrl || ''}
                    onChange={(url) => setAboutForm((prev) => (prev ? { ...prev, whoWeAreImageUrl: url } : prev))}
                    onApplyImage={(url) => applyAboutImageField('whoWeAreImageUrl', url)}
                    mediaOptions={bundle.media}
                    folder="media"
                    onUploadedToLibrary={handleRegisterUploadedAsset}
                    optional
                  />
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-[#5C5470] mb-1">Mission</label>
                      <textarea rows={3} className="w-full px-3 py-2 text-sm border border-[#E6E1F0] rounded-lg" value={aboutForm.missionText} onChange={(e) => setAboutForm((prev) => (prev ? { ...prev, missionText: e.target.value } : prev))} />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#5C5470] mb-1">Vision</label>
                      <textarea rows={3} className="w-full px-3 py-2 text-sm border border-[#E6E1F0] rounded-lg" value={aboutForm.visionText} onChange={(e) => setAboutForm((prev) => (prev ? { ...prev, visionText: e.target.value } : prev))} />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#5C5470] mb-1">Why Education?</label>
                    <textarea rows={3} className="w-full px-3 py-2 text-sm border border-[#E6E1F0] rounded-lg" value={aboutForm.secondaryBody} onChange={(e) => setAboutForm((prev) => (prev ? { ...prev, secondaryBody: e.target.value } : prev))} />
                  </div>
                </div>
                <button
                  type="button"
                  onClick={async () => {
                    try {
                      await saveSitePage(aboutFormRef.current || aboutForm);
                      onPublicDataChanged();
                      flash('About Us content & images saved.');
                    } catch (err) {
                      console.error(err);
                      flash('Could not save About Us. Please check your connection and retry.');
                    }
                  }}
                  className="px-5 py-2.5 text-sm font-semibold bg-[#30245D] text-white rounded-lg hover:bg-[#241A47] cursor-pointer"
                >
                  Save About Us
                </button>
              </div>
            </div>
          ) : null}

          {/* WRITERS & ARTICLES + SUBMITTED ARTICLES QUEUE */}
          {!loading && bundle && tab === 'articles' ? (
            <div className="space-y-8">
              {/* Submitted Articles Queue */}
              <div className="bg-white border border-[#E6E1F0] rounded-xl overflow-hidden">
                <div className="px-6 py-4 border-b border-[#E6E1F0] flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <h2 className="text-base font-bold text-[#30245D]">Submitted Articles Queue</h2>
                    <p className="text-xs text-[#5C5470] mt-0.5 tabular-nums">
                      {pendingArticleSubsCount} awaiting review · Private author contacts are shown only here and stripped automatically when published.
                    </p>
                  </div>
                </div>

                {bundle.articleSubmissions.length === 0 ? (
                  <p className="p-6 text-sm text-[#5C5470]">
                    No reader-submitted articles yet. Submissions from the public “Send Your Article” form appear here for your review.
                  </p>
                ) : (
                  <div className="divide-y divide-[#F5F3FA]">
                    {bundle.articleSubmissions.map((sub) => (
                      <div key={sub.id} className="p-5 flex flex-col md:flex-row md:items-start justify-between gap-4">
                        <div className="min-w-0 flex-1 space-y-1">
                          <p className="text-xs font-semibold text-[#5C5470]">
                            {sub.category} · {sub.authorName}
                            {sub.authorOrganization ? ` (${sub.authorOrganization})` : ''} ·{' '}
                            <span
                              className={
                                sub.status === 'pending'
                                  ? 'text-amber-700 font-bold'
                                  : sub.status === 'approved'
                                    ? 'text-emerald-700 font-bold'
                                    : 'text-[#5C5470]'
                              }
                            >
                              {sub.status}
                            </span>
                          </p>
                          <p className="text-sm font-bold text-[#30245D]">{sub.title}</p>
                          <p className="text-xs text-[#5C5470] line-clamp-2">
                            {sub.summary || sub.content}
                          </p>
                          <p className="text-[11px] text-[#5C5470]">
                            Private contact (admin-only): <span className="font-medium text-[#201B2B]">{sub.authorContact}</span> · {formatFirestoreTime(sub.createdAt)}
                          </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => setReviewingSubmission(sub)}
                            className="px-3 py-1.5 text-xs font-semibold border border-[#E6E1F0] text-[#30245D] rounded-lg hover:bg-[#F5F3FA] cursor-pointer"
                          >
                            Read Full Draft
                          </button>
                          {sub.status !== 'approved' ? (
                            <button
                              type="button"
                              onClick={async () => {
                                try {
                                  await approveArticleSubmission(sub);
                                  await refresh();
                                  flash('Article approved and published live (private contact stripped).');
                                } catch (err) {
                                  console.error(err);
                                  flash('Could not publish article submission.');
                                }
                              }}
                              className="px-3 py-1.5 text-xs font-bold bg-[#F4C542] text-[#201B2B] rounded-lg hover:bg-[#E5B42E] cursor-pointer"
                            >
                              Approve & Publish
                            </button>
                          ) : null}
                          {sub.status === 'pending' ? (
                            <button
                              type="button"
                              onClick={async () => {
                                await updateArticleSubmissionStatus(sub.id, 'declined');
                                await refresh();
                                flash('Submission declined.');
                              }}
                              className="px-3 py-1.5 text-xs font-semibold border border-[#E6E1F0] text-[#5C5470] rounded-lg cursor-pointer"
                            >
                              Decline
                            </button>
                          ) : null}
                          {sub.status !== 'spam' && sub.status !== 'approved' ? (
                            <button
                              type="button"
                              onClick={async () => {
                                await updateArticleSubmissionStatus(sub.id, 'spam');
                                await refresh();
                                flash('Marked as spam.');
                              }}
                              className="px-3 py-1.5 text-xs font-semibold text-amber-700 hover:bg-amber-50 rounded-lg cursor-pointer"
                            >
                              Spam
                            </button>
                          ) : null}
                          <button
                            type="button"
                            onClick={async () => {
                              await removeArticleSubmission(sub.id);
                              if (reviewingSubmission?.id === sub.id) setReviewingSubmission(null);
                              await refresh();
                              flash('Submission deleted.');
                            }}
                            className="px-3 py-1.5 text-xs font-medium text-red-700 hover:bg-red-50 rounded-lg cursor-pointer"
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Published & Draft Articles Table */}
              <div className="space-y-4">
                <div className="flex flex-wrap justify-between items-center gap-3">
                  <p className="text-sm text-[#5C5470] tabular-nums">{bundle.articles.length} articles in database</p>
                  <div className="flex flex-wrap items-center gap-2.5">
                    {bundle.articles.length === 0 ? (
                      <button
                        type="button"
                        onClick={async () => {
                          await seedStarterArticlesToFirestore();
                          await refresh();
                          flash('Starter editorial guide articles saved.');
                        }}
                        className="px-4 py-2 text-xs font-semibold border border-[#30245D] text-[#30245D] rounded-lg hover:bg-[#30245D] hover:text-white cursor-pointer"
                      >
                        Load Starter Articles
                      </button>
                    ) : null}
                    <button
                      type="button"
                      onClick={() => setEditingArticle('new')}
                      className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold bg-[#F4C542] text-[#201B2B] rounded-lg hover:bg-[#E5B42E] cursor-pointer"
                    >
                      <Plus className="w-4 h-4" /> Add Article
                    </button>
                  </div>
                </div>

                <div className="bg-white border border-[#E6E1F0] rounded-xl overflow-x-auto">
                  {bundle.articles.length === 0 ? (
                    <p className="p-8 text-sm text-[#5C5470]">
                      No articles stored in Firestore yet. Click “Add Article” or “Load Starter Articles” to start publishing.
                    </p>
                  ) : (
                    <table className="w-full text-left border-collapse text-sm">
                      <thead>
                        <tr className="border-b border-[#E6E1F0] text-xs text-[#5C5470]">
                          <th className="py-3 px-5">Title</th>
                          <th className="py-3 px-4">Category</th>
                          <th className="py-3 px-4">Author</th>
                          <th className="py-3 px-4">Status</th>
                          <th className="py-3 px-5 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#F5F3FA]">
                        {bundle.articles.map((art) => (
                          <tr key={art.id} className="hover:bg-[#F5F3FA]/60">
                            <td className="py-3 px-5 font-semibold text-[#30245D]">
                              {art.title}{art.featured ? ' · Featured' : ''}
                            </td>
                            <td className="py-3 px-4 text-[#5C5470]">{art.category}</td>
                            <td className="py-3 px-4 text-[#5C5470]">{art.authorName}</td>
                            <td className="py-3 px-4">
                              <select
                                aria-label={`Publish status for ${art.title}`}
                                value={art.status}
                                onChange={async (ev) => {
                                  await setArticleStatus(art.id, ev.target.value as PublishStatus);
                                  await refresh();
                                  flash('Article visibility updated.');
                                }}
                                className="px-2.5 py-1 text-xs font-medium border border-[#E6E1F0] rounded-md bg-white text-[#30245D] cursor-pointer"
                              >
                                <option value="published">Published</option>
                                <option value="draft">Draft</option>
                                <option value="archived">Archived</option>
                              </select>
                            </td>
                            <td className="py-3 px-5 text-right whitespace-nowrap space-x-3">
                              <button
                                type="button"
                                onClick={() => setEditingArticle(art)}
                                className="text-xs font-semibold text-[#30245D] hover:underline cursor-pointer"
                              >
                                Edit
                              </button>
                              <button
                                type="button"
                                onClick={async () => {
                                  await removeArticle(art.id);
                                  await refresh();
                                  flash('Article deleted.');
                                }}
                                className="text-xs font-medium text-red-700 hover:underline cursor-pointer"
                              >
                                Delete
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}
                </div>
              </div>
            </div>
          ) : null}

          {/* EDUCATION & VOLUNTEERING */}
          {!loading && bundle && tab === 'programs' ? (
            <div className="space-y-5">
              <div className="flex justify-between items-center">
                <p className="text-sm text-[#5C5470] tabular-nums">{bundle.programs.length} activities</p>
                <button
                  type="button"
                  onClick={() => setEditingProg('new')}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold bg-[#F4C542] text-[#201B2B] rounded-lg hover:bg-[#E5B42E] cursor-pointer"
                >
                  <Plus className="w-4 h-4" /> Add Activity
                </button>
              </div>
              <div className="bg-white border border-[#E6E1F0] rounded-xl overflow-x-auto">
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="border-b border-[#E6E1F0] text-xs text-[#5C5470]">
                      <th className="py-3 px-5">Title</th>
                      <th className="py-3 px-4">Section</th>
                      <th className="py-3 px-4">Format</th>
                      <th className="py-3 px-4">Status</th>
                      <th className="py-3 px-5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F5F3FA]">
                    {bundle.programs.map((p) => (
                      <tr key={p.id} className="hover:bg-[#F5F3FA]/60">
                        <td className="py-3 px-5 font-semibold text-[#30245D]">{p.title}{p.featured ? ' · Featured' : ''}</td>
                        <td className="py-3 px-4 text-[#5C5470] capitalize">{p.kind}</td>
                        <td className="py-3 px-4 text-[#5C5470]">{p.format}</td>
                        <td className="py-3 px-4">
                          <select
                            aria-label={`Publish status for ${p.title}`}
                            value={p.status}
                            onChange={(ev) => handleQuickStatusChange('program', p.id, ev.target.value as PublishStatus)}
                            className="px-2.5 py-1 text-xs font-medium border border-[#E6E1F0] rounded-md bg-white text-[#30245D] cursor-pointer"
                          >
                            <option value="published">Published</option>
                            <option value="draft">Draft</option>
                            <option value="archived">Archived</option>
                          </select>
                        </td>
                        <td className="py-3 px-5 text-right whitespace-nowrap space-x-3">
                          <button type="button" onClick={() => setEditingProg(p)} className="text-xs font-semibold text-[#30245D] hover:underline cursor-pointer">Edit</button>
                          <button type="button" onClick={async () => { await removeProgram(p.id); await refresh(); flash('Activity deleted.'); }} className="text-xs font-medium text-red-700 hover:underline cursor-pointer">Delete</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ) : null}

          {/* COMMUNITIES */}
          {!loading && bundle && tab === 'communities' ? (
            <div className="space-y-5">
              <div className="flex justify-between items-center">
                <p className="text-sm text-[#5C5470] tabular-nums">{bundle.communities.length} communities</p>
                <button
                  type="button"
                  onClick={() => setEditingComm('new')}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold bg-[#F4C542] text-[#201B2B] rounded-lg hover:bg-[#E5B42E] cursor-pointer"
                >
                  <Plus className="w-4 h-4" /> Add Community
                </button>
              </div>
              <div className="bg-white border border-[#E6E1F0] rounded-xl overflow-x-auto">
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="border-b border-[#E6E1F0] text-xs text-[#5C5470]">
                      <th className="py-3 px-5">Community</th>
                      <th className="py-3 px-4">Slug</th>
                      <th className="py-3 px-4">Groups</th>
                      <th className="py-3 px-4">Status</th>
                      <th className="py-3 px-5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F5F3FA]">
                    {bundle.communities.map((c) => (
                      <tr key={c.id} className="hover:bg-[#F5F3FA]/60">
                        <td className="py-3 px-5 font-semibold text-[#30245D]">{c.name}</td>
                        <td className="py-3 px-4 text-[#5C5470]">{c.slug}</td>
                        <td className="py-3 px-4 text-[#5C5470] tabular-nums">
                          {bundle.groups.filter((g) => g.communityId === c.id).length}
                        </td>
                        <td className="py-3 px-4">
                          <select
                            aria-label={`Publish status for ${c.name}`}
                            value={c.status}
                            onChange={(ev) => handleQuickStatusChange('community', c.id, ev.target.value as PublishStatus)}
                            className="px-2.5 py-1 text-xs font-medium border border-[#E6E1F0] rounded-md bg-white text-[#30245D] cursor-pointer"
                          >
                            <option value="published">Published</option>
                            <option value="draft">Draft</option>
                            <option value="archived">Archived</option>
                          </select>
                        </td>
                        <td className="py-3 px-5 text-right whitespace-nowrap space-x-3">
                          <button type="button" onClick={() => setEditingComm(c)} className="text-xs font-semibold text-[#30245D] hover:underline cursor-pointer">Edit</button>
                          <button type="button" onClick={async () => { await removeCommunity(c.id); await refresh(); flash('Community deleted.'); }} className="text-xs font-medium text-red-700 hover:underline cursor-pointer">Delete</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ) : null}

          {/* WHATSAPP GROUPS */}
          {!loading && bundle && tab === 'groups' ? (
            <div className="space-y-5">
              <div className="flex justify-between items-center">
                <p className="text-sm text-[#5C5470] tabular-nums">{bundle.groups.length} WhatsApp groups</p>
                <button
                  type="button"
                  disabled={bundle.communities.length === 0}
                  onClick={() => setEditingGroup('new')}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold bg-[#F4C542] text-[#201B2B] rounded-lg hover:bg-[#E5B42E] disabled:opacity-50 cursor-pointer"
                >
                  <Plus className="w-4 h-4" /> Add WhatsApp Group
                </button>
              </div>
              <div className="bg-white border border-[#E6E1F0] rounded-xl overflow-x-auto">
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="border-b border-[#E6E1F0] text-xs text-[#5C5470]">
                      <th className="py-3 px-5">Group</th>
                      <th className="py-3 px-4">Community</th>
                      <th className="py-3 px-4">Access</th>
                      <th className="py-3 px-4">Status</th>
                      <th className="py-3 px-4">Publish</th>
                      <th className="py-3 px-4">Invite Link</th>
                      <th className="py-3 px-5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F5F3FA]">
                    {bundle.groups.map((g) => {
                      const hasLink = g.access === 'open'
                        ? Boolean(g.openInviteUrl)
                        : Boolean(bundle.privateGroupLinks[g.id]?.privateInviteUrl);
                      return (
                        <tr key={g.id} className="hover:bg-[#F5F3FA]/60">
                          <td className="py-3 px-5 font-semibold text-[#30245D]">{g.name}</td>
                          <td className="py-3 px-4 text-[#5C5470]">{communityName(g.communityId)}</td>
                          <td className="py-3 px-4 text-[#5C5470]">{g.access === 'open' ? 'Open' : 'Approval'}</td>
                          <td className="py-3 px-4 text-[#5C5470]">{GROUP_STATUS_LABELS[g.groupStatus]}</td>
                          <td className="py-3 px-4">
                            <select
                              aria-label={`Publish status for ${g.name}`}
                              value={g.publishStatus}
                              onChange={(ev) => handleQuickStatusChange('group', g.id, ev.target.value as PublishStatus)}
                              className="px-2.5 py-1 text-xs font-medium border border-[#E6E1F0] rounded-md bg-white text-[#30245D] cursor-pointer"
                            >
                              <option value="published">Published</option>
                              <option value="draft">Draft</option>
                              <option value="archived">Archived</option>
                            </select>
                          </td>
                          <td className="py-3 px-4 text-[#5C5470]">{hasLink ? 'Added' : 'Pending'}</td>
                          <td className="py-3 px-5 text-right whitespace-nowrap space-x-3">
                            <button type="button" onClick={() => setEditingGroup(g)} className="text-xs font-semibold text-[#30245D] hover:underline cursor-pointer">Edit</button>
                            <button type="button" onClick={async () => { await removeWhatsAppGroup(g.id); await refresh(); flash('Group deleted.'); }} className="text-xs font-medium text-red-700 hover:underline cursor-pointer">Delete</button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          ) : null}

          {/* EVENTS */}
          {!loading && bundle && tab === 'events' ? (
            <div className="space-y-5">
              <div className="flex justify-between items-center">
                <p className="text-sm text-[#5C5470] tabular-nums">{bundle.events.length} events</p>
                <button
                  type="button"
                  onClick={() => setEditingEvt('new')}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold bg-[#F4C542] text-[#201B2B] rounded-lg hover:bg-[#E5B42E] cursor-pointer"
                >
                  <Plus className="w-4 h-4" /> Add Event
                </button>
              </div>
              <div className="bg-white border border-[#E6E1F0] rounded-xl overflow-x-auto">
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="border-b border-[#E6E1F0] text-xs text-[#5C5470]">
                      <th className="py-3 px-5">Event</th>
                      <th className="py-3 px-4">Date</th>
                      <th className="py-3 px-4">Event status</th>
                      <th className="py-3 px-4">Publish</th>
                      <th className="py-3 px-5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F5F3FA]">
                    {bundle.events.map((e) => (
                      <tr key={e.id} className="hover:bg-[#F5F3FA]/60">
                        <td className="py-3 px-5 font-semibold text-[#30245D]">{e.title}</td>
                        <td className="py-3 px-4 text-[#5C5470] tabular-nums">{e.dateLabel}</td>
                        <td className="py-3 px-4 text-[#5C5470]">{EVENT_STATUS_LABELS[e.eventStatus]}</td>
                        <td className="py-3 px-4">
                          <select
                            aria-label={`Publish status for ${e.title}`}
                            value={e.publishStatus}
                            onChange={(ev) => handleQuickStatusChange('event', e.id, ev.target.value as PublishStatus)}
                            className="px-2.5 py-1 text-xs font-medium border border-[#E6E1F0] rounded-md bg-white text-[#30245D] cursor-pointer"
                          >
                            <option value="published">Published</option>
                            <option value="draft">Draft</option>
                            <option value="archived">Archived</option>
                          </select>
                        </td>
                        <td className="py-3 px-5 text-right whitespace-nowrap space-x-3">
                          <button type="button" onClick={() => setEditingEvt(e)} className="text-xs font-semibold text-[#30245D] hover:underline cursor-pointer">Edit</button>
                          <button type="button" onClick={async () => { await removeEvent(e.id); await refresh(); flash('Event deleted.'); }} className="text-xs font-medium text-red-700 hover:underline cursor-pointer">Delete</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ) : null}

          {/* ENQUIRIES & SUBMISSIONS */}
          {!loading && bundle && tab === 'enquiries' ? (
            <div className="space-y-5">
              {/* Category switcher + CSV export */}
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-1.5">
                  {([
                    { id: 'all', label: 'All' },
                    { id: 'events', label: 'Events' },
                    { id: 'volunteers', label: 'Volunteers' },
                    { id: 'communities', label: 'Communities' },
                    { id: 'partnerships', label: 'Partnerships' },
                    { id: 'general', label: 'General' },
                    { id: 'newsletter', label: `Newsletter (${bundle.newsletterSubscribers.length})` },
                  ] as const).map((cat) => (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setEnqCategoryFilter(cat.id)}
                      className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-colors cursor-pointer ${
                        enqCategoryFilter === cat.id
                          ? 'bg-[#30245D] text-white'
                          : 'bg-white border border-[#E6E1F0] text-[#5C5470] hover:text-[#30245D]'
                      }`}
                    >
                      {cat.label}
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() => {
                    if (enqCategoryFilter === 'newsletter') {
                      downloadCsv(
                        'sunflowr-newsletter.csv',
                        ['Email', 'Status', 'Subscribed'],
                        bundle.newsletterSubscribers.map((s) => [
                          s.email,
                          s.status,
                          formatFirestoreTime(s.createdAt),
                        ])
                      );
                    } else {
                      downloadCsv(
                        `sunflowr-submissions-${enqCategoryFilter}.csv`,
                        ['Name', 'Email', 'Phone', 'Type', 'Related', 'Message', 'Status', 'Duplicate', 'Date'],
                        filteredEnquiries.map((e) => [
                          e.fullName,
                          e.email,
                          e.phone,
                          e.enquiryType,
                          e.relatedTitle || e.subject,
                          e.message,
                          e.status,
                          isDuplicateEnquiry(e) ? 'Yes' : 'No',
                          formatFirestoreTime(e.createdAt),
                        ])
                      );
                    }
                    flash('CSV downloaded.');
                  }}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold rounded-lg bg-[#F4C542] text-[#201B2B] hover:bg-[#E5B42E] self-start lg:self-auto cursor-pointer shrink-0"
                >
                  <Download className="w-3.5 h-3.5" />
                  Export CSV
                </button>
              </div>

              {enqCategoryFilter === 'newsletter' ? (
                <div className="bg-white border border-[#E6E1F0] rounded-xl overflow-x-auto">
                  {bundle.newsletterSubscribers.length === 0 ? (
                    <p className="p-8 text-sm text-[#5C5470]">No newsletter subscribers yet.</p>
                  ) : (
                    <table className="w-full text-left border-collapse text-sm">
                      <thead>
                        <tr className="border-b border-[#E6E1F0] text-xs text-[#5C5470]">
                          <th className="py-3 px-5">Email</th>
                          <th className="py-3 px-4">Date</th>
                          <th className="py-3 px-4">Status</th>
                          <th className="py-3 px-5 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#F5F3FA]">
                        {bundle.newsletterSubscribers.map((sub) => {
                          const isDup = (subEmailCounts.get(sub.email.trim().toLowerCase()) || 0) > 1;
                          return (
                            <tr key={sub.id} className="hover:bg-[#F5F3FA]/60">
                              <td className="py-3 px-5 font-medium text-[#30245D]">
                                {sub.email}
                                {isDup ? (
                                  <span className="ml-2 text-[11px] font-bold text-amber-700">Duplicate</span>
                                ) : null}
                              </td>
                              <td className="py-3 px-4 text-[#5C5470] tabular-nums whitespace-nowrap">
                                {formatFirestoreTime(sub.createdAt)}
                              </td>
                              <td className="py-3 px-4">
                                <select
                                  aria-label={`Status for ${sub.email}`}
                                  value={sub.status}
                                  onChange={async (e) => {
                                    await updateNewsletterStatus(sub.id, e.target.value as NewsletterSubscriberStatus);
                                    await refresh();
                                    flash('Subscriber updated.');
                                  }}
                                  className="px-2 py-1 text-xs font-semibold border border-[#E6E1F0] rounded-md bg-white text-[#30245D] cursor-pointer"
                                >
                                  <option value="active">Active</option>
                                  <option value="unsubscribed">Unsubscribed</option>
                                  <option value="spam">Spam</option>
                                </select>
                              </td>
                              <td className="py-3 px-5 text-right">
                                <button
                                  type="button"
                                  onClick={async () => {
                                    await removeNewsletterSubscriber(sub.id);
                                    await refresh();
                                    flash('Subscriber removed.');
                                  }}
                                  className="text-xs font-medium text-red-700 hover:underline cursor-pointer"
                                >
                                  Delete
                                </button>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  )}
                </div>
              ) : (
                <>
                  <div className="flex flex-wrap items-center gap-1.5">
                    {['all', ...ENQUIRY_STATUSES].map((s) => (
                      <button
                        key={s}
                        type="button"
                        onClick={() => setEnqStatusFilter(s)}
                        className={`px-3 py-1 text-xs font-medium rounded-md capitalize cursor-pointer ${
                          enqStatusFilter === s ? 'bg-[#F4C542] text-[#201B2B] font-bold' : 'bg-white border border-[#E6E1F0] text-[#5C5470]'
                        }`}
                      >
                        {s === 'all' ? 'Active (excl. spam)' : s}
                      </button>
                    ))}
                  </div>

                  <div className="bg-white border border-[#E6E1F0] rounded-xl overflow-x-auto">
                    {filteredEnquiries.length === 0 ? (
                      <p className="p-8 text-sm text-[#5C5470]">No submissions matching this filter.</p>
                    ) : (
                      <table className="w-full text-left border-collapse text-sm">
                        <thead>
                          <tr className="border-b border-[#E6E1F0] text-xs text-[#5C5470]">
                            <th className="py-3 px-5">From</th>
                            <th className="py-3 px-4">Type / Item</th>
                            <th className="py-3 px-4">Date</th>
                            <th className="py-3 px-4">Status</th>
                            <th className="py-3 px-5 text-right">Quick Actions</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#F5F3FA]">
                          {filteredEnquiries.map((enq) => {
                            const dup = isDuplicateEnquiry(enq);
                            return (
                              <tr key={enq.id} className="hover:bg-[#F5F3FA]/60">
                                <td className="py-3 px-5">
                                  <p className="font-semibold text-[#30245D]">
                                    {enq.fullName}
                                    {dup ? (
                                      <span className="ml-2 text-[11px] font-bold text-amber-700">Duplicate</span>
                                    ) : null}
                                  </p>
                                  <p className="text-xs text-[#5C5470]">
                                    {enq.email || enq.phone || '—'}
                                    {enq.email && enq.phone ? ` · ${enq.phone}` : ''}
                                  </p>
                                </td>
                                <td className="py-3 px-4">
                                  <p className="text-xs font-semibold text-[#30245D]">{enq.enquiryType}</p>
                                  <p className="text-xs text-[#5C5470] max-w-[220px] truncate">
                                    {enq.relatedTitle || enq.subject}
                                  </p>
                                </td>
                                <td className="py-3 px-4 text-[#5C5470] tabular-nums whitespace-nowrap">
                                  {formatFirestoreTime(enq.createdAt)}
                                </td>
                                <td className="py-3 px-4 text-[#30245D] font-medium capitalize">
                                  {enq.status}
                                </td>
                                <td className="py-3 px-5 text-right whitespace-nowrap space-x-2">
                                  {enq.status !== 'approved' && enq.status !== 'spam' ? (
                                    <button
                                      type="button"
                                      onClick={async () => {
                                        await updateEnquiryAdmin(enq.id, {
                                          status: 'approved',
                                          internalNotes: enq.internalNotes || '',
                                          followUpAction: enq.followUpAction || '',
                                        });
                                        await refresh();
                                        flash('Approved.');
                                      }}
                                      className="text-xs font-bold text-emerald-700 hover:underline cursor-pointer"
                                    >
                                      Approve
                                    </button>
                                  ) : null}
                                  {enq.status !== 'declined' && enq.status !== 'spam' ? (
                                    <button
                                      type="button"
                                      onClick={async () => {
                                        await updateEnquiryAdmin(enq.id, {
                                          status: 'declined',
                                          internalNotes: enq.internalNotes || '',
                                          followUpAction: enq.followUpAction || '',
                                        });
                                        await refresh();
                                        flash('Declined.');
                                      }}
                                      className="text-xs font-semibold text-[#5C5470] hover:underline cursor-pointer"
                                    >
                                      Decline
                                    </button>
                                  ) : null}
                                  {enq.status !== 'spam' ? (
                                    <button
                                      type="button"
                                      onClick={async () => {
                                        await updateEnquiryAdmin(enq.id, {
                                          status: 'spam',
                                          internalNotes: enq.internalNotes || '',
                                          followUpAction: enq.followUpAction || '',
                                        });
                                        await refresh();
                                        flash('Marked as spam.');
                                      }}
                                      className="text-xs font-semibold text-amber-700 hover:underline cursor-pointer"
                                    >
                                      Spam
                                    </button>
                                  ) : null}
                                  <button
                                    type="button"
                                    onClick={() => openEnquiry(enq)}
                                    className="text-xs font-semibold text-[#30245D] hover:underline cursor-pointer"
                                  >
                                    Review
                                  </button>
                                  <button
                                    type="button"
                                    onClick={async () => {
                                      await removeEnquiry(enq.id);
                                      await refresh();
                                      flash('Submission deleted.');
                                    }}
                                    className="text-xs font-medium text-red-700 hover:underline cursor-pointer"
                                  >
                                    Delete
                                  </button>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    )}
                  </div>
                </>
              )}

              <p className="text-[11px] text-[#5C5470]">
                Privacy reminder: Delete old event records, duplicates, and spam periodically so only active contact details are retained.
              </p>
            </div>
          ) : null}

          {/* MEDIA */}
          {!loading && bundle && tab === 'media' ? (
            <div className="space-y-6">
              <div className="bg-[#F5F3FA] border border-[#E6E1F0] rounded-xl px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-bold text-[#30245D]">Want to change photos for a specific section?</p>
                  <p className="text-xs text-[#5C5470] mt-0.5">
                    Pick exact images for the Home Hero, Who We Are, What We Do (3 cards), Get Involved banner, and About Us page.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setTab('pages')}
                  className="px-4 py-2 text-xs font-bold bg-[#F4C542] text-[#201B2B] rounded-lg hover:bg-[#E5B42E] whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Open Home, About & Images
                </button>
              </div>

              <div className="bg-white border border-[#E6E1F0] rounded-xl p-6 space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <h2 className="text-base font-bold text-[#30245D]">Upload from Device / Gallery</h2>
                    <p className="text-xs text-[#5C5470] mt-0.5">
                      Pick any photo from your phone gallery or computer. It is automatically resized and added to your Media Library.
                    </p>
                  </div>
                  <label className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold bg-[#30245D] text-white rounded-lg hover:bg-[#241A47] whitespace-nowrap shrink-0 cursor-pointer">
                    {uploadingMediaFile ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Upload className="w-4 h-4" />
                    )}
                    {uploadingMediaFile ? 'Uploading...' : 'Choose Image from Device'}
                    <input
                      type="file"
                      accept="image/*"
                      disabled={uploadingMediaFile}
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        e.target.value = '';
                        void handleUploadMediaFromDevice(file);
                      }}
                    />
                  </label>
                </div>

                {mediaUploadError ? (
                  <p className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-lg px-3.5 py-2.5 break-words">
                    {mediaUploadError}
                  </p>
                ) : null}

                <div className="pt-4 border-t border-[#E6E1F0] space-y-3">
                  <p className="text-xs font-semibold text-[#5C5470]">Optional details (used for upload or HTTPS link)</p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
                    <input className="px-3 py-2 text-sm border border-[#E6E1F0] rounded-lg" placeholder="Title (auto if blank on upload)" value={newMedia.title} onChange={(e) => setNewMedia({ ...newMedia, title: e.target.value })} />
                    <input className="px-3 py-2 text-sm border border-[#E6E1F0] rounded-lg" placeholder="Alt text" value={newMedia.altText} onChange={(e) => setNewMedia({ ...newMedia, altText: e.target.value })} />
                    <select className="px-3 py-2 text-sm border border-[#E6E1F0] rounded-lg bg-white" value={newMedia.category} onChange={(e) => setNewMedia({ ...newMedia, category: e.target.value as MediaAsset['category'] })}>
                      <option value="general">General</option>
                      <option value="community">Community</option>
                      <option value="program">Program</option>
                      <option value="event">Event</option>
                      <option value="hero">Hero</option>
                      <option value="about">About</option>
                    </select>
                    <input className="px-3 py-2 text-sm border border-[#E6E1F0] rounded-lg" placeholder="Or paste https:// image URL" value={newMedia.url} onChange={(e) => setNewMedia({ ...newMedia, url: e.target.value })} />
                    <button type="button" onClick={handleAddMedia} className="px-4 py-2 text-sm font-semibold border border-[#30245D] text-[#30245D] rounded-lg hover:bg-[#30245D] hover:text-white transition-colors cursor-pointer">Save Link</button>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {bundle.media.map((m) => (
                  <div key={m.id} className="bg-white border border-[#E6E1F0] rounded-xl overflow-hidden flex flex-col">
                    <div className="aspect-[16/10] bg-[#F5F3FA]">
                      <SafeImage src={m.url} alt={m.altText || m.title} className="w-full h-full" />
                    </div>
                    <div className="p-4 flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-[#30245D] truncate">{m.title}</p>
                        <p className="text-xs text-[#5C5470] capitalize">{m.category}</p>
                      </div>
                      <button
                        type="button"
                        onClick={async () => { await removeMediaAsset(m.id, m.url); await refresh(); flash('Media removed.'); }}
                        aria-label={`Remove ${m.title}`}
                        className="p-2 text-red-700 hover:bg-red-50 rounded-lg cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : null}

          {/* RAISE YOUR HAND CIRCLE PROPOSALS MODERATION */}
          {!loading && bundle && tab === 'pulse' ? (
            <div className="space-y-8">
              {bundle.circleProposals.length === 0 ? (
                <div className="bg-white border border-[#E6E1F0] rounded-xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <h2 className="text-base font-bold text-[#30245D]">Seed starter Circle Proposals</h2>
                    <p className="text-xs text-[#5C5470] mt-1">
                      Save the starter Raise Your Hand circles into Firestore so visitors can raise hands and you can moderate them.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={async () => {
                      await seedCommunityPulseStarter();
                      await refresh();
                      flash('Starter circle proposals saved.');
                    }}
                    className="px-4 py-2 text-xs font-bold bg-[#F4C542] text-[#201B2B] rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Load Starter Circles
                  </button>
                </div>
              ) : null}

              {/* Raise Your Hand Circle Proposals Moderation */}
              <div className="bg-white border border-[#E6E1F0] rounded-xl overflow-hidden">
                <div className="px-6 py-4 border-b border-[#E6E1F0]">
                  <h2 className="text-base font-bold text-[#30245D]">“Raise Your Hand” Circle Proposals</h2>
                  <p className="text-xs text-[#5C5470] mt-0.5 tabular-nums">
                    {pendingCirclesCount} awaiting review · {bundle.circleProposals.filter((c) => c.status === 'open' || c.status === 'ready').length} collecting hands
                  </p>
                </div>

                <div className="p-5 bg-[#F5F3FA]/40 border-b border-[#E6E1F0] space-y-3">
                  <p className="text-xs font-bold text-[#30245D]">Publish a Circle Proposal Directly</p>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    <input
                      className="px-3 py-2 text-sm bg-white border border-[#E6E1F0] rounded-lg md:col-span-2"
                      placeholder="Circle or talk title"
                      value={adminCircle.title}
                      onChange={(e) => setAdminCircle({ ...adminCircle, title: e.target.value })}
                    />
                    <input
                      className="px-3 py-2 text-sm bg-white border border-[#E6E1F0] rounded-lg"
                      placeholder="Topic tag"
                      value={adminCircle.category}
                      onChange={(e) => setAdminCircle({ ...adminCircle, category: e.target.value })}
                    />
                  </div>
                  <textarea
                    rows={2}
                    className="w-full px-3 py-2 text-sm bg-white border border-[#E6E1F0] rounded-lg"
                    placeholder="Short description of the 30–45 minute circle..."
                    value={adminCircle.description}
                    onChange={(e) => setAdminCircle({ ...adminCircle, description: e.target.value })}
                  />
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 items-center">
                    <select
                      className="px-3 py-2 text-sm bg-white border border-[#E6E1F0] rounded-lg"
                      value={adminCircle.format}
                      onChange={(e) => setAdminCircle({ ...adminCircle, format: e.target.value as EventFormat })}
                    >
                      <option value="Online">Online</option>
                      <option value="Offline">Offline</option>
                      <option value="Hybrid">Hybrid</option>
                    </select>
                    <select
                      className="px-3 py-2 text-sm bg-white border border-[#E6E1F0] rounded-lg"
                      value={adminCircle.durationLabel}
                      onChange={(e) => setAdminCircle({ ...adminCircle, durationLabel: e.target.value as '30 min' | '45 min' | '60 min' })}
                    >
                      <option value="30 min">30 min</option>
                      <option value="45 min">45 min</option>
                      <option value="60 min">60 min</option>
                    </select>
                    <input
                      type="number"
                      min={3}
                      max={100}
                      className="px-3 py-2 text-sm bg-white border border-[#E6E1F0] rounded-lg tabular-nums"
                      value={adminCircle.targetHands}
                      onChange={(e) => setAdminCircle({ ...adminCircle, targetHands: Number(e.target.value) })}
                    />
                    <button
                      type="button"
                      onClick={async () => {
                        if (adminCircle.title.trim().length < 4 || adminCircle.description.trim().length < 10) {
                          return flash('Enter a title (4+ chars) and description (10+ chars).');
                        }
                        await createAdminCircleProposal(adminCircle);
                        setAdminCircle({ ...adminCircle, title: '', description: '' });
                        await refresh();
                        flash('Circle proposal published.');
                      }}
                      className="px-4 py-2 text-xs font-bold bg-[#30245D] text-white rounded-lg hover:bg-[#241A47] cursor-pointer"
                    >
                      Publish Circle
                    </button>
                  </div>
                </div>

                {bundle.circleProposals.length === 0 ? (
                  <p className="p-6 text-sm text-[#5C5470]">No circle proposals in the database yet.</p>
                ) : (
                  <div className="divide-y divide-[#F5F3FA]">
                    {bundle.circleProposals.map((p) => (
                      <div key={p.id} className="p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
                        <div className="min-w-0 flex-1 space-y-1">
                          <p className="text-xs font-semibold text-[#5C5470] tabular-nums">
                            {p.category} · {p.format} · {p.durationLabel} · {p.handCount}/{p.targetHands} hands · By {p.proposedBy}
                          </p>
                          <p className="text-sm font-bold text-[#30245D]">{p.title}</p>
                          <p className="text-xs text-[#5C5470]">{p.description}</p>
                        </div>
                        <div className="flex flex-wrap items-center gap-2 shrink-0">
                          <select
                            aria-label={`Status for ${p.title}`}
                            value={p.status}
                            onChange={async (e) => {
                              await updateCircleProposalModeration(p.id, {
                                status: e.target.value as CircleProposalStatus,
                              });
                              await refresh();
                              flash('Proposal status updated.');
                            }}
                            className="px-2.5 py-1.5 text-xs font-semibold border border-[#E6E1F0] rounded-lg bg-white text-[#30245D] cursor-pointer"
                          >
                            {(['pending', 'open', 'ready', 'live', 'archived'] as CircleProposalStatus[]).map((st) => (
                              <option key={st} value={st}>{CIRCLE_STATUS_LABELS[st]}</option>
                            ))}
                          </select>
                          <button
                            type="button"
                            onClick={async () => {
                              await removeCircleProposal(p.id);
                              await refresh();
                              flash('Proposal deleted.');
                            }}
                            className="px-3 py-1.5 text-xs font-medium text-red-700 hover:bg-red-50 rounded-lg cursor-pointer"
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ) : null}

          {/* HOME PAGE PARTNERS */}
          {!loading && bundle && tab === 'partners' ? (
            <div className="space-y-6">
              <div className="bg-white border border-[#E6E1F0] rounded-xl p-6 space-y-4">
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <h2 className="text-base font-bold text-[#30245D]">
                      {editingPartnerId ? 'Edit Partner' : 'Add Partner (Shown on Home Page Only)'}
                    </h2>
                    <p className="text-xs text-[#5C5470] mt-0.5">
                      Add NGOs, communities, college groups, or institutions collaborating with SUNFLOWR.
                    </p>
                  </div>
                  {editingPartnerId ? (
                    <button
                      type="button"
                      onClick={resetPartnerForm}
                      className="text-xs font-semibold text-[#5C5470] hover:text-[#30245D] cursor-pointer"
                    >
                      Cancel edit
                    </button>
                  ) : null}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <input
                    className="px-3 py-2 text-sm border border-[#E6E1F0] rounded-lg"
                    placeholder="Organization or group name *"
                    maxLength={120}
                    value={partnerForm.name}
                    onChange={(e) => setPartnerForm({ ...partnerForm, name: e.target.value })}
                  />
                  <select
                    className="px-3 py-2 text-sm border border-[#E6E1F0] rounded-lg bg-white"
                    value={partnerForm.category}
                    onChange={(e) => setPartnerForm({ ...partnerForm, category: e.target.value as PartnerCategory })}
                  >
                    {PARTNER_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {PARTNER_CATEGORY_LABELS[cat]}
                      </option>
                    ))}
                  </select>
                  <input
                    className="px-3 py-2 text-sm border border-[#E6E1F0] rounded-lg"
                    placeholder="City / campus (optional)"
                    maxLength={100}
                    value={partnerForm.location}
                    onChange={(e) => setPartnerForm({ ...partnerForm, location: e.target.value })}
                  />
                </div>

                <textarea
                  rows={2}
                  className="w-full px-3 py-2 text-sm border border-[#E6E1F0] rounded-lg"
                  placeholder="Short description of how you collaborate (optional)"
                  maxLength={280}
                  value={partnerForm.description}
                  onChange={(e) => setPartnerForm({ ...partnerForm, description: e.target.value })}
                />

                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <input
                    className="px-3 py-2 text-sm border border-[#E6E1F0] rounded-lg md:col-span-2"
                    placeholder="Website URL (https://..., optional)"
                    maxLength={400}
                    value={partnerForm.websiteUrl}
                    onChange={(e) => setPartnerForm({ ...partnerForm, websiteUrl: e.target.value })}
                  />
                  <div className="flex gap-2">
                    <select
                      className="flex-1 px-2.5 py-2 text-sm border border-[#E6E1F0] rounded-lg bg-white"
                      value={partnerForm.status}
                      onChange={(e) => setPartnerForm({ ...partnerForm, status: e.target.value as PublishStatus })}
                    >
                      <option value="published">Published</option>
                      <option value="draft">Draft</option>
                      <option value="archived">Archived</option>
                    </select>
                    <input
                      type="number"
                      min={1}
                      max={999}
                      className="w-16 px-2.5 py-2 text-sm border border-[#E6E1F0] rounded-lg tabular-nums"
                      title="Display order"
                      value={partnerForm.sortOrder}
                      onChange={(e) => setPartnerForm({ ...partnerForm, sortOrder: Number(e.target.value) || 1 })}
                    />
                  </div>
                </div>

                <ImagePickerField
                  label="Partner logo"
                  value={partnerForm.logoUrl}
                  onChange={(url) => setPartnerForm((prev) => ({ ...prev, logoUrl: url }))}
                  mediaOptions={bundle.media}
                  folder="partners"
                  maxDim={600}
                  squarePreview
                  optional
                  onUploadedToLibrary={handleRegisterUploadedAsset}
                />

                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={async () => {
                      if (partnerForm.name.trim().length < 2) {
                        return flash('Enter a partner name (at least 2 characters).');
                      }
                      if (!isValidSafeUrl(partnerForm.websiteUrl.trim()) || !isValidSafeUrl(partnerForm.logoUrl.trim())) {
                        return flash('Website and logo links must start with https://');
                      }
                      await upsertPartner(partnerForm, editingPartnerId ?? undefined);
                      resetPartnerForm();
                      await refresh();
                      flash(editingPartnerId ? 'Partner updated.' : 'Partner added to Home page.');
                    }}
                    className="inline-flex items-center gap-1.5 px-5 py-2 text-sm font-semibold bg-[#30245D] text-white rounded-lg hover:bg-[#241A47] cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    {editingPartnerId ? 'Save Changes' : 'Add Partner'}
                  </button>
                </div>
              </div>

              <div className="bg-white border border-[#E6E1F0] rounded-xl overflow-hidden">
                <div className="px-6 py-4 border-b border-[#E6E1F0] flex items-center justify-between">
                  <h2 className="text-base font-bold text-[#30245D]">
                    Saved Partners ({bundle.partners.length})
                  </h2>
                  <p className="text-xs text-[#5C5470] tabular-nums">
                    {bundle.partners.filter((p) => p.status === 'published').length} live on Home page
                  </p>
                </div>
                {bundle.partners.length === 0 ? (
                  <p className="p-6 text-sm text-[#5C5470]">
                    No partners added yet. Until you publish one, the Home page shows a clean invitation across NGOs, Communities, College Groups, and Institutions.
                  </p>
                ) : (
                  <div className="divide-y divide-[#F5F3FA]">
                    {bundle.partners.map((partner: Partner) => (
                      <div key={partner.id} className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div className="min-w-0">
                          <p className="text-xs font-semibold text-[#5C5470]">
                            {PARTNER_CATEGORY_LABELS[partner.category]}
                            {partner.location ? ` · ${partner.location}` : ''} · Order #{partner.sortOrder}
                          </p>
                          <p className="text-sm font-bold text-[#30245D] mt-0.5">{partner.name}</p>
                          {partner.description ? (
                            <p className="text-xs text-[#5C5470] mt-1 line-clamp-2">{partner.description}</p>
                          ) : null}
                        </div>
                        <div className="flex flex-wrap items-center gap-2 shrink-0">
                          <select
                            aria-label={`Status for ${partner.name}`}
                            value={partner.status}
                            onChange={async (e) => {
                              await setPartnerStatus(partner.id, e.target.value as PublishStatus);
                              await refresh();
                              flash('Partner status updated.');
                            }}
                            className="px-2.5 py-1.5 text-xs font-semibold border border-[#E6E1F0] rounded-lg bg-white text-[#30245D] cursor-pointer"
                          >
                            <option value="published">Published</option>
                            <option value="draft">Draft</option>
                            <option value="archived">Archived</option>
                          </select>
                          <button
                            type="button"
                            onClick={() => {
                              setEditingPartnerId(partner.id);
                              setPartnerForm({
                                name: partner.name,
                                category: partner.category,
                                description: partner.description || '',
                                location: partner.location || '',
                                logoUrl: partner.logoUrl || '',
                                websiteUrl: partner.websiteUrl || '',
                                status: partner.status,
                                sortOrder: partner.sortOrder || 1,
                              });
                            }}
                            className="px-3 py-1.5 text-xs font-semibold border border-[#E6E1F0] text-[#30245D] rounded-lg hover:bg-[#F5F3FA] cursor-pointer"
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={async () => {
                              await removePartner(partner.id);
                              if (editingPartnerId === partner.id) resetPartnerForm();
                              await refresh();
                              flash('Partner deleted.');
                            }}
                            className="px-3 py-1.5 text-xs font-medium text-red-700 hover:bg-red-50 rounded-lg cursor-pointer"
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ) : null}

          {/* SECURITY & ADMINS */}
          {!loading && bundle && tab === 'security' ? (
            <div className="space-y-8">
              {/* Live Governance Snapshot */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-5 tabular-nums">
                {[
                  { label: 'Private approval groups isolated', value: approvalGroupsCount },
                  { label: 'Open groups awaiting invite link', value: openGroupsMissingLinkCount },
                  { label: 'Hidden drafts & archived items', value: hiddenContentCount },
                  { label: 'Unreviewed enquiries', value: newEnquiriesCount },
                ].map((stat) => (
                  <div key={stat.label} className="bg-white border border-[#E6E1F0] rounded-xl p-5">
                    <p className="text-xs font-medium text-[#5C5470]">{stat.label}</p>
                    <p className="mt-2 text-2xl font-bold text-[#30245D]">{stat.value}</p>
                  </div>
                ))}
              </div>

              {/* Active Admin Session */}
              <div className="bg-white border border-[#E6E1F0] rounded-xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1 min-w-0">
                  <p className="text-xs font-semibold text-[#5C5470]">Current Verified Session</p>
                  <p className="text-base font-bold text-[#30245D] truncate">{user.email}</p>
                  <p className="text-xs text-[#5C5470] break-all">
                    Role: {user.email?.toLowerCase() === BOOTSTRAPPED_ADMIN_EMAIL.toLowerCase() ? 'Primary Owner Administrator' : 'Co-Administrator'} · User ID: {user.uid}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => signOut(auth)}
                  className="px-4 py-2 text-sm font-semibold border border-[#E6E1F0] text-[#30245D] rounded-lg hover:bg-[#F5F3FA] whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Sign out
                </button>
              </div>

              {/* Co-Administrators Directory & Add Form */}
              <div className="bg-white border border-[#E6E1F0] rounded-xl overflow-hidden">
                <div className="px-6 py-4 border-b border-[#E6E1F0]">
                  <h2 className="text-base font-bold text-[#30245D]">Authorized Administrators</h2>
                  <p className="text-xs text-[#5C5470] mt-1">
                    Only verified Google accounts listed below or matching the primary owner email can open this dashboard or modify database records.
                  </p>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-sm">
                    <thead>
                      <tr className="border-b border-[#E6E1F0] text-xs text-[#5C5470]">
                        <th className="py-3 px-6">Name</th>
                        <th className="py-3 px-4">Verified Email</th>
                        <th className="py-3 px-4">Access Level</th>
                        <th className="py-3 px-6 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#F5F3FA]">
                      <tr className="bg-[#F5F3FA]/40">
                        <td className="py-3 px-6 font-semibold text-[#30245D]">Primary Owner</td>
                        <td className="py-3 px-4 text-[#201B2B]">{BOOTSTRAPPED_ADMIN_EMAIL}</td>
                        <td className="py-3 px-4 text-[#5C5470]">Protected owner</td>
                        <td className="py-3 px-6 text-right text-xs text-[#5C5470]">Cannot remove</td>
                      </tr>
                      {CO_ADMIN_EMAILS.map((email) => (
                        <tr key={email} className="bg-[#F5F3FA]/25">
                          <td className="py-3 px-6 font-semibold text-[#30245D]">Authorized Co-Admin</td>
                          <td className="py-3 px-4 text-[#201B2B]">{email}</td>
                          <td className="py-3 px-4 text-[#5C5470]">Co-Admin (rules-verified)</td>
                          <td className="py-3 px-6 text-right text-xs text-[#5C5470]">Managed in rules</td>
                        </tr>
                      ))}
                      {bundle.admins.map((admin) => {
                        const isSelf = admin.uid === user.uid;
                        const isOwner = admin.email.toLowerCase() === BOOTSTRAPPED_ADMIN_EMAIL.toLowerCase();
                        return (
                          <tr key={admin.uid} className="hover:bg-[#F5F3FA]/60">
                            <td className="py-3 px-6 font-semibold text-[#30245D]">{admin.displayName}</td>
                            <td className="py-3 px-4 text-[#201B2B]">{admin.email}</td>
                            <td className="py-3 px-4 text-[#5C5470]">Co-Admin</td>
                            <td className="py-3 px-6 text-right whitespace-nowrap">
                              {isSelf || isOwner ? (
                                <span className="text-xs text-[#5C5470]">{isOwner ? 'Protected' : 'Current session'}</span>
                              ) : (
                                <button
                                  type="button"
                                  onClick={async () => {
                                    await removeAdminUser(admin.uid);
                                    await refresh();
                                    flash('Co-administrator removed.');
                                  }}
                                  className="text-xs font-medium text-red-700 hover:underline cursor-pointer"
                                >
                                  Revoke access
                                </button>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                <div className="p-6 border-t border-[#E6E1F0] bg-[#F5F3FA]/30 space-y-4">
                  <h3 className="text-sm font-bold text-[#30245D]">Add a Trusted Co-Administrator</h3>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    <input
                      className="px-3 py-2 text-sm bg-white border border-[#E6E1F0] rounded-lg"
                      placeholder="Display name"
                      value={newAdmin.displayName}
                      onChange={(e) => setNewAdmin({ ...newAdmin, displayName: e.target.value })}
                    />
                    <input
                      className="px-3 py-2 text-sm bg-white border border-[#E6E1F0] rounded-lg"
                      placeholder="Verified Google email"
                      type="email"
                      value={newAdmin.email}
                      onChange={(e) => setNewAdmin({ ...newAdmin, email: e.target.value })}
                    />
                    <input
                      className="px-3 py-2 text-sm bg-white border border-[#E6E1F0] rounded-lg"
                      placeholder="Firebase User ID (UID)"
                      value={newAdmin.uid}
                      onChange={(e) => setNewAdmin({ ...newAdmin, uid: e.target.value })}
                    />
                  </div>
                  {adminError ? <p className="text-xs text-red-700">{adminError}</p> : null}
                  <button
                    type="button"
                    disabled={savingAdmin}
                    onClick={handleAddAdmin}
                    className="px-4 py-2 text-sm font-semibold bg-[#30245D] text-white rounded-lg hover:bg-[#241A47] disabled:opacity-60 cursor-pointer"
                  >
                    {savingAdmin ? 'Granting access...' : 'Grant Admin Access'}
                  </button>
                </div>
              </div>

              {/* Active Safeguards Summary */}
              <div className="bg-white border border-[#E6E1F0] rounded-xl p-6 space-y-4">
                <h2 className="text-base font-bold text-[#30245D]">Active Platform Protections</h2>
                <div className="divide-y divide-[#F5F3FA] text-sm">
                  {[
                    {
                      title: 'Default-deny database access',
                      detail: 'Unrecognized paths, drafts, archived items, and private documents are blocked at the database layer unless explicitly allowed.',
                    },
                    {
                      title: 'Private WhatsApp link isolation',
                      detail: 'Approval-required invitation links and internal notes are kept in an admin-only collection unreachable by public visitors.',
                    },
                    {
                      title: 'Write-only visitor enquiries',
                      detail: 'Public visitors can submit enquiries with strict length and field checks, while only verified admins can read, update, or delete them.',
                    },
                    {
                      title: 'Anti-spam enquiry safeguards',
                      detail: 'Hidden bot-trap field, quick-submit dwell check, and a 30-second cooldown slow down automated spam submissions.',
                    },
                    {
                      title: 'Strict HTTPS & invite link checks',
                      detail: 'Social, cover image, and WhatsApp group links are validated to accept only HTTPS URLs, safe local images, and legitimate WhatsApp invite formats.',
                    },
                    {
                      title: 'Verified admin ownership protection',
                      detail: 'Admins cannot remove their own access or revoke the primary owner account from the directory.',
                    },
                  ].map((item) => (
                    <div key={item.title} className="py-3 grid grid-cols-1 md:grid-cols-3 gap-1 md:gap-4">
                      <p className="font-semibold text-[#30245D]">{item.title}</p>
                      <p className="md:col-span-2 text-[#5C5470] leading-relaxed">{item.detail}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ) : null}

          {/* SETTINGS */}
          {!loading && bundle && tab === 'settings' && settingsForm ? (
            <div className="bg-white border border-[#E6E1F0] rounded-xl p-6 sm:p-8 space-y-5 max-w-3xl">
              <h2 className="text-lg font-bold text-[#30245D]">Website Branding & Contact Settings</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#5C5470] mb-1">Platform name</label>
                  <input className="w-full px-3 py-2 text-sm border border-[#E6E1F0] rounded-lg" value={settingsForm.platformName} onChange={(e) => setSettingsForm({ ...settingsForm, platformName: e.target.value })} />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#5C5470] mb-1">Tagline</label>
                  <input className="w-full px-3 py-2 text-sm border border-[#E6E1F0] rounded-lg" value={settingsForm.tagline} onChange={(e) => setSettingsForm({ ...settingsForm, tagline: e.target.value })} />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#5C5470] mb-1">Footer short introduction</label>
                <textarea rows={3} className="w-full px-3 py-2 text-sm border border-[#E6E1F0] rounded-lg" value={settingsForm.shortIntro} onChange={(e) => setSettingsForm({ ...settingsForm, shortIntro: e.target.value })} />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#5C5470] mb-1">Official contact email</label>
                  <input className="w-full px-3 py-2 text-sm border border-[#E6E1F0] rounded-lg" value={settingsForm.contactEmail} onChange={(e) => setSettingsForm({ ...settingsForm, contactEmail: e.target.value })} placeholder="Only enter your real email" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#5C5470] mb-1">WhatsApp contact number</label>
                  <input className="w-full px-3 py-2 text-sm border border-[#E6E1F0] rounded-lg" value={settingsForm.whatsappContact} onChange={(e) => setSettingsForm({ ...settingsForm, whatsappContact: e.target.value })} />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#5C5470] mb-1">Location / platform label</label>
                <input className="w-full px-3 py-2 text-sm border border-[#E6E1F0] rounded-lg" value={settingsForm.locationLabel} onChange={(e) => setSettingsForm({ ...settingsForm, locationLabel: e.target.value })} />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#5C5470] mb-1">Instagram URL</label>
                  <input className="w-full px-3 py-2 text-sm border border-[#E6E1F0] rounded-lg" value={settingsForm.instagramUrl} onChange={(e) => setSettingsForm({ ...settingsForm, instagramUrl: e.target.value })} placeholder="https://" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#5C5470] mb-1">LinkedIn URL</label>
                  <input className="w-full px-3 py-2 text-sm border border-[#E6E1F0] rounded-lg" value={settingsForm.linkedinUrl} onChange={(e) => setSettingsForm({ ...settingsForm, linkedinUrl: e.target.value })} placeholder="https://" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#5C5470] mb-1">YouTube URL</label>
                  <input className="w-full px-3 py-2 text-sm border border-[#E6E1F0] rounded-lg" value={settingsForm.youtubeUrl} onChange={(e) => setSettingsForm({ ...settingsForm, youtubeUrl: e.target.value })} placeholder="https://" />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#5C5470] mb-1">Top announcement banner (optional)</label>
                <input className="w-full px-3 py-2 text-sm border border-[#E6E1F0] rounded-lg" value={settingsForm.announcementText} onChange={(e) => setSettingsForm({ ...settingsForm, announcementText: e.target.value })} placeholder="Leave blank to hide" />
              </div>
              <button
                type="button"
                onClick={async () => {
                  if (settingsForm.contactEmail.trim() && !isValidEmail(settingsForm.contactEmail.trim())) {
                    flash('Please enter a valid contact email address.');
                    return;
                  }
                  if (
                    !isValidSafeUrl(settingsForm.instagramUrl.trim()) ||
                    !isValidSafeUrl(settingsForm.linkedinUrl.trim()) ||
                    !isValidSafeUrl(settingsForm.youtubeUrl.trim())
                  ) {
                    flash('Social links must use valid https:// URLs.');
                    return;
                  }
                  await saveSiteSettings(settingsForm);
                  await refresh();
                  flash('Website settings updated.');
                }}
                className="px-6 py-2.5 text-sm font-semibold bg-[#30245D] text-white rounded-lg hover:bg-[#241A47] cursor-pointer"
              >
                Save Settings
              </button>
            </div>
          ) : null}
        </div>
      </main>

      {/* Modals */}
      {editingComm && bundle ? (
        <CommunityEditor
          initial={editingComm === 'new' ? undefined : editingComm}
          mediaOptions={bundle.media}
          onUploadedToLibrary={handleRegisterUploadedAsset}
          onSave={async (data, id) => { await upsertCommunity(data, id); await refresh(); flash('Community saved.'); }}
          onClose={() => setEditingComm(null)}
        />
      ) : null}

      {editingGroup && bundle ? (
        <WhatsAppGroupEditor
          initial={editingGroup === 'new' ? undefined : editingGroup}
          initialPrivateUrl={editingGroup === 'new' ? '' : bundle.privateGroupLinks[editingGroup.id]?.privateInviteUrl}
          initialInternalNotes={editingGroup === 'new' ? '' : bundle.privateGroupLinks[editingGroup.id]?.internalNotes}
          communities={bundle.communities}
          onSave={async (data, privUrl, notes, id) => { await upsertWhatsAppGroup(data, privUrl, notes, id); await refresh(); flash('WhatsApp group saved.'); }}
          onClose={() => setEditingGroup(null)}
        />
      ) : null}

      {editingProg && bundle ? (
        <ProgramEditor
          initial={editingProg === 'new' ? undefined : editingProg}
          communities={bundle.communities}
          mediaOptions={bundle.media}
          onUploadedToLibrary={handleRegisterUploadedAsset}
          onSave={async (data, id) => { await upsertProgram(data, id); await refresh(); flash('Activity saved.'); }}
          onClose={() => setEditingProg(null)}
        />
      ) : null}

      {editingEvt && bundle ? (
        <EventEditor
          initial={editingEvt === 'new' ? undefined : editingEvt}
          communities={bundle.communities}
          mediaOptions={bundle.media}
          onUploadedToLibrary={handleRegisterUploadedAsset}
          onSave={async (data, id) => { await upsertEvent(data, id); await refresh(); flash('Event saved.'); }}
          onClose={() => setEditingEvt(null)}
        />
      ) : null}

      {editingArticle && bundle ? (
        <ArticleEditor
          initial={editingArticle === 'new' ? undefined : editingArticle}
          mediaOptions={bundle.media}
          onUploadedToLibrary={handleRegisterUploadedAsset}
          onSave={async (data, id) => { await upsertArticle(data, id); await refresh(); flash('Article saved.'); }}
          onClose={() => setEditingArticle(null)}
        />
      ) : null}

      {reviewingSubmission ? (
        <div
          className="fixed inset-0 z-50 bg-[#201B2B]/55 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          onClick={() => setReviewingSubmission(null)}
        >
          <div
            className="bg-white border border-[#E6E1F0] rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 sm:p-7 space-y-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div>
              <p className="text-xs font-semibold text-[#5C5470]">
                {reviewingSubmission.category} · {reviewingSubmission.status} · {formatFirestoreTime(reviewingSubmission.createdAt)}
              </p>
              <h2 className="text-xl font-bold text-[#30245D] mt-1">{reviewingSubmission.title}</h2>
              <p className="text-sm text-[#5C5470] mt-1">
                {reviewingSubmission.authorName}
                {reviewingSubmission.authorRole ? ` · ${reviewingSubmission.authorRole}` : ''}
                {reviewingSubmission.authorOrganization ? ` · ${reviewingSubmission.authorOrganization}` : ''}
              </p>
              <p className="text-xs text-[#30245D] mt-2 bg-[#F5F3FA] px-3 py-2 rounded-lg">
                Private contact (never shown publicly): <strong>{reviewingSubmission.authorContact}</strong>
              </p>
            </div>
            {reviewingSubmission.summary ? (
              <p className="text-sm font-medium text-[#5C5470] italic">{reviewingSubmission.summary}</p>
            ) : null}
            <div className="bg-[#F5F3FA]/60 border border-[#E6E1F0] rounded-lg p-4 text-sm text-[#201B2B] leading-relaxed whitespace-pre-line">
              {reviewingSubmission.content}
            </div>
            <div className="flex flex-wrap justify-end gap-2.5 pt-3 border-t border-[#E6E1F0]">
              <button
                type="button"
                onClick={() => setReviewingSubmission(null)}
                className="px-4 py-2 text-sm font-medium border border-[#E6E1F0] rounded-lg cursor-pointer"
              >
                Close
              </button>
              {reviewingSubmission.status !== 'approved' ? (
                <button
                  type="button"
                  onClick={async () => {
                    await approveArticleSubmission(reviewingSubmission);
                    setReviewingSubmission(null);
                    await refresh();
                    flash('Article approved and published live.');
                  }}
                  className="px-5 py-2 text-sm font-bold bg-[#F4C542] text-[#201B2B] rounded-lg hover:bg-[#E5B42E] cursor-pointer"
                >
                  Approve & Publish
                </button>
              ) : null}
            </div>
          </div>
        </div>
      ) : null}

      {selectedEnquiry ? (
        <div
          className="fixed inset-0 z-50 bg-[#201B2B]/55 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          onClick={() => setSelectedEnquiry(null)}
        >
          <div className="bg-white border border-[#E6E1F0] rounded-xl max-w-xl w-full max-h-[90vh] overflow-y-auto p-6 sm:p-7 space-y-5" onClick={(e) => e.stopPropagation()}>
            <div>
              <p className="text-xs text-[#5C5470]">{selectedEnquiry.enquiryType} · {formatFirestoreTime(selectedEnquiry.createdAt)}</p>
              <h2 className="text-xl font-bold text-[#30245D] mt-1">{selectedEnquiry.subject}</h2>
              <p className="text-sm text-[#5C5470] mt-1">
                {selectedEnquiry.fullName}
                {selectedEnquiry.email ? ` · ${selectedEnquiry.email}` : ''}
                {selectedEnquiry.phone ? ` · ${selectedEnquiry.phone}` : ''}
              </p>
              {selectedEnquiry.relatedTitle ? (
                <p className="text-xs font-medium text-[#30245D] mt-1">Related: {selectedEnquiry.relatedTitle}</p>
              ) : null}
            </div>
            <div className="bg-[#F5F3FA] rounded-lg p-4 text-sm text-[#201B2B] whitespace-pre-line">
              {selectedEnquiry.message || 'No optional message provided.'}
            </div>
            <div className="space-y-4 pt-3 border-t border-[#E6E1F0]">
              <div>
                <label className="block text-xs font-semibold text-[#5C5470] mb-1">Status</label>
                <select className="w-full px-3 py-2 text-sm border border-[#E6E1F0] rounded-lg capitalize" value={enquiryDraft.status} onChange={(e) => setEnquiryDraft({ ...enquiryDraft, status: e.target.value as EnquiryStatus })}>
                  {ENQUIRY_STATUSES.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#5C5470] mb-1">Private internal notes (never visible to visitors)</label>
                <textarea rows={3} className="w-full px-3 py-2 text-sm border border-[#E6E1F0] rounded-lg" value={enquiryDraft.internalNotes} onChange={(e) => setEnquiryDraft({ ...enquiryDraft, internalNotes: e.target.value })} />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#5C5470] mb-1">Follow-up action</label>
                <input className="w-full px-3 py-2 text-sm border border-[#E6E1F0] rounded-lg" value={enquiryDraft.followUpAction} onChange={(e) => setEnquiryDraft({ ...enquiryDraft, followUpAction: e.target.value })} placeholder="Sent WhatsApp link, scheduled call..." />
              </div>
            </div>
            <div className="flex justify-end gap-3 pt-3 border-t border-[#E6E1F0]">
              <button type="button" onClick={() => setSelectedEnquiry(null)} className="px-4 py-2 text-sm font-medium border border-[#E6E1F0] rounded-lg cursor-pointer">Close</button>
              <button type="button" onClick={saveEnquiry} className="px-5 py-2 text-sm font-semibold bg-[#30245D] text-white rounded-lg hover:bg-[#241A47] cursor-pointer">Save Update</button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
