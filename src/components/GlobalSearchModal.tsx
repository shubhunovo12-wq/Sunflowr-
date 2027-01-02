import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  BookOpen,
  Calendar,
  Hand,
  MessageCircle,
  PenLine,
  Search,
  Users,
  X,
} from 'lucide-react';
import { useRouter } from '../lib/router';
import type {
  Article,
  CircleProposal,
  Community,
  Program,
  SunflowrEvent,
  WhatsAppGroup,
} from '../types/sunflowr';

interface SearchResult {
  key: string;
  kind: 'community' | 'group' | 'program' | 'event' | 'article' | 'circle';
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
  articles: Article[];
  circleProposals: CircleProposal[];
}

const FILTER_CHIPS: { id: 'all' | SearchResult['kind']; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'article', label: 'Articles' },
  { id: 'community', label: 'Communities' },
  { id: 'group', label: 'WhatsApp Groups' },
  { id: 'program', label: 'Education' },
  { id: 'event', label: 'Events' },
  { id: 'circle', label: 'Circles' },
];

export function GlobalSearchModal({
  open,
  onClose,
  communities,
  groups,
  programs,
  events,
  articles,
  circleProposals,
}: GlobalSearchModalProps) {
  const { route, navigate } = useRouter();
  const isPrashna = route.path === '/prashna' || route.path.startsWith('/prashna/');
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
      ...articles.map((a) => ({
        key: `article:${a.id}`,
        kind: 'article' as const,
        title: a.title,
        subtitle: `${a.category} · ${a.authorName} · ${a.readMinutes} min read`,
        target: `/articles/${a.slug}`,
      })),
    ];
  }, [communities, groups, programs, events, circleProposals, articles]);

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
    const iconColor = isPrashna
      ? 'w-4 h-4 text-[#111111] group-hover:text-[#F4F1EA]'
      : 'w-4 h-4 text-[#30245D]';
    switch (kind) {
      case 'community':
        return <Users className={iconColor} />;
      case 'group':
        return <MessageCircle className={iconColor} />;
      case 'program':
        return <BookOpen className={iconColor} />;
      case 'event':
        return <Calendar className={iconColor} />;
      case 'circle':
        return <Hand className={iconColor} />;
      case 'article':
        return <PenLine className={iconColor} />;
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
          className={`fixed inset-0 z-50 backdrop-blur-xs flex items-start justify-center p-4 pt-12 sm:pt-20 ${
            isPrashna ? 'bg-[#111111]/70' : 'bg-[#1B1336]/65'
          }`}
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
            className={`w-full max-w-2xl border shadow-2xl overflow-hidden flex flex-col max-h-[82vh] ${
              isPrashna
                ? 'bg-[#F4F1EA] border-[#111111]/20 rounded-none'
                : 'bg-white border-[#E6E1F0] rounded-2xl'
            }`}
          >
            <div
              className={`flex items-center gap-3 px-5 py-4 border-b ${
                isPrashna ? 'border-[#111111]/15' : 'border-[#E6E1F0]'
              }`}
            >
              <Search
                className={`w-5 h-5 shrink-0 ${
                  isPrashna ? 'text-[#57534E]' : 'text-[#5C5470]'
                }`}
              />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search articles, communities, WhatsApp groups, sessions, or events..."
                className={`flex-1 text-sm sm:text-base outline-none bg-transparent ${
                  isPrashna
                    ? 'text-[#111111] placeholder:text-[#57534E]/75'
                    : 'text-[#201B2B] placeholder:text-[#5C5470]/70'
                }`}
              />
              <button
                type="button"
                onClick={onClose}
                aria-label="Close search"
                className={`w-8 h-8 flex items-center justify-center cursor-pointer ${
                  isPrashna
                    ? 'rounded-none hover:bg-[#EAE5DB] text-[#57534E]'
                    : 'rounded-lg hover:bg-[#F5F3FA] text-[#5C5470]'
                }`}
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div
              className={`px-5 py-3 border-b flex items-center gap-1.5 overflow-x-auto no-scrollbar ${
                isPrashna ? 'border-[#111111]/10' : 'border-[#F5F3FA]'
              }`}
            >
              {FILTER_CHIPS.map((chip) => (
                <button
                  key={chip.id}
                  type="button"
                  onClick={() => setKindFilter(chip.id)}
                  className={`px-3 py-1.5 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    isPrashna
                      ? `rounded-none ${
                          kindFilter === chip.id
                            ? 'bg-[#D94E28] text-[#F4F1EA]'
                            : 'bg-[#EAE5DB]/70 text-[#44403C] hover:text-[#111111]'
                        }`
                      : `rounded-lg ${
                          kindFilter === chip.id
                            ? 'bg-[#30245D] text-white'
                            : 'bg-[#F5F3FA] text-[#5C5470] hover:text-[#30245D]'
                        }`
                  }`}
                >
                  {chip.label}
                </button>
              ))}
            </div>

            <div
              className={`overflow-y-auto flex-1 divide-y ${
                isPrashna ? 'divide-[#111111]/10' : 'divide-[#F5F3FA]'
              }`}
            >
              {results.length === 0 ? (
                <div className="p-10 text-center">
                  <p
                    className={`text-sm font-semibold ${
                      isPrashna ? 'text-[#111111]' : 'text-[#30245D]'
                    }`}
                  >
                    No matching results
                  </p>
                  <p
                    className={`text-xs mt-1 ${
                      isPrashna ? 'text-[#57534E]' : 'text-[#5C5470]'
                    }`}
                  >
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
                    className={`w-full px-5 py-3.5 text-left transition-colors flex items-center gap-3.5 cursor-pointer group ${
                      isPrashna ? 'hover:bg-[#EAE5DB]/75' : 'hover:bg-[#F5F3FA]'
                    }`}
                  >
                    <span
                      className={`w-9 h-9 transition-colors flex items-center justify-center shrink-0 ${
                        isPrashna
                          ? 'rounded-none bg-[#EAE5DB] group-hover:bg-[#D94E28]'
                          : 'rounded-xl bg-[#F5F3FA] group-hover:bg-[#F4C542]'
                      }`}
                    >
                      {renderIcon(item.kind)}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p
                        className={`text-sm font-semibold truncate ${
                          isPrashna ? 'text-[#111111]' : 'text-[#30245D]'
                        }`}
                      >
                        {item.title}
                      </p>
                      <p
                        className={`text-xs truncate mt-0.5 ${
                          isPrashna ? 'text-[#57534E]' : 'text-[#5C5470]'
                        }`}
                      >
                        {item.subtitle}
                      </p>
                    </div>
                    <ArrowRight
                      className={`w-4 h-4 shrink-0 ${
                        isPrashna
                          ? 'text-[#57534E] group-hover:text-[#D94E28]'
                          : 'text-[#5C5470] group-hover:text-[#30245D]'
                      }`}
                    />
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
