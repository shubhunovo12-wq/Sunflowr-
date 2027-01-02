import { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { useRouter } from '../lib/router';
import { SafeImage } from './SafeImage';

export interface GrowingCardItem {
  index: string;
  title: string;
  description: string;
  image: string;
  alt: string;
  cta: string;
  path: string;
}

interface GrowingCardsProps {
  items: GrowingCardItem[];
}

/**
 * Interactive expanding showcase cards with low-key lighting scrims
 * and shallow depth-of-field focus shifts between active and resting cards.
 */
export function GrowingCards({ items }: GrowingCardsProps) {
  const { navigate } = useRouter();
  const [activeIndex, setActiveIndex] = useState(0);

  return (
    <>
      {/* Desktop: horizontal expanding growing cards with depth of field */}
      <div
        className="hidden lg:flex items-stretch gap-4 h-[430px]"
        onMouseLeave={() => setActiveIndex(0)}
      >
        {items.map((item, idx) => {
          const active = idx === activeIndex;
          return (
            <div
              key={item.index}
              role="group"
              aria-label={item.title}
              onMouseEnter={() => setActiveIndex(idx)}
              onClick={() => {
                if (active) {
                  navigate(item.path);
                } else {
                  setActiveIndex(idx);
                }
              }}
              className={`growing-card-panel relative rounded-2xl overflow-hidden cursor-pointer bg-[#120D24] ${
                active
                  ? 'grow-[2.5] basis-0 shadow-2xl shadow-[#120D24]/30'
                  : 'grow-[0.9] basis-0 shadow-md shadow-[#120D24]/15'
              }`}
            >
              {/* Background photograph with optical focus shift */}
              <SafeImage
                src={item.image}
                alt={item.alt}
                className={`growing-card-media absolute inset-0 w-full h-full object-cover ${
                  active
                    ? 'scale-100 brightness-95 saturate-100 blur-0'
                    : 'scale-[1.08] brightness-[0.58] saturate-[0.75] blur-[1.5px]'
                }`}
              />

              {/* Low-key directional scrim for depth & WCAG contrast */}
              <div
                aria-hidden="true"
                className={`absolute inset-0 transition-opacity duration-500 ${
                  active
                    ? 'bg-gradient-to-t from-[#0D0919]/95 via-[#16102B]/55 to-[#0D0919]/20 opacity-100'
                    : 'bg-gradient-to-t from-[#0D0919]/95 via-[#16102B]/72 to-[#0D0919]/55 opacity-100'
                }`}
              />

              {/* Subtle warm rim light glow on the active card */}
              <div
                aria-hidden="true"
                className={`pointer-events-none absolute -top-20 -right-20 w-64 h-64 rounded-full dof-bokeh-amber transition-opacity duration-500 ${
                  active ? 'opacity-80' : 'opacity-0'
                }`}
              />

              {/* Card content */}
              <div className="relative z-10 h-full p-7 flex flex-col justify-between text-white">
                <div className="flex items-center justify-between">
                  <span
                    className={`text-xs font-semibold tabular-nums transition-colors duration-300 ${
                      active ? 'text-[#F4C542]' : 'text-white/60'
                    }`}
                  >
                    {item.index}
                  </span>
                </div>

                <div>
                  <h3
                    className={`font-extrabold text-white leading-tight transition-all duration-300 ${
                      active ? 'text-2xl xl:text-[28px]' : 'text-lg'
                    }`}
                  >
                    {item.title}
                  </h3>

                  <div
                    className={`overflow-hidden transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                      active
                        ? 'max-h-40 opacity-100 translate-y-0 mt-3'
                        : 'max-h-0 opacity-0 translate-y-3 mt-0 pointer-events-none'
                    }`}
                  >
                    <p className="text-sm text-white/85 leading-relaxed max-w-md">
                      {item.description}
                    </p>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        navigate(item.path);
                      }}
                      className="mt-5 inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#F4C542] text-[#201B2B] text-xs font-bold hover:bg-[#E5B42E] transition-colors whitespace-nowrap cursor-pointer min-h-[40px]"
                    >
                      {item.cta}
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {!active ? (
                    <p className="mt-2 text-xs font-medium text-white/70">
                      Hover or tap to explore
                    </p>
                  ) : null}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Mobile & Tablet: tap-to-grow vertical cards */}
      <div className="lg:hidden flex flex-col gap-3.5">
        {items.map((item, idx) => {
          const active = idx === activeIndex;
          return (
            <div
              key={item.index}
              role="group"
              aria-label={item.title}
              onClick={() => setActiveIndex(idx)}
              className={`relative rounded-2xl overflow-hidden cursor-pointer bg-[#120D24] transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                active
                  ? 'min-h-[300px] shadow-xl shadow-[#120D24]/25'
                  : 'min-h-[104px] shadow-sm shadow-[#120D24]/15'
              }`}
            >
              <SafeImage
                src={item.image}
                alt={item.alt}
                className={`growing-card-media absolute inset-0 w-full h-full object-cover ${
                  active
                    ? 'scale-100 brightness-95 blur-0'
                    : 'scale-[1.06] brightness-[0.55] saturate-[0.75] blur-[1px]'
                }`}
              />
              <div
                aria-hidden="true"
                className={`absolute inset-0 ${
                  active
                    ? 'bg-gradient-to-t from-[#0D0919]/95 via-[#16102B]/60 to-[#0D0919]/25'
                    : 'bg-gradient-to-r from-[#0D0919]/92 via-[#16102B]/78 to-[#0D0919]/62'
                }`}
              />

              <div
                className={`relative z-10 h-full p-5 flex flex-col justify-between text-white ${
                  active ? 'min-h-[300px]' : 'min-h-[104px]'
                }`}
              >
                <span
                  className={`text-xs font-semibold tabular-nums ${
                    active ? 'text-[#F4C542]' : 'text-white/60'
                  }`}
                >
                  {item.index}
                </span>

                <div className="mt-auto">
                  <h3 className={`font-extrabold text-white leading-snug ${active ? 'text-xl' : 'text-base'}`}>
                    {item.title}
                  </h3>
                  {active ? (
                    <div className="mt-2.5">
                      <p className="text-sm text-white/85 leading-relaxed">
                        {item.description}
                      </p>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          navigate(item.path);
                        }}
                        className="mt-4 inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#F4C542] text-[#201B2B] text-xs font-bold hover:bg-[#E5B42E] transition-colors whitespace-nowrap cursor-pointer min-h-[44px]"
                      >
                        {item.cta}
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ) : null}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </>
  );
}
