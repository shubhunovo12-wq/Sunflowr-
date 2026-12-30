import { useMemo, useState } from 'react';
import { ArrowRight, Bookmark, Hand, Search, X } from 'lucide-react';
import { EnquiryForm } from '../components/EnquiryForm';
import { Reveal } from '../components/Reveal';
import { SafeImage } from '../components/SafeImage';
import { VOLUNTEERING_TABLE_ROWS } from '../data/starterContent';
import { useRouter } from '../lib/router';
import type {
  Community,
  Program,
  ProgramFormat,
  ProgramKind,
  SavedItem,
} from '../types/sunflowr';

interface EducationPageProps {
  programs: Program[];
  communities: Community[];
  isSaved: (kind: SavedItem['kind'], id: string) => boolean;
  onToggleSave: (item: Omit<SavedItem, 'key' | 'savedAt'>) => void;
}

const SECTION_TABS: { id: string; label: string; kind?: ProgramKind }[] = [
  { id: 'all', label: 'All Sections' },
  { id: 'sessions', label: 'Sessions', kind: 'session' },
  { id: 'discussions', label: 'Discussions', kind: 'discussion' },
  { id: 'knowledge', label: 'Knowledge Sharing', kind: 'knowledge' },
  { id: 'volunteering', label: 'Volunteering', kind: 'volunteering' },
  { id: 'learning', label: 'Learning Activities', kind: 'learning' },
];

export function EducationPage({
  programs,
  communities,
  isSaved,
  onToggleSave,
}: EducationPageProps) {
  const { navigate } = useRouter();
  const [activeTab, setActiveTab] = useState('all');
  const [formatFilter, setFormatFilter] = useState<'all' | ProgramFormat>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedProgram, setSelectedProgram] = useState<Program | null>(null);
  const [showProposalModal, setShowProposalModal] = useState(false);

  const filteredPrograms = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return programs.filter((p) => {
      if (formatFilter !== 'all' && p.format !== formatFilter) return false;
      if (q) {
        return (
          p.title.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          p.summary.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [programs, formatFilter, searchQuery]);

  const byKind = (kind: ProgramKind) => filteredPrograms.filter((p) => p.kind === kind);
  const findCommunity = (id: string) => communities.find((c) => c.id === id);

  const sessions = byKind('session');
  const discussions = byKind('discussion');
  const knowledgeItems = byKind('knowledge');
  const volunteeringItems = byKind('volunteering');
  const learningItems = byKind('learning');

  const showSection = (id: string) => activeTab === 'all' || activeTab === id;

  return (
    <div>
      {/* Header */}
      <section className="banner-atmosphere text-white">
        <div className="max-w-7xl mx-auto px-6 lg:px-8 py-16 lg:py-22">
          <p className="text-xs sm:text-sm font-semibold tracking-wide text-[#F4C542] mb-4">
            Learn. Discuss. Share. Participate. Contribute.
          </p>
          <h1 className="text-4xl lg:text-5xl font-extrabold text-white leading-[1.08] tracking-tight max-w-3xl">
            Education & Volunteering
          </h1>
          <p className="mt-5 text-base sm:text-lg text-white/80 leading-relaxed max-w-2xl">
            A broader space for educational participation — spanning structured learning sessions, honest open discussions, peer knowledge sharing, direct volunteering, and hands-on group activities.
          </p>

          {/* Interactive segmented filter bar */}
          <div className="mt-10 flex flex-wrap items-center gap-1.5 bg-white/10 backdrop-blur-xs p-1.5 border border-white/20 rounded-xl w-fit max-w-full">
            {SECTION_TABS.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`px-3.5 py-2 text-xs sm:text-sm font-semibold rounded-lg whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  activeTab === tab.id
                    ? 'bg-[#F4C542] text-[#201B2B]'
                    : 'text-white/85 hover:text-white hover:bg-white/10'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Search & Format Filter Bar */}
          <div className="mt-5 flex flex-col sm:flex-row sm:items-center gap-3">
            <div className="relative flex-1 max-w-sm">
              <Search className="w-4 h-4 text-white/60 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search sessions, topics, skills..."
                className="w-full pl-10 pr-9 py-2 text-sm bg-white/12 border border-white/20 rounded-xl text-white placeholder:text-white/55 outline-none focus:border-[#F4C542]"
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
            <div className="flex flex-wrap items-center gap-1.5">
              {(['all', 'Online', 'Offline', 'Hybrid', 'Ongoing'] as const).map((fmt) => (
                <button
                  key={fmt}
                  type="button"
                  onClick={() => setFormatFilter(fmt)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                    formatFilter === fmt
                      ? 'bg-white text-[#30245D]'
                      : 'bg-white/10 text-white/80 hover:bg-white/20'
                  }`}
                >
                  {fmt === 'all' ? 'All formats' : fmt}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => navigate('/communities#circle-proposals')}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-[#F4C542] hover:underline whitespace-nowrap shrink-0 cursor-pointer sm:ml-auto"
            >
              <Hand className="w-4 h-4" />
              Vote on upcoming mini-circles
            </button>
          </div>
        </div>
      </section>

      {/* A. Educational Sessions */}
      {showSection('sessions') ? (
        <section id="sessions" className="bg-white border-b border-[#E6E1F0]">
          <div className="max-w-7xl mx-auto px-6 lg:px-8 py-16 lg:py-22">
            <Reveal>
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
                <div>
                  <p className="text-xs font-medium text-[#5C5470] tabular-nums mb-1">01</p>
                  <h2 className="text-3xl font-bold text-[#30245D]">Educational Sessions</h2>
                  <p className="mt-2 text-base text-[#5C5470] max-w-2xl">
                    Organised learning sessions covering career awareness, communication, public speaking, digital literacy, leadership, entrepreneurship, and life skills.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
                {sessions.map((item) => {
                  const comm = findCommunity(item.relatedCommunityId);
                  return (
                    <article
                      id={`prog-${item.id}`}
                      key={item.id}
                      className="border border-[#E6E1F0] rounded-2xl overflow-hidden flex flex-col bg-white card-lift group"
                    >
                      {item.imageUrl ? (
                        <div className="relative aspect-[16/9] w-full overflow-hidden bg-[#F5F3FA]">
                          <SafeImage src={item.imageUrl} alt={item.title} className="w-full h-full group-hover:scale-105 transition-transform duration-500" />
                          <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-[#201B2B]/60 via-transparent to-transparent" />
                          <button
                            type="button"
                            onClick={() =>
                              onToggleSave({
                                kind: 'program',
                                id: item.id,
                                title: item.title,
                                subtitle: `${item.category} · ${item.format}`,
                                target: `/education#prog-${item.id}`,
                              })
                            }
                            aria-label={isSaved('program', item.id) ? 'Remove bookmark' : 'Bookmark activity'}
                            className={`absolute top-3.5 right-3.5 w-9 h-9 rounded-full backdrop-blur-xs flex items-center justify-center transition-colors cursor-pointer ${
                              isSaved('program', item.id)
                                ? 'bg-[#F4C542] text-[#201B2B]'
                                : 'bg-black/35 text-white hover:bg-black/55'
                            }`}
                          >
                            <Bookmark className="w-4 h-4" fill={isSaved('program', item.id) ? 'currentColor' : 'none'} />
                          </button>
                          <p className="absolute bottom-3.5 left-5 text-xs font-semibold text-[#F4C542]">
                            {item.category} · {item.format}
                          </p>
                        </div>
                      ) : null}
                      <div className="p-6 lg:p-7 flex flex-col flex-1">
                        <div className="text-xs text-[#5C5470]">
                          {item.scheduleLabel}
                        </div>
                        <h3 className="mt-2 text-xl font-bold text-[#30245D]">{item.title}</h3>
                        <p className="mt-2.5 text-sm text-[#5C5470] leading-relaxed flex-1">
                          {item.summary}
                        </p>
                        <div className="mt-5 pt-4 border-t border-[#F5F3FA] flex flex-wrap items-center justify-between gap-3">
                          <button
                            type="button"
                            onClick={() => setSelectedProgram(item)}
                            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#30245D] hover:underline underline-offset-4 cursor-pointer"
                          >
                            View details & enquire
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
            </Reveal>
          </div>
        </section>
      ) : null}

      {/* B. Discussions & Conversations */}
      {showSection('discussions') ? (
        <section id="discussions" className="bg-[#F5F3FA] border-b border-[#E6E1F0]">
          <div className="max-w-7xl mx-auto px-6 lg:px-8 py-16 lg:py-22">
            <Reveal>
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
                <div>
                  <p className="text-xs font-medium text-[#5C5470] tabular-nums mb-1">02</p>
                  <h2 className="text-3xl font-bold text-[#30245D]">Discussions & Conversations</h2>
                  <p className="mt-2 text-base text-[#5C5470] max-w-2xl">
                    Open round-tables, panels, student conversations, and debates where different viewpoints are welcomed respectfully.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => navigate('/communities/education-volunteering')}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#30245D] hover:underline underline-offset-4 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Find discussion groups
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>

              <div className="divide-y divide-[#E6E1F0] border-t border-b border-[#E6E1F0]">
                {discussions.map((disc) => (
                  <article
                    id={`prog-${disc.id}`}
                    key={disc.id}
                    className="py-7 flex flex-col lg:flex-row lg:items-center justify-between gap-6"
                  >
                    <div className="max-w-2xl">
                      <div className="text-xs text-[#5C5470] flex flex-wrap items-center gap-2">
                        <span>{disc.category}</span>
                        <span aria-hidden="true">·</span>
                        <span>{disc.format}</span>
                        <span aria-hidden="true">·</span>
                        <span>{disc.scheduleLabel}</span>
                      </div>
                      <h3 className="mt-2 text-xl font-bold text-[#30245D]">{disc.title}</h3>
                      <p className="mt-2 text-sm text-[#5C5470] leading-relaxed">{disc.summary}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setSelectedProgram(disc)}
                      className="inline-flex items-center gap-1.5 px-5 py-2.5 text-sm font-semibold border border-[#30245D] text-[#30245D] rounded-lg hover:bg-[#30245D] hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      Participation Details
                    </button>
                  </article>
                ))}
              </div>
            </Reveal>
          </div>
        </section>
      ) : null}

      {/* C. Knowledge Sharing */}
      {showSection('knowledge') ? (
        <section id="knowledge" className="bg-white border-b border-[#E6E1F0]">
          <div className="max-w-7xl mx-auto px-6 lg:px-8 py-16 lg:py-22">
            <Reveal>
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
                <div className="lg:col-span-5">
                  <p className="text-xs font-medium text-[#5C5470] tabular-nums mb-1">03</p>
                  <h2 className="text-3xl font-bold text-[#30245D]">Knowledge Sharing</h2>
                  <p className="mt-3 text-base text-[#5C5470] leading-relaxed">
                    Have a useful skill, craft, or hard-won experience? Developers, teachers, entrepreneurs, professionals, artists, and volunteers can host guest talks, demonstrations, or peer-learning sessions.
                  </p>
                  <button
                    type="button"
                    onClick={() => setShowProposalModal(true)}
                    className="mt-7 inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold bg-[#F4C542] text-[#201B2B] rounded-lg hover:bg-[#E5B42E] transition-colors cursor-pointer min-h-[44px]"
                  >
                    Propose a Knowledge Session
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>

                <div className="lg:col-span-7 space-y-6">
                  {knowledgeItems.map((item) => (
                    <article
                      key={item.id}
                      className="bg-[#F5F3FA] border border-[#E6E1F0] rounded-xl p-6"
                    >
                      <div className="text-xs text-[#5C5470]">
                        {item.category} · {item.format}
                      </div>
                      <h3 className="mt-2 text-lg font-bold text-[#30245D]">{item.title}</h3>
                      <p className="mt-2 text-sm text-[#5C5470] leading-relaxed">{item.description}</p>
                      <button
                        type="button"
                        onClick={() => setSelectedProgram(item)}
                        className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-[#30245D] hover:underline underline-offset-4 cursor-pointer"
                      >
                        Read more
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    </article>
                  ))}
                </div>
              </div>
            </Reveal>
          </div>
        </section>
      ) : null}

      {/* D. Education Volunteering */}
      {showSection('volunteering') ? (
        <section id="volunteering" className="bg-[#F5F3FA] border-b border-[#E6E1F0]">
          <div className="max-w-7xl mx-auto px-6 lg:px-8 py-16 lg:py-22">
            <Reveal>
              <p className="text-xs font-medium text-[#5C5470] tabular-nums mb-1">04</p>
              <h2 className="text-3xl font-bold text-[#30245D]">Education Volunteering</h2>
              <p className="mt-3 text-base text-[#5C5470] max-w-2xl leading-relaxed">
                Volunteering is not restricted to classroom teaching. People can contribute time, skills, knowledge, writing, creativity, and coordination.
              </p>

              <div className="mt-10 overflow-x-auto bg-white border border-[#E6E1F0] rounded-xl">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-[#E6E1F0] text-xs font-semibold text-[#5C5470]">
                      <th className="py-3.5 px-6">Activity</th>
                      <th className="py-3.5 px-6">How you contribute</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F5F3FA] text-sm">
                    {VOLUNTEERING_TABLE_ROWS.map((row) => (
                      <tr key={row.activity} className="hover:bg-[#F5F3FA]/60 transition-colors">
                        <td className="py-3.5 px-6 font-semibold text-[#30245D] whitespace-nowrap">
                          {row.activity}
                        </td>
                        <td className="py-3.5 px-6 text-[#5C5470]">{row.contribution}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {volunteeringItems.length > 0 ? (
                <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-6">
                  {volunteeringItems.map((item) => (
                    <article key={item.id} className="bg-white border border-[#E6E1F0] rounded-xl p-6">
                      <p className="text-xs text-[#5C5470]">{item.scheduleLabel}</p>
                      <h3 className="mt-1.5 text-lg font-bold text-[#30245D]">{item.title}</h3>
                      <p className="mt-2 text-sm text-[#5C5470] leading-relaxed">{item.summary}</p>
                      <button
                        type="button"
                        onClick={() => setSelectedProgram(item)}
                        className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-[#30245D] hover:underline underline-offset-4 cursor-pointer"
                      >
                        Express interest
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    </article>
                  ))}
                </div>
              ) : null}

              <div className="mt-8">
                <button
                  type="button"
                  onClick={() => navigate('/contact?type=Education+volunteering')}
                  className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold bg-[#30245D] text-white rounded-lg hover:bg-[#241A47] transition-colors cursor-pointer min-h-[44px]"
                >
                  Apply to Volunteer
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </Reveal>
          </div>
        </section>
      ) : null}

      {/* E. Learning Activities & Experiences */}
      {showSection('learning') ? (
        <section id="learning" className="bg-white">
          <div className="max-w-7xl mx-auto px-6 lg:px-8 py-16 lg:py-22">
            <Reveal>
              <p className="text-xs font-medium text-[#5C5470] tabular-nums mb-1">05</p>
              <h2 className="text-3xl font-bold text-[#30245D]">
                Learning Activities & Experiences
              </h2>
              <p className="mt-3 text-base text-[#5C5470] max-w-2xl leading-relaxed">
                Practical problem-solving challenges, teamwork exercises, reading circles, quizzes, and real-life learning experiences that make education genuinely engaging.
              </p>

              <div className="mt-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {learningItems.map((item) => (
                  <article key={item.id} className="border border-[#E6E1F0] rounded-xl p-6 flex flex-col">
                    <p className="text-xs text-[#5C5470]">{item.category} · {item.format}</p>
                    <h3 className="mt-2 text-lg font-bold text-[#30245D]">{item.title}</h3>
                    <p className="mt-2 text-sm text-[#5C5470] leading-relaxed flex-1">
                      {item.description}
                    </p>
                    <button
                      type="button"
                      onClick={() => setSelectedProgram(item)}
                      className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-[#30245D] hover:underline underline-offset-4 cursor-pointer"
                    >
                      Join or enquire
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </article>
                ))}
                <article className="bg-[#F5F3FA] border border-[#E6E1F0] rounded-xl p-6 flex flex-col justify-between">
                  <div>
                    <h3 className="text-lg font-bold text-[#30245D]">
                      Stay connected between sessions
                    </h3>
                    <p className="mt-2 text-sm text-[#5C5470] leading-relaxed">
                      Every activity connects directly to our communities so you can keep conversations going inside the right WhatsApp group.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => navigate('/communities')}
                    className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-[#30245D] hover:underline underline-offset-4 cursor-pointer"
                  >
                    Explore Communities
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </article>
              </div>
            </Reveal>
          </div>
        </section>
      ) : null}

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
                  {selectedProgram.category} · {selectedProgram.format}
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
                  <dd className="font-medium text-[#30245D] mt-0.5">{selectedProgram.speakerOrOrganiser || 'To be announced'}</dd>
                </div>
                <div>
                  <dt className="text-xs text-[#5C5470]">Schedule</dt>
                  <dd className="font-medium text-[#30245D] mt-0.5">{selectedProgram.scheduleLabel || 'To be announced'}</dd>
                </div>
                <div>
                  <dt className="text-xs text-[#5C5470]">Venue / Format Details</dt>
                  <dd className="font-medium text-[#30245D] mt-0.5">{selectedProgram.venueOrDetails || 'Shared upon confirmation'}</dd>
                </div>
                <div>
                  <dt className="text-xs text-[#5C5470]">Intended Audience</dt>
                  <dd className="font-medium text-[#30245D] mt-0.5">{selectedProgram.audience || 'Open to learners'}</dd>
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

      {/* Knowledge Proposal Modal */}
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
                  Propose a Knowledge Session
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
