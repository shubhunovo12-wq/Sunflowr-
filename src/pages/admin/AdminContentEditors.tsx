import { useState, type FormEvent } from 'react';
import { X } from 'lucide-react';
import { ImagePickerField } from '../../components/ImagePickerField';
import {
  ARTICLE_CATEGORIES,
  estimateReadMinutes,
  isValidSafeUrl,
  isValidWhatsAppInviteUrl,
  slugify,
  type Article,
  type ArticleCategory,
  type Community,
  type EventFormat,
  type EventLifecycleStatus,
  type GroupAccess,
  type GroupStatus,
  type MediaAsset,
  type Program,
  type ProgramFormat,
  type ProgramKind,
  type PublishStatus,
  type SunflowrEvent,
  type WhatsAppGroup,
} from '../../types/sunflowr';

const inputCls =
  'w-full px-3 py-2 text-sm bg-white border border-[#E6E1F0] rounded-lg text-[#201B2B] focus:border-[#30245D] focus:ring-2 focus:ring-[#30245D]/15 outline-none';
const labelCls = 'block text-xs font-semibold text-[#5C5470] mb-1';

function ModalShell({
  title,
  onClose,
  children,
}: {
  title: string;
  onClose: () => void;
  children: React.ReactNode;
}) {
  return (
    <div
      className="fixed inset-0 z-50 bg-[#201B2B]/55 backdrop-blur-xs flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      onClick={onClose}
    >
      <div
        className="bg-white border border-[#E6E1F0] rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 sm:p-7"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between pb-4 border-b border-[#E6E1F0] mb-5">
          <h2 className="text-xl font-bold text-[#30245D]">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close editor"
            className="p-2 rounded-lg text-[#5C5470] hover:bg-[#F5F3FA] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

// --- Community Editor ---
export function CommunityEditor({
  initial,
  mediaOptions,
  onUploadedToLibrary,
  onSave,
  onClose,
}: {
  initial?: Community;
  mediaOptions: MediaAsset[];
  onUploadedToLibrary?: (asset: {
    title: string;
    url: string;
    altText: string;
    category: MediaAsset['category'];
  }) => Promise<void> | void;
  onSave: (data: Omit<Community, 'id' | 'createdAt' | 'updatedAt'>, existingId?: string) => Promise<void>;
  onClose: () => void;
}) {
  const [name, setName] = useState(initial?.name || '');
  const [slug, setSlug] = useState(initial?.slug || '');
  const [shortDescription, setShortDescription] = useState(initial?.shortDescription || '');
  const [introduction, setIntroduction] = useState(initial?.introduction || '');
  const [purpose, setPurpose] = useState(initial?.purpose || '');
  const [whoShouldJoin, setWhoShouldJoin] = useState(initial?.whoShouldJoin || '');
  const [activitiesText, setActivitiesText] = useState((initial?.activities || []).join('\n'));
  const [announcements, setAnnouncements] = useState(initial?.announcements || '');
  const [participationInstructions, setParticipationInstructions] = useState(initial?.participationInstructions || '');
  const [imageUrl, setImageUrl] = useState(initial?.imageUrl || mediaOptions[0]?.url || '');
  const [status, setStatus] = useState<PublishStatus>(initial?.status || 'published');
  const [featured, setFeatured] = useState<boolean>(initial?.featured ?? true);
  const [sortOrder, setSortOrder] = useState<number>(initial?.sortOrder ?? 1);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    if (name.trim().length < 2) return setError('Community name is required.');
    if (!isValidSafeUrl(imageUrl)) return setError('Enter a valid image URL.');
    setSaving(true);
    try {
      await onSave(
        {
          name: name.trim(),
          slug: slugify(slug || name),
          shortDescription,
          introduction,
          purpose,
          whoShouldJoin,
          activities: activitiesText.split('\n').map((s) => s.trim()).filter(Boolean).slice(0, 10),
          announcements,
          participationInstructions,
          imageUrl,
          status,
          featured,
          sortOrder,
        },
        initial?.id
      );
      onClose();
    } catch {
      setError('Failed to save community. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <ModalShell title={initial ? 'Edit Community' : 'Create Community'} onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className={labelCls}>Community name</label>
            <input className={inputCls} value={name} onChange={(e) => { setName(e.target.value); if (!initial) setSlug(slugify(e.target.value)); }} required />
          </div>
          <div>
            <label className={labelCls}>URL slug</label>
            <input className={inputCls} value={slug} onChange={(e) => setSlug(slugify(e.target.value))} required />
          </div>
        </div>
        <div>
          <label className={labelCls}>Short description</label>
          <input className={inputCls} maxLength={320} value={shortDescription} onChange={(e) => setShortDescription(e.target.value)} />
        </div>
        <div>
          <label className={labelCls}>Introduction</label>
          <textarea className={inputCls} rows={3} maxLength={2000} value={introduction} onChange={(e) => setIntroduction(e.target.value)} />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className={labelCls}>Purpose</label>
            <textarea className={inputCls} rows={2} maxLength={1000} value={purpose} onChange={(e) => setPurpose(e.target.value)} />
          </div>
          <div>
            <label className={labelCls}>Who should join</label>
            <textarea className={inputCls} rows={2} maxLength={800} value={whoShouldJoin} onChange={(e) => setWhoShouldJoin(e.target.value)} />
          </div>
        </div>
        <div>
          <label className={labelCls}>Main activities (one per line, max 10)</label>
          <textarea className={inputCls} rows={3} value={activitiesText} onChange={(e) => setActivitiesText(e.target.value)} />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className={labelCls}>Announcements</label>
            <textarea className={inputCls} rows={2} value={announcements} onChange={(e) => setAnnouncements(e.target.value)} />
          </div>
          <div>
            <label className={labelCls}>Participation instructions</label>
            <textarea className={inputCls} rows={2} value={participationInstructions} onChange={(e) => setParticipationInstructions(e.target.value)} />
          </div>
        </div>
        <ImagePickerField
          label="Cover image"
          value={imageUrl}
          onChange={setImageUrl}
          mediaOptions={mediaOptions}
          folder="communities"
          onUploadedToLibrary={onUploadedToLibrary}
        />
        <div className="max-w-[180px]">
          <label className={labelCls}>Sort order</label>
          <input type="number" className={`${inputCls} tabular-nums`} value={sortOrder} onChange={(e) => setSortOrder(Number(e.target.value))} />
        </div>
        <div className="grid grid-cols-2 gap-4 items-center">
          <div>
            <label className={labelCls}>Publish status</label>
            <select className={inputCls} value={status} onChange={(e) => setStatus(e.target.value as PublishStatus)}>
              <option value="published">Published</option>
              <option value="draft">Draft</option>
              <option value="archived">Archived</option>
            </select>
          </div>
          <label className="inline-flex items-center gap-2 text-sm text-[#201B2B] mt-5 cursor-pointer">
            <input type="checkbox" checked={featured} onChange={(e) => setFeatured(e.target.checked)} className="accent-[#30245D]" />
            Feature on Homepage
          </label>
        </div>
        {error ? <p className="text-sm text-red-700">{error}</p> : null}
        <div className="flex justify-end gap-3 pt-4 border-t border-[#E6E1F0]">
          <button type="button" onClick={onClose} className="px-4 py-2 text-sm font-medium border border-[#E6E1F0] rounded-lg cursor-pointer">Cancel</button>
          <button type="submit" disabled={saving} className="px-5 py-2 text-sm font-semibold bg-[#30245D] text-white rounded-lg hover:bg-[#241A47] disabled:opacity-60 cursor-pointer">
            {saving ? 'Saving...' : 'Save Community'}
          </button>
        </div>
      </form>
    </ModalShell>
  );
}

// --- WhatsApp Group Editor ---
export function WhatsAppGroupEditor({
  initial,
  initialPrivateUrl,
  initialInternalNotes,
  communities,
  onSave,
  onClose,
}: {
  initial?: WhatsAppGroup;
  initialPrivateUrl?: string;
  initialInternalNotes?: string;
  communities: Community[];
  onSave: (
    data: Omit<WhatsAppGroup, 'id' | 'createdAt' | 'updatedAt'>,
    privateInviteUrl: string,
    internalNotes: string,
    existingId?: string
  ) => Promise<void>;
  onClose: () => void;
}) {
  const [communityId, setCommunityId] = useState(initial?.communityId || communities[0]?.id || '');
  const [name, setName] = useState(initial?.name || '');
  const [description, setDescription] = useState(initial?.description || '');
  const [intendedMembers, setIntendedMembers] = useState(initial?.intendedMembers || '');
  const [topics, setTopics] = useState(initial?.topics || '');
  const [rules, setRules] = useState(initial?.rules || '');
  const [language, setLanguage] = useState(initial?.language || 'English');
  const [access, setAccess] = useState<GroupAccess>(initial?.access || 'open');
  const [groupStatus, setGroupStatus] = useState<GroupStatus>(initial?.groupStatus || 'open');
  const [openInviteUrl, setOpenInviteUrl] = useState(initial?.openInviteUrl || '');
  const [privateInviteUrl, setPrivateInviteUrl] = useState(initialPrivateUrl || '');
  const [internalNotes, setInternalNotes] = useState(initialInternalNotes || '');
  const [publishStatus, setPublishStatus] = useState<PublishStatus>(initial?.publishStatus || 'published');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    if (!communityId) return setError('Select a parent community.');
    if (name.trim().length < 2) return setError('Group name is required.');
    if (access === 'open' && !isValidWhatsAppInviteUrl(openInviteUrl)) {
      return setError('Enter a valid invite link (https://chat.whatsapp.com/<invite-code>).');
    }
    if (!isValidWhatsAppInviteUrl(privateInviteUrl)) {
      return setError('Enter a valid private invite link (https://chat.whatsapp.com/<invite-code>).');
    }
    setSaving(true);
    try {
      await onSave(
        {
          communityId,
          name,
          description,
          intendedMembers,
          topics,
          rules,
          language,
          access,
          groupStatus,
          openInviteUrl: access === 'open' ? openInviteUrl : '',
          publishStatus,
        },
        privateInviteUrl,
        internalNotes,
        initial?.id
      );
      onClose();
    } catch {
      setError('Failed to save WhatsApp group.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <ModalShell title={initial ? 'Edit WhatsApp Group' : 'Create WhatsApp Group'} onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className={labelCls}>Parent community</label>
            <select className={inputCls} value={communityId} onChange={(e) => setCommunityId(e.target.value)} required>
              {communities.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className={labelCls}>Group name</label>
            <input className={inputCls} value={name} onChange={(e) => setName(e.target.value)} required />
          </div>
        </div>
        <div>
          <label className={labelCls}>Description</label>
          <textarea className={inputCls} rows={2} value={description} onChange={(e) => setDescription(e.target.value)} />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className={labelCls}>Intended members</label>
            <input className={inputCls} value={intendedMembers} onChange={(e) => setIntendedMembers(e.target.value)} />
          </div>
          <div>
            <label className={labelCls}>Language</label>
            <input className={inputCls} value={language} onChange={(e) => setLanguage(e.target.value)} />
          </div>
        </div>
        <div>
          <label className={labelCls}>Topics discussed</label>
          <input className={inputCls} value={topics} onChange={(e) => setTopics(e.target.value)} />
        </div>
        <div>
          <label className={labelCls}>Rules</label>
          <textarea className={inputCls} rows={2} value={rules} onChange={(e) => setRules(e.target.value)} />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className={labelCls}>Access model</label>
            <select className={inputCls} value={access} onChange={(e) => setAccess(e.target.value as GroupAccess)}>
              <option value="open">Open group</option>
              <option value="approval">Approval required</option>
            </select>
          </div>
          <div>
            <label className={labelCls}>Group status</label>
            <select className={inputCls} value={groupStatus} onChange={(e) => setGroupStatus(e.target.value as GroupStatus)}>
              <option value="open">Open</option>
              <option value="full">Full</option>
              <option value="closed">Closed</option>
              <option value="unavailable">Unavailable</option>
            </select>
          </div>
          <div>
            <label className={labelCls}>Publish status</label>
            <select className={inputCls} value={publishStatus} onChange={(e) => setPublishStatus(e.target.value as PublishStatus)}>
              <option value="published">Published</option>
              <option value="draft">Draft</option>
              <option value="archived">Archived</option>
            </select>
          </div>
        </div>

        {access === 'open' ? (
          <div>
            <label className={labelCls}>Public WhatsApp invite link (optional — leave blank until ready)</label>
            <input className={inputCls} placeholder="https://chat.whatsapp.com/..." value={openInviteUrl} onChange={(e) => setOpenInviteUrl(e.target.value)} />
          </div>
        ) : (
          <div className="bg-[#F5F3FA] border border-[#E6E1F0] rounded-lg p-4 space-y-3">
            <p className="text-xs text-[#5C5470]">
              Stored securely in an admin-only collection. Visitors never see private invitation links until you approve their request.
            </p>
            <div>
              <label className={labelCls}>Private WhatsApp invite link (admin only)</label>
              <input className={inputCls} placeholder="https://chat.whatsapp.com/..." value={privateInviteUrl} onChange={(e) => setPrivateInviteUrl(e.target.value)} />
            </div>
            <div>
              <label className={labelCls}>Internal moderation notes (admin only)</label>
              <textarea className={inputCls} rows={2} value={internalNotes} onChange={(e) => setInternalNotes(e.target.value)} />
            </div>
          </div>
        )}
        {error ? <p className="text-sm text-red-700">{error}</p> : null}
        <div className="flex justify-end gap-3 pt-4 border-t border-[#E6E1F0]">
          <button type="button" onClick={onClose} className="px-4 py-2 text-sm font-medium border border-[#E6E1F0] rounded-lg cursor-pointer">Cancel</button>
          <button type="submit" disabled={saving} className="px-5 py-2 text-sm font-semibold bg-[#30245D] text-white rounded-lg hover:bg-[#241A47] disabled:opacity-60 cursor-pointer">
            {saving ? 'Saving...' : 'Save Group'}
          </button>
        </div>
      </form>
    </ModalShell>
  );
}

// --- Program Editor (Education & Volunteering) ---
export function ProgramEditor({
  initial,
  communities,
  mediaOptions,
  onUploadedToLibrary,
  onSave,
  onClose,
}: {
  initial?: Program;
  communities: Community[];
  mediaOptions: MediaAsset[];
  onUploadedToLibrary?: (asset: {
    title: string;
    url: string;
    altText: string;
    category: MediaAsset['category'];
  }) => Promise<void> | void;
  onSave: (data: Omit<Program, 'id' | 'createdAt' | 'updatedAt'>, existingId?: string) => Promise<void>;
  onClose: () => void;
}) {
  const [kind, setKind] = useState<ProgramKind>(initial?.kind || 'session');
  const [title, setTitle] = useState(initial?.title || '');
  const [slug, setSlug] = useState(initial?.slug || '');
  const [category, setCategory] = useState(initial?.category || '');
  const [summary, setSummary] = useState(initial?.summary || '');
  const [description, setDescription] = useState(initial?.description || '');
  const [speakerOrOrganiser, setSpeakerOrOrganiser] = useState(initial?.speakerOrOrganiser || '');
  const [scheduleLabel, setScheduleLabel] = useState(initial?.scheduleLabel || '');
  const [format, setFormat] = useState<ProgramFormat>(initial?.format || 'Online');
  const [venueOrDetails, setVenueOrDetails] = useState(initial?.venueOrDetails || '');
  const [audience, setAudience] = useState(initial?.audience || '');
  const [relatedCommunityId, setRelatedCommunityId] = useState(initial?.relatedCommunityId || communities[0]?.id || '');
  const [postSessionUpdates, setPostSessionUpdates] = useState(initial?.postSessionUpdates || '');
  const [imageUrl, setImageUrl] = useState(initial?.imageUrl || '');
  const [status, setStatus] = useState<PublishStatus>(initial?.status || 'published');
  const [featured, setFeatured] = useState<boolean>(initial?.featured ?? false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    if (title.trim().length < 2) return setError('Title is required.');
    if (!isValidSafeUrl(imageUrl)) return setError('Enter a valid image URL.');
    setSaving(true);
    try {
      await onSave(
        {
          kind,
          title,
          slug: slugify(slug || title),
          category,
          summary,
          description,
          speakerOrOrganiser,
          scheduleLabel,
          format,
          venueOrDetails,
          audience,
          relatedCommunityId,
          postSessionUpdates,
          imageUrl,
          status,
          featured,
        },
        initial?.id
      );
      onClose();
    } catch {
      setError('Failed to save activity.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <ModalShell title={initial ? 'Edit Educational Activity' : 'Create Educational Activity'} onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className={labelCls}>Section type</label>
            <select className={inputCls} value={kind} onChange={(e) => setKind(e.target.value as ProgramKind)}>
              <option value="session">Educational session</option>
              <option value="discussion">Discussion & conversation</option>
              <option value="knowledge">Knowledge sharing</option>
              <option value="volunteering">Education volunteering</option>
              <option value="learning">Learning activity</option>
            </select>
          </div>
          <div>
            <label className={labelCls}>Category</label>
            <input className={inputCls} value={category} onChange={(e) => setCategory(e.target.value)} placeholder="Career Awareness, Digital Literacy..." />
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className={labelCls}>Title</label>
            <input className={inputCls} value={title} onChange={(e) => { setTitle(e.target.value); if (!initial) setSlug(slugify(e.target.value)); }} required />
          </div>
          <div>
            <label className={labelCls}>URL slug</label>
            <input className={inputCls} value={slug} onChange={(e) => setSlug(slugify(e.target.value))} />
          </div>
        </div>
        <div>
          <label className={labelCls}>Short summary</label>
          <input className={inputCls} maxLength={360} value={summary} onChange={(e) => setSummary(e.target.value)} />
        </div>
        <div>
          <label className={labelCls}>Full description</label>
          <textarea className={inputCls} rows={3} value={description} onChange={(e) => setDescription(e.target.value)} />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className={labelCls}>Speaker / Organiser</label>
            <input className={inputCls} value={speakerOrOrganiser} onChange={(e) => setSpeakerOrOrganiser(e.target.value)} />
          </div>
          <div>
            <label className={labelCls}>Schedule label</label>
            <input className={inputCls} value={scheduleLabel} onChange={(e) => setScheduleLabel(e.target.value)} />
          </div>
          <div>
            <label className={labelCls}>Format</label>
            <select className={inputCls} value={format} onChange={(e) => setFormat(e.target.value as ProgramFormat)}>
              <option value="Online">Online</option>
              <option value="Offline">Offline</option>
              <option value="Hybrid">Hybrid</option>
              <option value="Ongoing">Ongoing</option>
            </select>
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className={labelCls}>Venue / Online instructions</label>
            <input className={inputCls} value={venueOrDetails} onChange={(e) => setVenueOrDetails(e.target.value)} />
          </div>
          <div>
            <label className={labelCls}>Intended audience</label>
            <input className={inputCls} value={audience} onChange={(e) => setAudience(e.target.value)} />
          </div>
        </div>
        <div>
          <label className={labelCls}>Related community</label>
          <select className={inputCls} value={relatedCommunityId} onChange={(e) => setRelatedCommunityId(e.target.value)}>
            <option value="">None</option>
            {communities.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
        </div>
        <ImagePickerField
          label="Activity image"
          value={imageUrl}
          onChange={setImageUrl}
          mediaOptions={mediaOptions}
          folder="programs"
          optional
          onUploadedToLibrary={onUploadedToLibrary}
        />
        <div>
          <label className={labelCls}>Post-session updates</label>
          <textarea className={inputCls} rows={2} value={postSessionUpdates} onChange={(e) => setPostSessionUpdates(e.target.value)} />
        </div>
        <div className="grid grid-cols-2 gap-4 items-center">
          <div>
            <label className={labelCls}>Publish status</label>
            <select className={inputCls} value={status} onChange={(e) => setStatus(e.target.value as PublishStatus)}>
              <option value="published">Published</option>
              <option value="draft">Draft</option>
              <option value="archived">Archived</option>
            </select>
          </div>
          <label className="inline-flex items-center gap-2 text-sm text-[#201B2B] mt-5 cursor-pointer">
            <input type="checkbox" checked={featured} onChange={(e) => setFeatured(e.target.checked)} className="accent-[#30245D]" />
            Feature on Homepage
          </label>
        </div>
        {error ? <p className="text-sm text-red-700">{error}</p> : null}
        <div className="flex justify-end gap-3 pt-4 border-t border-[#E6E1F0]">
          <button type="button" onClick={onClose} className="px-4 py-2 text-sm font-medium border border-[#E6E1F0] rounded-lg cursor-pointer">Cancel</button>
          <button type="submit" disabled={saving} className="px-5 py-2 text-sm font-semibold bg-[#30245D] text-white rounded-lg hover:bg-[#241A47] disabled:opacity-60 cursor-pointer">
            {saving ? 'Saving...' : 'Save Activity'}
          </button>
        </div>
      </form>
    </ModalShell>
  );
}

// --- Event Editor ---
export function EventEditor({
  initial,
  communities,
  mediaOptions,
  onUploadedToLibrary,
  onSave,
  onClose,
}: {
  initial?: SunflowrEvent;
  communities: Community[];
  mediaOptions: MediaAsset[];
  onUploadedToLibrary?: (asset: {
    title: string;
    url: string;
    altText: string;
    category: MediaAsset['category'];
  }) => Promise<void> | void;
  onSave: (data: Omit<SunflowrEvent, 'id' | 'createdAt' | 'updatedAt'>, existingId?: string) => Promise<void>;
  onClose: () => void;
}) {
  const [title, setTitle] = useState(initial?.title || '');
  const [slug, setSlug] = useState(initial?.slug || '');
  const [category, setCategory] = useState(initial?.category || '');
  const [shortDescription, setShortDescription] = useState(initial?.shortDescription || '');
  const [fullDescription, setFullDescription] = useState(initial?.fullDescription || '');
  const [purpose, setPurpose] = useState(initial?.purpose || '');
  const [schedule, setSchedule] = useState(initial?.schedule || '');
  const [dateLabel, setDateLabel] = useState(initial?.dateLabel || '');
  const [timeLabel, setTimeLabel] = useState(initial?.timeLabel || '');
  const [format, setFormat] = useState<EventFormat>(initial?.format || 'Online');
  const [venue, setVenue] = useState(initial?.venue || '');
  const [speaker, setSpeaker] = useState(initial?.speaker || '');
  const [participationInfo, setParticipationInfo] = useState(initial?.participationInfo || '');
  const [eventStatus, setEventStatus] = useState<EventLifecycleStatus>(initial?.eventStatus || 'upcoming');
  const [publishStatus, setPublishStatus] = useState<PublishStatus>(initial?.publishStatus || 'published');
  const [featured, setFeatured] = useState<boolean>(initial?.featured ?? true);
  const [relatedCommunityId, setRelatedCommunityId] = useState(initial?.relatedCommunityId || communities[0]?.id || '');
  const [postUpdates, setPostUpdates] = useState(initial?.postUpdates || '');
  const [imageUrl, setImageUrl] = useState(initial?.imageUrl || mediaOptions[0]?.url || '');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    if (title.trim().length < 2) return setError('Event title is required.');
    if (!isValidSafeUrl(imageUrl)) return setError('Enter a valid image URL.');
    setSaving(true);
    try {
      await onSave(
        {
          title,
          slug: slugify(slug || title),
          category,
          shortDescription,
          fullDescription,
          purpose,
          schedule,
          dateLabel,
          timeLabel,
          format,
          venue,
          speaker,
          participationInfo,
          eventStatus,
          publishStatus,
          featured,
          relatedCommunityId,
          postUpdates,
          imageUrl,
        },
        initial?.id
      );
      onClose();
    } catch {
      setError('Failed to save event.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <ModalShell title={initial ? 'Edit Event' : 'Create Event'} onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className={labelCls}>Event title</label>
            <input className={inputCls} value={title} onChange={(e) => { setTitle(e.target.value); if (!initial) setSlug(slugify(e.target.value)); }} required />
          </div>
          <div>
            <label className={labelCls}>URL slug</label>
            <input className={inputCls} value={slug} onChange={(e) => setSlug(slugify(e.target.value))} />
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className={labelCls}>Category</label>
            <input className={inputCls} value={category} onChange={(e) => setCategory(e.target.value)} placeholder="Educational Session, Meetup..." />
          </div>
          <div>
            <label className={labelCls}>Date label</label>
            <input className={inputCls} value={dateLabel} onChange={(e) => setDateLabel(e.target.value)} placeholder="18 Jan 2027" />
          </div>
          <div>
            <label className={labelCls}>Time label</label>
            <input className={inputCls} value={timeLabel} onChange={(e) => setTimeLabel(e.target.value)} placeholder="4:00 PM IST" />
          </div>
        </div>
        <div>
          <label className={labelCls}>Short description</label>
          <input className={inputCls} maxLength={360} value={shortDescription} onChange={(e) => setShortDescription(e.target.value)} />
        </div>
        <div>
          <label className={labelCls}>Full description</label>
          <textarea className={inputCls} rows={3} value={fullDescription} onChange={(e) => setFullDescription(e.target.value)} />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className={labelCls}>Purpose</label>
            <textarea className={inputCls} rows={2} value={purpose} onChange={(e) => setPurpose(e.target.value)} />
          </div>
          <div>
            <label className={labelCls}>Schedule</label>
            <textarea className={inputCls} rows={2} value={schedule} onChange={(e) => setSchedule(e.target.value)} />
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className={labelCls}>Format</label>
            <select className={inputCls} value={format} onChange={(e) => setFormat(e.target.value as EventFormat)}>
              <option value="Online">Online</option>
              <option value="Offline">Offline</option>
              <option value="Hybrid">Hybrid</option>
            </select>
          </div>
          <div>
            <label className={labelCls}>Venue / Online details</label>
            <input className={inputCls} value={venue} onChange={(e) => setVenue(e.target.value)} />
          </div>
          <div>
            <label className={labelCls}>Speaker / Organiser</label>
            <input className={inputCls} value={speaker} onChange={(e) => setSpeaker(e.target.value)} />
          </div>
        </div>
        <div>
          <label className={labelCls}>Participation instructions</label>
          <input className={inputCls} value={participationInfo} onChange={(e) => setParticipationInfo(e.target.value)} />
        </div>
        <div>
          <label className={labelCls}>Related community</label>
          <select className={inputCls} value={relatedCommunityId} onChange={(e) => setRelatedCommunityId(e.target.value)}>
            <option value="">None</option>
            {communities.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
        </div>
        <ImagePickerField
          label="Cover image"
          value={imageUrl}
          onChange={setImageUrl}
          mediaOptions={mediaOptions}
          folder="events"
          onUploadedToLibrary={onUploadedToLibrary}
        />
        <div>
          <label className={labelCls}>Post-event updates</label>
          <textarea className={inputCls} rows={2} value={postUpdates} onChange={(e) => setPostUpdates(e.target.value)} />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-center">
          <div>
            <label className={labelCls}>Event status</label>
            <select className={inputCls} value={eventStatus} onChange={(e) => setEventStatus(e.target.value as EventLifecycleStatus)}>
              <option value="upcoming">Upcoming</option>
              <option value="registration_open">Registration open</option>
              <option value="registration_closed">Registration closed</option>
              <option value="completed">Completed</option>
              <option value="cancelled">Cancelled</option>
            </select>
          </div>
          <div>
            <label className={labelCls}>Publish status</label>
            <select className={inputCls} value={publishStatus} onChange={(e) => setPublishStatus(e.target.value as PublishStatus)}>
              <option value="published">Published</option>
              <option value="draft">Draft</option>
              <option value="archived">Archived</option>
            </select>
          </div>
          <label className="inline-flex items-center gap-2 text-sm text-[#201B2B] mt-5 cursor-pointer">
            <input type="checkbox" checked={featured} onChange={(e) => setFeatured(e.target.checked)} className="accent-[#30245D]" />
            Feature on Homepage
          </label>
        </div>
        {error ? <p className="text-sm text-red-700">{error}</p> : null}
        <div className="flex justify-end gap-3 pt-4 border-t border-[#E6E1F0]">
          <button type="button" onClick={onClose} className="px-4 py-2 text-sm font-medium border border-[#E6E1F0] rounded-lg cursor-pointer">Cancel</button>
          <button type="submit" disabled={saving} className="px-5 py-2 text-sm font-semibold bg-[#30245D] text-white rounded-lg hover:bg-[#241A47] disabled:opacity-60 cursor-pointer">
            {saving ? 'Saving...' : 'Save Event'}
          </button>
        </div>
      </form>
    </ModalShell>
  );
}

// --- Article Editor ---
export function ArticleEditor({
  initial,
  mediaOptions,
  onUploadedToLibrary,
  onSave,
  onClose,
}: {
  initial?: Article;
  mediaOptions: MediaAsset[];
  onUploadedToLibrary?: (asset: {
    title: string;
    url: string;
    altText: string;
    category: MediaAsset['category'];
  }) => Promise<void> | void;
  onSave: (data: Omit<Article, 'id' | 'createdAt' | 'updatedAt'>, existingId?: string) => Promise<void>;
  onClose: () => void;
}) {
  const [title, setTitle] = useState(initial?.title || '');
  const [slug, setSlug] = useState(initial?.slug || '');
  const [category, setCategory] = useState<ArticleCategory>(initial?.category || 'NGOs & Impact');
  const [summary, setSummary] = useState(initial?.summary || '');
  const [content, setContent] = useState(initial?.content || '');
  const [authorName, setAuthorName] = useState(initial?.authorName || 'SUNFLOWR Editorial Team');
  const [authorRole, setAuthorRole] = useState(initial?.authorRole || '');
  const [authorOrganization, setAuthorOrganization] = useState(initial?.authorOrganization || '');
  const [imageUrl, setImageUrl] = useState(initial?.imageUrl || '');
  const [status, setStatus] = useState<PublishStatus>(initial?.status || 'published');
  const [featured, setFeatured] = useState<boolean>(initial?.featured ?? false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    if (title.trim().length < 3) return setError('Article title must be at least 3 characters.');
    if (content.trim().length < 40) return setError('Article content must be at least 40 characters.');
    if (authorName.trim().length < 2) return setError('Author name is required.');
    if (!isValidSafeUrl(imageUrl)) return setError('Enter a valid image URL.');

    setSaving(true);
    try {
      await onSave(
        {
          slug: slugify(slug || title),
          title: title.trim(),
          summary: summary.trim() || content.trim().replace(/\s+/g, ' ').slice(0, 220),
          content: content.trim(),
          category,
          authorName: authorName.trim(),
          authorRole: authorRole.trim(),
          authorOrganization: authorOrganization.trim(),
          imageUrl: imageUrl.trim(),
          readMinutes: estimateReadMinutes(content),
          featured,
          status,
        },
        initial?.id
      );
      onClose();
    } catch {
      setError('Failed to save article. Please check your connection and try again.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <ModalShell title={initial ? 'Edit Article' : 'New Article'} onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className={labelCls}>Article title *</label>
            <input
              className={inputCls}
              maxLength={160}
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                if (!initial) setSlug(slugify(e.target.value));
              }}
              required
            />
          </div>
          <div>
            <label className={labelCls}>URL slug</label>
            <input
              className={inputCls}
              maxLength={100}
              value={slug}
              onChange={(e) => setSlug(slugify(e.target.value))}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className={labelCls}>Category *</label>
            <select
              className={inputCls}
              value={category}
              onChange={(e) => setCategory(e.target.value as ArticleCategory)}
            >
              {ARTICLE_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>
          <div>
            <label className={labelCls}>Author name *</label>
            <input
              className={inputCls}
              maxLength={100}
              value={authorName}
              onChange={(e) => setAuthorName(e.target.value)}
              required
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className={labelCls}>Author role (optional)</label>
            <input
              className={inputCls}
              maxLength={100}
              placeholder="Educator, Volunteer, CSR Lead..."
              value={authorRole}
              onChange={(e) => setAuthorRole(e.target.value)}
            />
          </div>
          <div>
            <label className={labelCls}>Organisation / college / company (optional)</label>
            <input
              className={inputCls}
              maxLength={120}
              value={authorOrganization}
              onChange={(e) => setAuthorOrganization(e.target.value)}
            />
          </div>
        </div>

        <div>
          <label className={labelCls}>Short summary</label>
          <textarea
            className={inputCls}
            rows={2}
            maxLength={400}
            value={summary}
            onChange={(e) => setSummary(e.target.value)}
          />
        </div>

        <div>
          <div className="flex items-center justify-between mb-1">
            <label className="text-xs font-semibold text-[#5C5470]">Article content *</label>
            <span className="text-[11px] text-[#5C5470] tabular-nums">
              ~{estimateReadMinutes(content)} min read
            </span>
          </div>
          <textarea
            className={`${inputCls} leading-relaxed`}
            rows={10}
            maxLength={25000}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            required
          />
        </div>

        <ImagePickerField
          label="Cover image (optional)"
          description="Displayed on the Articles grid, Home preview, and top of the article reader"
          value={imageUrl}
          onChange={setImageUrl}
          mediaOptions={mediaOptions}
          folder="media"
          onUploadedToLibrary={onUploadedToLibrary}
          optional
        />

        <div className="grid grid-cols-2 gap-4 items-center">
          <div>
            <label className={labelCls}>Publish status</label>
            <select
              className={inputCls}
              value={status}
              onChange={(e) => setStatus(e.target.value as PublishStatus)}
            >
              <option value="published">Published</option>
              <option value="draft">Draft</option>
              <option value="archived">Archived</option>
            </select>
          </div>
          <label className="inline-flex items-center gap-2 text-sm text-[#201B2B] mt-5 cursor-pointer">
            <input
              type="checkbox"
              checked={featured}
              onChange={(e) => setFeatured(e.target.checked)}
              className="accent-[#30245D]"
            />
            Feature in Highlights & Top
          </label>
        </div>

        {error ? <p className="text-sm text-red-700">{error}</p> : null}
        <div className="flex justify-end gap-3 pt-4 border-t border-[#E6E1F0]">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-sm font-medium border border-[#E6E1F0] rounded-lg cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={saving}
            className="px-5 py-2 text-sm font-semibold bg-[#30245D] text-white rounded-lg hover:bg-[#241A47] disabled:opacity-60 cursor-pointer"
          >
            {saving ? 'Saving...' : 'Save Article'}
          </button>
        </div>
      </form>
    </ModalShell>
  );
}
