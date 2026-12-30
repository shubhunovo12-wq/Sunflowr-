import { useState, type FormEvent } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Bookmark,
  CheckCircle2,
  Clock,
  Hand,
  Plus,
  Share2,
  X,
} from 'lucide-react';
import { raiseHandForCircle, submitPublicCircleProposal } from '../lib/dataService';
import { useRouter } from '../lib/router';
import { buildWhatsAppShareUrl } from '../lib/shareUtils';
import {
  CIRCLE_STATUS_LABELS,
  type CircleProposal,
  type Community,
  type EventFormat,
  type SavedItem,
} from '../types/sunflowr';

interface CircleProposalsProps {
  proposals: CircleProposal[];
  communities: Community[];
  limitCount?: number;
  hasRaisedHand: (id: string) => boolean;
  onMarkHandRaised: (id: string) => void;
  isSaved: (kind: SavedItem['kind'], id: string) => boolean;
  onToggleSave: (item: Omit<SavedItem, 'key' | 'savedAt'>) => void;
}

export function CircleProposals({
  proposals,
  communities,
  limitCount,
  hasRaisedHand,
  onMarkHandRaised,
  isSaved,
  onToggleSave,
}: CircleProposalsProps) {
  const { navigate } = useRouter();
  const [formatFilter, setFormatFilter] = useState<'all' | EventFormat>('all');
  const [localExtra, setLocalExtra] = useState<Record<string, number>>({});
  const [modalOpen, setModalOpen] = useState(false);

  // Proposal form
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Open Discussion');
  const [description, setDescription] = useState('');
  const [format, setFormat] = useState<EventFormat>('Online');
  const [durationLabel, setDurationLabel] = useState<'30 min' | '45 min' | '60 min'>('45 min');
  const [proposedBy, setProposedBy] = useState('');
  const [communityId, setCommunityId] = useState(communities[0]?.id || '');
  const [targetHands, setTargetHands] = useState(10);
  const [honeypot, setHoneypot] = useState('');
  const [openedAt, setOpenedAt] = useState(0);
  const [cooldownUntil, setCooldownUntil] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const commMap = new Map(communities.map((c) => [c.id, c.name]));

  const sorted = [...proposals]
    .filter((p) => (formatFilter === 'all' ? true : p.format === formatFilter))
    .sort((a, b) => {
      const aCount = a.handCount + (localExtra[a.id] || 0);
      const bCount = b.handCount + (localExtra[b.id] || 0);
      return bCount - aCount;
    });

  const visible = limitCount ? sorted.slice(0, limitCount) : sorted;

  const handleRaiseHand = async (proposal: CircleProposal) => {
    if (hasRaisedHand(proposal.id) || proposal.status === 'live' || proposal.status === 'archived') {
      return;
    }
    onMarkHandRaised(proposal.id);
    setLocalExtra((prev) => ({ ...prev, [proposal.id]: (prev[proposal.id] || 0) + 1 }));
    await raiseHandForCircle(proposal.id);
  };

  const openModal = () => {
    setError('');
    setSubmitted(false);
    setOpenedAt(Date.now());
    setModalOpen(true);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    if (honeypot.trim() !== '') {
      setSubmitted(true);
      return;
    }
    if (Date.now() < cooldownUntil) {
      setError('Please wait a moment before proposing another circle.');
      return;
    }
    if (Date.now() - openedAt < 1000) {
      setError('Please review your proposal and submit again.');
      return;
    }
    if (title.trim().length < 4) return setError('Enter a clear title (4+ characters).');
    if (description.trim().length < 10) return setError('Share a brief description (10+ characters).');
    if (proposedBy.trim().length < 2) return setError('Enter your name or display alias.');

    setSubmitting(true);
    try {
      await submitPublicCircleProposal({
        title,
        category,
        description,
        format,
        durationLabel,
        proposedBy,
        communityId,
        targetHands,
      });
      setSubmitted(true);
      setCooldownUntil(Date.now() + 30000);
      setTitle('');
      setDescription('');
      setProposedBy('');
    } catch {
      setError('Could not submit your proposal right now. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div id="circle-proposals" className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#5C5470] mb-1.5">
            <Hand className="w-4 h-4 text-[#30245D]" />
            Shape What Happens Next
          </p>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-[#30245D] leading-tight">
            “Raise Your Hand” Circle Proposals
          </h2>
          <p className="mt-1.5 text-sm sm:text-base text-[#5C5470] max-w-2xl">
            Vote with one tap on proposed 30–45 minute circles and talks. When enough hands go up, SUNFLOWR schedules it as a live session.
          </p>
        </div>

        <button
          type="button"
          onClick={openModal}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-bold bg-[#30245D] text-white rounded-xl hover:bg-[#241A47] transition-all hover:-translate-y-0.5 whitespace-nowrap shrink-0 cursor-pointer min-h-[44px]"
        >
          <Plus className="w-4 h-4" />
          Propose a Circle
        </button>
      </div>

      {/* Format Filter Chips */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
        {(['all', 'Online', 'Offline', 'Hybrid'] as const).map((fmt) => (
          <button
            key={fmt}
            type="button"
            onClick={() => setFormatFilter(fmt)}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
              formatFilter === fmt
                ? 'bg-[#F4C542] text-[#201B2B]'
                : 'bg-[#F5F3FA] text-[#5C5470] hover:text-[#30245D]'
            }`}
          >
            {fmt === 'all' ? 'All formats' : fmt}
          </button>
        ))}
      </div>

      {visible.length === 0 ? (
        <div className="border border-[#E6E1F0] rounded-2xl bg-[#F5F3FA] p-10 text-center">
          <p className="text-sm font-semibold text-[#30245D]">No circle proposals in this format yet</p>
          <p className="text-xs text-[#5C5470] mt-1">Pitch an idea for a 30–45 minute session above.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          {visible.map((proposal) => {
            const raised = hasRaisedHand(proposal.id);
            const saved = isSaved('circle', proposal.id);
            const count = proposal.handCount + (localExtra[proposal.id] || 0);
            const pct = Math.min(100, Math.round((count / Math.max(1, proposal.targetHands)) * 100));
            const reached = count >= proposal.targetHands || proposal.status === 'ready' || proposal.status === 'live';
            const commName = commMap.get(proposal.communityId);

            return (
              <motion.article
                layout
                key={proposal.id}
                className="bg-white border border-[#E6E1F0] rounded-2xl p-6 flex flex-col justify-between card-lift"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <p className="text-xs font-semibold text-[#5C5470]">
                      {proposal.category} · {proposal.format}
                    </p>
                    <button
                      type="button"
                      onClick={() =>
                        onToggleSave({
                          kind: 'circle',
                          id: proposal.id,
                          title: proposal.title,
                          subtitle: `${proposal.format} · ${proposal.durationLabel} · ${count}/${proposal.targetHands} hands`,
                          target: '/communities#circle-proposals',
                        })
                      }
                      aria-label={saved ? 'Remove bookmark' : 'Bookmark circle proposal'}
                      className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                        saved
                          ? 'text-[#30245D] bg-[#F4C542]/45'
                          : 'text-[#5C5470] hover:bg-[#F5F3FA]'
                      }`}
                    >
                      <Bookmark className="w-4 h-4" fill={saved ? 'currentColor' : 'none'} />
                    </button>
                  </div>

                  <h3 className="mt-2 text-lg font-extrabold text-[#30245D] leading-snug">
                    {proposal.title}
                  </h3>
                  <p className="mt-2 text-sm text-[#5C5470] leading-relaxed">
                    {proposal.description}
                  </p>

                  <div className="mt-4 flex flex-wrap items-center gap-3 text-xs text-[#5C5470]">
                    <span className="inline-flex items-center gap-1 font-medium text-[#201B2B]">
                      <Clock className="w-3.5 h-3.5 text-[#30245D]" />
                      {proposal.durationLabel}
                    </span>
                    <span>By {proposal.proposedBy}</span>
                    {commName ? <span>· {commName}</span> : null}
                  </div>
                </div>

                <div className="mt-6 pt-4 border-t border-[#F5F3FA] space-y-3">
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs font-semibold tabular-nums">
                      <span className="text-[#30245D]">
                        {count} of {proposal.targetHands} hands raised
                      </span>
                      <span className={reached ? 'text-emerald-700' : 'text-[#5C5470]'}>
                        {reached ? CIRCLE_STATUS_LABELS[proposal.status === 'live' ? 'live' : 'ready'] : `${pct}%`}
                      </span>
                    </div>
                    <div className="h-2 w-full rounded-full bg-[#F5F3FA] overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${pct}%` }}
                        transition={{ duration: 0.45 }}
                        className={`h-full rounded-full ${reached ? 'bg-emerald-600' : 'bg-[#F4C542]'}`}
                      />
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={raised && proposal.status !== 'live'}
                      onClick={() => handleRaiseHand(proposal)}
                      className={`flex-1 inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-sm font-bold transition-all cursor-pointer min-h-[42px] ${
                        raised
                          ? 'bg-[#30245D] text-[#F4C542] cursor-default'
                          : 'bg-[#F4C542] text-[#201B2B] hover:bg-[#E5B42E]'
                      }`}
                    >
                      <Hand className="w-4 h-4" />
                      {raised ? 'Hand Raised!' : 'Count me in'}
                    </button>

                    <a
                      href={buildWhatsAppShareUrl(
                        `Would you join this ${proposal.durationLabel} SUNFLOWR circle? "${proposal.title}" — Raise your hand so it goes live: ${window.location.origin}${window.location.pathname}#/communities#circle-proposals`
                      )}
                      target="_blank"
                      rel="noreferrer noopener"
                      aria-label="Invite a friend on WhatsApp"
                      className="w-10 h-10 rounded-xl border border-[#E6E1F0] hover:bg-[#F5F3FA] flex items-center justify-center text-[#30245D] shrink-0"
                    >
                      <Share2 className="w-4 h-4" />
                    </a>
                  </div>

                  {raised || reached ? (
                    <button
                      type="button"
                      onClick={() =>
                        navigate(
                          `/contact?type=Event+participation&subject=${encodeURIComponent(
                            `Notify me for circle: ${proposal.title}`
                          )}`
                        )
                      }
                      className="w-full text-center text-xs font-semibold text-[#30245D] hover:underline cursor-pointer"
                    >
                      Want a reminder when this launches? Leave your email
                    </button>
                  ) : null}
                </div>
              </motion.article>
            );
          })}
        </div>
      )}

      {/* Propose a Circle Modal */}
      <AnimatePresence>
        {modalOpen ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setModalOpen(false)}
            className="fixed inset-0 z-50 bg-[#1B1336]/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
            role="dialog"
            aria-modal="true"
            aria-label="Propose a circle"
          >
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 18 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-lg bg-white rounded-t-3xl sm:rounded-2xl border border-[#E6E1F0] shadow-2xl p-6 sm:p-7 max-h-[90vh] overflow-y-auto space-y-5"
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h3 className="text-xl font-extrabold text-[#30245D]">Propose a Mini-Circle</h3>
                  <p className="text-xs text-[#5C5470] mt-1">
                    Pitch a 30–60 minute conversation, talk, or learning circle. Once approved by the admin, visitors can raise their hand to make it happen.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  aria-label="Close proposal modal"
                  className="p-2 rounded-lg text-[#5C5470] hover:bg-[#F5F3FA] cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {submitted ? (
                <div className="bg-[#F5F3FA] rounded-xl p-6 text-center space-y-3">
                  <CheckCircle2 className="w-8 h-8 text-[#30245D] mx-auto" />
                  <h4 className="text-lg font-bold text-[#30245D]">Proposal received!</h4>
                  <p className="text-sm text-[#5C5470]">
                    The administrator will review your idea and open it for “Raise Your Hand” votes shortly.
                  </p>
                  <button
                    type="button"
                    onClick={() => setModalOpen(false)}
                    className="px-5 py-2.5 text-sm font-bold bg-[#F4C542] text-[#201B2B] rounded-xl cursor-pointer"
                  >
                    Done
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div aria-hidden="true" className="hidden">
                    <label htmlFor="circle-hp">Leave blank</label>
                    <input
                      id="circle-hp"
                      type="text"
                      tabIndex={-1}
                      autoComplete="off"
                      value={honeypot}
                      onChange={(e) => setHoneypot(e.target.value)}
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#5C5470] mb-1">
                      Circle or talk title
                    </label>
                    <input
                      required
                      maxLength={120}
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      placeholder="e.g. How to Read Non-Fiction Without Quitting"
                      className="w-full px-3 py-2 text-sm border border-[#E6E1F0] rounded-lg focus:border-[#30245D] outline-none"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div>
                      <label className="block text-xs font-semibold text-[#5C5470] mb-1">
                        Your name / alias
                      </label>
                      <input
                        required
                        maxLength={60}
                        value={proposedBy}
                        onChange={(e) => setProposedBy(e.target.value)}
                        placeholder="First name or alias"
                        className="w-full px-3 py-2 text-sm border border-[#E6E1F0] rounded-lg focus:border-[#30245D] outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#5C5470] mb-1">
                        Topic tag
                      </label>
                      <input
                        required
                        maxLength={60}
                        value={category}
                        onChange={(e) => setCategory(e.target.value)}
                        placeholder="Career Clarity, Reading, Chess..."
                        className="w-full px-3 py-2 text-sm border border-[#E6E1F0] rounded-lg focus:border-[#30245D] outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#5C5470] mb-1">
                      What will we explore?
                    </label>
                    <textarea
                      rows={3}
                      required
                      maxLength={600}
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      placeholder="Keep it welcoming and concrete — who is it for and what will people take away?"
                      className="w-full px-3 py-2 text-sm border border-[#E6E1F0] rounded-lg focus:border-[#30245D] outline-none resize-y"
                    />
                  </div>

                  <div className="grid grid-cols-3 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-[#5C5470] mb-1">
                        Format
                      </label>
                      <select
                        value={format}
                        onChange={(e) => setFormat(e.target.value as EventFormat)}
                        className="w-full px-2.5 py-2 text-sm border border-[#E6E1F0] rounded-lg bg-white"
                      >
                        <option value="Online">Online</option>
                        <option value="Offline">Offline</option>
                        <option value="Hybrid">Hybrid</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#5C5470] mb-1">
                        Length
                      </label>
                      <select
                        value={durationLabel}
                        onChange={(e) =>
                          setDurationLabel(e.target.value as '30 min' | '45 min' | '60 min')
                        }
                        className="w-full px-2.5 py-2 text-sm border border-[#E6E1F0] rounded-lg bg-white"
                      >
                        <option value="30 min">30 min</option>
                        <option value="45 min">45 min</option>
                        <option value="60 min">60 min</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#5C5470] mb-1">
                        Goal hands
                      </label>
                      <input
                        type="number"
                        min={3}
                        max={100}
                        value={targetHands}
                        onChange={(e) => setTargetHands(Number(e.target.value))}
                        className="w-full px-2.5 py-2 text-sm border border-[#E6E1F0] rounded-lg tabular-nums"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#5C5470] mb-1">
                      Related community
                    </label>
                    <select
                      value={communityId}
                      onChange={(e) => setCommunityId(e.target.value)}
                      className="w-full px-3 py-2 text-sm border border-[#E6E1F0] rounded-lg bg-white"
                    >
                      <option value="">General SUNFLOWR</option>
                      {communities.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  {error ? <p className="text-xs text-red-700">{error}</p> : null}

                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full py-3 px-5 text-sm font-bold bg-[#30245D] text-white rounded-xl hover:bg-[#241A47] disabled:opacity-60 cursor-pointer"
                  >
                    {submitting ? 'Submitting...' : 'Submit Circle Proposal'}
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
