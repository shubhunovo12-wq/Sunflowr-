import { ArrowUpRight } from 'lucide-react';
import { useRouter } from '../lib/router';
import { isValidEmail, isValidSafeUrl, type SiteSettings } from '../types/sunflowr';
import { BrandMark } from './BrandMark';
import { NewsletterBar } from './NewsletterBar';

interface SiteFooterProps {
  settings: SiteSettings;
}

export function SiteFooter({ settings }: SiteFooterProps) {
  const { navigate } = useRouter();
  const hasSocial =
    (settings.instagramUrl && isValidSafeUrl(settings.instagramUrl)) ||
    (settings.linkedinUrl && isValidSafeUrl(settings.linkedinUrl)) ||
    (settings.youtubeUrl && isValidSafeUrl(settings.youtubeUrl));

  return (
    <footer className="bg-[#30245D] text-white border-t border-[#44357A]">
      <div className="max-w-7xl mx-auto px-6 lg:px-8 py-16 lg:py-20">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-12 lg:gap-10">
          {/* Brand column */}
          <div className="md:col-span-5">
            <button
              type="button"
              onClick={() => navigate('/')}
              className="inline-flex items-center gap-2.5 text-xl font-extrabold tracking-tight text-white cursor-pointer"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              <BrandMark size={26} variant="light" />
              <span>{settings.platformName || 'SUNFLOWR'}</span>
            </button>
            <p className="mt-2 text-sm font-medium text-[#F4C542]">
              {settings.tagline || 'Connect. Grow. Create Change.'}
            </p>
            <p className="mt-5 text-sm text-white/80 leading-relaxed max-w-md">
              {settings.shortIntro}
            </p>
            <div className="mt-6">
              <p className="text-xs font-semibold text-white mb-2">Stay updated</p>
              <NewsletterBar />
            </div>
          </div>

          {/* Navigation */}
          <div className="md:col-span-3">
            <h2 className="text-sm font-semibold text-white mb-4">Explore</h2>
            <ul className="space-y-3 text-sm text-white/80">
              {[
                { label: 'Home', path: '/' },
                { label: 'About Us', path: '/about' },
                { label: 'Education & Volunteering', path: '/education' },
                { label: 'Communities', path: '/communities' },
                { label: 'Events & Activities', path: '/events' },
                { label: 'Contact Us', path: '/contact' },
              ].map((link) => (
                <li key={link.path}>
                  <button
                    type="button"
                    onClick={() => navigate(link.path)}
                    className="hover:text-[#F4C542] transition-colors cursor-pointer"
                  >
                    {link.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div className="md:col-span-4">
            <h2 className="text-sm font-semibold text-white mb-4">Connect</h2>
            <div className="space-y-3 text-sm text-white/80">
              <p>{settings.locationLabel || 'Independent Community Platform'}</p>
              {settings.contactEmail && isValidEmail(settings.contactEmail) ? (
                <p>
                  <a
                    href={`mailto:${settings.contactEmail.trim()}`}
                    className="hover:text-[#F4C542] transition-colors underline underline-offset-4"
                  >
                    {settings.contactEmail.trim()}
                  </a>
                </p>
              ) : (
                <p className="text-white/65">
                  Reach out anytime through the{' '}
                  <button
                    type="button"
                    onClick={() => navigate('/contact')}
                    className="underline underline-offset-4 hover:text-[#F4C542] cursor-pointer"
                  >
                    contact form
                  </button>
                  .
                </p>
              )}
              {settings.whatsappContact ? (
                <p className="text-white/80">WhatsApp: {settings.whatsappContact}</p>
              ) : null}

              {hasSocial ? (
                <div className="pt-3 flex flex-wrap items-center gap-5">
                  {settings.instagramUrl && isValidSafeUrl(settings.instagramUrl) ? (
                    <a
                      href={settings.instagramUrl}
                      target="_blank"
                      rel="noreferrer noopener"
                      className="inline-flex items-center gap-1 text-white/85 hover:text-[#F4C542] transition-colors"
                    >
                      Instagram <ArrowUpRight className="w-3.5 h-3.5" />
                    </a>
                  ) : null}
                  {settings.linkedinUrl && isValidSafeUrl(settings.linkedinUrl) ? (
                    <a
                      href={settings.linkedinUrl}
                      target="_blank"
                      rel="noreferrer noopener"
                      className="inline-flex items-center gap-1 text-white/85 hover:text-[#F4C542] transition-colors"
                    >
                      LinkedIn <ArrowUpRight className="w-3.5 h-3.5" />
                    </a>
                  ) : null}
                  {settings.youtubeUrl && isValidSafeUrl(settings.youtubeUrl) ? (
                    <a
                      href={settings.youtubeUrl}
                      target="_blank"
                      rel="noreferrer noopener"
                      className="inline-flex items-center gap-1 text-white/85 hover:text-[#F4C542] transition-colors"
                    >
                      YouTube <ArrowUpRight className="w-3.5 h-3.5" />
                    </a>
                  ) : null}
                </div>
              ) : null}
            </div>
          </div>
        </div>

        <div className="mt-14 pt-8 border-t border-white/15 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-white/70">
          <p>© {new Date().getFullYear()} SUNFLOWR. All rights reserved.</p>
          <div className="flex flex-wrap items-center gap-6">
            <button
              type="button"
              onClick={() => navigate('/privacy')}
              className="hover:text-[#F4C542] transition-colors cursor-pointer"
            >
              Privacy Policy
            </button>
            <button
              type="button"
              onClick={() => navigate('/terms')}
              className="hover:text-[#F4C542] transition-colors cursor-pointer"
            >
              Terms & Conditions
            </button>
            <button
              type="button"
              onClick={() => navigate('/admin')}
              className="hover:text-[#F4C542] transition-colors cursor-pointer"
            >
              Administrator
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
