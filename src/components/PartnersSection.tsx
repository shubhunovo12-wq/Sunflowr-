import { useMemo, useState } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  Building2,
  GraduationCap,
  HeartHandshake,
  Users,
} from 'lucide-react';
import {
  isValidSafeUrl,
  PARTNER_CATEGORIES,
  PARTNER_CATEGORY_LABELS,
  type Partner,
  type PartnerCategory,
} from '../types/sunflowr';
import { QuickActionModal } from './QuickActionModal';
import { SafeImage } from './SafeImage';

interface PartnersSectionProps {
  partners: Partner[];
}

const CATEGORY_META: Record<
  PartnerCategory,
  { label: string; plural: string; desc: string; icon: typeof HeartHandshake }
> = {
  ngo: {
    label: 'NGO',
    plural: 'NGOs',
    desc: 'Grassroots & social-impact initiatives',
    icon: HeartHandshake,
  },
  community: {
    label: 'Community',
    plural: 'Communities',
    desc: 'Independent reading, learning & local circles',
    icon: Users,
  },
  college_group: {
    label: 'College Group',
    plural: 'College Groups',
    desc: 'Student clubs, societies & campus chapters',
    icon: GraduationCap,
  },
  institution: {
    label: 'Institution',
    plural: 'Institutions',
    desc: 'Schools, universities & learning centres',
    icon: Building2,
  },
};

function initialsOf(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return 'P';
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return `${words[0][0]}${words[1][0]}`.toUpperCase();
}

export function PartnersSection({ partners }: PartnersSectionProps) {
  const [filter, setFilter] = useState<'all' | PartnerCategory>('all');
  const [modalOpen, setModalOpen] = useState(false);

  const availableCategories = useMemo(() => {
    const present = new Set(partners.map((p) => p.category));
    return PARTNER_CATEGORIES.filter((cat) => present.has(cat));
  }, [partners]);

  const visiblePartners = useMemo(() => {
    if (filter === 'all') return partners;
    return partners.filter((p) => p.category === filter);
  }, [partners, filter]);

  return (
    <section className="bg-white border-b border-[#E6E1F0]">
      <div className="max-w-7xl mx-auto px-6 lg:px-8 py-12 lg:py-16">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-7">
          <div>
            <p className="text-xs font-semibold tracking-wide text-[#5C5470] mb-1.5">
              Network & Collaborations
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#30245D] leading-tight">
              Partners & Collaborators
            </h2>
            <p className="mt-1.5 text-sm text-[#5C5470] max-w-xl">
              NGOs, communities, college groups, and institutions growing together with SUNFLOWR.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#30245D] hover:underline underline-offset-4 whitespace-nowrap shrink-0 cursor-pointer"
          >
            Partner with us
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        {partners.length === 0 ? (
          <div className="flex gap-4 overflow-x-auto pb-2 snap-x snap-mandatory -mx-6 px-6 lg:mx-0 lg:px-0 no-scrollbar">
            {PARTNER_CATEGORIES.map((cat) => {
              const meta = CATEGORY_META[cat];
              const Icon = meta.icon;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setModalOpen(true)}
                  className="shrink-0 w-[74vw] sm:w-[240px] lg:w-[calc(25%-12px)] snap-start text-left p-5 rounded-xl bg-[#F5F3FA]/70 border border-dashed border-[#D3CBE5] hover:border-[#30245D]/50 hover:bg-[#F5F3FA] transition-colors cursor-pointer group"
                >
                  <span className="w-9 h-9 rounded-lg bg-white border border-[#E6E1F0] text-[#30245D] flex items-center justify-center mb-3 group-hover:bg-[#F4C542] group-hover:border-[#F4C542] transition-colors">
                    <Icon className="w-4 h-4" />
                  </span>
                  <p className="text-sm font-bold text-[#30245D]">{meta.plural}</p>
                  <p className="mt-1 text-xs text-[#5C5470] leading-relaxed">{meta.desc}</p>
                </button>
              );
            })}
          </div>
        ) : (
          <div>
            {availableCategories.length > 1 ? (
              <div className="flex flex-wrap items-center gap-2 mb-6">
                <button
                  type="button"
                  onClick={() => setFilter('all')}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                    filter === 'all'
                      ? 'bg-[#30245D] text-white'
                      : 'bg-[#F5F3FA] text-[#5C5470] hover:text-[#30245D]'
                  }`}
                >
                  All ({partners.length})
                </button>
                {availableCategories.map((cat) => {
                  const count = partners.filter((p) => p.category === cat).length;
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setFilter(cat)}
                      className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                        filter === cat
                          ? 'bg-[#30245D] text-white'
                          : 'bg-[#F5F3FA] text-[#5C5470] hover:text-[#30245D]'
                      }`}
                    >
                      {CATEGORY_META[cat].plural} ({count})
                    </button>
                  );
                })}
              </div>
            ) : null}

            <div className="flex gap-4 overflow-x-auto pb-2 snap-x snap-mandatory -mx-6 px-6 lg:mx-0 lg:px-0 no-scrollbar">
              {visiblePartners.map((partner) => {
                const Icon = CATEGORY_META[partner.category].icon;
                const safeWebsite =
                  partner.websiteUrl && isValidSafeUrl(partner.websiteUrl)
                    ? partner.websiteUrl
                    : '';
                const safeLogo =
                  partner.logoUrl && isValidSafeUrl(partner.logoUrl)
                    ? partner.logoUrl
                    : '';

                return (
                  <div
                    key={partner.id}
                    className="shrink-0 w-[74vw] sm:w-[240px] lg:w-[calc(25%-12px)] snap-start p-5 rounded-xl bg-[#F5F3FA]/55 border border-[#E6E1F0] flex flex-col justify-between gap-4 hover:border-[#30245D]/35 transition-colors"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-3">
                        {safeLogo ? (
                          <div className="w-11 h-11 rounded-lg overflow-hidden bg-white border border-[#E6E1F0] shrink-0">
                            <SafeImage
                              src={safeLogo}
                              alt={`${partner.name} logo`}
                              className="w-full h-full object-contain"
                            />
                          </div>
                        ) : (
                          <div className="w-11 h-11 rounded-lg bg-[#30245D] text-[#F4C542] text-sm font-extrabold flex items-center justify-center shrink-0">
                            {initialsOf(partner.name)}
                          </div>
                        )}
                        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#5C5470]">
                          <Icon className="w-3 h-3" />
                          {PARTNER_CATEGORY_LABELS[partner.category]}
                        </span>
                      </div>

                      <h3 className="mt-3.5 text-sm font-bold text-[#30245D] leading-snug">
                        {partner.name}
                      </h3>
                      {partner.location ? (
                        <p className="text-[11px] text-[#5C5470] mt-0.5">{partner.location}</p>
                      ) : null}
                      {partner.description ? (
                        <p className="mt-2 text-xs text-[#5C5470] leading-relaxed line-clamp-2">
                          {partner.description}
                        </p>
                      ) : null}
                    </div>

                    {safeWebsite ? (
                      <a
                        href={safeWebsite}
                        target="_blank"
                        rel="noreferrer noopener"
                        className="inline-flex items-center gap-1 text-xs font-semibold text-[#30245D] hover:underline underline-offset-4 self-start"
                      >
                        Visit website
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </a>
                    ) : null}
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      <QuickActionModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Partner with SUNFLOWR"
        subtitle="For NGOs, communities, college groups, and institutions."
        mode="partnership"
        enquiryTypeOverride="Educational collaboration"
      />
    </section>
  );
}
