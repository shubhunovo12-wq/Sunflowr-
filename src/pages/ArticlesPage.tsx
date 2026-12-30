import { useEffect, useMemo, useState } from 'react';
import { ArrowRight, Bookmark, BookOpen, PenLine } from 'lucide-react';
import { ArticleSubmitModal } from '../components/ArticleSubmitModal';
import { SafeImage } from '../components/SafeImage';
import { useRouter } from '../lib/router';
import {
  ARTICLE_CATEGORIES,
  formatFirestoreTime,
  type Article,
  type ArticleCategory,
  type SavedItem,
} from '../types/sunflowr';

interface ArticlesPageProps {
  articles: Article[];
  isSaved: (kind: SavedItem['kind'], id: string) => boolean;
  onToggleSave: (item: Omit<SavedItem, 'key' | 'savedAt'>) => void;
  defaultCategoryParam?: string;
  autoOpenSubmit?: boolean;
}

export function ArticlesPage({
  articles,
  isSaved,
  onToggleSave,
  defaultCategoryParam,
  autoOpenSubmit,
}: ArticlesPageProps) {
  const { navigate } = useRouter();
  const [selectedCategory, setSelectedCategory] = useState<'all' | ArticleCategory>(() => {
    if (
      defaultCategoryParam &&
      ARTICLE_CATEGORIES.includes(defaultCategoryParam as ArticleCategory)
    ) {
      return defaultCategoryParam as ArticleCategory;
    }
    return 'all';
  });
  const [submitOpen, setSubmitOpen] = useState<boolean>(Boolean(autoOpenSubmit));

  useEffect(() => {
    if (
      defaultCategoryParam &&
      ARTICLE_CATEGORIES.includes(defaultCategoryParam as ArticleCategory)
    ) {
      setSelectedCategory(defaultCategoryParam as ArticleCategory);
    }
  }, [defaultCategoryParam]);

  useEffect(() => {
    if (autoOpenSubmit) setSubmitOpen(true);
  }, [autoOpenSubmit]);

  const filteredArticles = useMemo(() => {
    if (selectedCategory === 'all') return articles;
    return articles.filter((a) => a.category === selectedCategory);
  }, [articles, selectedCategory]);

  const defaultSubmitCategory: ArticleCategory =
    selectedCategory === 'all' ? 'NGOs & Impact' : selectedCategory;

  return (
    <div className="bg-white min-h-screen">
      {/* Editorial Hero */}
      <section className="banner-atmosphere text-white">
        <div className="max-w-7xl mx-auto px-6 lg:px-8 py-12 lg:py-16">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="max-w-2xl">
              <p className="text-xs sm:text-sm font-semibold tracking-wide text-[#F4C542] mb-2.5">
                Writers & Articles
              </p>
              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-white leading-[1.08] tracking-tight">
                Stories, lessons, and voices from the field.
              </h1>
              <p className="mt-3.5 text-sm sm:text-base text-white/80 leading-relaxed max-w-xl">
                Read reflections from NGOs, volunteers, corporate CSR teams, educators, and students — or send your own article without creating an account.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setSubmitOpen(true)}
              className="inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-bold bg-[#F4C542] text-[#201B2B] rounded-xl hover:bg-[#E5B42E] transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[44px]"
            >
              <PenLine className="w-4 h-4" />
              Send Your Article
            </button>
          </div>
        </div>
      </section>

      {/* Category Switcher & Article Grid */}
      <section className="max-w-7xl mx-auto px-6 lg:px-8 py-10 lg:py-14">
        <div className="flex flex-wrap items-center justify-between gap-4 pb-6 mb-8 border-b border-[#E6E1F0]">
          <div className="flex flex-wrap items-center gap-1.5">
            {(['all', ...ARTICLE_CATEGORIES] as const).map((cat) => {
              const active = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    active
                      ? 'bg-[#30245D] text-white'
                      : 'bg-[#F5F3FA] text-[#5C5470] hover:text-[#30245D]'
                  }`}
                >
                  {cat === 'all' ? 'All Articles' : cat}
                </button>
              );
            })}
          </div>
          <p className="text-xs font-medium text-[#5C5470] tabular-nums">
            {filteredArticles.length} {filteredArticles.length === 1 ? 'article' : 'articles'}
          </p>
        </div>

        {filteredArticles.length === 0 ? (
          <div className="bg-[#F5F3FA] border border-[#E6E1F0] rounded-2xl p-10 text-center space-y-3">
            <BookOpen className="w-7 h-7 text-[#30245D] mx-auto" />
            <h2 className="text-lg font-bold text-[#30245D]">
              No articles in {selectedCategory} yet
            </h2>
            <p className="text-sm text-[#5C5470] max-w-md mx-auto">
              Be the first to share a reflection, practical guide, or story for this topic.
            </p>
            <div className="pt-2">
              <button
                type="button"
                onClick={() => setSubmitOpen(true)}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-bold bg-[#F4C542] text-[#201B2B] rounded-xl hover:bg-[#E5B42E] cursor-pointer"
              >
                <PenLine className="w-4 h-4" />
                Send Your Article
              </button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredArticles.map((article) => {
              const saved = isSaved('article', article.id);
              const dateLabel = article.createdAt ? formatFirestoreTime(article.createdAt) : '';
              return (
                <article
                  key={article.id}
                  onClick={() => navigate(`/articles/${article.slug}`)}
                  className="bg-white border border-[#E6E1F0] rounded-2xl overflow-hidden flex flex-col cursor-pointer card-lift group"
                >
                  {article.imageUrl ? (
                    <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#F5F3FA]">
                      <SafeImage
                        src={article.imageUrl}
                        alt={article.title}
                        className="w-full h-full group-hover:scale-105 transition-transform duration-500"
                      />
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onToggleSave({
                            kind: 'article',
                            id: article.id,
                            title: article.title,
                            subtitle: `${article.category} · ${article.authorName}`,
                            target: `/articles/${article.slug}`,
                          });
                        }}
                        aria-label={saved ? 'Remove bookmark' : 'Bookmark article'}
                        className={`absolute top-3 right-3 w-8 h-8 rounded-full flex items-center justify-center transition-colors cursor-pointer ${
                          saved
                            ? 'bg-[#F4C542] text-[#201B2B]'
                            : 'bg-black/40 text-white hover:bg-black/60'
                        }`}
                      >
                        <Bookmark className="w-3.5 h-3.5" fill={saved ? 'currentColor' : 'none'} />
                      </button>
                    </div>
                  ) : null}

                  <div className="p-5 flex flex-col flex-1">
                    <p className="text-[11px] font-medium text-[#5C5470] tabular-nums">
                      {article.category} · {article.readMinutes} min read
                    </p>
                    <h2 className="mt-1.5 text-lg font-bold text-[#30245D] leading-snug group-hover:underline decoration-[#F4C542] decoration-2 underline-offset-4">
                      {article.title}
                    </h2>
                    <p className="mt-2 text-sm text-[#5C5470] leading-relaxed line-clamp-3 flex-1">
                      {article.summary}
                    </p>
                    <div className="mt-4 pt-3.5 border-t border-[#F5F3FA] flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-[#30245D] truncate">
                          {article.authorName}
                        </p>
                        <p className="text-[11px] text-[#5C5470] truncate">
                          {[article.authorOrganization || article.authorRole, dateLabel !== '—' ? dateLabel : '']
                            .filter(Boolean)
                            .join(' · ')}
                        </p>
                      </div>
                      <ArrowRight className="w-4 h-4 text-[#30245D] shrink-0" />
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {/* Open Send Your Article Callout */}
        <div className="mt-14 bg-[#F5F3FA] border border-[#E6E1F0] rounded-2xl p-7 sm:p-9 grid grid-cols-1 lg:grid-cols-12 gap-7 items-center">
          <div className="lg:col-span-8 space-y-2.5">
            <p className="text-xs font-semibold text-[#5C5470]">Write for SUNFLOWR</p>
            <h2 className="text-2xl font-extrabold text-[#30245D] leading-tight">
              Have a field reflection, guide, or campus story to share?
            </h2>
            <p className="text-sm text-[#5C5470] leading-relaxed max-w-2xl">
              We welcome practical submissions from NGOs, volunteers, corporate CSR teams, educators, and students. Every draft is reviewed before publishing, and your email or phone number stays strictly private.
            </p>
          </div>
          <div className="lg:col-span-4 flex lg:justify-end">
            <button
              type="button"
              onClick={() => setSubmitOpen(true)}
              className="inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-bold bg-[#30245D] text-white rounded-xl hover:bg-[#241A47] transition-colors cursor-pointer min-h-[44px]"
            >
              <PenLine className="w-4 h-4" />
              Send Your Article
            </button>
          </div>
        </div>
      </section>

      <ArticleSubmitModal
        open={submitOpen}
        onClose={() => setSubmitOpen(false)}
        defaultCategory={defaultSubmitCategory}
      />
    </div>
  );
}
