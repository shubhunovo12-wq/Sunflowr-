import { useEffect, useState } from 'react';
import { ArrowRight, ArrowUpRight, PenLine } from 'lucide-react';
import { QuickActionForm, type QuickFormMode } from '../components/QuickActionForm';
import { useRouter } from '../lib/router';
import {
  isValidEmail,
  isValidSafeUrl,
  type SiteSettings,
} from '../types/sunflowr';

interface ContactPageProps {
  settings: SiteSettings;
  defaultTypeParam?: string;
}

const CONTACT_TABS: { mode: QuickFormMode; label: string; blurb: string }[] = [
  { mode: 'enquiry', label: 'General Enquiry', blurb: 'Ask a question or share an idea — takes under a minute.' },
  { mode: 'volunteer', label: 'Volunteer', blurb: 'Share your name, contact detail, and how you want to help.' },
  { mode: 'partnership', label: 'Partnership', blurb: 'For NGOs, corporate CSR teams, college clubs, and educational institutions.' },
];

function mapParamToMode(param?: string): QuickFormMode {
  if (!param) return 'enquiry';
  const lower = param.toLowerCase();
  if (lower.includes('volunteer') || lower.includes('knowledge')) return 'volunteer';
  if (lower.includes('collaboration') || lower.includes('partner')) return 'partnership';
  if (lower.includes('event')) return 'event';
  if (lower.includes('community') || lower.includes('whatsapp')) return 'community';
  return 'enquiry';
}

export function ContactPage({ settings, defaultTypeParam }: ContactPageProps) {
  const { navigate } = useRouter();
  const [mode, setMode] = useState<QuickFormMode>(() => {
    const mapped = mapParamToMode(defaultTypeParam);
    return mapped === 'volunteer' || mapped === 'partnership' ? mapped : 'enquiry';
  });

  useEffect(() => {
    const mapped = mapParamToMode(defaultTypeParam);
    if (mapped === 'volunteer' || mapped === 'partnership' || mapped === 'enquiry') {
      setMode(mapped);
    }
  }, [defaultTypeParam]);

  const activeTab = CONTACT_TABS.find((t) => t.mode === mode) || CONTACT_TABS[0];

  return (
    <div>
      <section className="banner-atmosphere text-white">
        <div className="max-w-7xl mx-auto px-6 lg:px-8 py-14 lg:py-18">
          <p className="text-xs sm:text-sm font-semibold tracking-wide text-[#F4C542] mb-3">
            No Account Required
          </p>
          <h1 className="text-4xl lg:text-5xl font-extrabold text-white leading-[1.08] tracking-tight">
            Contact Us
          </h1>
          <p className="mt-4 text-base text-white/80 leading-relaxed max-w-xl">
            Short, simple forms for enquiries, volunteering, or collaborating with SUNFLOWR.
          </p>
        </div>
      </section>

      <section className="bg-white">
        <div className="max-w-7xl mx-auto px-6 lg:px-8 py-14 lg:py-18">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
            <div className="lg:col-span-7 max-w-xl">
              <div className="inline-flex flex-wrap items-center p-1 rounded-xl bg-[#F5F3FA] border border-[#E6E1F0] mb-6 gap-1">
                {CONTACT_TABS.map((t) => (
                  <button
                    key={t.mode}
                    type="button"
                    onClick={() => setMode(t.mode)}
                    className={`px-4 py-2 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                      mode === t.mode
                        ? 'bg-[#30245D] text-white'
                        : 'text-[#5C5470] hover:text-[#30245D]'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>

              <h2 className="text-2xl font-bold text-[#30245D] mb-1.5">{activeTab.label}</h2>
              <p className="text-sm text-[#5C5470] mb-6">{activeTab.blurb}</p>

              <QuickActionForm key={mode} mode={mode} />
            </div>

            <aside className="lg:col-span-5 space-y-6">
              <div className="bg-[#F5F3FA] border border-[#E6E1F0] rounded-xl p-7">
                <h2 className="text-lg font-bold text-[#30245D] mb-4">Official Channels</h2>
                <dl className="space-y-4 text-sm">
                  <div className="pb-3 border-b border-[#E6E1F0]">
                    <dt className="text-xs text-[#5C5470]">Platform</dt>
                    <dd className="mt-1 font-semibold text-[#30245D]">
                      {settings.platformName} — {settings.tagline}
                    </dd>
                  </div>
                  <div className="pb-3 border-b border-[#E6E1F0]">
                    <dt className="text-xs text-[#5C5470]">Email</dt>
                    <dd className="mt-1 text-[#201B2B]/90">
                      {settings.contactEmail && isValidEmail(settings.contactEmail) ? (
                        <a
                          href={`mailto:${settings.contactEmail.trim()}`}
                          className="font-medium text-[#30245D] underline underline-offset-4"
                        >
                          {settings.contactEmail.trim()}
                        </a>
                      ) : (
                        'Use the short form — our team will reply directly.'
                      )}
                    </dd>
                  </div>
                  <div className={settings.locationLabel && !/^Independent Community Platform(\s*·\s*India)?$/i.test(settings.locationLabel.trim()) ? 'pb-3 border-b border-[#E6E1F0]' : ''}>
                    <dt className="text-xs text-[#5C5470]">WhatsApp Contact</dt>
                    <dd className="mt-1 text-[#201B2B]/90">
                      {settings.whatsappContact || 'Shared directly after reviewing your request.'}
                    </dd>
                  </div>
                  {settings.locationLabel &&
                  !/^Independent Community Platform(\s*·\s*India)?$/i.test(settings.locationLabel.trim()) ? (
                    <div>
                      <dt className="text-xs text-[#5C5470]">Presence</dt>
                      <dd className="mt-1 text-[#201B2B]/90">{settings.locationLabel}</dd>
                    </div>
                  ) : null}
                </dl>

                {(settings.instagramUrl || settings.linkedinUrl || settings.youtubeUrl) ? (
                  <div className="mt-6 pt-5 border-t border-[#E6E1F0] flex flex-wrap gap-4 text-sm font-medium text-[#30245D]">
                    {settings.instagramUrl && isValidSafeUrl(settings.instagramUrl) ? (
                      <a href={settings.instagramUrl} target="_blank" rel="noreferrer noopener" className="inline-flex items-center gap-1 hover:underline underline-offset-4">
                        Instagram <ArrowUpRight className="w-3.5 h-3.5" />
                      </a>
                    ) : null}
                    {settings.linkedinUrl && isValidSafeUrl(settings.linkedinUrl) ? (
                      <a href={settings.linkedinUrl} target="_blank" rel="noreferrer noopener" className="inline-flex items-center gap-1 hover:underline underline-offset-4">
                        LinkedIn <ArrowUpRight className="w-3.5 h-3.5" />
                      </a>
                    ) : null}
                    {settings.youtubeUrl && isValidSafeUrl(settings.youtubeUrl) ? (
                      <a href={settings.youtubeUrl} target="_blank" rel="noreferrer noopener" className="inline-flex items-center gap-1 hover:underline underline-offset-4">
                        YouTube <ArrowUpRight className="w-3.5 h-3.5" />
                      </a>
                    ) : null}
                  </div>
                ) : null}
              </div>
              <div className="bg-white border border-[#E6E1F0] rounded-xl p-6 space-y-3">
                <h2 className="text-base font-bold text-[#30245D]">Quick Guide by Role</h2>
                <ul className="space-y-2.5 text-xs text-[#5C5470] leading-relaxed">
                  <li>
                    <strong className="text-[#30245D]">NGOs:</strong> Use Partnership to share volunteer needs, co-host sessions, or feature your work.
                  </li>
                  <li>
                    <strong className="text-[#30245D]">Volunteers:</strong> Use Volunteer to contribute time, mentoring, teaching, or writing skills.
                  </li>
                  <li>
                    <strong className="text-[#30245D]">Corporate & CSR:</strong> Use Partnership for employee volunteering and campus mentoring programs.
                  </li>
                  <li>
                    <strong className="text-[#30245D]">Educational Institutions:</strong> Use Partnership for workshops, student clubs, and guest talks.
                  </li>
                </ul>
                <button
                  type="button"
                  onClick={() => navigate('/articles?submit=1')}
                  className="mt-2 pt-3 border-t border-[#F5F3FA] w-full flex items-center justify-between text-xs font-bold text-[#30245D] hover:underline cursor-pointer"
                >
                  <span className="inline-flex items-center gap-1.5">
                    <PenLine className="w-3.5 h-3.5" />
                    Want to publish a story? Send Your Article
                  </span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </aside>
          </div>
        </div>
      </section>
    </div>
  );
}
