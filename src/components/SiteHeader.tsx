import { useState } from 'react';
import { Menu, Search, X } from 'lucide-react';
import { useRouter } from '../lib/router';
import { BrandMark } from './BrandMark';

const NAV_ITEMS = [
  { label: 'About', path: '/about' },
  { label: 'Education', path: '/education' },
  { label: 'Communities', path: '/communities' },
  { label: 'Events', path: '/events' },
  { label: 'Articles', path: '/articles' },
  { label: 'PRASHNA', path: '/prashna' },
];

interface SiteHeaderProps {
  announcementText?: string;
  onOpenSearch: () => void;
}

export function SiteHeader({
  announcementText,
  onOpenSearch,
}: SiteHeaderProps) {
  const { route, navigate } = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const isPrashna = route.path === '/prashna' || route.path.startsWith('/prashna/');

  const isActive = (path: string) => {
    if (path === '/') return route.path === '/';
    return route.path === path || route.path.startsWith(`${path}/`);
  };

  const handleNav = (path: string) => {
    setMobileOpen(false);
    navigate(path);
  };

  return (
    <header
      className={`sticky top-0 z-40 backdrop-blur-md border-b transition-colors ${
        isPrashna
          ? 'bg-[#F4F1EA]/95 border-[#111111]/15'
          : 'bg-white/95 border-[#E6E1F0]'
      }`}
    >
      {announcementText ? (
        <div
          className={`text-xs py-2 px-4 text-center ${
            isPrashna
              ? 'bg-[#111111] text-[#F4F1EA] tracking-[0.04em] border-b border-[#D94E28]/60'
              : 'bg-[#30245D] text-white'
          }`}
        >
          {announcementText}
        </div>
      ) : null}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 md:h-[72px] flex items-center justify-between gap-4 lg:gap-6">
        {/* Brand */}
        <button
          type="button"
          onClick={() => handleNav('/')}
          className={`inline-flex items-center gap-2.5 text-lg tracking-tight whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 rounded ${
            isPrashna
              ? 'font-bold text-[#111111] focus-visible:outline-[#D94E28]'
              : 'font-extrabold text-[#30245D] focus-visible:outline-[#30245D]'
          }`}
          style={{
            fontFamily: isPrashna
              ? '"Playfair Display", Georgia, serif'
              : 'var(--font-display)',
          }}
        >
          <BrandMark size={24} variant={isPrashna ? 'prashna' : 'dark'} />
          <span>SUNFLOWR</span>
        </button>

        {/* Primary nav */}
        <nav
          aria-label="Primary navigation"
          className={`hidden lg:flex items-center gap-6 text-sm font-medium ${
            isPrashna ? 'text-[#57534E]' : 'text-[#5C5470]'
          }`}
        >
          {NAV_ITEMS.map((item) => {
            const active = isActive(item.path);
            return (
              <button
                key={item.path}
                type="button"
                onClick={() => handleNav(item.path)}
                className={`relative py-1 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  isPrashna
                    ? active
                      ? 'text-[#111111] font-semibold'
                      : 'hover:text-[#111111]'
                    : active
                      ? 'text-[#30245D] font-semibold'
                      : 'hover:text-[#30245D]'
                }`}
              >
                {item.label}
                {active ? (
                  <span
                    aria-hidden="true"
                    className={`absolute left-0 right-0 -bottom-[2px] h-[2px] ${
                      isPrashna ? 'bg-[#D94E28]' : 'bg-[#F4C542]'
                    }`}
                  />
                ) : null}
              </button>
            );
          })}
        </nav>

        {/* Actions: Global Search, Get Involved */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onOpenSearch}
            aria-label="Search SUNFLOWR"
            className={`inline-flex items-center gap-2 px-3 py-2 text-xs sm:text-sm font-medium transition-colors cursor-pointer min-h-[40px] ${
              isPrashna
                ? 'rounded-none border border-[#111111]/15 bg-[#EAE5DB]/60 hover:bg-[#EAE5DB] text-[#44403C] hover:text-[#111111]'
                : 'rounded-xl bg-[#F5F3FA] hover:bg-[#E6E1F0]/80 text-[#5C5470] hover:text-[#30245D]'
            }`}
          >
            <Search className="w-4 h-4 shrink-0" />
            <span className="hidden sm:inline">Search</span>
            <kbd
              className={`hidden xl:inline-block px-1.5 py-0.5 text-[10px] font-semibold border ${
                isPrashna
                  ? 'bg-[#F4F1EA] border-[#111111]/15 rounded-none text-[#57534E]'
                  : 'bg-white border-[#E6E1F0] rounded text-[#5C5470]'
              }`}
            >
              /
            </kbd>
          </button>

          <button
            type="button"
            onClick={() => handleNav('/contact?type=General+enquiry')}
            className={`hidden md:inline-flex items-center justify-center px-5 py-2.5 text-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[40px] ${
              isPrashna
                ? 'font-semibold tracking-[0.04em] bg-[#111111] text-[#F4F1EA] hover:bg-[#D94E28] rounded-none'
                : 'font-bold bg-[#F4C542] text-[#201B2B] hover:bg-[#E5B42E] rounded-xl'
            }`}
          >
            Get Involved
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            className={`lg:hidden inline-flex items-center justify-center w-10 h-10 border cursor-pointer ${
              isPrashna
                ? 'rounded-none border-[#111111]/20 text-[#111111]'
                : 'rounded-xl border-[#E6E1F0] text-[#30245D]'
            }`}
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile navigation drawer */}
      {mobileOpen ? (
        <div
          className={`lg:hidden border-t px-6 py-5 ${
            isPrashna
              ? 'bg-[#F4F1EA] border-[#111111]/15'
              : 'bg-white border-[#E6E1F0]'
          }`}
        >
          <nav className="flex flex-col gap-1" aria-label="Mobile navigation">
            <button
              type="button"
              onClick={() => handleNav('/')}
              className={`text-left py-3 px-2 text-base font-medium border-b cursor-pointer ${
                isPrashna
                  ? `border-[#111111]/10 ${route.path === '/' ? 'text-[#D94E28] font-semibold' : 'text-[#111111]'}`
                  : `border-[#F5F3FA] ${route.path === '/' ? 'text-[#30245D] font-semibold' : 'text-[#201B2B]'}`
              }`}
            >
              Home
            </button>
            {NAV_ITEMS.map((item) => (
              <button
                key={item.path}
                type="button"
                onClick={() => handleNav(item.path)}
                className={`text-left py-3 px-2 text-base font-medium border-b cursor-pointer ${
                  isPrashna
                    ? `border-[#111111]/10 ${isActive(item.path) ? 'text-[#D94E28] font-semibold' : 'text-[#111111]'}`
                    : `border-[#F5F3FA] ${isActive(item.path) ? 'text-[#30245D] font-semibold' : 'text-[#201B2B]'}`
                }`}
              >
                {item.label}
              </button>
            ))}
            <button
              type="button"
              onClick={() => handleNav('/contact?type=General+enquiry')}
              className={`mt-4 w-full py-3 px-5 text-sm transition-colors cursor-pointer min-h-[44px] ${
                isPrashna
                  ? 'font-semibold tracking-[0.04em] bg-[#111111] text-[#F4F1EA] hover:bg-[#D94E28] rounded-none'
                  : 'font-bold bg-[#F4C542] text-[#201B2B] hover:bg-[#E5B42E] rounded-xl'
              }`}
            >
              Get Involved
            </button>
          </nav>
        </div>
      ) : null}
    </header>
  );
}
