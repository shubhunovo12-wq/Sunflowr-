import { useState } from 'react';
import { ArrowRight, Hand, PenLine } from 'lucide-react';
import { AudiencePathwaysSection } from '../components/AudiencePathwaysSection';
import { HighlightsStrip } from '../components/HighlightsStrip';
import { PartnersSection } from '../components/PartnersSection';
import { Reveal } from '../components/Reveal';
import { SafeImage } from '../components/SafeImage';
import { MEDIA_ASSETS } from '../data/starterContent';
import { useRouter } from '../lib/router';
import {
  EVENT_STATUS_LABELS,
  type Article,
  type CircleProposal,
  type Community,
  type Partner,
  type Program,
  type SavedItem,
  type SitePageContent,
  type SunflowrEvent,
  type WhatsAppGroup,
} from '../types/sunflowr';

interface HomePageProps {
  homeContent: SitePageContent;
  communities: Community[];
  groups: WhatsAppGroup[];
  programs: Program[];
  events: SunflowrEvent[];
  articles: Article[];
  circleProposals: CircleProposal[];
  partners: Partner[];
  isSaved: (kind: SavedItem['kind'], id: string) => boolean;
  onToggleSave: (item: Omit<SavedItem, 'key' | 'savedAt'>) => void;
  hasRaisedHand: (id: string) => boolean;
  onMarkHandRaised: (id: string) => void;
}

export function HomePage({
  homeContent,
  communities,
  groups,
  programs,
  events,
  articles,
  circleProposals,
  partners,
}: HomePageProps) {
  const { navigate } = useRouter();
  const [showcaseTab, setShowcaseTab] = useState<'events' | 'sessions'>('events');
  const displayArticles = articles.slice(0, 3);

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
                  src={homeContent.heroImageUrl || MEDIA_ASSETS.hero}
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
        articles={articles}
        circleProposals={circleProposals}
        onJumpToCircles={() => navigate('/communities#circle-proposals')}
      />

      {/* 3. Who We Are & What We Do */}
      <section className="bg-white border-b border-[#E6E1F0]">
        <div className="max-w-7xl mx-auto px-6 lg:px-8 py-14 lg:py-20">
          <Reveal>
            {/* Who We Are */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
              <div className="lg:col-span-6 flex flex-col justify-center">
                <p className="text-xs font-semibold tracking-wide text-[#5C5470] mb-2">
                  Who We Are
                </p>
                <h2 className="text-2xl sm:text-3xl lg:text-[34px] font-extrabold text-[#30245D] leading-[1.15] tracking-tight text-balance">
                  {homeContent.introHeading}
                </h2>
                <p className="mt-4 text-base text-[#201B2B]/80 leading-relaxed max-w-xl">
                  {homeContent.introBody}
                </p>
                <div className="mt-6 pt-5 border-t border-[#E6E1F0] max-w-xl">
                  <p className="text-xs font-semibold text-[#5C5470] mb-1">Our Mission</p>
                  <p className="text-sm font-medium text-[#30245D] leading-relaxed">
                    {homeContent.missionText}
                  </p>
                </div>
                <div className="mt-6">
                  <button
                    type="button"
                    onClick={() => navigate('/about')}
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#30245D] hover:underline underline-offset-4 cursor-pointer"
                  >
                    Read our full story
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="lg:col-span-6 flex">
                <div className="w-full rounded-2xl overflow-hidden bg-[#F5F3FA] border border-[#E6E1F0] aspect-[4/3] lg:aspect-auto lg:min-h-[340px]">
                  <SafeImage
                    src={homeContent.whoWeAreImageUrl || MEDIA_ASSETS.about}
                    alt="SUNFLOWR learners, mentors, and volunteers collaborating together"
                    className="w-full h-full"
                  />
                </div>
              </div>
            </div>

            {/* What We Do */}
            <div className="mt-14 pt-12 border-t border-[#E6E1F0]">
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
                <div className="max-w-2xl">
                  <p className="text-xs font-semibold tracking-wide text-[#5C5470] mb-1.5">
                    What We Do
                  </p>
                  <h2 className="text-2xl sm:text-3xl font-bold text-[#30245D] leading-tight text-balance">
                    {homeContent.secondaryHeading}
                  </h2>
                  <p className="mt-2.5 text-sm sm:text-base text-[#5C5470] leading-relaxed">
                    {homeContent.secondaryBody}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => navigate('/education')}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#30245D] hover:underline underline-offset-4 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Explore programs
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {[
                  {
                    index: '01',
                    title: 'Learning & Discussions',
                    description:
                      'Open sessions on career awareness, communication, digital literacy, and thoughtful conversations where everyone can ask questions.',
                    image: homeContent.whatWeDoImage1Url || MEDIA_ASSETS.reading,
                    alt: 'Peer learning and reading discussion circle',
                    cta: 'See sessions',
                    path: '/education',
                  },
                  {
                    index: '02',
                    title: 'Volunteering & Impact',
                    description:
                      'Students, educators, and professionals contributing time, teaching support, mentoring, and practical materials where needed most.',
                    image: homeContent.whatWeDoImage2Url || MEDIA_ASSETS.education,
                    alt: 'Volunteers supporting community education activities',
                    cta: 'Ways to volunteer',
                    path: '/education',
                  },
                  {
                    index: '03',
                    title: 'Communities & Circles',
                    description:
                      'Welcoming WhatsApp groups across Education, Chess, Reading, and Youth growth so people stay connected beyond single events.',
                    image: homeContent.whatWeDoImage3Url || MEDIA_ASSETS.youth,
                    alt: 'Youth community members connecting and growing together',
                    cta: 'Browse communities',
                    path: '/communities',
                  },
                ].map((pillar) => (
                  <article
                    key={pillar.index}
                    onClick={() => navigate(pillar.path)}
                    className="flex flex-col border border-[#E6E1F0] rounded-2xl overflow-hidden bg-white cursor-pointer card-lift group"
                  >
                    <div className="aspect-[16/10] w-full overflow-hidden bg-[#F5F3FA]">
                      <SafeImage
                        src={pillar.image}
                        alt={pillar.alt}
                        className="w-full h-full group-hover:scale-105 transition-transform duration-500"
                      />
                    </div>
                    <div className="p-5 flex flex-col flex-1">
                      <p className="text-xs font-medium text-[#5C5470] tabular-nums">
                        {pillar.index}
                      </p>
                      <h3 className="mt-1 text-lg font-bold text-[#30245D] leading-snug">
                        {pillar.title}
                      </h3>
                      <p className="mt-2 text-sm text-[#5C5470] leading-relaxed flex-1">
                        {pillar.description}
                      </p>
                      <span className="mt-4 pt-3 border-t border-[#F5F3FA] inline-flex items-center gap-1.5 text-xs font-semibold text-[#30245D]">
                        {pillar.cta}
                        <ArrowRight className="w-3.5 h-3.5" />
                      </span>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* 4. Communities + Quick Interactive Hub Links */}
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

            <div className="flex gap-4 overflow-x-auto pb-2 snap-x snap-mandatory -mx-6 px-6 lg:mx-0 lg:px-0 no-scrollbar">
              {displayCommunities.map((comm) => (
                <article
                  key={comm.id}
                  onClick={() => navigate(`/communities/${comm.slug}`)}
                  className="relative aspect-[4/4.3] shrink-0 w-[72vw] sm:w-[240px] lg:w-[calc(25%-12px)] snap-start rounded-2xl overflow-hidden cursor-pointer group shadow-sm shadow-[#30245D]/10"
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
                onClick={() => navigate('/articles')}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-white border border-[#E6E1F0] hover:border-[#30245D]/40 text-xs font-bold text-[#30245D] transition-colors cursor-pointer"
              >
                <PenLine className="w-3.5 h-3.5" />
                Writers & Articles ({articles.length})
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
                <div className="flex gap-4 sm:gap-5 overflow-x-auto pb-2 snap-x snap-mandatory -mx-6 px-6 lg:mx-0 lg:px-0 no-scrollbar">
                  {upcomingEvents.map((evt) => (
                    <article
                      key={evt.id}
                      onClick={() => navigate(`/events/${evt.slug}`)}
                      className="shrink-0 w-[80vw] sm:w-[310px] md:w-[calc(33.333%-13.5px)] snap-start bg-white border border-[#E6E1F0] rounded-xl overflow-hidden flex flex-col cursor-pointer card-lift group"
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
              <div className="flex gap-4 sm:gap-5 overflow-x-auto pb-2 snap-x snap-mandatory -mx-6 px-6 lg:mx-0 lg:px-0 no-scrollbar">
                {displayPrograms.map((program) => (
                  <article
                    key={program.id}
                    onClick={() => navigate(`/education#prog-${program.id}`)}
                    className="shrink-0 w-[80vw] sm:w-[310px] md:w-[calc(33.333%-13.5px)] snap-start bg-white border border-[#E6E1F0] rounded-xl overflow-hidden flex flex-col cursor-pointer card-lift group"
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

      {/* 5. Role-Based Pathways (NGOs, Volunteers, Corporate & CSR, Educational Institutions) */}
      <Reveal>
        <AudiencePathwaysSection />
      </Reveal>

      {/* 6. Writers & Articles Preview */}
      <section className="bg-white border-b border-[#E6E1F0]">
        <div className="max-w-7xl mx-auto px-6 lg:px-8 py-14 lg:py-16">
          <Reveal>
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-7">
              <div>
                <p className="text-xs font-semibold tracking-wide text-[#5C5470] mb-1">
                  Writers & Articles
                </p>
                <h2 className="text-2xl sm:text-3xl font-bold text-[#30245D] leading-tight">
                  Voices from the Field
                </h2>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => navigate('/articles?submit=1')}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold bg-[#F4C542] text-[#201B2B] rounded-lg hover:bg-[#E5B42E] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <PenLine className="w-3.5 h-3.5" />
                  Send Your Article
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/articles')}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#30245D] hover:underline underline-offset-4 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  All articles
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            {displayArticles.length === 0 ? (
              <div className="bg-[#F5F3FA] border border-[#E6E1F0] rounded-xl p-8 text-center">
                <p className="text-sm font-medium text-[#30245D]">
                  Share the first reflection or guide from your NGO, volunteer work, or campus.
                </p>
              </div>
            ) : (
              <div className="flex gap-4 sm:gap-5 overflow-x-auto pb-2 snap-x snap-mandatory -mx-6 px-6 lg:mx-0 lg:px-0 no-scrollbar">
                {displayArticles.map((art) => (
                  <article
                    key={art.id}
                    onClick={() => navigate(`/articles/${art.slug}`)}
                    className="shrink-0 w-[80vw] sm:w-[310px] md:w-[calc(33.333%-13.5px)] snap-start bg-white border border-[#E6E1F0] rounded-xl overflow-hidden flex flex-col cursor-pointer card-lift group"
                  >
                    {art.imageUrl ? (
                      <div className="aspect-[16/9] w-full overflow-hidden bg-[#F5F3FA]">
                        <SafeImage
                          src={art.imageUrl}
                          alt={art.title}
                          className="w-full h-full group-hover:scale-105 transition-transform duration-500"
                        />
                      </div>
                    ) : null}
                    <div className="p-4.5 flex flex-col flex-1">
                      <p className="text-[11px] font-medium text-[#5C5470] tabular-nums">
                        {art.category} · {art.readMinutes} min read
                      </p>
                      <h3 className="mt-1 text-base font-bold text-[#30245D] leading-snug">
                        {art.title}
                      </h3>
                      <p className="mt-2 text-xs text-[#5C5470] leading-relaxed line-clamp-2 flex-1">
                        {art.summary}
                      </p>
                      <p className="mt-3 pt-3 border-t border-[#F5F3FA] text-xs font-semibold text-[#30245D] flex items-center justify-between">
                        <span className="text-[#5C5470] truncate">{art.authorName}</span>
                        <span className="inline-flex items-center gap-1 shrink-0">
                          Read <ArrowRight className="w-3.5 h-3.5" />
                        </span>
                      </p>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </Reveal>
        </div>
      </section>

      {/* 7. Partners & Collaborators (Home Page Only) */}
      <Reveal>
        <PartnersSection partners={partners} />
      </Reveal>

      {/* 7. Compact Get Involved Callout */}
      <section className="bg-[#F5F3FA]">
        <div className="max-w-7xl mx-auto px-6 lg:px-8 py-11 lg:py-14">
          <Reveal>
            <div className="relative rounded-2xl overflow-hidden hero-atmosphere text-white px-7 py-9 sm:px-10 sm:py-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6 shadow-lg shadow-[#30245D]/15">
              {homeContent.ctaImageUrl ? (
                <>
                  <SafeImage
                    src={homeContent.ctaImageUrl}
                    alt="Get involved with SUNFLOWR"
                    className="absolute inset-0 w-full h-full object-cover"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-r from-[#201B2B]/90 via-[#30245D]/82 to-[#30245D]/65"
                  />
                </>
              ) : null}
              <div className="relative max-w-xl">
                <p className="text-xs font-semibold tracking-wide text-[#F4C542] mb-1.5">
                  Get Involved
                </p>
                <h2 className="text-xl sm:text-2xl font-extrabold text-white leading-tight">
                  Share what you know, volunteer, or collaborate with SUNFLOWR.
                </h2>
              </div>
              <div className="relative flex flex-wrap items-center gap-3 shrink-0">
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
