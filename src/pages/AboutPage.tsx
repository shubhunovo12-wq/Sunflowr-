import { ArrowRight } from 'lucide-react';
import { Reveal } from '../components/Reveal';
import { SafeImage } from '../components/SafeImage';
import { MEDIA_ASSETS } from '../data/starterContent';
import { useRouter } from '../lib/router';
import type { SitePageContent } from '../types/sunflowr';

const CORE_VALUES = [
  { index: '01', title: 'Education for everyone', text: 'Learning opportunities should reach curious minds regardless of background.' },
  { index: '02', title: 'Collaboration', text: 'Progress multiplies when learners, mentors, and volunteers work side by side.' },
  { index: '03', title: 'Knowledge sharing', text: 'Practical lessons become more valuable when passed freely to others.' },
  { index: '04', title: 'Equal opportunities', text: 'Every participant deserves a welcoming space to ask questions and grow.' },
  { index: '05', title: 'Community participation', text: 'Real change grows through active engagement rather than passive observation.' },
  { index: '06', title: 'Respect and inclusion', text: 'Thoughtful disagreement and kindness belong at the center of every conversation.' },
  { index: '07', title: 'Responsible contribution', text: 'We value dependable, grounded effort over performative gestures.' },
  { index: '08', title: 'Continuous learning', text: 'Nobody has all the answers — everyone stays open to learning something new.' },
];

const PARTICIPATION_WAYS = [
  { title: 'Attend sessions', desc: 'Join structured learning conversations covering real-life skills, careers, and digital literacy.', path: '/education#sessions' },
  { title: 'Join discussions', desc: 'Bring your perspective to open round-tables on education, work, and society.', path: '/education#discussions' },
  { title: 'Share knowledge', desc: 'Propose a guest talk, skill demonstration, or short peer-learning session.', path: '/education#knowledge' },
  { title: 'Volunteer', desc: 'Support students through teaching, mentoring, reading, content creation, or event coordination.', path: '/education#volunteering' },
  { title: 'Join communities', desc: 'Stay connected through focused WhatsApp groups inside Education, Chess, Reading, and Youth communities.', path: '/communities' },
  { title: 'Participate in events', desc: 'Take part in online conversations, local meetups, and community learning days.', path: '/events' },
];

export function AboutPage({ aboutContent }: { aboutContent: SitePageContent }) {
  const { navigate } = useRouter();

  return (
    <div>
      {/* Header */}
      <section className="banner-atmosphere text-white">
        <div className="max-w-7xl mx-auto px-6 lg:px-8 py-16 lg:py-22">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-center">
              <p className="text-xs sm:text-sm font-semibold tracking-wide text-[#F4C542] mb-4">
                About SUNFLOWR
              </p>
              <h1 className="text-4xl lg:text-5xl font-extrabold text-white leading-[1.08] tracking-tight">
                {aboutContent.heroTitle}
              </h1>
              <p className="mt-6 text-base sm:text-lg text-white/80 leading-relaxed max-w-xl">
                {aboutContent.heroSubtitle}
              </p>
            </div>
            <div className="lg:col-span-6 flex">
              <div className="w-full rounded-2xl overflow-hidden shadow-2xl shadow-black/30 ring-1 ring-white/15 min-h-[280px] lg:min-h-[380px]">
                <SafeImage
                  src={aboutContent.heroImageUrl || MEDIA_ASSETS.about}
                  alt="Educators and volunteers sitting together in a sunlit courtyard discussion circle"
                  className="w-full h-full"
                  priority
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Our Story */}
      <section className="bg-white border-b border-[#E6E1F0]">
        <div className="max-w-7xl mx-auto px-6 lg:px-8 py-16 lg:py-24">
          <Reveal>
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14">
              <div className="lg:col-span-4">
                <h2 className="text-3xl font-bold text-[#30245D]">
                  {aboutContent.introHeading}
                </h2>
              </div>
              <div className="lg:col-span-8 space-y-6">
                <p className="text-base sm:text-lg text-[#201B2B]/85 leading-relaxed max-w-2xl">
                  {aboutContent.introBody}
                </p>
                {aboutContent.whoWeAreImageUrl ? (
                  <div className="rounded-2xl overflow-hidden border border-[#E6E1F0] bg-[#F5F3FA] aspect-[16/9] max-w-2xl">
                    <SafeImage
                      src={aboutContent.whoWeAreImageUrl}
                      alt="SUNFLOWR community story"
                      className="w-full h-full"
                    />
                  </div>
                ) : null}
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Mission & Vision */}
      <section className="bg-[#30245D] text-white">
        <div className="max-w-7xl mx-auto px-6 lg:px-8 py-16 lg:py-20">
          <Reveal>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-10 lg:gap-16">
              <div className="pt-4 border-t border-[#F4C542]">
                <p className="text-xs font-semibold tracking-wide text-[#F4C542] mb-3">
                  Our Mission
                </p>
                <p className="text-xl sm:text-2xl font-semibold text-white leading-snug">
                  {aboutContent.missionText}
                </p>
              </div>
              <div className="pt-4 border-t border-white/30">
                <p className="text-xs font-semibold tracking-wide text-white/80 mb-3">
                  Our Vision
                </p>
                <p className="text-xl sm:text-2xl font-semibold text-white leading-snug">
                  {aboutContent.visionText}
                </p>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Values */}
      <section className="bg-[#F5F3FA] border-b border-[#E6E1F0]">
        <div className="max-w-7xl mx-auto px-6 lg:px-8 py-16 lg:py-24">
          <Reveal>
            <h2 className="text-3xl font-bold text-[#30245D] mb-10">Our Values</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 border-t border-[#E6E1F0]">
              {CORE_VALUES.map((val) => (
                <div
                  key={val.index}
                  className="py-7 sm:pr-8 border-b border-[#E6E1F0]"
                >
                  <span className="text-xs font-medium text-[#5C5470] tabular-nums">
                    {val.index}
                  </span>
                  <h3 className="mt-2 text-lg font-bold text-[#30245D]">{val.title}</h3>
                  <p className="mt-2 text-sm text-[#5C5470] leading-relaxed">{val.text}</p>
                </div>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      {/* Why Education */}
      <section className="bg-white border-b border-[#E6E1F0]">
        <div className="max-w-7xl mx-auto px-6 lg:px-8 py-16 lg:py-24">
          <Reveal>
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14">
              <div className="lg:col-span-4">
                <h2 className="text-3xl font-bold text-[#30245D]">
                  {aboutContent.secondaryHeading}
                </h2>
              </div>
              <div className="lg:col-span-8">
                <p className="text-base sm:text-lg text-[#201B2B]/85 leading-relaxed max-w-2xl">
                  {aboutContent.secondaryBody}
                </p>
                <div className="mt-8 grid grid-cols-2 sm:grid-cols-4 gap-6 pt-6 border-t border-[#E6E1F0]">
                  <div>
                    <p className="font-bold text-[#30245D]">Education</p>
                    <p className="text-xs text-[#5C5470] mt-1">Learning, sessions & knowledge</p>
                  </div>
                  <div>
                    <p className="font-bold text-[#30245D]">Contribution</p>
                    <p className="text-xs text-[#5C5470] mt-1">Volunteering & social impact</p>
                  </div>
                  <div>
                    <p className="font-bold text-[#30245D]">Community</p>
                    <p className="text-xs text-[#5C5470] mt-1">Connections & WhatsApp groups</p>
                  </div>
                  <div>
                    <p className="font-bold text-[#30245D]">Participation</p>
                    <p className="text-xs text-[#5C5470] mt-1">Events & shared experiences</p>
                  </div>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* How People Can Participate */}
      <section className="bg-[#F5F3FA]">
        <div className="max-w-7xl mx-auto px-6 lg:px-8 py-16 lg:py-24">
          <Reveal>
            <h2 className="text-3xl font-bold text-[#30245D] mb-10">
              How People Can Participate
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {PARTICIPATION_WAYS.map((way) => (
                <button
                  key={way.title}
                  type="button"
                  onClick={() => navigate(way.path)}
                  className="text-left bg-white border border-[#E6E1F0] rounded-2xl p-6 card-lift cursor-pointer group flex flex-col"
                >
                  <h3 className="text-lg font-bold text-[#30245D] flex items-center justify-between gap-2">
                    <span>{way.title}</span>
                    <span className="w-8 h-8 rounded-full bg-[#F5F3FA] flex items-center justify-center group-hover:bg-[#F4C542] transition-colors shrink-0">
                      <ArrowRight className="w-4 h-4 text-[#30245D]" />
                    </span>
                  </h3>
                  <p className="mt-2.5 text-sm text-[#5C5470] leading-relaxed flex-1">
                    {way.desc}
                  </p>
                </button>
              ))}
            </div>
          </Reveal>
        </div>
      </section>
    </div>
  );
}
