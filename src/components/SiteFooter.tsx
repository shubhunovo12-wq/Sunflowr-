import { ArrowUpRight } from 'lucide-react';
import { useRouter } from '../lib/router';
import { isValidEmail, isValidSafeUrl, type SiteSettings } from '../types/sunflowr';
import { BrandMark } from './BrandMark';
import { NewsletterBar } from './NewsletterBar';

interface SiteFooterProps {
  settings: SiteSettings;
}

export function SiteFooter({ settings }: SiteFooterProps) {
  const { route, navigate } = useRouter();
  const isPrashna = route.path === '/prashna' || route.path.startsWith('/prashna/');

  const hasSocial =
    (settings.instagramUrl && isValidSafeUrl(settings.instagramUrl)) ||
    (settings.linkedinUrl && isValidSafeUrl(settings.linkedinUrl)) ||
    (settings.youtubeUrl && isValidSafeUrl(settings.youtubeUrl));

  const linkHover = isPrashna ? 'hover:text-[#E36A47]' : 'hover:text-[#F4C542]';

  return (
    <footer
      className={
        isPrashna
          ? 'bg-[#111111] text-[#F4F1EA] border-t border-[#F4F1EA]/15'
          : 'bg-[#30245D] text-white border-t border-[#44357A]'
      }
    >
      <div className="max-w-6xl mx-auto px-6 lg:px-8 py-14 lg:py-20">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-12 lg:gap-16">
          <div className="md:col-span-7">
            <button
              type="button"
              onClick={() => navigate('/')}
              className={`inline-flex items-center gap-2.5 tracking-tight cursor-pointer ${
                isPrashna
                  ? 'text-2xl font-bold text-[#F4F1EA]'
                  : 'text-xl font-extrabold text-white'
              }`}
              style={{
                fontFamily: isPrashna
                  ? '"Playfair Display", Georgia, serif'
                  : 'var(--font-display)',
              }}
            >
              <BrandMark size={26} variant={isPrashna ? 'prashna-light' : 'light'} />
              <span>{settings.platformName || 'SUNFLOWR'}</span>
            </button>
            <p
              className={`mt-2.5 text-sm font-medium ${
                isPrashna ? 'text-[#E36A47] tracking-[0.02em]' : 'text-[#F4C542]'
              }`}
            >
              {settings.tagline || 'Connect. Grow. Create Change.'}
            </p>
            <p
              className={`mt-4 text-sm leading-relaxed max-w-md ${
                isPrashna ? 'text-[#D6D3CD]' : 'text-white/80'
              }`}
            >
              {settings.shortIntro}
            </p>
            <div className="mt-7">
              <p
                className={
                  isPrashna
                    ? 'text-[11px] font-semibold uppercase tracking-[0.2em] text-[#E36A47] mb-3'
                    : 'text-xs font-semibold text-white mb-2'
                }
              >
                Stay updated
              </p>
              <NewsletterBar variant={isPrashna ? 'prashna' : 'default'} />
            </div>
          </div>

          <div className="md:col-span-5">
            {isPrashna ? (
              <>
                <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#E36A47] mb-2">
                  PRASHNA · First Edition · 2027
                </p>
                <h2
                  className="text-2xl font-bold text-[#F4F1EA] mb-5"
                  style={{ fontFamily: '"Playfair Display", Georgia, serif' }}
                >
                  Connect
                </h2>
              </>
            ) : (
              <h2 className="text-sm font-semibold text-white mb-4">Connect</h2>
            )}
            <div
              className={`space-y-3 text-sm ${
                isPrashna ? 'text-[#D6D3CD]' : 'text-white/80'
              }`}
            >
              {settings.locationLabel &&
              !/^Independent Community Platform(\s*·\s*India)?$/i.test(settings.locationLabel.trim()) ? (
                <p>{settings.locationLabel}</p>
              ) : null}
              {settings.contactEmail && isValidEmail(settings.contactEmail) ? (
                <p>
                  <a
                    href={`mailto:${settings.contactEmail.trim()}`}
                    className={`transition-colors underline underline-offset-4 ${linkHover}`}
                  >
                    {settings.contactEmail.trim()}
                  </a>
                </p>
              ) : null}
              {settings.whatsappContact ? (
                <p className={isPrashna ? 'text-[#D6D3CD]' : 'text-white/80'}>
                  WhatsApp: {settings.whatsappContact}
                </p>
              ) : null}

              <div className="pt-2 flex flex-wrap items-center gap-5 text-sm font-medium">
                <button
                  type="button"
                  onClick={() => navigate('/about')}
                  className={`underline underline-offset-4 transition-colors cursor-pointer ${
                    isPrashna ? 'text-[#F4F1EA]' : 'text-white'
                  } ${linkHover}`}
                >
                  About Us
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/contact')}
                  className={`underline underline-offset-4 transition-colors cursor-pointer ${
                    isPrashna ? 'text-[#F4F1EA]' : 'text-white'
                  } ${linkHover}`}
                >
                  Contact Us
                </button>
              </div>

              {hasSocial ? (
                <div className="pt-2 flex flex-wrap items-center gap-5">
                  {settings.instagramUrl && isValidSafeUrl(settings.instagramUrl) ? (
                    <a
                      href={settings.instagramUrl}
                      target="_blank"
                      rel="noreferrer noopener"
                      className={`inline-flex items-center gap-1 transition-colors ${
                        isPrashna ? 'text-[#D6D3CD]' : 'text-white/85'
                      } ${linkHover}`}
                    >
                      Instagram <ArrowUpRight className="w-3.5 h-3.5" />
                    </a>
                  ) : null}
                  {settings.linkedinUrl && isValidSafeUrl(settings.linkedinUrl) ? (
                    <a
                      href={settings.linkedinUrl}
                      target="_blank"
                      rel="noreferrer noopener"
                      className={`inline-flex items-center gap-1 transition-colors ${
                        isPrashna ? 'text-[#D6D3CD]' : 'text-white/85'
                      } ${linkHover}`}
                    >
                      LinkedIn <ArrowUpRight className="w-3.5 h-3.5" />
                    </a>
                  ) : null}
                  {settings.youtubeUrl && isValidSafeUrl(settings.youtubeUrl) ? (
                    <a
                      href={settings.youtubeUrl}
                      target="_blank"
                      rel="noreferrer noopener"
                      className={`inline-flex items-center gap-1 transition-colors ${
                        isPrashna ? 'text-[#D6D3CD]' : 'text-white/85'
                      } ${linkHover}`}
                    >
                      YouTube <ArrowUpRight className="w-3.5 h-3.5" />
                    </a>
                  ) : null}
                </div>
              ) : null}
            </div>
          </div>
        </div>

        <div
          className={`mt-14 pt-8 border-t flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs ${
            isPrashna
              ? 'border-[#F4F1EA]/15 text-[#A8A29E]'
              : 'border-white/15 text-white/70'
          }`}
        >
          <p>
            © {new Date().getFullYear()} SUNFLOWR. All rights reserved.
          </p>
          <div className="flex flex-wrap items-center gap-6">
            <button
              type="button"
              onClick={() => navigate('/privacy')}
              className={`transition-colors cursor-pointer ${linkHover}`}
            >
              Privacy Policy
            </button>
            <button
              type="button"
              onClick={() => navigate('/terms')}
              className={`transition-colors cursor-pointer ${linkHover}`}
            >
              Terms & Conditions
            </button>
            <button
              type="button"
              onClick={() => navigate('/admin')}
              className={`transition-colors cursor-pointer ${linkHover}`}
            >
              Administrator
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
