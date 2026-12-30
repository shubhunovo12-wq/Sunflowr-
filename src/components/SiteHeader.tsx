import { useState } from 'react';
import { Bookmark, Menu, Search, X } from 'lucide-react';
import { useRouter } from '../lib/router';
import { BrandMark } from './BrandMark';

const NAV_ITEMS = [
  { label: 'About', path: '/about' },
  { label: 'Education', path: '/education' },
  { label: 'Communities', path: '/communities' },
  { label: 'Events', path: '/events' },
  { label: 'Articles', path: '/articles' },
];

interface SiteHeaderProps {
  announcementText?: string;
  savedCount: number;
  onOpenSearch: () => void;
  onOpenSaved: () => void;
}

export function SiteHeader({
  announcementText,
  savedCount,
  onOpenSearch,
  onOpenSaved,
}: SiteHeaderProps) {
  const { route, navigate } = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);

  const isActive = (path: string) => {
    if (path === '/') return route.path === '/';
    return route.path === path || route.path.startsWith(`${path}/`);
  };

  const handleNav = (path: string) => {
    setMobileOpen(false);
    navigate(path);
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-[#E6E1F0]">
      {announcementText ? (
        <div className="bg-[#30245D] text-white text-xs py-2 px-4 text-center">
          {announcementText}
        </div>
      ) : null}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 md:h-[72px] flex items-center justify-between gap-4 lg:gap-6">
        {/* Brand */}
        <button
          type="button"
          onClick={() => handleNav('/')}
          className="inline-flex items-center gap-2.5 text-lg font-extrabold tracking-tight text-[#30245D] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#30245D] rounded"
          style={{ fontFamily: 'var(--font-display)' }}
        >
          <BrandMark size={24} />
          <span>SUNFLOWR</span>
        </button>

        {/* Primary nav */}
        <nav
          aria-label="Primary navigation"
          className="hidden lg:flex items-center gap-6 text-sm font-medium text-[#5C5470]"
        >
          {NAV_ITEMS.map((item) => {
            const active = isActive(item.path);
            return (
              <button
                key={item.path}
                type="button"
                onClick={() => handleNav(item.path)}
                className={`relative py-1 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  active ? 'text-[#30245D] font-semibold' : 'hover:text-[#30245D]'
                }`}
              >
                {item.label}
                {active ? (
                  <span
                    aria-hidden="true"
                    className="absolute left-0 right-0 -bottom-[2px] h-[2px] bg-[#F4C542]"
                  />
                ) : null}
              </button>
            );
          })}
        </nav>

        {/* Actions: Global Search, Saved Drawer, Get Involved */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onOpenSearch}
            aria-label="Search SUNFLOWR"
            className="inline-flex items-center gap-2 px-3 py-2 text-xs sm:text-sm font-medium bg-[#F5F3FA] hover:bg-[#E6E1F0]/80 text-[#5C5470] hover:text-[#30245D] rounded-xl transition-colors cursor-pointer min-h-[40px]"
          >
            <Search className="w-4 h-4 shrink-0" />
            <span className="hidden sm:inline">Search</span>
            <kbd className="hidden xl:inline-block px-1.5 py-0.5 text-[10px] font-semibold bg-white border border-[#E6E1F0] rounded text-[#5C5470]">
              /
            </kbd>
          </button>

          <button
            type="button"
            onClick={onOpenSaved}
            aria-label="Open saved items"
            className="relative hidden sm:inline-flex items-center justify-center w-10 h-10 rounded-xl bg-[#F5F3FA] hover:bg-[#E6E1F0]/80 text-[#30245D] transition-colors cursor-pointer"
          >
            <Bookmark className="w-4 h-4" />
            {savedCount > 0 ? (
              <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-[#F4C542] text-[#201B2B] text-[10px] font-bold flex items-center justify-center tabular-nums">
                {savedCount > 9 ? '9+' : savedCount}
              </span>
            ) : null}
          </button>

          <button
            type="button"
            onClick={() => handleNav('/contact?type=General+enquiry')}
            className="hidden md:inline-flex items-center justify-center px-5 py-2.5 text-sm font-bold bg-[#F4C542] text-[#201B2B] rounded-xl hover:bg-[#E5B42E] transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[40px]"
          >
            Get Involved
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-xl border border-[#E6E1F0] text-[#30245D] cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile navigation drawer */}
      {mobileOpen ? (
        <div className="lg:hidden bg-white border-t border-[#E6E1F0] px-6 py-5">
          <nav className="flex flex-col gap-1" aria-label="Mobile navigation">
            <button
              type="button"
              onClick={() => handleNav('/')}
              className={`text-left py-3 px-2 text-base font-medium border-b border-[#F5F3FA] cursor-pointer ${
                route.path === '/' ? 'text-[#30245D] font-semibold' : 'text-[#201B2B]'
              }`}
            >
              Home
            </button>
            {NAV_ITEMS.map((item) => (
              <button
                key={item.path}
                type="button"
                onClick={() => handleNav(item.path)}
                className={`text-left py-3 px-2 text-base font-medium border-b border-[#F5F3FA] cursor-pointer ${
                  isActive(item.path) ? 'text-[#30245D] font-semibold' : 'text-[#201B2B]'
                }`}
              >
                {item.label}
              </button>
            ))}
            <button
              type="button"
              onClick={() => handleNav('/contact?type=General+enquiry')}
              className="mt-4 w-full py-3 px-5 text-sm font-bold bg-[#F4C542] text-[#201B2B] rounded-xl hover:bg-[#E5B42E] transition-colors cursor-pointer min-h-[44px]"
            >
              Get Involved
            </button>
          </nav>
        </div>
      ) : null}
    </header>
  );
}
