import { motion } from 'framer-motion';
import type { PrashnaArea } from '../types/sunflowr';

interface ProgrammeAreaDef {
  number: string;
  id: string;
  area: PrashnaArea;
  items: string[];
}

const OFFICIAL_AREAS: ProgrammeAreaDef[] = [
  {
    number: '01',
    id: 'area-dialogues',
    area: 'Dialogues & Discussions',
    items: [
      'Panel discussions',
      'Thematic dialogues',
      'Roundtable discussions',
      'Student–educator discussions',
    ],
  },
  {
    number: '02',
    id: 'area-workshops',
    area: 'Workshops',
    items: [
      'Learning workshops',
      'Skill-based workshops',
      'Creative and practical learning sessions',
    ],
  },
  {
    number: '03',
    id: 'area-qa',
    area: 'Q&A Sessions',
    items: [
      'Open Q&A',
      'Ask the Educator',
      'Student Questions',
      'Direct interaction with invited speakers',
    ],
  },
  {
    number: '04',
    id: 'area-exhibitions',
    area: 'Exhibitions',
    items: [
      'Student projects',
      'Educational innovations',
      'NGO initiatives',
      'Learning resources and educational models',
    ],
  },
];

const EASE = [0.22, 1, 0.36, 1] as const;

export function PrashnaPage() {
  return (
    <div className="bg-[#F4F1EA] text-[#111111]">
      {/* Simple, out-of-the-box Biennale Editorial Hero — Bone Ivory · Ink · Signal Vermilion */}
      <section className="relative overflow-hidden border-b border-[#111111]/15">
        {/* Clean minimalist rising horizon disc accent */}
        <motion.div
          aria-hidden="true"
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.9, ease: EASE }}
          className="hidden md:block absolute -right-24 -bottom-32 w-[420px] h-[420px] rounded-full bg-[#D94E28] pointer-events-none"
        />

        <div className="relative max-w-6xl mx-auto px-6 lg:px-8 py-24 sm:py-32">
          <p className="text-[13px] font-semibold uppercase tracking-[0.22em] text-[#D94E28] tabular-nums">
            First Edition · 2027
          </p>

          {/* 60px Display Headline (Playfair Display) */}
          <h1
            className="mt-5 text-[42px] sm:text-[60px] font-bold tracking-[-0.02em] leading-[1.06] text-[#111111] max-w-3xl"
            style={{ fontFamily: '"Playfair Display", Georgia, serif' }}
          >
            PRASHNA – The Annual Dialogue
          </h1>

          {/* 20px Body Tagline (Inter) */}
          <p className="mt-6 text-[18px] sm:text-[20px] leading-[1.6] text-[#44403C] max-w-xl">
            Questioning Education. Imagining Possibilities.
          </p>
        </div>
      </section>

      {/* Official Programme Structure — Ultra-simple hairline rows, strictly 4 areas */}
      <section className="max-w-6xl mx-auto px-6 lg:px-8 py-20 sm:py-28">
        <p className="text-[13px] font-semibold uppercase tracking-[0.22em] text-[#D94E28] mb-10">
          Official Programme Structure
        </p>

        <div className="divide-y divide-[#111111]/15 border-y border-[#111111]/15">
          {OFFICIAL_AREAS.map((item, idx) => (
            <motion.article
              key={item.id}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.5, delay: idx * 0.05, ease: EASE }}
              className="py-10 sm:py-12 grid grid-cols-1 md:grid-cols-12 gap-6 md:gap-10 items-start"
            >
              <div className="md:col-span-5 flex items-baseline gap-5">
                <span className="text-[20px] font-semibold text-[#D94E28] tabular-nums shrink-0">
                  {item.number}
                </span>
                <h2
                  className="text-[32px] sm:text-[38px] font-bold leading-[1.12] tracking-[-0.01em] text-[#111111]"
                  style={{ fontFamily: '"Playfair Display", Georgia, serif' }}
                >
                  {item.area}
                </h2>
              </div>

              <ul className="md:col-span-7 space-y-2.5 text-[18px] sm:text-[20px] leading-[1.55] text-[#292524]">
                {item.items.map((point) => (
                  <li key={point} className="flex items-start gap-3">
                    <span
                      aria-hidden="true"
                      className="mt-3 w-2 h-[1.5px] bg-[#D94E28] shrink-0"
                    />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </motion.article>
          ))}
        </div>
      </section>

      {/* Two Formats — Minimalist obsidian contrast band */}
      <section className="bg-[#111111] text-[#F4F1EA]">
        <div className="max-w-6xl mx-auto px-6 lg:px-8 py-20 sm:py-28">
          <p className="text-[13px] font-semibold uppercase tracking-[0.22em] text-[#E36A47] mb-12">
            Two Formats
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-12 md:gap-16">
            <div className="pt-6 border-t border-[#F4F1EA]/25">
              <h3
                className="text-[32px] sm:text-[36px] font-bold leading-[1.15] text-[#F4F1EA]"
                style={{ fontFamily: '"Playfair Display", Georgia, serif' }}
              >
                PRASHNA – The Annual Dialogue
              </h3>
              <p className="mt-4 text-[18px] sm:text-[20px] leading-[1.6] text-[#D6D3CD]">
                The main annual gathering featuring these four programme areas.
              </p>
            </div>

            <div className="pt-6 border-t border-[#D94E28]">
              <h3
                className="text-[32px] sm:text-[36px] font-bold leading-[1.15] text-[#F4F1EA]"
                style={{ fontFamily: '"Playfair Display", Georgia, serif' }}
              >
                PRASHNA – Campus Dialogue
              </h3>
              <p className="mt-4 text-[18px] sm:text-[20px] leading-[1.6] text-[#D6D3CD]">
                College-hosted editions organised in collaboration with your organisation.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
