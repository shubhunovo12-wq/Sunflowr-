import { useMemo, useState } from 'react';
import {
  ArrowRight,
  Bookmark,
  CalendarDays,
  MapPin,
  Search,
  X,
} from 'lucide-react';
import { QuickActionModal } from '../components/QuickActionModal';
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
  const [filter, setFilter] = useState<'all' | 'upcoming' | 'past'>('upcoming');
  const [formatFilter, setFormatFilter] = useState<'all' | EventFormat>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [registerEvent, setRegisterEvent] = useState<SunflowrEvent | null>(null);

  const hasUpcoming = events.some(
    (e) =>
      e.eventStatus === 'upcoming' ||
      e.eventStatus === 'registration_open' ||
      e.eventStatus === 'registration_closed'
  );
  const effectiveFilter = filter === 'upcoming' && !hasUpcoming ? 'all' : filter;

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return events.filter((e) => {
      if (effectiveFilter === 'upcoming') {
        if (
          e.eventStatus !== 'upcoming' &&
          e.eventStatus !== 'registration_open' &&
          e.eventStatus !== 'registration_closed'
        ) {
          return false;
        }
      }
      if (effectiveFilter === 'past') {
        if (e.eventStatus !== 'completed' && e.eventStatus !== 'cancelled') return false;
      }
      if (formatFilter !== 'all' && e.format !== formatFilter) return false;
      if (q) {
        return (
          e.title.toLowerCase().includes(q) ||
          e.category.toLowerCase().includes(q) ||
          e.shortDescription.toLowerCase().includes(q) ||
          e.venue.toLowerCase().includes(q) ||
          e.dateLabel.toLowerCase().includes(q) ||
          e.speaker.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [events, effectiveFilter, formatFilter, searchQuery]);

  return (
    <div className="bg-[#FAFAFC] min-h-screen">
      {/* Clean, compact District-inspired discovery header */}
      <section className="bg-white border-b border-[#E6E1F0]">
        <div className="max-w-7xl mx-auto px-6 lg:px-8 pt-10 pb-6 lg:pt-12 lg:pb-7">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <h1 className="text-3xl sm:text-4xl font-extrabold text-[#30245D] tracking-tight leading-tight">
                Events & Activities
              </h1>
              <p className="mt-1.5 text-sm sm:text-base text-[#5C5470] max-w-xl">
                Find upcoming sessions, meetups, and workshops — date, time, and quick registration in one tap.
              </p>
            </div>

            <div className="relative w-full md:w-72 shrink-0">
              <Search className="w-4 h-4 text-[#5C5470] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search event, venue, or date..."
                className="w-full pl-10 pr-9 py-2.5 text-sm bg-[#F5F3FA] border border-[#E6E1F0] rounded-xl text-[#201B2B] placeholder:text-[#5C5470]/75 outline-none focus:border-[#30245D] focus:bg-white transition-colors"
              />
              {searchQuery ? (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear search"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#5C5470] hover:text-[#30245D] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              ) : null}
            </div>
          </div>

          {/* Single-row effortless filter bar */}
          <div className="mt-6 flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
            <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-[#F5F3FA] border border-[#E6E1F0] shrink-0">
              {[
                { id: 'upcoming', label: 'Upcoming' },
                { id: 'all', label: 'All' },
                { id: 'past', label: 'Past' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setFilter(tab.id as 'all' | 'upcoming' | 'past')}
                  className={`px-3.5 py-1.5 text-xs font-bold rounded-lg whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    effectiveFilter === tab.id
                      ? 'bg-[#30245D] text-white'
                      : 'text-[#5C5470] hover:text-[#30245D]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <span aria-hidden="true" className="h-5 w-px bg-[#E6E1F0] mx-1 shrink-0" />

            {(['all', 'Online', 'Offline', 'Hybrid'] as const).map((fmt) => (
              <button
                key={fmt}
                type="button"
                onClick={() => setFormatFilter(fmt)}
                className={`px-3.5 py-2 rounded-xl text-xs font-semibold border whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  formatFilter === fmt
                    ? 'bg-[#201B2B] border-[#201B2B] text-white'
                    : 'bg-white border-[#E6E1F0] text-[#201B2B] hover:border-[#30245D]/40'
                }`}
              >
                {fmt === 'all' ? 'All formats' : fmt}
              </button>
            ))}

            <span className="ml-auto hidden sm:inline text-xs font-medium text-[#5C5470] tabular-nums whitespace-nowrap pl-3">
              {filtered.length} {filtered.length === 1 ? 'event' : 'events'}
            </span>
          </div>
        </div>
      </section>

      {/* District-style poster-first event grid */}
      <section>
        <div className="max-w-7xl mx-auto px-6 lg:px-8 py-10 lg:py-12">
          <Reveal>
            {filtered.length === 0 ? (
              <div className="bg-white border border-[#E6E1F0] rounded-2xl p-12 text-center space-y-3">
                <h2 className="text-xl font-bold text-[#30245D]">
                  No events match your current filters
                </h2>
                <p className="text-sm text-[#5C5470]">
                  Clear your filters or browse all published events.
                </p>
                <div className="flex flex-wrap justify-center gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      setFilter('all');
                      setFormatFilter('all');
                      setSearchQuery('');
                    }}
                    className="px-4 py-2 text-xs font-bold bg-[#30245D] text-white rounded-lg cursor-pointer"
                  >
                    Show all events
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
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {filtered.map((evt) => {
                  const saved = isSaved('event', evt.id);
                  const canRegister = evt.eventStatus === 'registration_open';
                  const dateTime = [evt.dateLabel, evt.timeLabel].filter(Boolean).join(' · ');
                  const locationText = evt.venue || evt.format;

                  return (
                    <article
                      key={evt.id}
                      onClick={() => navigate(`/events/${evt.slug}`)}
                      className="bg-white border border-[#E6E1F0] rounded-2xl overflow-hidden flex flex-col cursor-pointer card-lift group"
                    >
                      {/* Clean edge-to-edge poster */}
                      <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#120D24]">
                        <SafeImage
                          src={evt.imageUrl}
                          alt={evt.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                        <div
                          aria-hidden="true"
                          className="absolute inset-0 bg-gradient-to-t from-[#0D0919]/70 via-transparent to-transparent"
                        />
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onToggleSave({
                              kind: 'event',
                              id: evt.id,
                              title: evt.title,
                              subtitle: dateTime || evt.format,
                              target: `/events/${evt.slug}`,
                            });
                          }}
                          aria-label={saved ? 'Remove bookmark' : 'Bookmark event'}
                          className={`absolute top-3.5 right-3.5 w-9 h-9 rounded-full backdrop-blur-xs flex items-center justify-center transition-colors cursor-pointer ${
                            saved
                              ? 'bg-[#F4C542] text-[#201B2B]'
                              : 'bg-black/45 text-white hover:bg-black/65'
                          }`}
                        >
                          <Bookmark className="w-4 h-4" fill={saved ? 'currentColor' : 'none'} />
                        </button>
                        <p className="absolute bottom-3 left-4 text-xs font-semibold text-white/95">
                          {evt.category} · {evt.format}
                        </p>
                      </div>

                      {/* Scannable Date, Time, Title & Venue */}
                      <div className="p-5 flex flex-col flex-1">
                        <p className="inline-flex items-center gap-1.5 text-xs sm:text-[13px] font-bold text-[#30245D] tabular-nums">
                          <CalendarDays className="w-4 h-4 text-[#30245D] shrink-0" />
                          <span>{dateTime || 'Date to be announced'}</span>
                        </p>

                        <h2 className="mt-2 text-lg sm:text-xl font-extrabold text-[#201B2B] leading-snug line-clamp-2">
                          {evt.title}
                        </h2>

                        <p className="mt-1.5 inline-flex items-center gap-1.5 text-xs sm:text-sm text-[#5C5470]">
                          <MapPin className="w-3.5 h-3.5 shrink-0" />
                          <span className="truncate">{locationText}</span>
                        </p>

                        {/* One-tap bottom action bar */}
                        <div className="mt-5 pt-4 border-t border-[#F0ECF7] flex items-center justify-between gap-3">
                          <span className="text-xs font-semibold text-[#5C5470]">
                            {EVENT_STATUS_LABELS[evt.eventStatus]}
                          </span>

                          {canRegister ? (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setRegisterEvent(evt);
                              }}
                              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#F4C542] text-[#201B2B] text-xs font-bold hover:bg-[#E5B42E] transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[38px]"
                            >
                              Register
                              <ArrowRight className="w-3.5 h-3.5" />
                            </button>
                          ) : (
                            <span className="inline-flex items-center gap-1 text-xs font-bold text-[#30245D] group-hover:underline underline-offset-4 whitespace-nowrap shrink-0">
                              View details
                              <ArrowRight className="w-3.5 h-3.5" />
                            </span>
                          )}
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

      {/* Instant 1-tap no-login event registration modal */}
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
