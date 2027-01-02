import { useRef, useState } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { ArrowRight, CalendarDays, Hand, MapPin, PenLine } from 'lucide-react';
import { AudiencePathwaysSection } from '../components/AudiencePathwaysSection';
import { GrowingCards } from '../components/GrowingCards';
import { HighlightsStrip } from '../components/HighlightsStrip';
import { PartnersSection } from '../components/PartnersSection';
import { QuickActionModal } from '../components/QuickActionModal';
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
  const [registerEvent, setRegisterEvent] = useState<SunflowrEvent | null>(null);
  const heroRef = useRef<HTMLElement | null>(null);
  const prefersReducedMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });
  const heroBgY = useTransform(scrollYProgress, [0, 1], ['0%', '14%']);
  const heroBgScale = useTransform(scrollYProgress, [0, 1], [1.02, 1.1]);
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
      {/* 1. Full-Bleed Low-Key Hero with Depth of Field */}
      <section
        ref={heroRef}
        className="relative w-full min-h-[72vh] sm:min-h-[76vh] lg:min-h-[82vh] flex items-end sm:items-center overflow-hidden bg-[#0E0A1D] text-white"
      >
        {/* Full-bleed background photograph with subtle scroll parallax depth */}
        <motion.div
          aria-hidden="true"
          style={prefersReducedMotion ? undefined : { y: heroBgY, scale: heroBgScale }}
          className="absolute inset-0 will-change-transform"
        >
          <SafeImage
            src={homeContent.heroImageUrl || MEDIA_ASSETS.hero}
            alt="Students, educators, and volunteers gathered in a warm low-key evening learning circle"
            className="w-full h-full object-cover object-[70%_35%] brightness-[0.9] contrast-[1.08] saturate-[1.04]"
            priority
          />
        </motion.div>

        {/* Low-key directional chiaroscuro scrim (deep shadow left for crisp copy, open amber glow right) */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#0B0816]/96 via-[#120D24]/78 to-[#120D24]/18"
        />

        {/* Top & bottom cinema vignette for vertical grounding */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-b from-[#0B0816]/68 via-transparent to-[#0B0816]/88"
        />

        {/* Radial low-key optical vignette */}
        <div
          aria-hidden="true"
          className="absolute inset-0 hero-lowkey-vignette pointer-events-none"
        />

        {/* Subtle out-of-focus depth-of-field bokeh layers */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 right-[10%] w-[360px] h-[360px] rounded-full dof-bokeh-amber blur-3xl opacity-55"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -left-16 w-[380px] h-[380px] rounded-full dof-bokeh-indigo blur-3xl opacity-65"
        />

        {/* Foreground hero typography & actions */}
        <div className="relative z-10 max-w-7xl w-full mx-auto px-6 lg:px-8 pt-24 pb-14 sm:py-20 lg:py-24">
          <div className="max-w-2xl">
            <p className="text-xs sm:text-sm font-semibold tracking-wide text-[#F4C542] mb-4">
              Connect. Grow. Create Change.
            </p>
            <h1
              className="text-4xl sm:text-5xl lg:text-[58px] font-extrabold text-white leading-[1.05] tracking-tight text-balance"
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
            <p className="mt-5 text-base sm:text-lg text-white/85 leading-relaxed max-w-xl">
              {homeContent.heroSubtitle}
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <button
                type="button"
                onClick={() => navigate('/communities')}
                className="inline-flex items-center gap-2 px-6 py-3 text-sm font-bold bg-[#F4C542] text-[#201B2B] rounded-lg hover:bg-[#E5B42E] shadow-xl shadow-black/35 transition-all hover:-translate-y-0.5 cursor-pointer min-h-[44px]"
              >
                Explore Communities
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => navigate('/contact?type=General+enquiry')}
                className="inline-flex items-center justify-center px-6 py-3 text-sm font-semibold bg-white/10 backdrop-blur-xs border border-white/25 text-white rounded-lg hover:bg-white/20 transition-colors cursor-pointer min-h-[44px]"
              >
                Get Involved
              </button>
            </div>
            <p className="mt-8 text-xs font-medium text-white/75 tabular-nums tracking-wide">
              {communities.length} communities · {groups.length} WhatsApp groups ·{' '}
              {upcomingEvents.length} upcoming events
            </p>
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

              <GrowingCards
                items={[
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
                ]}
              />
            </div>
          </Reveal>
        </div>
      </section>

      {/* 4. Partners & Collaborators (Home Page Only — above Discover Communities) */}
      <Reveal>
        <PartnersSection partners={partners} />
      </Reveal>

      {/* 5. Communities + Quick Interactive Hub Links */}
      <section className="bg-white border-b border-[#E6E1F0]">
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

      {/* 6. Upcoming Events & Featured Sessions (Tabbed, District-style quick access) */}
      <section className="bg-[#FAFAFC] border-b border-[#E6E1F0]">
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
                  {upcomingEvents.map((evt) => {
                    const canRegister = evt.eventStatus === 'registration_open';
                    const dateTime = [evt.dateLabel, evt.timeLabel].filter(Boolean).join(' · ');
                    return (
                      <article
                        key={evt.id}
                        onClick={() => navigate(`/events/${evt.slug}`)}
                        className="shrink-0 w-[82vw] sm:w-[320px] md:w-[calc(33.333%-13.5px)] snap-start bg-white border border-[#E6E1F0] rounded-2xl overflow-hidden flex flex-col cursor-pointer card-lift group"
                      >
                        <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#120D24]">
                          <SafeImage
                            src={evt.imageUrl}
                            alt={evt.title}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                          />
                          <div
                            aria-hidden="true"
                            className="absolute inset-0 bg-gradient-to-t from-[#0D0919]/65 via-transparent to-transparent"
                          />
                          <p className="absolute bottom-3 left-4 text-xs font-semibold text-white/95">
                            {evt.category} · {evt.format}
                          </p>
                        </div>
                        <div className="p-4.5 flex flex-col flex-1">
                          <p className="inline-flex items-center gap-1.5 text-xs font-bold text-[#30245D] tabular-nums">
                            <CalendarDays className="w-3.5 h-3.5 shrink-0" />
                            <span>{dateTime || 'Date TBA'}</span>
                          </p>
                          <h3 className="mt-1.5 text-base font-extrabold text-[#201B2B] leading-snug line-clamp-2">
                            {evt.title}
                          </h3>
                          <p className="mt-1.5 inline-flex items-center gap-1.5 text-xs text-[#5C5470]">
                            <MapPin className="w-3.5 h-3.5 shrink-0" />
                            <span className="truncate">{evt.venue || evt.format}</span>
                          </p>
                          <div className="mt-4 pt-3 border-t border-[#F0ECF7] flex items-center justify-between gap-2">
                            <span className="text-[11px] font-semibold text-[#5C5470]">
                              {EVENT_STATUS_LABELS[evt.eventStatus]}
                            </span>
                            {canRegister ? (
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setRegisterEvent(evt);
                                }}
                                className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-lg bg-[#F4C542] text-[#201B2B] text-xs font-bold hover:bg-[#E5B42E] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                              >
                                Register <ArrowRight className="w-3 h-3" />
                              </button>
                            ) : (
                              <span className="text-xs font-bold text-[#30245D] inline-flex items-center gap-1">
                                View <ArrowRight className="w-3.5 h-3.5" />
                              </span>
                            )}
                          </div>
                        </div>
                      </article>
                    );
                  })}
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

      {/* 8. Compact Get Involved Callout */}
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

      <QuickActionModal
        open={Boolean(registerEvent)}
        onClose={() => setRegisterEvent(null)}
        title={registerEvent ? `Register: ${registerEvent.title}` : 'Register for Event'}
        subtitle={
          registerEvent
            ? [registerEvent.dateLabel, registerEvent.timeLabel, registerEvent.venue || registerEvent.format]
                .filter(Boolean)
                .join(' · ')
            : undefined
        }
        mode="event"
        relatedType="event"
        relatedId={registerEvent?.id}
        relatedTitle={registerEvent?.title}
        defaultSubject={registerEvent ? `Event registration: ${registerEvent.title}` : 'Event registration'}
      />
    </div>
  );
}
