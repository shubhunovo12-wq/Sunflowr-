import { Bookmark, Calendar, Compass, Home, Users } from 'lucide-react';
import { useRouter } from '../lib/router';

interface MobileBottomNavProps {
  savedCount: number;
  onOpenSaved: () => void;
}

export function MobileBottomNav({ savedCount, onOpenSaved }: MobileBottomNavProps) {
  const { route, navigate } = useRouter();

  const items = [
    { label: 'Home', icon: Home, active: route.path === '/', onClick: () => navigate('/') },
    {
      label: 'Hub',
      icon: Users,
      active: route.path.startsWith('/communities'),
      onClick: () => navigate('/communities'),
    },
    {
      label: 'Match',
      icon: Compass,
      active: route.hashSection === 'fit-matcher',
      onClick: () => navigate('/#fit-matcher'),
    },
    {
      label: 'Events',
      icon: Calendar,
      active: route.path.startsWith('/events'),
      onClick: () => navigate('/events'),
    },
    {
      label: 'Saved',
      icon: Bookmark,
      active: false,
      badge: savedCount,
      onClick: onOpenSaved,
    },
  ];

  return (
    <nav
      aria-label="Mobile quick navigation"
      className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-md border-t border-[#E6E1F0] px-2 py-1.5 flex items-center justify-around shadow-[0_-8px_24px_-12px_rgba(48,36,93,0.12)]"
    >
      {items.map((item) => {
        const Icon = item.icon;
        return (
          <button
            key={item.label}
            type="button"
            onClick={item.onClick}
            className={`relative flex flex-col items-center justify-center gap-0.5 py-1.5 px-3 rounded-xl text-[11px] font-semibold transition-colors cursor-pointer min-w-[56px] ${
              item.active ? 'text-[#30245D] bg-[#F5F3FA]' : 'text-[#5C5470]'
            }`}
          >
            <Icon className="w-5 h-5" strokeWidth={item.active ? 2.2 : 1.75} />
            <span>{item.label}</span>
            {item.badge && item.badge > 0 ? (
              <span className="absolute top-1 right-2 min-w-[16px] h-4 px-1 rounded-full bg-[#F4C542] text-[#201B2B] text-[10px] font-bold flex items-center justify-center tabular-nums">
                {item.badge > 9 ? '9+' : item.badge}
              </span>
            ) : null}
          </button>
        );
      })}
    </nav>
  );
}
