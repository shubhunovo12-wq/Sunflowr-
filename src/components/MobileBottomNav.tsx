import { Calendar, Home, MessageSquarePlus, PenLine, Users } from 'lucide-react';
import { useRouter } from '../lib/router';

export function MobileBottomNav() {
  const { route, navigate } = useRouter();
  const isPrashna = route.path === '/prashna' || route.path.startsWith('/prashna/');

  const items = [
    { label: 'Home', icon: Home, active: route.path === '/', onClick: () => navigate('/') },
    {
      label: 'Hub',
      icon: Users,
      active: route.path.startsWith('/communities'),
      onClick: () => navigate('/communities'),
    },
    {
      label: 'Articles',
      icon: PenLine,
      active: route.path.startsWith('/articles'),
      onClick: () => navigate('/articles'),
    },
    {
      label: 'Events',
      icon: Calendar,
      active: route.path.startsWith('/events'),
      onClick: () => navigate('/events'),
    },
    {
      label: 'PRASHNA',
      icon: MessageSquarePlus,
      active: route.path.startsWith('/prashna'),
      onClick: () => navigate('/prashna'),
    },
  ];

  return (
    <nav
      aria-label="Mobile quick navigation"
      className={`md:hidden fixed bottom-0 inset-x-0 z-40 backdrop-blur-md border-t px-2 py-1.5 flex items-center justify-around transition-colors ${
        isPrashna
          ? 'bg-[#F4F1EA]/95 border-[#111111]/15 shadow-[0_-8px_24px_-12px_rgba(17,17,17,0.12)]'
          : 'bg-white/95 border-[#E6E1F0] shadow-[0_-8px_24px_-12px_rgba(48,36,93,0.12)]'
      }`}
    >
      {items.map((item) => {
        const Icon = item.icon;
        return (
          <button
            key={item.label}
            type="button"
            onClick={item.onClick}
            className={`relative flex flex-col items-center justify-center gap-0.5 py-1.5 px-2.5 text-[11px] font-semibold transition-colors cursor-pointer min-w-[56px] whitespace-nowrap shrink-0 ${
              isPrashna
                ? item.active
                  ? 'text-[#D94E28] bg-[#EAE5DB]/80 rounded-none'
                  : 'text-[#57534E] rounded-none'
                : item.active
                  ? 'text-[#30245D] bg-[#F5F3FA] rounded-xl'
                  : 'text-[#5C5470] rounded-xl'
            }`}
          >
            <Icon className="w-5 h-5" strokeWidth={item.active ? 2.2 : 1.75} />
            <span>{item.label}</span>
          </button>
        );
      })}
    </nav>
  );
}
