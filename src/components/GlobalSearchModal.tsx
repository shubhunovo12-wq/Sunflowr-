import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  BookOpen,
  Calendar,
  Hand,
  MessageCircle,
  MessageSquareHeart,
  Search,
  Users,
  X,
} from 'lucide-react';
import { useRouter } from '../lib/router';
import {
  TABLE_NOTE_CATEGORY_LABELS,
  type CircleProposal,
  type Community,
  type Program,
  type SunflowrEvent,
  type TableNote,
  type WhatsAppGroup,
} from '../types/sunflowr';

interface SearchResult {
  key: string;
  kind: 'community' | 'group' | 'program' | 'event' | 'note' | 'circle';
  title: string;
  subtitle: string;
  target: string;
}

interface GlobalSearchModalProps {
  open: boolean;
  onClose: () => void;
  communities: Community[];
  groups: WhatsAppGroup[];
  programs: Program[];
  events: SunflowrEvent[];
  tableNotes: TableNote[];
  circleProposals: CircleProposal[];
}

const FILTER_CHIPS: { id: 'all' | SearchResult['kind']; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'community', label: 'Communities' },
  { id: 'group', label: 'WhatsApp Groups' },
  { id: 'program', label: 'Education' },
  { id: 'event', label: 'Events' },
  { id: 'circle', label: 'Circles' },
  { id: 'note', label: 'Table Notes' },
];

export function GlobalSearchModal({
  open,
  onClose,
  communities,
  groups,
  programs,
  events,
  tableNotes,
  circleProposals,
}: GlobalSearchModalProps) {
  const { navigate } = useRouter();
  const [query, setQuery] = useState('');
  const [kindFilter, setKindFilter] = useState<'all' | SearchResult['kind']>('all');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      setTimeout(() => inputRef.current?.focus(), 60);
    } else {
      setQuery('');
      setKindFilter('all');
    }
  }, [open]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && open) onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  const allItems = useMemo<SearchResult[]>(() => {
    const commMap = new Map(communities.map((c) => [c.id, c]));
    return [
      ...communities.map((c) => ({
        key: `community:${c.id}`,
        kind: 'community' as const,
        title: c.name,
        subtitle: c.shortDescription,
        target: `/communities/${c.slug}`,
      })),
      ...groups.map((g) => {
        const parent = commMap.get(g.communityId);
        return {
          key: `group:${g.id}`,
          kind: 'group' as const,
          title: g.name,
          subtitle: `${parent?.name || 'Community'} · ${g.access === 'open' ? 'Open' : 'Approval'} · ${g.topics}`,
          target: parent ? `/communities/${parent.slug}` : '/communities',
        };
      }),
      ...programs.map((p) => ({
        key: `program:${p.id}`,
        kind: 'program' as const,
        title: p.title,
        subtitle: `${p.category} · ${p.format} · ${p.summary}`,
        target: `/education#prog-${p.id}`,
      })),
      ...events.map((e) => ({
        key: `event:${e.id}`,
        kind: 'event' as const,
        title: e.title,
        subtitle: `${e.category} · ${e.format} · ${e.dateLabel}`,
        target: `/events/${e.slug}`,
      })),
      ...circleProposals.map((c) => ({
        key: `circle:${c.id}`,
        kind: 'circle' as const,
        title: c.title,
        subtitle: `${c.format} · ${c.durationLabel} · ${c.handCount}/${c.targetHands} hands raised`,
        target: '/communities#circle-proposals',
      })),
      ...tableNotes.map((n) => ({
        key: `note:${n.id}`,
        kind: 'note' as const,
        title: `${TABLE_NOTE_CATEGORY_LABELS[n.category]} · ${n.authorName}`,
        subtitle: n.message,
        target: '/communities#sunflowr-table',
      })),
    ];
  }, [communities, groups, programs, events, circleProposals, tableNotes]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    return allItems
      .filter((item) => (kindFilter === 'all' ? true : item.kind === kindFilter))
      .filter((item) => {
        if (!q) return true;
        return (
          item.title.toLowerCase().includes(q) ||
          item.subtitle.toLowerCase().includes(q) ||
          item.kind.toLowerCase().includes(q)
        );
      })
      .slice(0, 18);
  }, [allItems, query, kindFilter]);

  const renderIcon = (kind: SearchResult['kind']) => {
    switch (kind) {
      case 'community':
        return <Users className="w-4 h-4 text-[#30245D]" />;
      case 'group':
        return <MessageCircle className="w-4 h-4 text-[#30245D]" />;
      case 'program':
        return <BookOpen className="w-4 h-4 text-[#30245D]" />;
      case 'event':
        return <Calendar className="w-4 h-4 text-[#30245D]" />;
      case 'circle':
        return <Hand className="w-4 h-4 text-[#30245D]" />;
      case 'note':
        return <MessageSquareHeart className="w-4 h-4 text-[#30245D]" />;
    }
  };

  return (
    <AnimatePresence>
      {open ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-50 bg-[#1B1336]/65 backdrop-blur-xs flex items-start justify-center p-4 pt-12 sm:pt-20"
          role="dialog"
          aria-modal="true"
          aria-label="Search SUNFLOWR"
        >
          <motion.div
            initial={{ opacity: 0, y: -12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.98 }}
            transition={{ duration: 0.16 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl bg-white border border-[#E6E1F0] rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[82vh]"
          >
            <div className="flex items-center gap-3 px-5 py-4 border-b border-[#E6E1F0]">
              <Search className="w-5 h-5 text-[#5C5470] shrink-0" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search communities, WhatsApp groups, sessions, events, or notes..."
                className="flex-1 text-sm sm:text-base text-[#201B2B] placeholder:text-[#5C5470]/70 outline-none bg-transparent"
              />
              <button
                type="button"
                onClick={onClose}
                aria-label="Close search"
                className="w-8 h-8 rounded-lg hover:bg-[#F5F3FA] flex items-center justify-center text-[#5C5470] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="px-5 py-3 border-b border-[#F5F3FA] flex items-center gap-1.5 overflow-x-auto no-scrollbar">
              {FILTER_CHIPS.map((chip) => (
                <button
                  key={chip.id}
                  type="button"
                  onClick={() => setKindFilter(chip.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    kindFilter === chip.id
                      ? 'bg-[#30245D] text-white'
                      : 'bg-[#F5F3FA] text-[#5C5470] hover:text-[#30245D]'
                  }`}
                >
                  {chip.label}
                </button>
              ))}
            </div>

            <div className="overflow-y-auto flex-1 divide-y divide-[#F5F3FA]">
              {results.length === 0 ? (
                <div className="p-10 text-center">
                  <p className="text-sm font-semibold text-[#30245D]">No matching results</p>
                  <p className="text-xs text-[#5C5470] mt-1">
                    Try searching for “chess”, “reading”, “career”, “online”, or “approval”.
                  </p>
                </div>
              ) : (
                results.map((item) => (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => {
                      onClose();
                      navigate(item.target);
                    }}
                    className="w-full px-5 py-3.5 text-left hover:bg-[#F5F3FA] transition-colors flex items-center gap-3.5 cursor-pointer group"
                  >
                    <span className="w-9 h-9 rounded-xl bg-[#F5F3FA] group-hover:bg-[#F4C542] transition-colors flex items-center justify-center shrink-0">
                      {renderIcon(item.kind)}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold text-[#30245D] truncate">{item.title}</p>
                      <p className="text-xs text-[#5C5470] truncate mt-0.5">{item.subtitle}</p>
                    </div>
                    <ArrowRight className="w-4 h-4 text-[#5C5470] group-hover:text-[#30245D] shrink-0" />
                  </button>
                ))
              )}
            </div>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
