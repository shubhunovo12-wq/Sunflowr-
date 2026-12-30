import { useState } from 'react';
import {
  ArrowRight,
  Building2,
  GraduationCap,
  HeartHandshake,
  PenLine,
  Users,
} from 'lucide-react';
import { useRouter } from '../lib/router';
import type { ArticleCategory } from '../types/sunflowr';
import { QuickActionModal } from './QuickActionModal';
import type { QuickFormMode } from './QuickActionForm';

type AudienceKey = 'ngo' | 'volunteer' | 'corporate' | 'institution';

interface AudienceConfig {
  id: AudienceKey;
  tabLabel: string;
  title: string;
  summary: string;
  points: string[];
  actionLabel: string;
  actionMode: QuickFormMode;
  actionSubject: string;
  actionSubtitle: string;
  articleCategory: ArticleCategory;
  icon: typeof HeartHandshake;
}

const AUDIENCES: AudienceConfig[] = [
  {
    id: 'ngo',
    tabLabel: 'NGOs',
    title: 'Reach motivated volunteers and share your field insights.',
    summary:
      'Partner with SUNFLOWR to coordinate teaching drives, recruit thoughtful skill-based volunteers, and publish honest stories from your work — without heavy portals.',
    points: [
      'Share specific teaching, mentoring, or content volunteering needs',
      'Co-host open educational discussions and community awareness sessions',
      'Publish impact reflections and lessons in our Writers & Articles hub',
    ],
    actionLabel: 'Partner as an NGO',
    actionMode: 'partnership',
    actionSubject: 'NGO Collaboration Enquiry',
    actionSubtitle: 'Share your NGO name, contact person, and how we can collaborate.',
    articleCategory: 'NGOs & Impact',
    icon: HeartHandshake,
  },
  {
    id: 'volunteer',
    tabLabel: 'Volunteers',
    title: 'Contribute your time, craft, or curiosity in ways that fit.',
    summary:
      'No mandatory account or lengthy applications. Pick a concrete way to help — from mentoring students and reading circles to writing educational guides.',
    points: [
      'Flexible micro-volunteering: teaching support, mentoring, and career talks',
      'Join WhatsApp community circles to stay connected with peers and hosts',
      'Write about your volunteering experience to guide future contributors',
    ],
    actionLabel: 'Volunteer with Us',
    actionMode: 'volunteer',
    actionSubject: 'Education Volunteering Interest',
    actionSubtitle: 'Takes under a minute — just your name, contact detail, and interest area.',
    articleCategory: 'Volunteering',
    icon: Users,
  },
  {
    id: 'corporate',
    tabLabel: 'Corporate & CSR',
    title: 'Turn employee volunteering and CSR goals into real learning.',
    summary:
      'Connect your teams with grassroots education needs, student career conversations, and structured skill-sharing sessions with clear, human outcomes.',
    points: [
      'Curated employee career-guidance tables and skill-sharing sessions',
      'Direct collaboration with NGOs, schools, and youth communities',
      'Document shared CSR initiatives and employee learnings in public articles',
    ],
    actionLabel: 'Explore CSR Partnership',
    actionMode: 'partnership',
    actionSubject: 'Corporate / CSR Collaboration Enquiry',
    actionSubtitle: 'Tell us briefly about your team or CSR focus — we will reply directly.',
    articleCategory: 'Corporate & CSR',
    icon: Building2,
  },
  {
    id: 'institution',
    tabLabel: 'Educational Institutions',
    title: 'Bring real-world voices and peer circles to your campus.',
    summary:
      'Built for schools, colleges, faculty coordinators, and student clubs looking to host meaningful discussions, volunteering drives, and student writing.',
    points: [
      'Invite mentors and practitioners for calm career and life-skills sessions',
      'Connect student clubs and NSS/volunteering units with partner NGOs',
      'Give students and educators a platform to publish articles and reflections',
    ],
    actionLabel: 'Connect Your Institution',
    actionMode: 'partnership',
    actionSubject: 'Educational Institution / Campus Enquiry',
    actionSubtitle: 'Share your school, college, or club name and what you would like to host.',
    articleCategory: 'Educational Institutions',
    icon: GraduationCap,
  },
];

export function AudiencePathwaysSection() {
  const { navigate } = useRouter();
  const [activeId, setActiveId] = useState<AudienceKey>('ngo');
  const [modalOpen, setModalOpen] = useState(false);

  const active = AUDIENCES.find((a) => a.id === activeId) || AUDIENCES[0];
  const ActiveIcon = active.icon;

  return (
    <section className="bg-[#F5F3FA] border-b border-[#E6E1F0]">
      <div className="max-w-7xl mx-auto px-6 lg:px-8 py-14 lg:py-18">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 mb-8">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-wide text-[#5C5470] mb-1.5">
              Built for Everyone Creating Change
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#30245D] leading-tight text-balance">
              Simple ways to participate — whoever you are.
            </h2>
          </div>

          <div
            role="tablist"
            aria-label="Choose your role"
            className="flex flex-wrap items-center gap-1.5 p-1.5 rounded-xl bg-white border border-[#E6E1F0]"
          >
            {AUDIENCES.map((aud) => {
              const isSelected = aud.id === activeId;
              return (
                <button
                  key={aud.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setActiveId(aud.id)}
                  className={`px-3.5 py-2 rounded-lg text-xs sm:text-sm font-bold whitespace-nowrap transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-[#30245D] text-white'
                      : 'text-[#5C5470] hover:text-[#30245D] hover:bg-[#F5F3FA]'
                  }`}
                >
                  {aud.tabLabel}
                </button>
              );
            })}
          </div>
        </div>

        <div className="bg-white border border-[#E6E1F0] rounded-2xl p-6 sm:p-8 lg:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-4">
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#30245D]">
              <ActiveIcon className="w-4 h-4 text-[#30245D]" />
              <span>For {active.tabLabel}</span>
            </div>
            <h3 className="text-2xl sm:text-[28px] font-extrabold text-[#30245D] leading-[1.18] tracking-tight">
              {active.title}
            </h3>
            <p className="text-sm sm:text-base text-[#5C5470] leading-relaxed max-w-xl">
              {active.summary}
            </p>
            <div className="pt-2 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => setModalOpen(true)}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-bold bg-[#F4C542] text-[#201B2B] rounded-xl hover:bg-[#E5B42E] transition-colors cursor-pointer min-h-[44px]"
              >
                {active.actionLabel}
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() =>
                  navigate(`/articles?submit=1&category=${encodeURIComponent(active.articleCategory)}`)
                }
                className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold border border-[#E6E1F0] text-[#30245D] rounded-xl hover:bg-[#F5F3FA] transition-colors cursor-pointer min-h-[44px]"
              >
                <PenLine className="w-4 h-4" />
                Write an article
              </button>
            </div>
          </div>

          <div className="lg:col-span-5 lg:border-l lg:border-[#E6E1F0] lg:pl-8 space-y-4">
            <p className="text-xs font-semibold text-[#5C5470]">How we work together</p>
            <ol className="space-y-3.5">
              {active.points.map((pt, idx) => (
                <li key={pt} className="flex items-start gap-3">
                  <span className="text-xs font-bold text-[#30245D] tabular-nums pt-0.5 shrink-0">
                    0{idx + 1}
                  </span>
                  <span className="text-sm text-[#201B2B]/85 leading-relaxed">{pt}</span>
                </li>
              ))}
            </ol>
            <div className="pt-3 border-t border-[#F5F3FA]">
              <button
                type="button"
                onClick={() =>
                  navigate(`/articles?category=${encodeURIComponent(active.articleCategory)}`)
                }
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#30245D] hover:underline underline-offset-4 cursor-pointer"
              >
                Read {active.articleCategory} articles
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </div>

      <QuickActionModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={active.actionLabel}
        subtitle={active.actionSubtitle}
        mode={active.actionMode}
        defaultSubject={active.actionSubject}
      />
    </section>
  );
}
