import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Hand,
  PenLine,
  Share2,
  Sparkles,
  X,
} from 'lucide-react';
import { useRouter } from '../lib/router';
import { buildWhatsAppShareUrl } from '../lib/shareUtils';
import type {
  Article,
  CircleProposal,
  Community,
  SunflowrEvent,
} from '../types/sunflowr';
import { SafeImage } from './SafeImage';

interface HighlightSlide {
  id: string;
  label: string;
  eyebrow: string;
  title: string;
  body: string;
  ctaLabel: string;
  ctaTarget: string;
  imageUrl?: string;
  accent: 'purple' | 'yellow';
  icon: typeof Sparkles;
}

interface HighlightsStripProps {
  communities: Community[];
  events: SunflowrEvent[];
  articles: Article[];
  circleProposals: CircleProposal[];
  onJumpToCircles?: () => void;
}

export function HighlightsStrip({
  communities,
  events,
  articles,
  circleProposals,
  onJumpToCircles,
}: HighlightsStripProps) {
  const { navigate } = useRouter();
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  const featuredArticle = articles.find((a) => a.featured) || articles[0];
  const topCircle = [...circleProposals].sort((a, b) => b.handCount - a.handCount)[0];
  const nextEvent = events.find((e) => e.eventStatus !== 'cancelled' && e.eventStatus !== 'completed');

  const educationCommunity =
    communities.find((c) => c.slug.includes('education') || c.name.toLowerCase().includes('education')) ||
    communities[0];
  const chessCommunity =
    communities.find((c) => c.slug.includes('chess') || c.name.toLowerCase().includes('chess')) ||
    communities.find((c) => c.id !== educationCommunity?.id);

  const slides: HighlightSlide[] = [
    ...(educationCommunity
      ? [
          {
            id: `comm-${educationCommunity.id}`,
            label: 'Education',
            eyebrow: 'Learning & Volunteering',
            title: educationCommunity.name,
            body: educationCommunity.shortDescription,
            ctaLabel: 'Explore Education',
            ctaTarget: `/communities/${educationCommunity.slug}`,
            imageUrl: educationCommunity.imageUrl,
            accent: 'purple' as const,
            icon: Sparkles,
          },
        ]
      : []),
    ...(nextEvent
      ? [
          {
            id: 'next-event',
            label: 'Events',
            eyebrow: `${nextEvent.format} · ${nextEvent.dateLabel}`,
            title: nextEvent.title,
            body: nextEvent.shortDescription,
            ctaLabel: 'View Event Details',
            ctaTarget: `/events/${nextEvent.slug}`,
            imageUrl: nextEvent.imageUrl,
            accent: 'yellow' as const,
            icon: Sparkles,
          },
        ]
      : []),
    ...(chessCommunity
      ? [
          {
            id: `comm-${chessCommunity.id}`,
            label: 'Chess',
            eyebrow: 'Community Group',
            title: chessCommunity.name,
            body: chessCommunity.shortDescription,
            ctaLabel: 'Explore Chess',
            ctaTarget: `/communities/${chessCommunity.slug}`,
            imageUrl: chessCommunity.imageUrl,
            accent: 'purple' as const,
            icon: Sparkles,
          },
        ]
      : []),
    ...(featuredArticle
      ? [
          {
            id: 'featured-article',
            label: 'Articles',
            eyebrow: `Articles · ${featuredArticle.category}`,
            title: featuredArticle.title,
            body: featuredArticle.summary,
            ctaLabel: 'Read Article',
            ctaTarget: `/articles/${featuredArticle.slug}`,
            imageUrl: featuredArticle.imageUrl || communities[0]?.imageUrl,
            accent: 'yellow' as const,
            icon: PenLine,
          },
        ]
      : []),
    ...(topCircle
      ? [
          {
            id: 'top-circle',
            label: 'Vote Ideas',
            eyebrow: `${topCircle.handCount} / ${topCircle.targetHands} votes for next session`,
            title: topCircle.title,
            body: topCircle.description,
            ctaLabel: 'Vote for This Idea',
            ctaTarget: onJumpToCircles ? '#circle-proposals' : '/communities#circle-proposals',
            imageUrl: communities[3]?.imageUrl || communities[0]?.imageUrl,
            accent: 'purple' as const,
            icon: Hand,
          },
        ]
      : []),
  ];

  const activeSlide = activeIndex !== null ? slides[activeIndex] : null;

  const handleCta = (slide: HighlightSlide) => {
    setActiveIndex(null);
    if (slide.id === 'top-circle' && onJumpToCircles) {
      onJumpToCircles();
      return;
    }
    navigate(slide.ctaTarget);
  };

  return (
    <div className="bg-white border-b border-[#E6E1F0]">
      <div className="max-w-7xl mx-auto px-6 lg:px-8 py-5">
        <div className="flex items-center gap-4 sm:gap-5 overflow-x-auto pb-1 no-scrollbar">
          {slides.map((slide, idx) => {
            const Icon = slide.icon;
            return (
              <button
                key={slide.id}
                type="button"
                onClick={() => setActiveIndex(idx)}
                className="flex flex-col items-center gap-2 shrink-0 group cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#30245D] rounded-xl"
              >
                <span
                  className={`p-[2.5px] rounded-full transition-transform duration-200 group-hover:scale-105 ${
                    slide.accent === 'yellow'
                      ? 'bg-gradient-to-tr from-[#F4C542] via-[#E5B42E] to-[#30245D]'
                      : 'bg-gradient-to-tr from-[#30245D] via-[#6650B8] to-[#F4C542]'
                  }`}
                >
                  <span className="w-16 h-16 sm:w-[70px] sm:h-[70px] rounded-full border-2 border-white overflow-hidden bg-[#F5F3FA] flex items-center justify-center relative">
                    {slide.imageUrl ? (
                      <SafeImage
                        src={slide.imageUrl}
                        alt={slide.label}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <Icon className="w-6 h-6 text-[#30245D]" />
                    )}
                    <span
                      aria-hidden="true"
                      className="absolute inset-0 bg-[#241A47]/20 group-hover:bg-transparent transition-colors"
                    />
                  </span>
                </span>
                <span className="text-xs font-semibold text-[#201B2B] whitespace-nowrap">
                  {slide.label}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Story-style highlight viewer overlay */}
      <AnimatePresence>
        {activeSlide && activeIndex !== null ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-[#140E27]/85 backdrop-blur-sm flex items-center justify-center p-4"
            role="dialog"
            aria-modal="true"
            aria-label={activeSlide.title}
            onClick={() => setActiveIndex(null)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 8 }}
              transition={{ duration: 0.2 }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-md rounded-3xl overflow-hidden bg-[#241A47] text-white shadow-2xl ring-1 ring-white/15"
            >
              {/* Segmented progress indicator */}
              <div className="flex gap-1.5 px-4 pt-4">
                {slides.map((s, i) => (
                  <button
                    key={s.id}
                    type="button"
                    aria-label={`Jump to highlight ${s.label}`}
                    onClick={() => setActiveIndex(i)}
                    className={`h-1 flex-1 rounded-full transition-colors cursor-pointer ${
                      i <= activeIndex ? 'bg-[#F4C542]' : 'bg-white/25'
                    }`}
                  />
                ))}
              </div>

              <div className="flex items-center justify-between px-5 py-3">
                <p className="text-xs font-semibold text-[#F4C542]">{activeSlide.eyebrow}</p>
                <button
                  type="button"
                  onClick={() => setActiveIndex(null)}
                  aria-label="Close highlight"
                  className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="relative aspect-[4/3] w-full bg-[#30245D] overflow-hidden">
                {activeSlide.imageUrl ? (
                  <SafeImage
                    src={activeSlide.imageUrl}
                    alt={activeSlide.title}
                    className="w-full h-full"
                  />
                ) : null}
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-[#241A47] via-[#241A47]/20 to-transparent"
                />
              </div>

              <div className="px-6 pb-6 -mt-8 relative z-10 space-y-4">
                <h2 className="text-2xl font-extrabold text-white leading-snug">
                  {activeSlide.title}
                </h2>
                <p className="text-sm text-white/85 leading-relaxed">{activeSlide.body}</p>

                <div className="flex items-center gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => handleCta(activeSlide)}
                    className="flex-1 inline-flex items-center justify-center gap-2 py-3 px-5 rounded-xl bg-[#F4C542] text-[#201B2B] text-sm font-bold hover:bg-[#E5B42E] transition-colors cursor-pointer"
                  >
                    {activeSlide.ctaLabel}
                    <ArrowRight className="w-4 h-4" />
                  </button>
                  <a
                    href={buildWhatsAppShareUrl(
                      `${activeSlide.title} — ${activeSlide.body}\n\nExplore on SUNFLOWR: ${window.location.origin}${window.location.pathname}`
                    )}
                    target="_blank"
                    rel="noreferrer noopener"
                    aria-label="Share on WhatsApp"
                    className="w-11 h-11 rounded-xl bg-white/10 hover:bg-white/20 flex items-center justify-center shrink-0"
                  >
                    <Share2 className="w-4 h-4" />
                  </a>
                </div>

                <div className="flex items-center justify-between pt-1">
                  <button
                    type="button"
                    disabled={activeIndex === 0}
                    onClick={() => setActiveIndex((i) => (i !== null && i > 0 ? i - 1 : i))}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-white/75 hover:text-white disabled:opacity-30 cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" />
                    Previous
                  </button>
                  <span className="text-xs text-white/60 tabular-nums">
                    {activeIndex + 1} / {slides.length}
                  </span>
                  <button
                    type="button"
                    disabled={activeIndex === slides.length - 1}
                    onClick={() =>
                      setActiveIndex((i) => (i !== null && i < slides.length - 1 ? i + 1 : i))
                    }
                    className="inline-flex items-center gap-1 text-xs font-semibold text-white/75 hover:text-white disabled:opacity-30 cursor-pointer"
                  >
                    Next
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
