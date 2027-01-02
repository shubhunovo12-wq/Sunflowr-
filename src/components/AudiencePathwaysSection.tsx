import { useState } from 'react';
import {
  ArrowRight,
  Building2,
  GraduationCap,
  HeartHandshake,
  Users,
} from 'lucide-react';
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
  icon: typeof HeartHandshake;
}

const AUDIENCES: AudienceConfig[] = [
  {
    id: 'ngo',
    tabLabel: 'NGOs',
    title: 'Reach motivated volunteers for your community work.',
    summary:
      'Partner with SUNFLOWR to coordinate teaching drives, recruit thoughtful skill-based volunteers, and host open learning sessions — without heavy portals.',
    points: [
      'Share specific teaching, mentoring, or event volunteering needs',
      'Co-host open educational discussions and community awareness sessions',
      'Connect directly with colleges, CSR teams, and local learning circles',
    ],
    actionLabel: 'Partner as an NGO',
    actionMode: 'partnership',
    actionSubject: 'NGO Collaboration Enquiry',
    actionSubtitle: 'Share your NGO name, contact person, and how we can collaborate.',
    icon: HeartHandshake,
  },
  {
    id: 'volunteer',
    tabLabel: 'Volunteers',
    title: 'Contribute your time, craft, or curiosity in ways that fit.',
    summary:
      'No mandatory account or lengthy applications. Pick a concrete way to help — from mentoring students and reading circles to supporting local events.',
    points: [
      'Flexible micro-volunteering: teaching support, mentoring, and career talks',
      'Join WhatsApp community circles to stay connected with peers and hosts',
      'Support workshops, discussions, or weekend learning drives',
    ],
    actionLabel: 'Volunteer with Us',
    actionMode: 'volunteer',
    actionSubject: 'Education Volunteering Interest',
    actionSubtitle: 'Takes under a minute — just your name, contact detail, and interest area.',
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
      'Support hands-on community learning days and youth mentorship drives',
    ],
    actionLabel: 'Explore CSR Partnership',
    actionMode: 'partnership',
    actionSubject: 'Corporate / CSR Collaboration Enquiry',
    actionSubtitle: 'Tell us briefly about your team or CSR focus — we will reply directly.',
    icon: Building2,
  },
  {
    id: 'institution',
    tabLabel: 'Educational Institutions',
    title: 'Bring real-world voices and peer circles to your campus.',
    summary:
      'Built for schools, colleges, faculty coordinators, and student clubs looking to host meaningful discussions, mentorship, and volunteering drives.',
    points: [
      'Invite mentors and practitioners for calm career and life-skills sessions',
      'Connect student clubs and NSS/volunteering units with partner NGOs',
      'Build ongoing learning partnerships with volunteers and community groups',
    ],
    actionLabel: 'Connect Your Institution',
    actionMode: 'partnership',
    actionSubject: 'Educational Institution / Campus Enquiry',
    actionSubtitle: 'Share your school, college, or club name and what you would like to host.',
    icon: GraduationCap,
  },
];

export function AudiencePathwaysSection() {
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
            <div className="pt-2">
              <button
                type="button"
                onClick={() => setModalOpen(true)}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-bold bg-[#F4C542] text-[#201B2B] rounded-xl hover:bg-[#E5B42E] transition-colors cursor-pointer min-h-[44px]"
              >
                {active.actionLabel}
                <ArrowRight className="w-4 h-4" />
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
