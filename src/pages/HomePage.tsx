import { useState } from 'react';
import {
  ArrowRight,
  Compass,
  Hand,
  MessageSquareHeart,
} from 'lucide-react';
import { HighlightsStrip } from '../components/HighlightsStrip';
import { PartnersSection } from '../components/PartnersSection';
import { Reveal } from '../components/Reveal';
import { SafeImage } from '../components/SafeImage';
import { MEDIA_ASSETS } from '../data/starterContent';
import { useRouter } from '../lib/router';
import {
  EVENT_STATUS_LABELS,
  type CircleProposal,
  type Community,
  type Partner,
  type Program,
  type SavedItem,
  type SitePageContent,
  type SunflowrEvent,
  type TableNote,
  type WhatsAppGroup,
} from '../types/sunflowr';

interface HomePageProps {
  homeContent: SitePageContent;
  communities: Community[];
  groups: WhatsAppGroup[];
  programs: Program[];
  events: SunflowrEvent[];
  tableNotes: TableNote[];
  circleProposals: CircleProposal[];
  partners: Partner[];
  isSaved: (kind: SavedItem['kind'], id: string) => boolean;
  onToggleSave: (item: Omit<SavedItem, 'key' | 'savedAt'>) => void;
  hasRaisedHand: (id: string) => boolean;
  onMarkHandRaised: (id: string) => void;
  hasReacted: (noteId: string, reaction: 'inspiring' | 'helpful') => boolean;
  onMarkReacted: (noteId: string, reaction: 'inspiring' | 'helpful') => void;
}

export function HomePage({
  homeContent,
  communities,
  groups,
  programs,
  events,
  tableNotes,
  circleProposals,
  partners,
}: HomePageProps) {
  const { navigate } = useRouter();
  const [showcaseTab, setShowcaseTab] = useState<'events' | 'sessions'>('events');

  const featuredPrograms = programs.filter((p) => p.featured).slice(0, 3);
  const displayPrograms =
    featuredPrograms.length > 0
      ? featuredPrograms
      : programs.filter((p) => p.kind === 'session').slice(0, 3);

  const featuredCommunities = communities.filter((c) => c.featured).slice(0, 4);
  const displayCommunities =
    featuredCommunities.length > 0 ? featuredCommunities : communities.slice(0, 4);

  const upcomingEvents = events
    .filter((e) => e.eventStatus !== 'cancelled' && e.eventStatus !== 'completed')
    .slice(0, 3);

  const countGroups = (communityId: string) =>
    groups.filter((g) => g.communityId === communityId).length;

  return (
    <div>
      {/* 1. Compact Luminous Hero */}
      <section className="hero-atmosphere text-white overflow-hidden">
        <div className="max-w-7xl mx-auto px-6 lg:px-8 py-12 sm:py-14 lg:py-18">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-9 lg:gap-12 items-center">
            <div className="lg:col-span-6">
              <p className="text-xs sm:text-sm font-semibold tracking-wide text-[#F4C542] mb-3.5">
                Connect. Grow. Create Change.
              </p>
              <h1
                className="text-4xl sm:text-5xl lg:text-[54px] font-extrabold text-white leading-[1.06] tracking-tight"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                {homeContent.heroTitle === 'A little connection can create a bigger change.' ? (
                  <>
                    A little connection can create a{' '}
                    <span className="text-[#F4C542]">bigger change.</span>
                  </>
                ) : (
                  homeContent.heroTitle
                )}
              </h1>
              <p className="mt-4 text-base text-white/85 leading-relaxed max-w-xl">
                {homeContent.heroSubtitle}
              </p>
              <div className="mt-7 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => navigate('/communities')}
                  className="inline-flex items-center gap-2 px-6 py-3 text-sm font-bold bg-[#F4C542] text-[#201B2B] rounded-lg hover:bg-[#E5B42E] shadow-lg shadow-black/15 transition-all hover:-translate-y-0.5 cursor-pointer min-h-[44px]"
                >
                  Explore Communities
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/contact?type=General+enquiry')}
                  className="inline-flex items-center justify-center px-6 py-3 text-sm font-semibold bg-white/10 border border-white/30 text-white rounded-lg hover:bg-white/20 transition-colors cursor-pointer min-h-[44px]"
                >
                  Get Involved
                </button>
              </div>
              <p className="mt-6 text-xs font-medium text-white/70 tabular-nums">
                {communities.length} communities · {groups.length} WhatsApp groups ·{' '}
                {upcomingEvents.length} upcoming events
              </p>
            </div>

            <div className="lg:col-span-6">
              <div className="relative w-full rounded-2xl overflow-hidden shadow-2xl shadow-black/35 aspect-[16/10] ring-1 ring-white/15">
                <SafeImage
                  src={MEDIA_ASSETS.hero}
                  alt="Students, educators, and volunteers engaged in a sunlit learning discussion"
                  className="w-full h-full"
                  priority
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-[#201B2B]/55 via-transparent to-transparent"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Highlights Strip */}
      <HighlightsStrip
        communities={communities}
        events={events}
        tableNotes={tableNotes}
        circleProposals={circleProposals}
        onJumpToMatcher={() => navigate('/communities#fit-matcher')}
        onJumpToTable={() => navigate('/communities#sunflowr-table')}
        onJumpToCircles={() => navigate('/communities#circle-proposals')}
      />

      {/* 3. Communities + Quick Interactive Hub Links */}
      <section className="bg-[#F5F3FA] border-b border-[#E6E1F0]">
        <div className="max-w-7xl mx-auto px-6 lg:px-8 py-12 lg:py-16">
          <Reveal>
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-7">
              <div>
                <p className="text-xs font-semibold tracking-wide text-[#5C5470] mb-1">
                  The SUNFLOWR Network
                </p>
                <h2 className="text-2xl sm:text-3xl font-bold text-[#30245D] leading-tight">
                  Discover Communities
                </h2>
              </div>
              <button
                type="button"
                onClick={() => navigate('/communities')}
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#30245D] hover:underline underline-offset-4 whitespace-nowrap shrink-0 cursor-pointer"
              >
                All communities
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {displayCommunities.map((comm) => (
                <article
                  key={comm.id}
                  onClick={() => navigate(`/communities/${comm.slug}`)}
                  className="relative aspect-[4/4.3] rounded-2xl overflow-hidden cursor-pointer group shadow-sm shadow-[#30245D]/10"
                >
                  <SafeImage
                    src={comm.imageUrl}
                    alt={comm.name}
                    className="w-full h-full group-hover:scale-105 transition-transform duration-500"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-t from-[#181231]/95 via-[#181231]/35 to-transparent"
                  />
                  <div className="absolute inset-x-0 bottom-0 p-4.5">
                    <p className="text-[11px] font-semibold text-[#F4C542] tabular-nums">
                      {countGroups(comm.id)} WhatsApp groups
                    </p>
                    <h3 className="mt-1 text-base font-bold text-white leading-snug">
                      {comm.name}
                    </h3>
                  </div>
                </article>
              ))}
            </div>

            <div className="mt-5 flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => navigate('/communities#fit-matcher')}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-white border border-[#E6E1F0] hover:border-[#30245D]/40 text-xs font-bold text-[#30245D] transition-colors cursor-pointer"
              >
                <Compass className="w-3.5 h-3.5" />
                Find Your Fit
              </button>
              <button
                type="button"
                onClick={() => navigate('/communities#sunflowr-table')}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-white border border-[#E6E1F0] hover:border-[#30245D]/40 text-xs font-bold text-[#30245D] transition-colors cursor-pointer"
              >
                <MessageSquareHeart className="w-3.5 h-3.5" />
                Sunflowr Table ({tableNotes.length})
              </button>
              <button
                type="button"
                onClick={() => navigate('/communities#circle-proposals')}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-white border border-[#E6E1F0] hover:border-[#30245D]/40 text-xs font-bold text-[#30245D] transition-colors cursor-pointer"
              >
                <Hand className="w-3.5 h-3.5" />
                Raise Your Hand ({circleProposals.length})
              </button>
            </div>
          </Reveal>
        </div>
      </section>

      {/* 4. Upcoming Events & Featured Sessions (Tabbed) */}
      <section className="bg-white border-b border-[#E6E1F0]">
        <div className="max-w-7xl mx-auto px-6 lg:px-8 py-12 lg:py-16">
          <Reveal>
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-7">
              <div>
                <div className="inline-flex items-center p-1 rounded-xl bg-[#F5F3FA] border border-[#E6E1F0] mb-2.5">
                  <button
                    type="button"
                    onClick={() => setShowcaseTab('events')}
                    className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                      showcaseTab === 'events'
                        ? 'bg-[#30245D] text-white'
                        : 'text-[#5C5470] hover:text-[#30245D]'
                    }`}
                  >
                    Upcoming Events
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowcaseTab('sessions')}
                    className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                      showcaseTab === 'sessions'
                        ? 'bg-[#30245D] text-white'
                        : 'text-[#5C5470] hover:text-[#30245D]'
                    }`}
                  >
                    Featured Sessions
                  </button>
                </div>
                <h2 className="text-2xl sm:text-3xl font-bold text-[#30245D] leading-tight">
                  {showcaseTab === 'events' ? 'Upcoming Events' : 'Featured Sessions'}
                </h2>
              </div>

              <button
                type="button"
                onClick={() => navigate(showcaseTab === 'events' ? '/events' : '/education')}
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#30245D] hover:underline underline-offset-4 whitespace-nowrap shrink-0 cursor-pointer"
              >
                {showcaseTab === 'events' ? 'All Events' : 'Education & Volunteering'}
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            {showcaseTab === 'events' ? (
              upcomingEvents.length === 0 ? (
                <div className="bg-[#F5F3FA] border border-[#E6E1F0] rounded-xl p-8 text-center">
                  <p className="text-sm font-medium text-[#30245D]">
                    No upcoming events scheduled right now.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                  {upcomingEvents.map((evt) => (
                    <article
                      key={evt.id}
                      onClick={() => navigate(`/events/${evt.slug}`)}
                      className="bg-white border border-[#E6E1F0] rounded-xl overflow-hidden flex flex-col cursor-pointer card-lift group"
                    >
                      <div className="aspect-[16/9] w-full overflow-hidden bg-[#F5F3FA]">
                        <SafeImage
                          src={evt.imageUrl}
                          alt={evt.title}
                          className="w-full h-full group-hover:scale-105 transition-transform duration-500"
                        />
                      </div>
                      <div className="p-4.5 flex flex-col flex-1">
                        <p className="text-[11px] font-medium text-[#5C5470]">
                          {evt.format} · {EVENT_STATUS_LABELS[evt.eventStatus]}
                        </p>
                        <h3 className="mt-1 text-base font-bold text-[#30245D] leading-snug">
                          {evt.title}
                        </h3>
                        <p className="mt-3 pt-3 border-t border-[#F5F3FA] text-xs font-semibold text-[#201B2B] tabular-nums flex items-center justify-between">
                          <span>{evt.dateLabel}</span>
                          <span className="text-[#30245D] inline-flex items-center gap-1">
                            View <ArrowRight className="w-3.5 h-3.5" />
                          </span>
                        </p>
                      </div>
                    </article>
                  ))}
                </div>
              )
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                {displayPrograms.map((program) => (
                  <article
                    key={program.id}
                    onClick={() => navigate(`/education#prog-${program.id}`)}
                    className="bg-white border border-[#E6E1F0] rounded-xl overflow-hidden flex flex-col cursor-pointer card-lift group"
                  >
                    {program.imageUrl ? (
                      <div className="aspect-[16/9] w-full overflow-hidden bg-[#F5F3FA]">
                        <SafeImage
                          src={program.imageUrl}
                          alt={program.title}
                          className="w-full h-full group-hover:scale-105 transition-transform duration-500"
                        />
                      </div>
                    ) : null}
                    <div className="p-4.5 flex flex-col flex-1">
                      <p className="text-[11px] font-medium text-[#5C5470]">
                        {program.category} · {program.format}
                      </p>
                      <h3 className="mt-1 text-base font-bold text-[#30245D] leading-snug">
                        {program.title}
                      </h3>
                      <p className="mt-3 pt-3 border-t border-[#F5F3FA] text-xs font-semibold text-[#30245D] flex items-center justify-between">
                        <span>Explore session</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </p>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </Reveal>
        </div>
      </section>

      {/* 5. Partners & Collaborators (Home Page Only) */}
      <Reveal>
        <PartnersSection partners={partners} />
      </Reveal>

      {/* 6. Compact Get Involved Callout */}
      <section className="bg-[#F5F3FA]">
        <div className="max-w-7xl mx-auto px-6 lg:px-8 py-11 lg:py-14">
          <Reveal>
            <div className="rounded-2xl hero-atmosphere text-white px-7 py-9 sm:px-10 sm:py-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6 shadow-lg shadow-[#30245D]/15">
              <div className="max-w-xl">
                <p className="text-xs font-semibold tracking-wide text-[#F4C542] mb-1.5">
                  Get Involved
                </p>
                <h2 className="text-xl sm:text-2xl font-extrabold text-white leading-tight">
                  Share what you know, volunteer, or collaborate with SUNFLOWR.
                </h2>
              </div>
              <div className="flex flex-wrap items-center gap-3 shrink-0">
                <button
                  type="button"
                  onClick={() => navigate('/contact?type=Education+volunteering')}
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-bold bg-[#F4C542] text-[#201B2B] rounded-lg hover:bg-[#E5B42E] transition-colors cursor-pointer min-h-[42px]"
                >
                  Volunteer or Join
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/about')}
                  className="inline-flex items-center justify-center px-5 py-2.5 text-sm font-semibold border border-white/30 text-white rounded-lg hover:bg-white/10 transition-colors cursor-pointer min-h-[42px]"
                >
                  About Us
                </button>
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </div>
  );
}
