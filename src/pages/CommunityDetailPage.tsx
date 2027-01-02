import { useState } from 'react';
import { ArrowLeft, ExternalLink, X } from 'lucide-react';
import { QuickActionModal } from '../components/QuickActionModal';
import { Reveal } from '../components/Reveal';
import { SafeImage } from '../components/SafeImage';
import { useRouter } from '../lib/router';
import {
  GROUP_STATUS_LABELS,
  isValidWhatsAppInviteUrl,
  type Community,
  type SunflowrEvent,
  type WhatsAppGroup,
} from '../types/sunflowr';

interface CommunityDetailPageProps {
  community?: Community;
  groups: WhatsAppGroup[];
  relatedEvents: SunflowrEvent[];
  isLoading?: boolean;
}

export function CommunityDetailPage({
  community,
  groups,
  relatedEvents,
  isLoading = false,
}: CommunityDetailPageProps) {
  const { navigate } = useRouter();
  const [selectedGroup, setSelectedGroup] = useState<WhatsAppGroup | null>(null);
  const [requestGroup, setRequestGroup] = useState<WhatsAppGroup | null>(null);

  if (!community) {
    if (isLoading) {
      return (
        <div className="max-w-5xl mx-auto px-6 lg:px-8 py-16 space-y-6 animate-pulse">
          <div className="h-4 w-32 bg-[#E6E1F0] rounded" />
          <div className="h-12 w-2/3 bg-[#E6E1F0] rounded-lg" />
          <div className="h-6 w-1/2 bg-[#F5F3FA] rounded" />
          <div className="aspect-[16/9] w-full bg-[#F5F3FA] rounded-2xl mt-8" />
        </div>
      );
    }

    return (
      <div className="max-w-4xl mx-auto px-6 py-24 text-center">
        <h1 className="text-3xl font-bold text-[#30245D]">Community not found</h1>
        <p className="mt-3 text-base text-[#5C5470]">
          This community may have been archived or moved.
        </p>
        <button
          type="button"
          onClick={() => navigate('/communities')}
          className="mt-8 inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold bg-[#30245D] text-white rounded-lg cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Communities
        </button>
      </div>
    );
  }

  const canDirectJoin = (group: WhatsAppGroup) =>
    group.access === 'open' &&
    group.groupStatus === 'open' &&
    Boolean(group.openInviteUrl) &&
    isValidWhatsAppInviteUrl(group.openInviteUrl);

  return (
    <div>
      {/* Hero */}
      <section className="banner-atmosphere text-white">
        <div className="max-w-7xl mx-auto px-6 lg:px-8 py-12 lg:py-20">
          <button
            type="button"
            onClick={() => navigate('/communities')}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-white/80 hover:text-[#F4C542] mb-8 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            All Communities
          </button>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-center">
              <p className="text-xs sm:text-sm font-semibold text-[#F4C542] tabular-nums mb-3">
                SUNFLOWR Community · {groups.length} {groups.length === 1 ? 'WhatsApp group' : 'WhatsApp groups'}
              </p>
              <h1 className="text-4xl lg:text-5xl font-extrabold text-white leading-[1.08] tracking-tight">
                {community.name}
              </h1>
              <p className="mt-5 text-base sm:text-lg text-white/80 leading-relaxed">
                {community.introduction}
              </p>
            </div>
            <div className="lg:col-span-6 flex">
              <div className="w-full rounded-2xl overflow-hidden shadow-2xl shadow-black/30 ring-1 ring-white/15 min-h-[260px] lg:min-h-[360px]">
                <SafeImage
                  src={community.imageUrl}
                  alt={community.name}
                  className="w-full h-full"
                  priority
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Overview */}
      <section className="bg-white border-b border-[#E6E1F0]">
        <div className="max-w-7xl mx-auto px-6 lg:px-8 py-14 lg:py-20">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-10">
            <div className="md:col-span-4">
              <h2 className="text-lg font-bold text-[#30245D] mb-2">Purpose</h2>
              <p className="text-sm text-[#5C5470] leading-relaxed">{community.purpose}</p>
            </div>
            <div className="md:col-span-4">
              <h2 className="text-lg font-bold text-[#30245D] mb-2">Who should join</h2>
              <p className="text-sm text-[#5C5470] leading-relaxed">{community.whoShouldJoin}</p>
            </div>
            <div className="md:col-span-4">
              <h2 className="text-lg font-bold text-[#30245D] mb-2">Main activities</h2>
              <ul className="space-y-1.5 text-sm text-[#5C5470]">
                {community.activities.map((act) => (
                  <li key={act} className="leading-relaxed">
                    · {act}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {community.announcements ? (
            <div className="mt-10 pt-8 border-t border-[#E6E1F0] grid grid-cols-1 md:grid-cols-2 gap-8">
              <div>
                <h3 className="text-sm font-semibold text-[#30245D] mb-1.5">Community update</h3>
                <p className="text-sm text-[#5C5470] leading-relaxed">{community.announcements}</p>
              </div>
              <div>
                <h3 className="text-sm font-semibold text-[#30245D] mb-1.5">Participation instructions</h3>
                <p className="text-sm text-[#5C5470] leading-relaxed">{community.participationInstructions}</p>
              </div>
            </div>
          ) : null}
        </div>
      </section>

      {/* WhatsApp Groups Directory */}
      <section className="bg-[#F5F3FA] border-b border-[#E6E1F0]">
        <div className="max-w-7xl mx-auto px-6 lg:px-8 py-16 lg:py-22">
          <Reveal>
            <div className="mb-10 max-w-2xl">
              <h2 className="text-3xl font-bold text-[#30245D]">WhatsApp Groups</h2>
              <p className="mt-2 text-base text-[#5C5470] leading-relaxed">
                Explore each group’s focus, topics, and guidelines before joining. Only verified links published by the administrator are shared.
              </p>
            </div>

            {groups.length === 0 ? (
              <div className="bg-white border border-[#E6E1F0] rounded-xl p-10 text-center">
                <p className="text-base font-medium text-[#30245D]">
                  No WhatsApp groups published inside this community yet.
                </p>
                <p className="mt-2 text-sm text-[#5C5470]">
                  Send an enquiry to express interest and receive updates when a group opens.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {groups.map((group) => {
                  const direct = canDirectJoin(group);
                  const unavailable = group.groupStatus === 'closed' || group.groupStatus === 'unavailable' || group.groupStatus === 'full';
                  return (
                    <article
                      key={group.id}
                      className="bg-white border border-[#E6E1F0] rounded-2xl p-6 lg:p-7 flex flex-col card-lift"
                    >
                      <div className="text-xs text-[#5C5470] flex flex-wrap items-center gap-2">
                        <span>{community.name}</span>
                        <span aria-hidden="true">·</span>
                        <span>{group.access === 'open' ? 'Open group' : 'Approval required'}</span>
                        <span aria-hidden="true">·</span>
                        <span>{GROUP_STATUS_LABELS[group.groupStatus]}</span>
                        {group.language ? (
                          <>
                            <span aria-hidden="true">·</span>
                            <span>{group.language}</span>
                          </>
                        ) : null}
                      </div>

                      <h3 className="mt-2 text-xl font-bold text-[#30245D]">{group.name}</h3>
                      <p className="mt-2 text-sm text-[#5C5470] leading-relaxed">
                        {group.description}
                      </p>

                      <dl className="mt-5 pt-4 border-t border-[#F5F3FA] space-y-2.5 text-sm flex-1">
                        <div>
                          <dt className="text-xs font-medium text-[#5C5470]">Intended members</dt>
                          <dd className="text-[#201B2B]/90 mt-0.5">{group.intendedMembers}</dd>
                        </div>
                        <div>
                          <dt className="text-xs font-medium text-[#5C5470]">Topics discussed</dt>
                          <dd className="text-[#201B2B]/90 mt-0.5">{group.topics}</dd>
                        </div>
                        <div>
                          <dt className="text-xs font-medium text-[#5C5470]">Group rules</dt>
                          <dd className="text-[#201B2B]/90 mt-0.5">{group.rules}</dd>
                        </div>
                      </dl>

                      <div className="mt-6 pt-4 border-t border-[#F5F3FA] flex flex-wrap items-center justify-between gap-3">
                        {unavailable ? (
                          <span className="text-sm font-medium text-[#5C5470]">
                            Currently {GROUP_STATUS_LABELS[group.groupStatus].toLowerCase()}
                          </span>
                        ) : direct ? (
                          <a
                            href={group.openInviteUrl}
                            target="_blank"
                            rel="noreferrer noopener"
                            className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold bg-[#F4C542] text-[#201B2B] rounded-lg hover:bg-[#E5B42E] transition-colors min-h-[42px]"
                          >
                            Join WhatsApp Group
                            <ExternalLink className="w-4 h-4" />
                          </a>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setRequestGroup(group)}
                            className="inline-flex items-center justify-center px-5 py-2.5 text-sm font-semibold bg-[#F4C542] text-[#201B2B] rounded-lg hover:bg-[#E5B42E] transition-colors cursor-pointer min-h-[42px]"
                          >
                            {group.access === 'approval' ? 'Request to Join' : 'Request Invite Link'}
                          </button>
                        )}

                        <button
                          type="button"
                          onClick={() => setSelectedGroup(group)}
                          className="text-sm font-medium text-[#30245D] hover:underline underline-offset-4 cursor-pointer"
                        >
                          Full Details
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </Reveal>
        </div>
      </section>

      {/* Related events */}
      {relatedEvents.length > 0 ? (
        <section className="bg-white">
          <div className="max-w-7xl mx-auto px-6 lg:px-8 py-16">
            <h2 className="text-2xl font-bold text-[#30245D] mb-6">
              Related Events & Activities
            </h2>
            <div className="divide-y divide-[#E6E1F0] border-t border-b border-[#E6E1F0]">
              {relatedEvents.map((evt) => (
                <div
                  key={evt.id}
                  onClick={() => navigate(`/events/${evt.slug}`)}
                  className="py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 cursor-pointer group"
                >
                  <div>
                    <p className="text-xs text-[#5C5470]">{evt.category} · {evt.format}</p>
                    <h3 className="mt-1 text-lg font-bold text-[#30245D] group-hover:underline underline-offset-4">
                      {evt.title}
                    </h3>
                  </div>
                  <span className="text-sm text-[#5C5470] tabular-nums">{evt.dateLabel}</span>
                </div>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      {/* Full Group Details Modal */}
      {selectedGroup ? (
        <div
          className="fixed inset-0 z-50 bg-[#201B2B]/55 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          onClick={() => setSelectedGroup(null)}
        >
          <div
            className="bg-white border border-[#E6E1F0] rounded-xl max-w-lg w-full max-h-[90vh] overflow-y-auto p-6 sm:p-8"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 pb-4 border-b border-[#E6E1F0]">
              <div>
                <p className="text-xs text-[#5C5470]">{community.name}</p>
                <h2 className="text-2xl font-bold text-[#30245D] mt-1">{selectedGroup.name}</h2>
              </div>
              <button
                type="button"
                onClick={() => setSelectedGroup(null)}
                aria-label="Close group details"
                className="p-2 rounded-lg text-[#5C5470] hover:bg-[#F5F3FA] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="mt-5 space-y-4 text-sm text-[#201B2B]/90 leading-relaxed">
              <p>{selectedGroup.description}</p>
              <dl className="space-y-3 pt-3 border-t border-[#E6E1F0]">
                <div>
                  <dt className="text-xs text-[#5C5470]">Intended members</dt>
                  <dd className="mt-0.5 font-medium text-[#30245D]">{selectedGroup.intendedMembers}</dd>
                </div>
                <div>
                  <dt className="text-xs text-[#5C5470]">Topics</dt>
                  <dd className="mt-0.5">{selectedGroup.topics}</dd>
                </div>
                <div>
                  <dt className="text-xs text-[#5C5470]">Rules</dt>
                  <dd className="mt-0.5">{selectedGroup.rules}</dd>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <dt className="text-xs text-[#5C5470]">Language</dt>
                    <dd className="mt-0.5">{selectedGroup.language || 'Not specified'}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-[#5C5470]">Access & status</dt>
                    <dd className="mt-0.5">
                      {selectedGroup.access === 'open' ? 'Open' : 'Approval required'} · {GROUP_STATUS_LABELS[selectedGroup.groupStatus]}
                    </dd>
                  </div>
                </div>
              </dl>
              <div className="pt-4">
                {canDirectJoin(selectedGroup) ? (
                  <a
                    href={selectedGroup.openInviteUrl}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold bg-[#F4C542] text-[#201B2B] rounded-lg hover:bg-[#E5B42E]"
                  >
                    Open in WhatsApp <ExternalLink className="w-4 h-4" />
                  </a>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      const g = selectedGroup;
                      setSelectedGroup(null);
                      setRequestGroup(g);
                    }}
                    className="px-5 py-2.5 text-sm font-semibold bg-[#F4C542] text-[#201B2B] rounded-lg hover:bg-[#E5B42E] cursor-pointer"
                  >
                    {selectedGroup.access === 'approval' ? 'Request to Join' : 'Request Invite Link'}
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      ) : null}

      {/* Request Access Modal */}
      <QuickActionModal
        open={Boolean(requestGroup)}
        onClose={() => setRequestGroup(null)}
        title={requestGroup ? `Join: ${requestGroup.name}` : 'Join group'}
        subtitle={
          requestGroup?.access === 'approval'
            ? 'Moderated group — leave your name and contact detail and we will send the invite link once reviewed.'
            : 'Leave your name and contact detail to receive the verified WhatsApp link.'
        }
        mode="community"
        relatedType="whatsapp_group"
        relatedId={requestGroup?.id}
        relatedTitle={requestGroup ? `${community.name} — ${requestGroup.name}` : community.name}
        defaultSubject={requestGroup ? `Join request: ${requestGroup.name}` : 'Community joining request'}
        enquiryTypeOverride="WhatsApp group access"
        submitLabel="Request to Join"
      />
    </div>
  );
}
