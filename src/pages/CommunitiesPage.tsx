import { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Bookmark,
  Compass,
  Hand,
  MessageCircle,
  MessageSquareHeart,
  Search,
  Users,
  X,
} from 'lucide-react';
import { CircleProposals } from '../components/CircleProposals';
import { FindYourFitMatcher } from '../components/FindYourFitMatcher';
import { HighlightsStrip } from '../components/HighlightsStrip';
import { SafeImage } from '../components/SafeImage';
import { SunflowrTable } from '../components/SunflowrTable';
import { useRouter } from '../lib/router';
import type {
  CircleProposal,
  Community,
  Program,
  SavedItem,
  SunflowrEvent,
  TableNote,
  WhatsAppGroup,
} from '../types/sunflowr';

interface CommunitiesPageProps {
  communities: Community[];
  groups: WhatsAppGroup[];
  programs: Program[];
  events: SunflowrEvent[];
  tableNotes: TableNote[];
  circleProposals: CircleProposal[];
  isSaved: (kind: SavedItem['kind'], id: string) => boolean;
  onToggleSave: (item: Omit<SavedItem, 'key' | 'savedAt'>) => void;
  hasRaisedHand: (id: string) => boolean;
  onMarkHandRaised: (id: string) => void;
  hasReacted: (noteId: string, reaction: 'inspiring' | 'helpful') => boolean;
  onMarkReacted: (noteId: string, reaction: 'inspiring' | 'helpful') => void;
}

type HubView = 'spaces' | 'table' | 'circles' | 'matcher';

export function CommunitiesPage({
  communities,
  groups,
  programs,
  events,
  tableNotes,
  circleProposals,
  isSaved,
  onToggleSave,
  hasRaisedHand,
  onMarkHandRaised,
  hasReacted,
  onMarkReacted,
}: CommunitiesPageProps) {
  const { navigate, route } = useRouter();

  const initialView: HubView =
    route.hashSection === 'sunflowr-table'
      ? 'table'
      : route.hashSection === 'circle-proposals'
        ? 'circles'
        : route.hashSection === 'fit-matcher'
          ? 'matcher'
          : 'spaces';

  const [hubView, setHubView] = useState<HubView>(initialView);

  useEffect(() => {
    if (route.hashSection === 'sunflowr-table') {
      setHubView('table');
    } else if (route.hashSection === 'circle-proposals') {
      setHubView('circles');
    } else if (route.hashSection === 'fit-matcher') {
      setHubView('matcher');
    }
  }, [route.hashSection]);
  const [selectedSpaceId, setSelectedSpaceId] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [accessFilter, setAccessFilter] = useState<'all' | 'open' | 'approval'>('all');
  const [languageFilter, setLanguageFilter] = useState<string>('all');

  const languages = useMemo(() => {
    const set = new Set<string>();
    groups.forEach((g) => {
      if (g.language) set.add(g.language);
    });
    return ['all', ...Array.from(set)];
  }, [groups]);

  const commMap = useMemo(() => new Map(communities.map((c) => [c.id, c])), [communities]);

  const filteredGroups = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return groups.filter((g) => {
      if (selectedSpaceId !== 'all' && g.communityId !== selectedSpaceId) return false;
      if (accessFilter !== 'all' && g.access !== accessFilter) return false;
      if (languageFilter !== 'all' && g.language !== languageFilter) return false;
      if (q) {
        const parentName = commMap.get(g.communityId)?.name.toLowerCase() || '';
        return (
          g.name.toLowerCase().includes(q) ||
          g.description.toLowerCase().includes(q) ||
          g.topics.toLowerCase().includes(q) ||
          parentName.includes(q)
        );
      }
      return true;
    });
  }, [groups, selectedSpaceId, accessFilter, languageFilter, searchQuery, commMap]);

  const filteredCommunities = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return communities.filter((c) => {
      if (selectedSpaceId !== 'all' && c.id !== selectedSpaceId) return false;
      if (q) {
        return (
          c.name.toLowerCase().includes(q) ||
          c.shortDescription.toLowerCase().includes(q) ||
          c.activities.some((a) => a.toLowerCase().includes(q))
        );
      }
      return true;
    });
  }, [communities, selectedSpaceId, searchQuery]);

  const topProposals = [...circleProposals]
    .sort((a, b) => b.handCount - a.handCount)
    .slice(0, 3);

  const countGroups = (id: string) => groups.filter((g) => g.communityId === id).length;

  return (
    <div className="bg-[#F5F3FA]/60 min-h-screen">
      {/* Compact Hub Header */}
      <section className="banner-atmosphere text-white">
        <div className="max-w-7xl mx-auto px-6 lg:px-8 py-12 lg:py-16">
          <p className="text-xs sm:text-sm font-semibold tracking-wide text-[#F4C542] mb-3">
            The Living Community Hub
          </p>
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div>
              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-white leading-[1.08] tracking-tight">
                Communities & Pulse
              </h1>
              <p className="mt-3 text-sm sm:text-base text-white/80 leading-relaxed max-w-2xl">
                Explore spaces and WhatsApp groups, pin a note to The Sunflowr Table, raise your hand for upcoming 30–45 minute circles, or take the 3-click matcher.
              </p>
            </div>

            <div className="flex items-center gap-1.5 bg-white/10 backdrop-blur-xs p-1.5 border border-white/20 rounded-xl overflow-x-auto no-scrollbar max-w-full">
              {[
                { id: 'spaces', label: 'Spaces & Groups', icon: Users },
                { id: 'table', label: 'Sunflowr Table', icon: MessageSquareHeart },
                { id: 'circles', label: 'Raise Your Hand', icon: Hand },
                { id: 'matcher', label: 'Find Your Fit', icon: Compass },
              ].map((tab) => {
                const Icon = tab.icon;
                const active = hubView === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setHubView(tab.id as HubView)}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#F4C542] text-[#201B2B]'
                        : 'text-white/85 hover:text-white hover:bg-white/10'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Story-style Highlights Strip */}
      <HighlightsStrip
        communities={communities}
        events={events}
        tableNotes={tableNotes}
        circleProposals={circleProposals}
        onJumpToMatcher={() => setHubView('matcher')}
        onJumpToTable={() => setHubView('table')}
        onJumpToCircles={() => setHubView('circles')}
      />

      {/* 3-Column Interactive Social Workspace */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
          {/* Left Rail — Spaces Switcher & Smart Filters */}
          <aside className="lg:col-span-3 space-y-5 lg:sticky lg:top-24">
            <div className="bg-white border border-[#E6E1F0] rounded-2xl p-4 space-y-1">
              <p className="px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider text-[#5C5470]">
                Spaces
              </p>
              <button
                type="button"
                onClick={() => setSelectedSpaceId('all')}
                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-semibold transition-colors cursor-pointer ${
                  selectedSpaceId === 'all'
                    ? 'bg-[#30245D] text-white'
                    : 'text-[#201B2B] hover:bg-[#F5F3FA]'
                }`}
              >
                <span>All Communities</span>
                <span className={`text-xs tabular-nums ${selectedSpaceId === 'all' ? 'text-[#F4C542]' : 'text-[#5C5470]'}`}>
                  {groups.length}
                </span>
              </button>
              {communities.map((comm) => {
                const active = selectedSpaceId === comm.id;
                return (
                  <button
                    key={comm.id}
                    type="button"
                    onClick={() => setSelectedSpaceId(comm.id)}
                    className={`w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors cursor-pointer text-left ${
                      active
                        ? 'bg-[#30245D] text-white font-semibold'
                        : 'text-[#201B2B] hover:bg-[#F5F3FA]'
                    }`}
                  >
                    <span className="truncate">{comm.name}</span>
                    <span className={`text-xs tabular-nums shrink-0 ${active ? 'text-[#F4C542]' : 'text-[#5C5470]'}`}>
                      {countGroups(comm.id)}
                    </span>
                  </button>
                );
              })}
            </div>

            {hubView === 'spaces' ? (
              <div className="bg-white border border-[#E6E1F0] rounded-2xl p-4 space-y-4">
                <p className="text-xs font-bold uppercase tracking-wider text-[#5C5470]">
                  Smart Group Filters
                </p>

                <div className="relative">
                  <Search className="w-4 h-4 text-[#5C5470] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Filter by topic or name..."
                    className="w-full pl-9 pr-8 py-2 text-xs sm:text-sm bg-[#F5F3FA] border border-[#E6E1F0] rounded-xl outline-none focus:border-[#30245D]"
                  />
                  {searchQuery ? (
                    <button
                      type="button"
                      onClick={() => setSearchQuery('')}
                      aria-label="Clear filter"
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#5C5470] hover:text-[#30245D] cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  ) : null}
                </div>

                <div>
                  <p className="text-xs font-semibold text-[#5C5470] mb-1.5">Access Type</p>
                  <div className="grid grid-cols-3 gap-1.5">
                    {(['all', 'open', 'approval'] as const).map((a) => (
                      <button
                        key={a}
                        type="button"
                        onClick={() => setAccessFilter(a)}
                        className={`py-1.5 rounded-lg text-xs font-semibold capitalize transition-colors cursor-pointer ${
                          accessFilter === a
                            ? 'bg-[#F4C542] text-[#201B2B]'
                            : 'bg-[#F5F3FA] text-[#5C5470] hover:text-[#30245D]'
                        }`}
                      >
                        {a}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label htmlFor="lang-filter" className="block text-xs font-semibold text-[#5C5470] mb-1.5">
                    Language
                  </label>
                  <select
                    id="lang-filter"
                    value={languageFilter}
                    onChange={(e) => setLanguageFilter(e.target.value)}
                    className="w-full px-3 py-2 text-xs sm:text-sm bg-[#F5F3FA] border border-[#E6E1F0] rounded-xl outline-none focus:border-[#30245D]"
                  >
                    {languages.map((l) => (
                      <option key={l} value={l}>
                        {l === 'all' ? 'All languages' : l}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            ) : null}
          </aside>

          {/* Center Main Stream */}
          <div className="lg:col-span-6 space-y-8 min-w-0">
            {hubView === 'spaces' ? (
              <>
                <div className="space-y-5">
                  <div className="flex items-center justify-between">
                    <h2 className="text-xl font-extrabold text-[#30245D]">
                      {selectedSpaceId === 'all'
                        ? 'Explore Communities'
                        : commMap.get(selectedSpaceId)?.name || 'Community'}
                    </h2>
                    <span className="text-xs font-semibold text-[#5C5470] tabular-nums">
                      {filteredCommunities.length} shown
                    </span>
                  </div>

                  {filteredCommunities.map((comm) => {
                    const saved = isSaved('community', comm.id);
                    return (
                      <article
                        key={comm.id}
                        className="bg-white border border-[#E6E1F0] rounded-2xl overflow-hidden card-lift group"
                      >
                        <div
                          onClick={() => navigate(`/communities/${comm.slug}`)}
                          className="relative aspect-[16/9] bg-[#F5F3FA] overflow-hidden cursor-pointer"
                        >
                          <SafeImage
                            src={comm.imageUrl}
                            alt={comm.name}
                            className="w-full h-full group-hover:scale-105 transition-transform duration-500"
                          />
                          <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-[#1E163B]/85 via-[#1E163B]/20 to-transparent" />
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              onToggleSave({
                                kind: 'community',
                                id: comm.id,
                                title: comm.name,
                                subtitle: comm.shortDescription,
                                target: `/communities/${comm.slug}`,
                              });
                            }}
                            aria-label={saved ? 'Remove bookmark' : 'Bookmark community'}
                            className={`absolute top-4 right-4 w-9 h-9 rounded-full backdrop-blur-xs flex items-center justify-center transition-colors cursor-pointer ${
                              saved
                                ? 'bg-[#F4C542] text-[#201B2B]'
                                : 'bg-black/35 text-white hover:bg-black/55'
                            }`}
                          >
                            <Bookmark className="w-4 h-4" fill={saved ? 'currentColor' : 'none'} />
                          </button>
                          <div className="absolute bottom-4 left-5 right-5">
                            <p className="text-xs font-semibold text-[#F4C542] tabular-nums">
                              {countGroups(comm.id)} WhatsApp groups
                            </p>
                            <h3 className="text-2xl font-extrabold text-white mt-0.5">
                              {comm.name}
                            </h3>
                          </div>
                        </div>
                        <div className="p-5 sm:p-6">
                          <p className="text-sm text-[#5C5470] leading-relaxed">
                            {comm.shortDescription}
                          </p>
                          <div className="mt-4 pt-4 border-t border-[#F5F3FA] flex items-center justify-between">
                            <button
                              type="button"
                              onClick={() => navigate(`/communities/${comm.slug}`)}
                              className="inline-flex items-center gap-1.5 text-sm font-bold text-[#30245D] hover:underline cursor-pointer"
                            >
                              Open space & group links
                              <ArrowRight className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setHubView('table')}
                              className="text-xs font-semibold text-[#5C5470] hover:text-[#30245D] cursor-pointer"
                            >
                              See Table notes
                            </button>
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>

                {/* Filtered WhatsApp Groups Directory */}
                <div className="space-y-4 pt-2">
                  <div className="flex items-center justify-between">
                    <h2 className="text-xl font-extrabold text-[#30245D] flex items-center gap-2">
                      <MessageCircle className="w-5 h-5" />
                      Matching WhatsApp Groups
                    </h2>
                    <span className="text-xs font-semibold text-[#5C5470] tabular-nums">
                      {filteredGroups.length} groups
                    </span>
                  </div>

                  {filteredGroups.length === 0 ? (
                    <div className="bg-white border border-[#E6E1F0] rounded-2xl p-8 text-center">
                      <p className="text-sm font-semibold text-[#30245D]">No groups match these filters</p>
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedSpaceId('all');
                          setSearchQuery('');
                          setAccessFilter('all');
                          setLanguageFilter('all');
                        }}
                        className="mt-3 text-xs font-semibold text-[#30245D] hover:underline cursor-pointer"
                      >
                        Reset all filters
                      </button>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 gap-3.5">
                      {filteredGroups.map((g) => {
                        const parent = commMap.get(g.communityId);
                        return (
                          <article
                            key={g.id}
                            onClick={() =>
                              parent ? navigate(`/communities/${parent.slug}`) : navigate('/communities')
                            }
                            className="bg-white border border-[#E6E1F0] rounded-2xl p-5 hover:border-[#30245D]/40 transition-colors cursor-pointer"
                          >
                            <div className="flex items-start justify-between gap-3">
                              <div className="min-w-0">
                                <p className="text-xs font-semibold text-[#5C5470]">
                                  {parent?.name} · {g.language}
                                </p>
                                <h3 className="text-base font-bold text-[#30245D] mt-0.5">
                                  {g.name}
                                </h3>
                              </div>
                              <span className="text-xs font-semibold text-[#30245D] shrink-0">
                                {g.access === 'open' ? 'Open' : 'Approval'}
                              </span>
                            </div>
                            <p className="mt-2 text-xs sm:text-sm text-[#5C5470] leading-relaxed">
                              {g.description}
                            </p>
                            <p className="mt-2.5 text-[11px] font-medium text-[#5C5470]">
                              Topics: {g.topics}
                            </p>
                          </article>
                        );
                      })}
                    </div>
                  )}
                </div>
              </>
            ) : null}

            {hubView === 'table' ? (
              <SunflowrTable
                notes={tableNotes}
                communities={communities}
                defaultCommunityId={selectedSpaceId === 'all' ? '' : selectedSpaceId}
                isSaved={isSaved}
                onToggleSave={onToggleSave}
                hasReacted={hasReacted}
                onMarkReacted={onMarkReacted}
              />
            ) : null}

            {hubView === 'circles' ? (
              <CircleProposals
                proposals={
                  selectedSpaceId === 'all'
                    ? circleProposals
                    : circleProposals.filter(
                        (p) => p.communityId === selectedSpaceId || !p.communityId
                      )
                }
                communities={communities}
                hasRaisedHand={hasRaisedHand}
                onMarkHandRaised={onMarkHandRaised}
                isSaved={isSaved}
                onToggleSave={onToggleSave}
              />
            ) : null}

            {hubView === 'matcher' ? (
              <FindYourFitMatcher
                communities={communities}
                groups={groups}
                programs={programs}
                events={events}
                compact
              />
            ) : null}
          </div>

          {/* Right Rail — Living Pulse Sidebar */}
          <aside className="lg:col-span-3 space-y-5 lg:sticky lg:top-24">
            <div className="bg-[#30245D] text-white rounded-2xl p-5 space-y-4">
              <p className="text-xs font-semibold text-[#F4C542]">Be Part of It</p>
              <h2 className="text-lg font-extrabold leading-snug">
                Don’t just scroll — add your voice.
              </h2>
              <p className="text-xs text-white/80 leading-relaxed">
                Drop a book recommendation, share a small win, or propose a 30–45 minute circle without creating an account.
              </p>
              <div className="flex flex-col gap-2">
                <button
                  type="button"
                  onClick={() => setHubView('table')}
                  className="w-full py-2.5 px-4 rounded-xl bg-[#F4C542] text-[#201B2B] text-xs font-bold hover:bg-[#E5B42E] transition-colors cursor-pointer"
                >
                  Open The Sunflowr Table
                </button>
                <button
                  type="button"
                  onClick={() => setHubView('circles')}
                  className="w-full py-2.5 px-4 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-semibold transition-colors cursor-pointer"
                >
                  Raise Your Hand for a Circle
                </button>
              </div>
            </div>

            {topProposals.length > 0 ? (
              <div className="bg-white border border-[#E6E1F0] rounded-2xl p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-bold uppercase tracking-wider text-[#5C5470]">
                    Most Requested Circles
                  </p>
                  <button
                    type="button"
                    onClick={() => setHubView('circles')}
                    className="text-xs font-semibold text-[#30245D] hover:underline cursor-pointer"
                  >
                    See all
                  </button>
                </div>
                <div className="space-y-3">
                  {topProposals.map((p) => {
                    const pct = Math.min(
                      100,
                      Math.round((p.handCount / Math.max(1, p.targetHands)) * 100)
                    );
                    return (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => setHubView('circles')}
                        className="w-full text-left space-y-1.5 group cursor-pointer"
                      >
                        <p className="text-xs font-bold text-[#30245D] group-hover:underline leading-snug">
                          {p.title}
                        </p>
                        <div className="flex items-center justify-between text-[11px] text-[#5C5470] tabular-nums">
                          <span>{p.format} · {p.durationLabel}</span>
                          <span>{p.handCount}/{p.targetHands} hands</span>
                        </div>
                        <div className="h-1.5 w-full rounded-full bg-[#F5F3FA] overflow-hidden">
                          <div
                            className="h-full rounded-full bg-[#F4C542]"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            ) : null}

            <div className="bg-white border border-[#E6E1F0] rounded-2xl p-5 space-y-2.5 text-xs text-[#5C5470]">
              <p className="font-bold text-[#30245D] text-sm">How moderation works</p>
              <p className="leading-relaxed">
                Every Table note and Circle proposal is reviewed by the SUNFLOWR administrator before going live — keeping the space calm, respectful, and spam-free.
              </p>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
