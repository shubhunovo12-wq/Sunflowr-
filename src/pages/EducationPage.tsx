import { useState } from 'react';
import { ArrowRight, Bookmark, Hand, X } from 'lucide-react';
import { EnquiryForm } from '../components/EnquiryForm';
import { Reveal } from '../components/Reveal';
import { SafeImage } from '../components/SafeImage';
import { useRouter } from '../lib/router';
import type { Community, Program, SavedItem } from '../types/sunflowr';

interface EducationPageProps {
  programs: Program[];
  communities: Community[];
  isSaved: (kind: SavedItem['kind'], id: string) => boolean;
  onToggleSave: (item: Omit<SavedItem, 'key' | 'savedAt'>) => void;
}

export function EducationPage({
  programs,
  communities,
  isSaved,
  onToggleSave,
}: EducationPageProps) {
  const { navigate } = useRouter();
  const [selectedProgram, setSelectedProgram] = useState<Program | null>(null);
  const [showProposalModal, setShowProposalModal] = useState(false);

  const findCommunity = (id: string) => communities.find((c) => c.id === id);

  return (
    <div>
      {/* Compact Header */}
      <section className="banner-atmosphere text-white">
        <div className="max-w-7xl mx-auto px-6 lg:px-8 py-14 lg:py-18">
          <h1 className="text-4xl lg:text-5xl font-extrabold text-white leading-[1.08] tracking-tight max-w-3xl">
            Education & Volunteering
          </h1>
          <p className="mt-4 text-base sm:text-lg text-white/80 leading-relaxed max-w-2xl">
            Explore everything currently open — sessions, discussions, knowledge sharing, and volunteering opportunities in one simple place.
          </p>

          <div className="mt-7 flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={() => navigate('/contact?type=Education+volunteering')}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-bold bg-[#F4C542] text-[#201B2B] rounded-lg hover:bg-[#E5B42E] transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[44px]"
            >
              Apply to Volunteer
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setShowProposalModal(true)}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold border border-white/35 text-white rounded-lg hover:bg-white/10 transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[44px]"
            >
              Propose a Session
            </button>
            <button
              type="button"
              onClick={() => navigate('/communities#circle-proposals')}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#F4C542] hover:underline underline-offset-4 whitespace-nowrap shrink-0 cursor-pointer min-h-[44px] px-1"
            >
              <Hand className="w-4 h-4" />
              Vote on mini-circles
            </button>
          </div>
        </div>
      </section>

      {/* Unified list of all available opportunities */}
      <section className="bg-white border-b border-[#E6E1F0]">
        <div className="max-w-7xl mx-auto px-6 lg:px-8 py-14 lg:py-18">
          <Reveal>
            {programs.length === 0 ? (
              <div className="border border-[#E6E1F0] rounded-2xl bg-[#F5F3FA]/60 px-6 py-14 text-center">
                <h2 className="text-xl font-bold text-[#30245D]">
                  No activities listed right now
                </h2>
                <p className="mt-2 text-sm text-[#5C5470] max-w-md mx-auto">
                  Check back soon, or reach out to volunteer or propose an activity.
                </p>
                <div className="mt-6 flex flex-wrap justify-center gap-3">
                  <button
                    type="button"
                    onClick={() => navigate('/contact?type=Education+volunteering')}
                    className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-bold bg-[#F4C542] text-[#201B2B] rounded-lg hover:bg-[#E5B42E] transition-colors cursor-pointer min-h-[44px]"
                  >
                    Apply to Volunteer
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowProposalModal(true)}
                    className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold border border-[#30245D] text-[#30245D] rounded-lg hover:bg-[#30245D] hover:text-white transition-colors cursor-pointer min-h-[44px]"
                  >
                    Propose a Session
                  </button>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-7">
                {programs.map((item) => {
                  const comm = findCommunity(item.relatedCommunityId);
                  const saved = isSaved('program', item.id);
                  const meta = [item.format, item.scheduleLabel].filter(Boolean).join(' · ');

                  return (
                    <article
                      id={`prog-${item.id}`}
                      key={item.id}
                      className="border border-[#E6E1F0] rounded-2xl overflow-hidden flex flex-col bg-white card-lift group"
                    >
                      {item.imageUrl ? (
                        <div className="relative aspect-[16/9] w-full overflow-hidden bg-[#F5F3FA]">
                          <SafeImage
                            src={item.imageUrl}
                            alt={item.title}
                            className="w-full h-full group-hover:scale-105 transition-transform duration-500"
                          />
                          <div
                            aria-hidden="true"
                            className="absolute inset-0 bg-gradient-to-t from-[#201B2B]/45 via-transparent to-transparent"
                          />
                          <button
                            type="button"
                            onClick={() =>
                              onToggleSave({
                                kind: 'program',
                                id: item.id,
                                title: item.title,
                                subtitle: meta || item.format,
                                target: `/education#prog-${item.id}`,
                              })
                            }
                            aria-label={saved ? 'Remove bookmark' : 'Bookmark activity'}
                            className={`absolute top-3.5 right-3.5 w-9 h-9 rounded-full backdrop-blur-xs flex items-center justify-center transition-colors cursor-pointer ${
                              saved
                                ? 'bg-[#F4C542] text-[#201B2B]'
                                : 'bg-black/35 text-white hover:bg-black/55'
                            }`}
                          >
                            <Bookmark
                              className="w-4 h-4"
                              fill={saved ? 'currentColor' : 'none'}
                            />
                          </button>
                        </div>
                      ) : null}

                      <div className="p-6 flex flex-col flex-1">
                        <div className="flex items-start justify-between gap-3">
                          <p className="text-xs font-medium text-[#5C5470]">
                            {meta || item.format}
                          </p>
                          {!item.imageUrl ? (
                            <button
                              type="button"
                              onClick={() =>
                                onToggleSave({
                                  kind: 'program',
                                  id: item.id,
                                  title: item.title,
                                  subtitle: meta || item.format,
                                  target: `/education#prog-${item.id}`,
                                })
                              }
                              aria-label={saved ? 'Remove bookmark' : 'Bookmark activity'}
                              className={`shrink-0 p-1.5 rounded-full transition-colors cursor-pointer ${
                                saved
                                  ? 'bg-[#F4C542] text-[#201B2B]'
                                  : 'text-[#5C5470] hover:bg-[#F5F3FA]'
                              }`}
                            >
                              <Bookmark
                                className="w-4 h-4"
                                fill={saved ? 'currentColor' : 'none'}
                              />
                            </button>
                          ) : null}
                        </div>

                        <h2 className="mt-2 text-lg sm:text-xl font-bold text-[#30245D] leading-snug">
                          {item.title}
                        </h2>
                        <p className="mt-2.5 text-sm text-[#5C5470] leading-relaxed flex-1">
                          {item.summary || item.description}
                        </p>

                        <div className="mt-5 pt-4 border-t border-[#F5F3FA] flex flex-wrap items-center justify-between gap-3">
                          <button
                            type="button"
                            onClick={() => setSelectedProgram(item)}
                            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#30245D] hover:underline underline-offset-4 cursor-pointer"
                          >
                            View details & participate
                            <ArrowRight className="w-4 h-4" />
                          </button>
                          {comm ? (
                            <button
                              type="button"
                              onClick={() => navigate(`/communities/${comm.slug}`)}
                              className="text-xs text-[#5C5470] hover:text-[#30245D] underline underline-offset-4 cursor-pointer"
                            >
                              {comm.name}
                            </button>
                          ) : null}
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

      {/* Lightweight next steps */}
      <section className="bg-[#F5F3FA]">
        <div className="max-w-7xl mx-auto px-6 lg:px-8 py-12 lg:py-14 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="max-w-xl">
            <h2 className="text-2xl font-bold text-[#30245D]">
              Want to contribute or stay connected?
            </h2>
            <p className="mt-2 text-sm sm:text-base text-[#5C5470] leading-relaxed">
              Volunteer your time, share a skill in a short session, or join our communities to keep conversations going between activities.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => navigate('/contact?type=Education+volunteering')}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-bold bg-[#30245D] text-white rounded-lg hover:bg-[#241A47] transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[44px]"
            >
              Apply to Volunteer
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => navigate('/communities')}
              className="inline-flex items-center gap-1.5 px-5 py-2.5 text-sm font-semibold border border-[#30245D] text-[#30245D] rounded-lg hover:bg-[#30245D] hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[44px]"
            >
              Explore Communities
            </button>
          </div>
        </div>
      </section>

      {/* Program detail modal */}
      {selectedProgram ? (
        <div
          className="fixed inset-0 z-50 bg-[#201B2B]/55 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="prog-modal-title"
          onClick={() => setSelectedProgram(null)}
        >
          <div
            className="bg-white border border-[#E6E1F0] rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 sm:p-8"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 pb-4 border-b border-[#E6E1F0]">
              <div>
                <p className="text-xs text-[#5C5470]">
                  {[selectedProgram.format, selectedProgram.scheduleLabel].filter(Boolean).join(' · ')}
                </p>
                <h2 id="prog-modal-title" className="mt-1 text-2xl font-bold text-[#30245D]">
                  {selectedProgram.title}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setSelectedProgram(null)}
                aria-label="Close details"
                className="p-2 rounded-lg text-[#5C5470] hover:bg-[#F5F3FA] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="mt-5 space-y-4 text-sm text-[#201B2B]/90 leading-relaxed">
              <p>{selectedProgram.description}</p>
              <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 py-4 border-t border-b border-[#E6E1F0] text-sm">
                <div>
                  <dt className="text-xs text-[#5C5470]">Speaker / Organiser</dt>
                  <dd className="font-medium text-[#30245D] mt-0.5">
                    {selectedProgram.speakerOrOrganiser || 'To be announced'}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-[#5C5470]">Schedule</dt>
                  <dd className="font-medium text-[#30245D] mt-0.5">
                    {selectedProgram.scheduleLabel || 'To be announced'}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-[#5C5470]">Venue / Format Details</dt>
                  <dd className="font-medium text-[#30245D] mt-0.5">
                    {selectedProgram.venueOrDetails || 'Shared upon confirmation'}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-[#5C5470]">Intended Audience</dt>
                  <dd className="font-medium text-[#30245D] mt-0.5">
                    {selectedProgram.audience || 'Open to learners'}
                  </dd>
                </div>
              </dl>

              {selectedProgram.postSessionUpdates ? (
                <div className="bg-[#F5F3FA] rounded-lg p-4">
                  <p className="text-xs font-semibold text-[#30245D] mb-1">Updates</p>
                  <p className="text-sm text-[#5C5470]">{selectedProgram.postSessionUpdates}</p>
                </div>
              ) : null}

              <div className="pt-4">
                <h3 className="text-lg font-bold text-[#30245D] mb-4">
                  Enquire to Participate
                </h3>
                <EnquiryForm
                  compact
                  defaultType={
                    selectedProgram.kind === 'volunteering'
                      ? 'Education volunteering'
                      : selectedProgram.kind === 'knowledge'
                        ? 'Knowledge-sharing contribution'
                        : 'Educational session'
                  }
                  defaultSubject={`Enquiry: ${selectedProgram.title}`}
                  relatedType="program"
                  relatedId={selectedProgram.id}
                  relatedTitle={selectedProgram.title}
                  submitLabel="Send Participation Enquiry"
                />
              </div>
            </div>
          </div>
        </div>
      ) : null}

      {/* Proposal Modal */}
      {showProposalModal ? (
        <div
          className="fixed inset-0 z-50 bg-[#201B2B]/55 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="proposal-modal-title"
          onClick={() => setShowProposalModal(false)}
        >
          <div
            className="bg-white border border-[#E6E1F0] rounded-xl max-w-xl w-full max-h-[90vh] overflow-y-auto p-6 sm:p-8"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 pb-4 border-b border-[#E6E1F0] mb-5">
              <div>
                <h2 id="proposal-modal-title" className="text-2xl font-bold text-[#30245D]">
                  Propose a Session
                </h2>
                <p className="text-sm text-[#5C5470] mt-1">
                  Share what you would like to teach, demonstrate, or discuss with the SUNFLOWR community.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowProposalModal(false)}
                aria-label="Close modal"
                className="p-2 rounded-lg text-[#5C5470] hover:bg-[#F5F3FA] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <EnquiryForm
              compact
              defaultType="Knowledge-sharing contribution"
              defaultSubject="Knowledge-sharing proposal"
              submitLabel="Submit Proposal"
            />
          </div>
        </div>
      ) : null}
    </div>
  );
}
