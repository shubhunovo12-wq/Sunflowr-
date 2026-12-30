import { useMemo, useState } from 'react';
import { ArrowRight, Bookmark, Search, X } from 'lucide-react';
import { Reveal } from '../components/Reveal';
import { SafeImage } from '../components/SafeImage';
import { useRouter } from '../lib/router';
import {
  EVENT_STATUS_LABELS,
  type EventFormat,
  type SavedItem,
  type SunflowrEvent,
} from '../types/sunflowr';

interface EventsPageProps {
  events: SunflowrEvent[];
  isSaved: (kind: SavedItem['kind'], id: string) => boolean;
  onToggleSave: (item: Omit<SavedItem, 'key' | 'savedAt'>) => void;
}

export function EventsPage({ events, isSaved, onToggleSave }: EventsPageProps) {
  const { navigate } = useRouter();
  const [filter, setFilter] = useState<'all' | 'upcoming' | 'past'>('all');
  const [formatFilter, setFormatFilter] = useState<'all' | EventFormat>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return events.filter((e) => {
      if (filter === 'upcoming') {
        if (
          e.eventStatus !== 'upcoming' &&
          e.eventStatus !== 'registration_open' &&
          e.eventStatus !== 'registration_closed'
        ) {
          return false;
        }
      }
      if (filter === 'past') {
        if (e.eventStatus !== 'completed' && e.eventStatus !== 'cancelled') return false;
      }
      if (formatFilter !== 'all' && e.format !== formatFilter) return false;
      if (q) {
        return (
          e.title.toLowerCase().includes(q) ||
          e.category.toLowerCase().includes(q) ||
          e.shortDescription.toLowerCase().includes(q) ||
          e.speaker.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [events, filter, formatFilter, searchQuery]);

  return (
    <div>
      <section className="banner-atmosphere text-white">
        <div className="max-w-7xl mx-auto px-6 lg:px-8 py-16 lg:py-20">
          <p className="text-xs sm:text-sm font-semibold tracking-wide text-[#F4C542] mb-4">
            Participate Together
          </p>
          <h1 className="text-4xl lg:text-5xl font-extrabold text-white leading-[1.08] tracking-tight">
            Events & Activities
          </h1>
          <p className="mt-5 text-base sm:text-lg text-white/80 leading-relaxed max-w-2xl">
            Educational sessions, career guidance conversations, reading circles, chess meetups, volunteer teaching activities, and community learning days published by SUNFLOWR.
          </p>

          <div className="mt-9 flex flex-col lg:flex-row lg:items-center gap-4">
            <div className="inline-flex items-center gap-1 bg-white/10 p-1 border border-white/20 rounded-xl w-fit">
              {[
                { id: 'all', label: 'All Events' },
                { id: 'upcoming', label: 'Upcoming' },
                { id: 'past', label: 'Past & Completed' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setFilter(tab.id as 'all' | 'upcoming' | 'past')}
                  className={`px-4 py-2 text-xs sm:text-sm font-semibold rounded-lg whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    filter === tab.id
                      ? 'bg-[#F4C542] text-[#201B2B]'
                      : 'text-white/85 hover:text-white'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="relative flex-1 max-w-sm">
              <Search className="w-4 h-4 text-white/60 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search events, topics, speakers..."
                className="w-full pl-10 pr-9 py-2.5 text-sm bg-white/12 border border-white/20 rounded-xl text-white placeholder:text-white/55 outline-none focus:border-[#F4C542]"
              />
              {searchQuery ? (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear search"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-white/70 hover:text-white cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              ) : null}
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-2">
            {(['all', 'Online', 'Offline', 'Hybrid'] as const).map((fmt) => (
              <button
                key={fmt}
                type="button"
                onClick={() => setFormatFilter(fmt)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                  formatFilter === fmt
                    ? 'bg-white text-[#30245D]'
                    : 'bg-white/10 text-white/80 hover:bg-white/20'
                }`}
              >
                {fmt === 'all' ? 'All formats' : fmt}
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-white">
        <div className="max-w-7xl mx-auto px-6 lg:px-8 py-14 lg:py-20">
          <Reveal>
            {filtered.length === 0 ? (
              <div className="bg-[#F5F3FA] border border-[#E6E1F0] rounded-2xl p-12 text-center space-y-3">
                <h2 className="text-xl font-bold text-[#30245D]">
                  No events match your current filters
                </h2>
                <p className="text-sm text-[#5C5470]">
                  Clear your filters or propose a new 30–45 minute circle in the Community Hub.
                </p>
                <div className="flex flex-wrap justify-center gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      setFilter('all');
                      setFormatFilter('all');
                      setSearchQuery('');
                    }}
                    className="px-4 py-2 text-xs font-semibold border border-[#30245D] text-[#30245D] rounded-lg cursor-pointer"
                  >
                    Reset filters
                  </button>
                  <button
                    type="button"
                    onClick={() => navigate('/communities#circle-proposals')}
                    className="px-4 py-2 text-xs font-bold bg-[#F4C542] text-[#201B2B] rounded-lg cursor-pointer"
                  >
                    Propose a Circle
                  </button>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
                {filtered.map((evt) => {
                  const saved = isSaved('event', evt.id);
                  return (
                    <article
                      key={evt.id}
                      onClick={() => navigate(`/events/${evt.slug}`)}
                      className="border border-[#E6E1F0] rounded-2xl overflow-hidden bg-white flex flex-col cursor-pointer card-lift group"
                    >
                      <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#F5F3FA]">
                        <SafeImage
                          src={evt.imageUrl}
                          alt={evt.title}
                          className="w-full h-full group-hover:scale-105 transition-transform duration-500"
                        />
                        <div
                          aria-hidden="true"
                          className="absolute inset-0 bg-gradient-to-t from-[#201B2B]/65 via-transparent to-transparent"
                        />
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onToggleSave({
                              kind: 'event',
                              id: evt.id,
                              title: evt.title,
                              subtitle: `${evt.format} · ${evt.dateLabel}`,
                              target: `/events/${evt.slug}`,
                            });
                          }}
                          aria-label={saved ? 'Remove bookmark' : 'Bookmark event'}
                          className={`absolute top-3.5 right-3.5 w-9 h-9 rounded-full backdrop-blur-xs flex items-center justify-center transition-colors cursor-pointer ${
                            saved
                              ? 'bg-[#F4C542] text-[#201B2B]'
                              : 'bg-black/35 text-white hover:bg-black/55'
                          }`}
                        >
                          <Bookmark className="w-4 h-4" fill={saved ? 'currentColor' : 'none'} />
                        </button>
                        <p className="absolute bottom-3.5 left-5 text-xs font-semibold text-[#F4C542]">
                          {evt.category} · {EVENT_STATUS_LABELS[evt.eventStatus]}
                        </p>
                      </div>
                      <div className="p-6 flex flex-col flex-1">
                        <h2 className="text-xl font-bold text-[#30245D] leading-snug">
                          {evt.title}
                        </h2>
                        <p className="mt-2 text-sm text-[#5C5470] leading-relaxed flex-1">
                          {evt.shortDescription}
                        </p>
                        <div className="mt-5 pt-4 border-t border-[#F5F3FA] space-y-1 text-xs text-[#5C5470] tabular-nums">
                          <p className="font-medium text-[#201B2B]">
                            {evt.dateLabel} · {evt.timeLabel}
                          </p>
                          <p>
                            {evt.format} · {evt.speaker}
                          </p>
                        </div>
                        <div className="mt-5 flex items-center justify-between text-sm font-semibold text-[#30245D]">
                          <span>View Details</span>
                          <span className="w-8 h-8 rounded-full bg-[#F5F3FA] flex items-center justify-center group-hover:bg-[#F4C542] transition-colors">
                            <ArrowRight className="w-4 h-4 text-[#30245D]" />
                          </span>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </Reveal>
        </div>
      </section>
    </div>
  );
}
