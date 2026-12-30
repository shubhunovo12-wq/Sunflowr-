import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Calendar,
  Compass,
  HeartHandshake,
  Laptop,
  MapPin,
  MessageCircle,
  RotateCcw,
  Sparkles,
  Users,
} from 'lucide-react';
import { useRouter } from '../lib/router';
import type {
  Community,
  Program,
  SunflowrEvent,
  WhatsAppGroup,
} from '../types/sunflowr';
import { SafeImage } from './SafeImage';

interface FindYourFitMatcherProps {
  communities: Community[];
  groups: WhatsAppGroup[];
  programs: Program[];
  events: SunflowrEvent[];
  compact?: boolean;
}

const INTEREST_OPTIONS = [
  { id: 'education', label: 'Teaching & Education', desc: 'Volunteering, digital learning & talks', matchKey: 'education' },
  { id: 'chess', label: 'Chess & Strategy', desc: 'Tactics, classic games & focus', matchKey: 'chess' },
  { id: 'reading', label: 'Reading & Ideas', desc: 'Books, essays & slow conversations', matchKey: 'reading' },
  { id: 'youth', label: 'Youth & Careers', desc: 'Confidence, life skills & clarity', matchKey: 'youth' },
];

const STYLE_OPTIONS = [
  { id: 'discuss', label: 'Join conversations', desc: 'Open dialogue & weekly topics', icon: MessageCircle },
  { id: 'learn', label: 'Learn from sessions', desc: 'Workshops, demos & guest talks', icon: BookOpen },
  { id: 'share', label: 'Share skills & volunteer', desc: 'Mentor, teach or host a circle', icon: HeartHandshake },
  { id: 'meetup', label: 'Casual meetups', desc: 'Reading circles & friendly boards', icon: Users },
];

const FORMAT_OPTIONS = [
  { id: 'Online', label: 'Online', desc: 'Join from anywhere', icon: Laptop },
  { id: 'Offline', label: 'Offline', desc: 'In-person gatherings', icon: MapPin },
  { id: 'Hybrid', label: 'Hybrid / Any', desc: 'Show me everything', icon: Compass },
];

export function FindYourFitMatcher({
  communities,
  groups,
  programs,
  events,
  compact = false,
}: FindYourFitMatcherProps) {
  const { navigate } = useRouter();
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [interest, setInterest] = useState('');
  const [style, setStyle] = useState('');
  const [format, setFormat] = useState('');

  const reset = () => {
    setStep(1);
    setInterest('');
    setStyle('');
    setFormat('');
  };

  const recommendation = useMemo(() => {
    if (!interest) return null;
    const interestObj = INTEREST_OPTIONS.find((o) => o.id === interest);
    const key = interestObj?.matchKey || interest;

    const matchedCommunity =
      communities.find(
        (c) =>
          c.slug.toLowerCase().includes(key) ||
          c.name.toLowerCase().includes(key) ||
          c.shortDescription.toLowerCase().includes(key)
      ) || communities[0];

    const commGroups = matchedCommunity
      ? groups.filter((g) => g.communityId === matchedCommunity.id)
      : groups;

    const matchedGroup =
      commGroups.find((g) => {
        if (style === 'share') return /volunteer|knowledge|teaching/i.test(g.name + g.description);
        if (style === 'discuss') return /discussion|conversation/i.test(g.name + g.description);
        if (style === 'meetup') return /meetup|circle/i.test(g.name + g.description);
        return g.access === 'open';
      }) || commGroups[0];

    const upcoming = events.filter(
      (e) => e.eventStatus !== 'cancelled' && e.eventStatus !== 'completed'
    );
    const matchedEvent =
      upcoming.find(
        (e) =>
          (matchedCommunity && e.relatedCommunityId === matchedCommunity.id) &&
          (format === 'Hybrid' || !format || e.format === format || e.format === 'Hybrid')
      ) ||
      upcoming.find((e) => format === 'Hybrid' || !format || e.format === format) ||
      upcoming[0];

    const matchedProgram =
      programs.find(
        (p) =>
          matchedCommunity &&
          p.relatedCommunityId === matchedCommunity.id &&
          (style === 'share' ? p.kind === 'volunteering' || p.kind === 'knowledge' : true)
      ) || programs[0];

    return { matchedCommunity, matchedGroup, matchedEvent, matchedProgram };
  }, [interest, style, format, communities, groups, events, programs]);

  return (
    <div
      id="fit-matcher"
      className={`rounded-3xl border border-[#E6E1F0] bg-white shadow-xl shadow-[#30245D]/6 overflow-hidden ${
        compact ? '' : 'max-w-5xl mx-auto'
      }`}
    >
      {/* Top progress header */}
      <div className="bg-[#30245D] text-white px-6 sm:px-8 py-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#F4C542]">
            <Sparkles className="w-3.5 h-3.5" />
            Find Your Fit · 3 Quick Clicks
          </p>
          <h2 className="mt-1 text-2xl font-extrabold text-white leading-tight">
            {step === 4
              ? 'Here is your personalized starting point'
              : 'Where should you start in SUNFLOWR?'}
          </h2>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {[1, 2, 3].map((n) => (
            <span
              key={n}
              className={`h-2 rounded-full transition-all duration-300 ${
                step === 4 || step >= n ? 'w-8 bg-[#F4C542]' : 'w-4 bg-white/25'
              }`}
            />
          ))}
        </div>
      </div>

      <div className="p-6 sm:p-8 min-h-[270px] flex flex-col justify-between">
        <AnimatePresence mode="wait">
          {step === 1 ? (
            <motion.div
              key="step1"
              initial={{ opacity: 0, x: 14 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -14 }}
              transition={{ duration: 0.2 }}
              className="space-y-5"
            >
              <p className="text-sm font-semibold text-[#5C5470]">
                Step 1 of 3 — What sparks your curiosity most right now?
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {INTEREST_OPTIONS.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      setInterest(opt.id);
                      setStep(2);
                    }}
                    className={`text-left p-4 sm:p-5 rounded-2xl border-2 transition-all cursor-pointer group ${
                      interest === opt.id
                        ? 'border-[#30245D] bg-[#F5F3FA]'
                        : 'border-[#E6E1F0] hover:border-[#F4C542] hover:bg-[#F5F3FA]/50'
                    }`}
                  >
                    <p className="text-base font-bold text-[#30245D] flex items-center justify-between">
                      {opt.label}
                      <ArrowRight className="w-4 h-4 opacity-50 group-hover:opacity-100 group-hover:translate-x-0.5 transition-all" />
                    </p>
                    <p className="mt-1 text-xs sm:text-sm text-[#5C5470]">{opt.desc}</p>
                  </button>
                ))}
              </div>
            </motion.div>
          ) : null}

          {step === 2 ? (
            <motion.div
              key="step2"
              initial={{ opacity: 0, x: 14 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -14 }}
              transition={{ duration: 0.2 }}
              className="space-y-5"
            >
              <p className="text-sm font-semibold text-[#5C5470]">
                Step 2 of 3 — How would you love to participate?
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {STYLE_OPTIONS.map((opt) => {
                  const Icon = opt.icon;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => {
                        setStyle(opt.id);
                        setStep(3);
                      }}
                      className={`text-left p-4 sm:p-5 rounded-2xl border-2 transition-all cursor-pointer group flex items-start gap-3.5 ${
                        style === opt.id
                          ? 'border-[#30245D] bg-[#F5F3FA]'
                          : 'border-[#E6E1F0] hover:border-[#F4C542] hover:bg-[#F5F3FA]/50'
                      }`}
                    >
                      <span className="w-10 h-10 rounded-xl bg-[#F5F3FA] group-hover:bg-[#F4C542] transition-colors flex items-center justify-center shrink-0">
                        <Icon className="w-5 h-5 text-[#30245D]" />
                      </span>
                      <div>
                        <p className="text-base font-bold text-[#30245D]">{opt.label}</p>
                        <p className="mt-0.5 text-xs sm:text-sm text-[#5C5470]">{opt.desc}</p>
                      </div>
                    </button>
                  );
                })}
              </div>
              <button
                type="button"
                onClick={() => setStep(1)}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#5C5470] hover:text-[#30245D] cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                Back
              </button>
            </motion.div>
          ) : null}

          {step === 3 ? (
            <motion.div
              key="step3"
              initial={{ opacity: 0, x: 14 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -14 }}
              transition={{ duration: 0.2 }}
              className="space-y-5"
            >
              <p className="text-sm font-semibold text-[#5C5470]">
                Step 3 of 3 — Which format fits your schedule best?
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                {FORMAT_OPTIONS.map((opt) => {
                  const Icon = opt.icon;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => {
                        setFormat(opt.id);
                        setStep(4);
                      }}
                      className={`text-left p-5 rounded-2xl border-2 transition-all cursor-pointer group ${
                        format === opt.id
                          ? 'border-[#30245D] bg-[#F5F3FA]'
                          : 'border-[#E6E1F0] hover:border-[#F4C542] hover:bg-[#F5F3FA]/50'
                      }`}
                    >
                      <span className="w-10 h-10 rounded-xl bg-[#F5F3FA] group-hover:bg-[#F4C542] transition-colors flex items-center justify-center mb-3">
                        <Icon className="w-5 h-5 text-[#30245D]" />
                      </span>
                      <p className="text-base font-bold text-[#30245D]">{opt.label}</p>
                      <p className="mt-1 text-xs sm:text-sm text-[#5C5470]">{opt.desc}</p>
                    </button>
                  );
                })}
              </div>
              <button
                type="button"
                onClick={() => setStep(2)}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#5C5470] hover:text-[#30245D] cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                Back
              </button>
            </motion.div>
          ) : null}

          {step === 4 && recommendation ? (
            <motion.div
              key="step4"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.22 }}
              className="space-y-6"
            >
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {recommendation.matchedCommunity ? (
                  <div
                    onClick={() => navigate(`/communities/${recommendation.matchedCommunity!.slug}`)}
                    className="rounded-2xl border border-[#E6E1F0] overflow-hidden flex flex-col cursor-pointer card-lift bg-white"
                  >
                    <div className="relative h-28 bg-[#F5F3FA]">
                      <SafeImage
                        src={recommendation.matchedCommunity.imageUrl}
                        alt={recommendation.matchedCommunity.name}
                        className="w-full h-full"
                      />
                      <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-[#241A47]/80 to-transparent" />
                      <span className="absolute bottom-2.5 left-3.5 text-[11px] font-semibold text-[#F4C542]">
                        Best Community
                      </span>
                    </div>
                    <div className="p-4 flex-1 flex flex-col">
                      <h3 className="text-base font-bold text-[#30245D]">
                        {recommendation.matchedCommunity.name}
                      </h3>
                      <p className="mt-1 text-xs text-[#5C5470] line-clamp-2 flex-1">
                        {recommendation.matchedCommunity.shortDescription}
                      </p>
                      <span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-[#30245D]">
                        Explore space <ArrowRight className="w-3.5 h-3.5" />
                      </span>
                    </div>
                  </div>
                ) : null}

                {recommendation.matchedGroup ? (
                  <div
                    onClick={() =>
                      recommendation.matchedCommunity
                        ? navigate(`/communities/${recommendation.matchedCommunity.slug}`)
                        : navigate('/communities')
                    }
                    className="rounded-2xl border border-[#E6E1F0] p-5 flex flex-col cursor-pointer card-lift bg-[#F5F3FA]"
                  >
                    <p className="text-[11px] font-semibold text-[#5C5470] uppercase tracking-wider">
                      Recommended WhatsApp Group
                    </p>
                    <h3 className="mt-2 text-base font-bold text-[#30245D]">
                      {recommendation.matchedGroup.name}
                    </h3>
                    <p className="mt-1.5 text-xs text-[#5C5470] leading-relaxed flex-1">
                      {recommendation.matchedGroup.description}
                    </p>
                    <p className="mt-3 text-xs font-semibold text-[#30245D]">
                      {recommendation.matchedGroup.access === 'open'
                        ? 'Open group'
                        : 'Approval-required group'}{' '}
                      · {recommendation.matchedGroup.language}
                    </p>
                  </div>
                ) : null}

                {recommendation.matchedEvent ? (
                  <div
                    onClick={() => navigate(`/events/${recommendation.matchedEvent!.slug}`)}
                    className="rounded-2xl border border-[#E6E1F0] p-5 flex flex-col cursor-pointer card-lift bg-[#30245D] text-white"
                  >
                    <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#F4C542] uppercase tracking-wider">
                      <Calendar className="w-3.5 h-3.5" />
                      Next Activity ({recommendation.matchedEvent.format})
                    </p>
                    <h3 className="mt-2 text-base font-bold text-white leading-snug">
                      {recommendation.matchedEvent.title}
                    </h3>
                    <p className="mt-1.5 text-xs text-white/80 line-clamp-3 flex-1">
                      {recommendation.matchedEvent.shortDescription}
                    </p>
                    <span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-[#F4C542]">
                      View event <ArrowRight className="w-3.5 h-3.5" />
                    </span>
                  </div>
                ) : recommendation.matchedProgram ? (
                  <div
                    onClick={() => navigate(`/education#prog-${recommendation.matchedProgram!.id}`)}
                    className="rounded-2xl border border-[#E6E1F0] p-5 flex flex-col cursor-pointer card-lift bg-[#30245D] text-white"
                  >
                    <p className="text-[11px] font-semibold text-[#F4C542] uppercase tracking-wider">
                      Recommended Session
                    </p>
                    <h3 className="mt-2 text-base font-bold text-white leading-snug">
                      {recommendation.matchedProgram.title}
                    </h3>
                    <p className="mt-1.5 text-xs text-white/80 line-clamp-3 flex-1">
                      {recommendation.matchedProgram.summary}
                    </p>
                    <span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-[#F4C542]">
                      Open activity <ArrowRight className="w-3.5 h-3.5" />
                    </span>
                  </div>
                ) : null}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-[#F5F3FA]">
                <button
                  type="button"
                  onClick={reset}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#5C5470] hover:text-[#30245D] cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Try different answers
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/communities')}
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-bold bg-[#F4C542] text-[#201B2B] rounded-xl hover:bg-[#E5B42E] transition-colors cursor-pointer"
                >
                  Open Community Hub
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </motion.div>
          ) : null}
        </AnimatePresence>
      </div>
    </div>
  );
}
