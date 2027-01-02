import { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  Check,
  Link as LinkIcon,
  PenLine,
  Share2,
} from 'lucide-react';
import { ArticleSubmitModal } from '../components/ArticleSubmitModal';
import { SafeImage } from '../components/SafeImage';
import { useRouter } from '../lib/router';
import { buildWhatsAppShareUrl } from '../lib/shareUtils';
import { formatFirestoreTime, type Article, type SavedItem } from '../types/sunflowr';

interface ArticleDetailPageProps {
  article?: Article;
  allArticles: Article[];
  isLoading?: boolean;
  isSaved: (kind: SavedItem['kind'], id: string) => boolean;
  onToggleSave: (item: Omit<SavedItem, 'key' | 'savedAt'>) => void;
}

export function ArticleDetailPage({
  article,
  allArticles,
  isLoading = false,
  isSaved,
  onToggleSave,
}: ArticleDetailPageProps) {
  const { navigate } = useRouter();
  const [copied, setCopied] = useState(false);
  const [submitOpen, setSubmitOpen] = useState(false);

  if (!article) {
    if (isLoading) {
      return (
        <div className="max-w-3xl mx-auto px-6 py-16 space-y-5 animate-pulse">
          <div className="h-4 w-32 bg-[#E6E1F0] rounded" />
          <div className="h-10 w-4/5 bg-[#E6E1F0] rounded-lg" />
          <div className="h-5 w-1/2 bg-[#F5F3FA] rounded" />
          <div className="aspect-[16/9] w-full bg-[#F5F3FA] rounded-2xl mt-6" />
        </div>
      );
    }

    return (
      <div className="max-w-3xl mx-auto px-6 py-20 text-center space-y-4">
        <h1 className="text-2xl font-extrabold text-[#30245D]">Article not found</h1>
        <p className="text-sm text-[#5C5470]">
          This article may have been moved or is no longer published.
        </p>
        <button
          type="button"
          onClick={() => navigate('/articles')}
          className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-bold bg-[#30245D] text-white rounded-xl hover:bg-[#241A47] cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Writers & Articles
        </button>
      </div>
    );
  }

  const saved = isSaved('article', article.id);
  const shareUrl = `${window.location.origin}/#/articles/${article.slug}`;
  const dateLabel = article.createdAt ? formatFirestoreTime(article.createdAt) : '';
  const paragraphs = article.content
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);
  const related = allArticles
    .filter((a) => a.id !== article.id)
    .slice(0, 3);

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="bg-white min-h-screen">
      <article className="max-w-3xl mx-auto px-6 py-10 lg:py-14">
        <button
          type="button"
          onClick={() => navigate('/articles')}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#5C5470] hover:text-[#30245D] mb-6 cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          All Articles
        </button>

        <header className="space-y-4">
          <p className="text-xs font-semibold text-[#5C5470] tabular-nums">
            {article.category} · {article.readMinutes} min read
            {dateLabel && dateLabel !== '—' ? ` · ${dateLabel}` : ''}
          </p>
          <h1
            className="text-3xl sm:text-4xl lg:text-[42px] font-extrabold text-[#30245D] leading-[1.12] tracking-tight"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            {article.title}
          </h1>
          {article.summary ? (
            <p className="text-base sm:text-lg text-[#5C5470] leading-relaxed">
              {article.summary}
            </p>
          ) : null}

          <div className="pt-4 border-t border-[#E6E1F0] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <p className="text-sm font-bold text-[#30245D]">{article.authorName}</p>
              {(article.authorRole || article.authorOrganization) ? (
                <p className="text-xs text-[#5C5470]">
                  {[article.authorRole, article.authorOrganization].filter(Boolean).join(' · ')}
                </p>
              ) : null}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() =>
                  onToggleSave({
                    kind: 'article',
                    id: article.id,
                    title: article.title,
                    subtitle: `${article.category} · ${article.authorName}`,
                    target: `/articles/${article.slug}`,
                  })
                }
                className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                  saved
                    ? 'bg-[#F4C542] border-[#F4C542] text-[#201B2B]'
                    : 'border-[#E6E1F0] text-[#30245D] hover:bg-[#F5F3FA]'
                }`}
              >
                <Bookmark className="w-3.5 h-3.5" fill={saved ? 'currentColor' : 'none'} />
                {saved ? 'Saved' : 'Save'}
              </button>
              <button
                type="button"
                onClick={handleCopyLink}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold border border-[#E6E1F0] text-[#30245D] hover:bg-[#F5F3FA] cursor-pointer"
              >
                {copied ? <Check className="w-3.5 h-3.5" /> : <LinkIcon className="w-3.5 h-3.5" />}
                {copied ? 'Copied' : 'Copy link'}
              </button>
              <a
                href={buildWhatsAppShareUrl(`${article.title}\n\nRead on SUNFLOWR: ${shareUrl}`)}
                target="_blank"
                rel="noreferrer noopener"
                aria-label="Share on WhatsApp"
                className="inline-flex items-center justify-center w-9 h-9 rounded-lg border border-[#E6E1F0] text-[#30245D] hover:bg-[#F5F3FA]"
              >
                <Share2 className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        </header>

        {article.imageUrl ? (
          <div className="mt-8 rounded-2xl overflow-hidden bg-[#F5F3FA] border border-[#E6E1F0] aspect-[16/9]">
            <SafeImage src={article.imageUrl} alt={article.title} className="w-full h-full" priority />
          </div>
        ) : null}

        <div className="mt-9 space-y-5 text-[16px] sm:text-[17px] text-[#201B2B]/90 leading-[1.75]">
          {paragraphs.map((para, idx) => (
            <p key={idx} className="whitespace-pre-line">
              {para}
            </p>
          ))}
        </div>

        {/* Author / Write CTA */}
        <div className="mt-12 pt-8 border-t border-[#E6E1F0] flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-[#F5F3FA] rounded-2xl p-6">
          <div>
            <p className="text-sm font-bold text-[#30245D]">Want to share your perspective?</p>
            <p className="text-xs text-[#5C5470] mt-1">
              NGOs, volunteers, corporate CSR teams, educators, and students can send an article anytime — no login needed.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setSubmitOpen(true)}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-xs sm:text-sm font-bold bg-[#F4C542] text-[#201B2B] rounded-xl hover:bg-[#E5B42E] whitespace-nowrap shrink-0 cursor-pointer"
          >
            <PenLine className="w-4 h-4" />
            Send Your Article
          </button>
        </div>
      </article>

      {related.length > 0 ? (
        <section className="bg-[#F5F3FA] border-t border-[#E6E1F0]">
          <div className="max-w-7xl mx-auto px-6 lg:px-8 py-12">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-[#30245D]">More Articles</h2>
              <button
                type="button"
                onClick={() => navigate('/articles')}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#30245D] hover:underline cursor-pointer"
              >
                View all <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {related.map((item) => (
                <article
                  key={item.id}
                  onClick={() => navigate(`/articles/${item.slug}`)}
                  className="bg-white border border-[#E6E1F0] rounded-xl p-5 flex flex-col cursor-pointer card-lift"
                >
                  <p className="text-[11px] font-medium text-[#5C5470] tabular-nums">
                    {item.category} · {item.readMinutes} min read
                  </p>
                  <h3 className="mt-1.5 text-base font-bold text-[#30245D] leading-snug">
                    {item.title}
                  </h3>
                  <p className="mt-3 pt-3 border-t border-[#F5F3FA] text-xs font-semibold text-[#5C5470] flex items-center justify-between mt-auto">
                    <span className="truncate">{item.authorName}</span>
                    <ArrowRight className="w-3.5 h-3.5 text-[#30245D] shrink-0" />
                  </p>
                </article>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      <ArticleSubmitModal
        open={submitOpen}
        onClose={() => setSubmitOpen(false)}
        defaultCategory={article.category}
      />
    </div>
  );
}
