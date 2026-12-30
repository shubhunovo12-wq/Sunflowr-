import { useEffect, useState } from 'react';
import {
  ArrowRight,
  Bookmark,
  Hand,
  PenLine,
  Users,
} from 'lucide-react';
import { CircleProposals } from '../components/CircleProposals';
import { HighlightsStrip } from '../components/HighlightsStrip';
import { SafeImage } from '../components/SafeImage';
import { useRouter } from '../lib/router';
import type {
  Article,
  CircleProposal,
  Community,
  SavedItem,
  SunflowrEvent,
  WhatsAppGroup,
} from '../types/sunflowr';

interface CommunitiesPageProps {
  communities: Community[];
  groups: WhatsAppGroup[];
  events: SunflowrEvent[];
  articles: Article[];
  circleProposals: CircleProposal[];
  isSaved: (kind: SavedItem['kind'], id: string) => boolean;
  onToggleSave: (item: Omit<SavedItem, 'key' | 'savedAt'>) => void;
  hasRaisedHand: (id: string) => boolean;
  onMarkHandRaised: (id: string) => void;
}

type HubView = 'spaces' | 'circles';

export function CommunitiesPage({
  communities,
  groups,
  events,
  articles,
  circleProposals,
  isSaved,
  onToggleSave,
  hasRaisedHand,
  onMarkHandRaised,
}: CommunitiesPageProps) {
  const { navigate, route } = useRouter();

  const initialView: HubView =
    route.hashSection === 'circle-proposals' ? 'circles' : 'spaces';

  const [hubView, setHubView] = useState<HubView>(initialView);

  useEffect(() => {
    if (route.hashSection === 'circle-proposals') {
      setHubView('circles');
    }
  }, [route.hashSection]);

  const topProposals = [...circleProposals]
    .sort((a, b) => b.handCount - a.handCount)
    .slice(0, 3);

  const countGroups = (id: string) => groups.filter((g) => g.communityId === id).length;

  return (
    <div className="bg-[#F5F3FA]/60 min-h-screen">
      {/* Compact Hub Header */}
      <section className="banner-atmosphere text-white">
        <div className="max-w-7xl mx-auto px-6 lg:px-8 py-12 lg:py-16">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div>
              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-white leading-[1.08] tracking-tight">
                Communities
              </h1>
              <p className="mt-3 text-sm sm:text-base text-white/80 leading-relaxed max-w-2xl">
                Explore spaces and join community groups, raise your hand for upcoming 30–45 minute circles, or read and contribute to our Writers & Articles hub.
              </p>
            </div>

            <div className="flex items-center gap-1.5 bg-white/10 backdrop-blur-xs p-1.5 border border-white/20 rounded-xl overflow-x-auto no-scrollbar max-w-full">
              {[
                { id: 'spaces', label: 'Spaces & Groups', icon: Users },
                { id: 'circles', label: 'Raise Your Hand', icon: Hand },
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
        articles={articles}
        circleProposals={circleProposals}
        onJumpToCircles={() => setHubView('circles')}
      />

      {/* Clean 2-Column Layout */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
          {/* Main Content */}
          <div className="lg:col-span-8 space-y-6 min-w-0">
            {hubView === 'spaces' ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {communities.map((comm) => {
                  const saved = isSaved('community', comm.id);
                  return (
                    <article
                      key={comm.id}
                      className="bg-white border border-[#E6E1F0] rounded-2xl overflow-hidden flex flex-col card-lift group"
                    >
                      <div
                        onClick={() => navigate(`/communities/${comm.slug}`)}
                        className="relative aspect-[16/10] bg-[#F5F3FA] overflow-hidden cursor-pointer"
                      >
                        <SafeImage
                          src={comm.imageUrl}
                          alt={comm.name}
                          className="w-full h-full group-hover:scale-105 transition-transform duration-500"
                        />
                        <div
                          aria-hidden="true"
                          className="absolute inset-0 bg-gradient-to-t from-[#1E163B]/85 via-[#1E163B]/20 to-transparent"
                        />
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
                          <h2 className="text-xl font-extrabold text-white mt-0.5 leading-snug">
                            {comm.name}
                          </h2>
                        </div>
                      </div>
                      <div className="p-5 flex flex-col flex-1">
                        <p className="text-sm text-[#5C5470] leading-relaxed flex-1">
                          {comm.shortDescription}
                        </p>
                        <div className="mt-4 pt-4 border-t border-[#F5F3FA] flex items-center justify-between gap-3">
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
                            onClick={() => navigate('/articles')}
                            className="text-xs font-semibold text-[#5C5470] hover:text-[#30245D] whitespace-nowrap shrink-0 cursor-pointer"
                          >
                            Read articles
                          </button>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            ) : null}

            {hubView === 'circles' ? (
              <CircleProposals
                proposals={circleProposals}
                communities={communities}
                hasRaisedHand={hasRaisedHand}
                onMarkHandRaised={onMarkHandRaised}
                isSaved={isSaved}
                onToggleSave={onToggleSave}
              />
            ) : null}
          </div>

          {/* Right Rail */}
          <aside className="lg:col-span-4 space-y-5 lg:sticky lg:top-24">
            <div className="bg-[#30245D] text-white rounded-2xl p-5 space-y-4">
              <p className="text-xs font-semibold text-[#F4C542]">Be Part of It</p>
              <h2 className="text-lg font-extrabold leading-snug">
                Don’t just scroll — add your voice.
              </h2>
              <p className="text-xs text-white/80 leading-relaxed">
                Share an article or field reflection, or propose a 30–45 minute circle without creating an account.
              </p>
              <div className="flex flex-col gap-2">
                <button
                  type="button"
                  onClick={() => navigate('/articles?submit=1')}
                  className="inline-flex items-center justify-center gap-1.5 w-full py-2.5 px-4 rounded-xl bg-[#F4C542] text-[#201B2B] text-xs font-bold hover:bg-[#E5B42E] transition-colors cursor-pointer"
                >
                  <PenLine className="w-3.5 h-3.5" />
                  Send Your Article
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
                Every submitted article and Circle proposal is reviewed by the SUNFLOWR team before going live — keeping the space calm, respectful, and spam-free.
              </p>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
