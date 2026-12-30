import { useState, type FormEvent } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Bookmark,
  CheckCircle2,
  Heart,
  Lightbulb,
  MessageSquareHeart,
  Pin,
  Plus,
  Share2,
  X,
} from 'lucide-react';
import { reactToTableNote, submitPublicTableNote } from '../lib/dataService';
import { buildWhatsAppShareUrl, copyTextToClipboard } from '../lib/shareUtils';
import {
  TABLE_NOTE_CATEGORIES,
  TABLE_NOTE_CATEGORY_LABELS,
  type Community,
  type SavedItem,
  type TableNote,
  type TableNoteCategory,
} from '../types/sunflowr';

const NOTE_STYLES: Record<TableNoteCategory, string> = {
  book: 'bg-[#FFF9E6] border-[#F4C542]/45',
  question: 'bg-[#F5F3FA] border-[#30245D]/15',
  win: 'bg-[#F2FBF5] border-emerald-200',
  goal: 'bg-[#F5F3FA] border-[#44357A]/20',
  idea: 'bg-white border-[#E6E1F0]',
  skill: 'bg-[#FFF9E6]/65 border-[#E5B42E]/40',
};

interface SunflowrTableProps {
  notes: TableNote[];
  communities: Community[];
  defaultCommunityId?: string;
  limitCount?: number;
  isSaved: (kind: SavedItem['kind'], id: string) => boolean;
  onToggleSave: (item: Omit<SavedItem, 'key' | 'savedAt'>) => void;
  hasReacted: (noteId: string, reaction: 'inspiring' | 'helpful') => boolean;
  onMarkReacted: (noteId: string, reaction: 'inspiring' | 'helpful') => void;
  onRefreshPublic?: () => void;
}

export function SunflowrTable({
  notes,
  communities,
  defaultCommunityId = '',
  limitCount,
  isSaved,
  onToggleSave,
  hasReacted,
  onMarkReacted,
}: SunflowrTableProps) {
  const [categoryFilter, setCategoryFilter] = useState<'all' | TableNoteCategory>('all');
  const [localCounts, setLocalCounts] = useState<Record<string, { inspiring: number; helpful: number }>>({});
  const [composerOpen, setComposerOpen] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Composer fields
  const [authorName, setAuthorName] = useState('');
  const [category, setCategory] = useState<TableNoteCategory>('idea');
  const [message, setMessage] = useState('');
  const [communityId, setCommunityId] = useState(defaultCommunityId);
  const [honeypot, setHoneypot] = useState('');
  const [openedAt, setOpenedAt] = useState<number>(0);
  const [cooldownUntil, setCooldownUntil] = useState<number>(0);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const commMap = new Map(communities.map((c) => [c.id, c.name]));

  const openComposer = () => {
    setError('');
    setSubmitted(false);
    setOpenedAt(Date.now());
    setComposerOpen(true);
  };

  const filtered = notes
    .filter((n) => (defaultCommunityId ? n.communityId === defaultCommunityId || !n.communityId : true))
    .filter((n) => (categoryFilter === 'all' ? true : n.category === categoryFilter));

  const visibleNotes = limitCount ? filtered.slice(0, limitCount) : filtered;

  const getCount = (note: TableNote, type: 'inspiring' | 'helpful') => {
    const base = type === 'inspiring' ? note.inspiringCount || 0 : note.helpfulCount || 0;
    const extra = localCounts[note.id]?.[type] || 0;
    return base + extra;
  };

  const handleReact = async (note: TableNote, type: 'inspiring' | 'helpful') => {
    if (hasReacted(note.id, type)) return;
    onMarkReacted(note.id, type);
    setLocalCounts((prev) => ({
      ...prev,
      [note.id]: {
        inspiring: (prev[note.id]?.inspiring || 0) + (type === 'inspiring' ? 1 : 0),
        helpful: (prev[note.id]?.helpful || 0) + (type === 'helpful' ? 1 : 0),
      },
    }));
    await reactToTableNote(note.id, type);
  };

  const handleShare = async (note: TableNote) => {
    const text = `"${note.message}" — ${note.authorName} on The Sunflowr Table`;
    const copied = await copyTextToClipboard(`${text}\n${window.location.origin}${window.location.pathname}#/communities#sunflowr-table`);
    if (copied) {
      setCopiedId(note.id);
      setTimeout(() => setCopiedId(null), 1800);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');

    if (honeypot.trim() !== '') {
      setSubmitted(true);
      return;
    }
    if (Date.now() < cooldownUntil) {
      setError('Please wait a moment before pinning another note.');
      return;
    }
    if (Date.now() - openedAt < 1000) {
      setError('Please review your note and submit again.');
      return;
    }
    if (authorName.trim().length < 2) {
      setError('Enter your first name or display alias.');
      return;
    }
    if (message.trim().length < 6) {
      setError('Share at least a short sentence (6+ characters).');
      return;
    }

    setSubmitting(true);
    try {
      await submitPublicTableNote({
        authorName,
        category,
        message,
        communityId,
      });
      setSubmitted(true);
      setCooldownUntil(Date.now() + 30000);
      setAuthorName('');
      setMessage('');
    } catch {
      setError('Could not submit your note right now. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div id="sunflowr-table" className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#5C5470] mb-1.5">
            <MessageSquareHeart className="w-4 h-4 text-[#30245D]" />
            Moderated Community Wall
          </p>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-[#30245D] leading-tight">
            The Sunflowr Table
          </h2>
          <p className="mt-1.5 text-sm sm:text-base text-[#5C5470] max-w-2xl">
            Real notes, books loved, questions, small wins, and skills shared by our community. Every note is reviewed by the admin before appearing here.
          </p>
        </div>

        <button
          type="button"
          onClick={openComposer}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-bold bg-[#F4C542] text-[#201B2B] rounded-xl hover:bg-[#E5B42E] shadow-sm transition-all hover:-translate-y-0.5 whitespace-nowrap shrink-0 cursor-pointer min-h-[44px]"
        >
          <Plus className="w-4 h-4" />
          Pin a Note
        </button>
      </div>

      {/* Category Filter Chips */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
        <button
          type="button"
          onClick={() => setCategoryFilter('all')}
          className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
            categoryFilter === 'all'
              ? 'bg-[#30245D] text-white'
              : 'bg-[#F5F3FA] text-[#5C5470] hover:text-[#30245D]'
          }`}
        >
          All notes
        </button>
        {TABLE_NOTE_CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setCategoryFilter(cat)}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
              categoryFilter === cat
                ? 'bg-[#30245D] text-white'
                : 'bg-[#F5F3FA] text-[#5C5470] hover:text-[#30245D]'
            }`}
          >
            {TABLE_NOTE_CATEGORY_LABELS[cat]}
          </button>
        ))}
      </div>

      {visibleNotes.length === 0 ? (
        <div className="border border-[#E6E1F0] rounded-2xl bg-[#F5F3FA] p-10 text-center">
          <p className="text-sm font-semibold text-[#30245D]">No notes in this category yet</p>
          <p className="text-xs text-[#5C5470] mt-1">Be the first to pin a note for the community.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {visibleNotes.map((note) => {
            const saved = isSaved('note', note.id);
            const inspiredDone = hasReacted(note.id, 'inspiring');
            const helpfulDone = hasReacted(note.id, 'helpful');
            const inspiringVal = getCount(note, 'inspiring');
            const helpfulVal = getCount(note, 'helpful');
            const commName = commMap.get(note.communityId);

            return (
              <motion.article
                layout
                key={note.id}
                className={`rounded-2xl border p-5 sm:p-6 flex flex-col justify-between card-lift ${NOTE_STYLES[note.category]}`}
              >
                <div>
                  <div className="flex items-start justify-between gap-3 mb-3">
                    <div className="flex items-center gap-2 min-w-0">
                      <Pin className="w-3.5 h-3.5 text-[#30245D] shrink-0" />
                      <span className="text-xs font-bold text-[#30245D] truncate">
                        {TABLE_NOTE_CATEGORY_LABELS[note.category]}
                      </span>
                      {note.featured ? (
                        <span className="text-[11px] font-semibold text-[#5C5470]">· Pinned</span>
                      ) : null}
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        onToggleSave({
                          kind: 'note',
                          id: note.id,
                          title: `${TABLE_NOTE_CATEGORY_LABELS[note.category]} · ${note.authorName}`,
                          subtitle: note.message,
                          target: '/communities#sunflowr-table',
                        })
                      }
                      aria-label={saved ? 'Remove bookmark' : 'Bookmark note'}
                      className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                        saved
                          ? 'text-[#30245D] bg-[#F4C542]/45'
                          : 'text-[#5C5470] hover:bg-black/5'
                      }`}
                    >
                      <Bookmark className="w-4 h-4" fill={saved ? 'currentColor' : 'none'} />
                    </button>
                  </div>

                  <p className="text-sm sm:text-[15px] text-[#201B2B] leading-relaxed whitespace-pre-line">
                    {note.message}
                  </p>
                </div>

                <div className="mt-5 pt-4 border-t border-black/8 flex flex-wrap items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-[#30245D] truncate">{note.authorName}</p>
                    {commName ? (
                      <p className="text-[11px] text-[#5C5470] truncate">{commName}</p>
                    ) : null}
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleReact(note, 'inspiring')}
                      className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer tabular-nums ${
                        inspiredDone
                          ? 'bg-[#30245D] text-white'
                          : 'bg-white/80 hover:bg-white text-[#30245D] border border-black/10'
                      }`}
                    >
                      <Heart className="w-3.5 h-3.5" fill={inspiredDone ? 'currentColor' : 'none'} />
                      <span>{inspiringVal > 0 ? inspiringVal : 'Inspiring'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleReact(note, 'helpful')}
                      className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer tabular-nums ${
                        helpfulDone
                          ? 'bg-[#F4C542] text-[#201B2B]'
                          : 'bg-white/80 hover:bg-white text-[#30245D] border border-black/10'
                      }`}
                    >
                      <Lightbulb className="w-3.5 h-3.5" fill={helpfulDone ? 'currentColor' : 'none'} />
                      <span>{helpfulVal > 0 ? helpfulVal : 'Helpful'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleShare(note)}
                      aria-label="Copy share link"
                      className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-white/80 hover:bg-white border border-black/10 text-[#5C5470] hover:text-[#30245D] cursor-pointer"
                    >
                      {copiedId === note.id ? (
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700" />
                      ) : (
                        <Share2 className="w-3.5 h-3.5" />
                      )}
                    </button>
                  </div>
                </div>
              </motion.article>
            );
          })}
        </div>
      )}

      {/* Slide-up Pin a Note Composer Modal */}
      <AnimatePresence>
        {composerOpen ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setComposerOpen(false)}
            className="fixed inset-0 z-50 bg-[#1B1336]/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
            role="dialog"
            aria-modal="true"
            aria-label="Pin a note to The Sunflowr Table"
          >
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 18 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-lg bg-white rounded-t-3xl sm:rounded-2xl border border-[#E6E1F0] shadow-2xl p-6 sm:p-7 space-y-5"
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h3 className="text-xl font-extrabold text-[#30245D]">Pin a Note to the Table</h3>
                  <p className="text-xs text-[#5C5470] mt-1">
                    No account needed. Your note goes to the admin review queue and appears live once approved.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setComposerOpen(false)}
                  aria-label="Close note composer"
                  className="p-2 rounded-lg text-[#5C5470] hover:bg-[#F5F3FA] cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {submitted ? (
                <div className="bg-[#F5F3FA] rounded-xl p-6 text-center space-y-3">
                  <CheckCircle2 className="w-8 h-8 text-[#30245D] mx-auto" />
                  <h4 className="text-lg font-bold text-[#30245D]">Sent to the SUNFLOWR Table</h4>
                  <p className="text-sm text-[#5C5470]">
                    Thank you for contributing! As soon as the administrator approves your note, it will appear on the wall.
                  </p>
                  <div className="flex justify-center gap-3 pt-2">
                    <a
                      href={buildWhatsAppShareUrl(
                        `Just pinned a note on The Sunflowr Table! Explore the community here: ${window.location.origin}${window.location.pathname}#/communities#sunflowr-table`
                      )}
                      target="_blank"
                      rel="noreferrer noopener"
                      className="px-4 py-2 text-xs font-semibold border border-[#30245D] text-[#30245D] rounded-lg hover:bg-[#30245D] hover:text-white transition-colors"
                    >
                      Share with a friend
                    </a>
                    <button
                      type="button"
                      onClick={() => setComposerOpen(false)}
                      className="px-4 py-2 text-xs font-bold bg-[#F4C542] text-[#201B2B] rounded-lg cursor-pointer"
                    >
                      Done
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div aria-hidden="true" className="hidden">
                    <label htmlFor="note-hp">Leave blank</label>
                    <input
                      id="note-hp"
                      type="text"
                      tabIndex={-1}
                      autoComplete="off"
                      value={honeypot}
                      onChange={(e) => setHoneypot(e.target.value)}
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div>
                      <label className="block text-xs font-semibold text-[#5C5470] mb-1">
                        Your name / alias
                      </label>
                      <input
                        className="w-full px-3 py-2 text-sm border border-[#E6E1F0] rounded-lg focus:border-[#30245D] outline-none"
                        placeholder="e.g. Aarav or Curious Reader"
                        maxLength={60}
                        value={authorName}
                        onChange={(e) => setAuthorName(e.target.value)}
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#5C5470] mb-1">
                        Note type
                      </label>
                      <select
                        className="w-full px-3 py-2 text-sm border border-[#E6E1F0] rounded-lg bg-white focus:border-[#30245D] outline-none"
                        value={category}
                        onChange={(e) => setCategory(e.target.value as TableNoteCategory)}
                      >
                        {TABLE_NOTE_CATEGORIES.map((c) => (
                          <option key={c} value={c}>
                            {TABLE_NOTE_CATEGORY_LABELS[c]}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#5C5470] mb-1">
                      Related community (optional)
                    </label>
                    <select
                      className="w-full px-3 py-2 text-sm border border-[#E6E1F0] rounded-lg bg-white focus:border-[#30245D] outline-none"
                      value={communityId}
                      onChange={(e) => setCommunityId(e.target.value)}
                    >
                      <option value="">All of SUNFLOWR</option>
                      {communities.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#5C5470] mb-1">
                      Your note ({message.length}/600)
                    </label>
                    <textarea
                      rows={4}
                      maxLength={600}
                      required
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Share a book you loved, a question you're stuck on, a small win, a monthly goal, or a skill you're happy to share..."
                      className="w-full px-3 py-2.5 text-sm border border-[#E6E1F0] rounded-lg focus:border-[#30245D] outline-none resize-y"
                    />
                  </div>

                  {error ? <p className="text-xs text-red-700">{error}</p> : null}

                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full py-3 px-5 text-sm font-bold bg-[#30245D] text-white rounded-xl hover:bg-[#241A47] disabled:opacity-60 transition-colors cursor-pointer"
                  >
                    {submitting ? 'Submitting...' : 'Submit Note for Approval'}
                  </button>
                </form>
              )}
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
