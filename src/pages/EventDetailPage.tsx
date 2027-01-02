import { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  CalendarPlus,
  CheckCircle2,
  Copy,
  Share2,
} from 'lucide-react';
import { EnquiryForm } from '../components/EnquiryForm';
import { QuickActionModal } from '../components/QuickActionModal';
import { SafeImage } from '../components/SafeImage';
import { useRouter } from '../lib/router';
import {
  buildEventShareText,
  buildGoogleCalendarUrl,
  buildWhatsAppShareUrl,
  copyTextToClipboard,
  downloadEventIcs,
} from '../lib/shareUtils';
import {
  EVENT_STATUS_LABELS,
  type Community,
  type SavedItem,
  type SunflowrEvent,
} from '../types/sunflowr';

interface EventDetailPageProps {
  event?: SunflowrEvent;
  relatedCommunity?: Community;
  isLoading?: boolean;
  isSaved: (kind: SavedItem['kind'], id: string) => boolean;
  onToggleSave: (item: Omit<SavedItem, 'key' | 'savedAt'>) => void;
}

export function EventDetailPage({
  event,
  relatedCommunity,
  isLoading = false,
  isSaved,
  onToggleSave,
}: EventDetailPageProps) {
  const { navigate } = useRouter();
  const [copied, setCopied] = useState(false);
  const [joinOpen, setJoinOpen] = useState(false);

  if (!event) {
    if (isLoading) {
      return (
        <div className="max-w-5xl mx-auto px-6 lg:px-8 py-16 space-y-6 animate-pulse">
          <div className="h-4 w-28 bg-[#E6E1F0] rounded" />
          <div className="h-12 w-3/4 bg-[#E6E1F0] rounded-lg" />
          <div className="h-6 w-1/2 bg-[#F5F3FA] rounded" />
          <div className="aspect-[16/9] w-full bg-[#F5F3FA] rounded-2xl mt-8" />
          <div className="space-y-3 pt-4">
            <div className="h-4 w-full bg-[#F5F3FA] rounded" />
            <div className="h-4 w-5/6 bg-[#F5F3FA] rounded" />
          </div>
        </div>
      );
    }

    return (
      <div className="max-w-4xl mx-auto px-6 py-24 text-center">
        <h1 className="text-3xl font-bold text-[#30245D]">Event not found</h1>
        <p className="mt-3 text-base text-[#5C5470]">
          This event may have been archived or removed.
        </p>
        <button
          type="button"
          onClick={() => navigate('/events')}
          className="mt-8 inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold bg-[#30245D] text-white rounded-lg cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Events
        </button>
      </div>
    );
  }

  const saved = isSaved('event', event.id);
  const shareText = buildEventShareText(event);

  const handleCopy = async () => {
    const ok = await copyTextToClipboard(
      `${window.location.origin}${window.location.pathname}#/events/${event.slug}`
    );
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    }
  };

  return (
    <div>
      <section className="banner-atmosphere text-white">
        <div className="max-w-7xl mx-auto px-6 lg:px-8 py-12 lg:py-18">
          <button
            type="button"
            onClick={() => navigate('/events')}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-white/80 hover:text-[#F4C542] mb-8 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            All Events & Activities
          </button>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-center">
              <p className="text-xs sm:text-sm font-semibold text-[#F4C542] mb-3">
                {event.category} · {event.format} · {EVENT_STATUS_LABELS[event.eventStatus]}
              </p>
              <h1 className="text-3xl sm:text-4xl lg:text-[46px] font-extrabold text-white leading-[1.1] tracking-tight">
                {event.title}
              </h1>
              <p className="mt-5 text-base sm:text-lg text-white/80 leading-relaxed">
                {event.shortDescription}
              </p>

              {/* Quick Social Action Bar */}
              <div className="mt-7 flex flex-wrap items-center gap-2.5">
                {event.eventStatus !== 'cancelled' && event.eventStatus !== 'completed' ? (
                  <button
                    type="button"
                    onClick={() => setJoinOpen(true)}
                    className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl text-xs font-bold bg-[#F4C542] text-[#201B2B] hover:bg-[#E5B42E] transition-colors cursor-pointer"
                  >
                    Join Event
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                ) : null}
                <button
                  type="button"
                  onClick={() =>
                    onToggleSave({
                      kind: 'event',
                      id: event.id,
                      title: event.title,
                      subtitle: `${event.format} · ${event.dateLabel}`,
                      target: `/events/${event.slug}`,
                    })
                  }
                  className={`inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                    saved
                      ? 'bg-[#F4C542] text-[#201B2B]'
                      : 'bg-white/12 hover:bg-white/20 text-white border border-white/20'
                  }`}
                >
                  <Bookmark className="w-4 h-4" fill={saved ? 'currentColor' : 'none'} />
                  {saved ? 'Saved' : 'Save Event'}
                </button>

                <a
                  href={buildWhatsAppShareUrl(shareText)}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-bold bg-[#F4C542] text-[#201B2B] hover:bg-[#E5B42E] transition-colors"
                >
                  <Share2 className="w-4 h-4" />
                  Share on WhatsApp
                </a>

                <button
                  type="button"
                  onClick={handleCopy}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-semibold bg-white/12 hover:bg-white/20 text-white border border-white/20 transition-colors cursor-pointer"
                >
                  {copied ? (
                    <>
                      <CheckCircle2 className="w-4 h-4 text-[#F4C542]" />
                      Link copied
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4" />
                      Copy link
                    </>
                  )}
                </button>
              </div>
            </div>
            <div className="lg:col-span-6 flex">
              <div className="w-full rounded-2xl overflow-hidden shadow-2xl shadow-black/30 ring-1 ring-white/15 min-h-[260px] lg:min-h-[340px]">
                <SafeImage src={event.imageUrl} alt={event.title} className="w-full h-full" priority />
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-white">
        <div className="max-w-7xl mx-auto px-6 lg:px-8 py-16 lg:py-22">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
            <div className="lg:col-span-7 space-y-10">
              <div>
                <h2 className="text-2xl font-bold text-[#30245D] mb-3">About this event</h2>
                <p className="text-base text-[#201B2B]/85 leading-relaxed whitespace-pre-line">
                  {event.fullDescription}
                </p>
              </div>

              {event.purpose ? (
                <div className="pt-8 border-t border-[#E6E1F0]">
                  <h2 className="text-xl font-bold text-[#30245D] mb-2">Purpose</h2>
                  <p className="text-base text-[#5C5470] leading-relaxed">{event.purpose}</p>
                </div>
              ) : null}

              {event.schedule ? (
                <div className="pt-8 border-t border-[#E6E1F0]">
                  <h2 className="text-xl font-bold text-[#30245D] mb-3">Schedule</h2>
                  <p className="text-base text-[#5C5470] leading-relaxed whitespace-pre-line">
                    {event.schedule}
                  </p>
                </div>
              ) : null}

              {event.participationInfo ? (
                <div className="pt-8 border-t border-[#E6E1F0]">
                  <h2 className="text-xl font-bold text-[#30245D] mb-2">Participation information</h2>
                  <p className="text-base text-[#5C5470] leading-relaxed">{event.participationInfo}</p>
                </div>
              ) : null}

              {event.postUpdates ? (
                <div className="bg-[#F5F3FA] border border-[#E6E1F0] rounded-xl p-6">
                  <h2 className="text-lg font-bold text-[#30245D] mb-2">Post-event updates</h2>
                  <p className="text-sm text-[#5C5470] leading-relaxed whitespace-pre-line">
                    {event.postUpdates}
                  </p>
                </div>
              ) : null}

              <div className="pt-8 border-t border-[#E6E1F0]">
                <h2 className="text-2xl font-bold text-[#30245D] mb-2">
                  Join this event
                </h2>
                <p className="text-sm text-[#5C5470] mb-5">
                  No account needed — just your name and email or mobile number.
                </p>
                <div className="max-w-lg">
                  <EnquiryForm
                    mode="event"
                    defaultType="Event participation"
                    defaultSubject={`Event registration: ${event.title}`}
                    relatedType="event"
                    relatedId={event.id}
                    relatedTitle={event.title}
                    submitLabel="Join Event"
                  />
                </div>
              </div>
            </div>

            <aside className="lg:col-span-5 lg:sticky lg:top-24 space-y-6">
              <div className="bg-[#F5F3FA] border border-[#E6E1F0] rounded-2xl p-6 lg:p-7 space-y-5">
                <h2 className="text-lg font-bold text-[#30245D]">Event Details</h2>
                <dl className="space-y-4 text-sm">
                  <div className="pb-3 border-b border-[#E6E1F0]">
                    <dt className="text-xs text-[#5C5470]">Date & time</dt>
                    <dd className="mt-1 font-semibold text-[#30245D] tabular-nums">
                      {event.dateLabel} · {event.timeLabel}
                    </dd>
                  </div>
                  <div className="pb-3 border-b border-[#E6E1F0]">
                    <dt className="text-xs text-[#5C5470]">Format</dt>
                    <dd className="mt-1 font-semibold text-[#30245D]">{event.format}</dd>
                  </div>
                  <div className="pb-3 border-b border-[#E6E1F0]">
                    <dt className="text-xs text-[#5C5470]">Location / Online details</dt>
                    <dd className="mt-1 text-[#201B2B]/90">{event.venue}</dd>
                  </div>
                  <div className="pb-3 border-b border-[#E6E1F0]">
                    <dt className="text-xs text-[#5C5470]">Organiser / Speaker</dt>
                    <dd className="mt-1 text-[#201B2B]/90">{event.speaker}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-[#5C5470]">Status</dt>
                    <dd className="mt-1 font-semibold text-[#30245D]">
                      {EVENT_STATUS_LABELS[event.eventStatus]}
                    </dd>
                  </div>
                </dl>

                {/* Add to Calendar Actions */}
                <div className="pt-4 border-t border-[#E6E1F0] space-y-2">
                  <p className="text-xs font-semibold text-[#5C5470]">Add a reminder</p>
                  <div className="grid grid-cols-2 gap-2">
                    <a
                      href={buildGoogleCalendarUrl(event)}
                      target="_blank"
                      rel="noreferrer noopener"
                      className="inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-[#30245D] text-white text-xs font-semibold hover:bg-[#241A47] transition-colors"
                    >
                      <CalendarPlus className="w-3.5 h-3.5" />
                      Google Calendar
                    </a>
                    <button
                      type="button"
                      onClick={() => downloadEventIcs(event)}
                      className="inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-white border border-[#E6E1F0] text-[#30245D] text-xs font-semibold hover:bg-[#E6E1F0]/50 transition-colors cursor-pointer"
                    >
                      Download .ics
                    </button>
                  </div>
                </div>
              </div>

              {relatedCommunity ? (
                <div className="border border-[#E6E1F0] rounded-2xl p-6">
                  <p className="text-xs text-[#5C5470] mb-1">Related community</p>
                  <h3 className="text-lg font-bold text-[#30245D]">{relatedCommunity.name}</h3>
                  <p className="mt-2 text-sm text-[#5C5470] leading-relaxed">
                    {relatedCommunity.shortDescription}
                  </p>
                  <button
                    type="button"
                    onClick={() => navigate(`/communities/${relatedCommunity.slug}`)}
                    className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-[#30245D] hover:underline underline-offset-4 cursor-pointer"
                  >
                    Explore Community
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              ) : null}
            </aside>
          </div>
        </div>
      </section>

      <QuickActionModal
        open={joinOpen}
        onClose={() => setJoinOpen(false)}
        title={`Join: ${event.title}`}
        subtitle={`${event.dateLabel} · ${event.format}. No account required.`}
        mode="event"
        relatedType="event"
        relatedId={event.id}
        relatedTitle={event.title}
        defaultSubject={`Event registration: ${event.title}`}
        enquiryTypeOverride="Event participation"
        submitLabel="Join Event"
      />
    </div>
  );
}
