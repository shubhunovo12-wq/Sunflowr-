import { useEffect, useState, type FormEvent } from 'react';
import { CheckCircle2, Loader2, PenLine, X } from 'lucide-react';
import { submitPublicArticle } from '../lib/dataService';
import {
  ARTICLE_CATEGORIES,
  estimateReadMinutes,
  isValidEmail,
  type ArticleCategory,
} from '../types/sunflowr';

interface ArticleSubmitModalProps {
  open: boolean;
  onClose: () => void;
  defaultCategory?: ArticleCategory;
}

const inputCls =
  'w-full px-3.5 py-2.5 text-sm bg-white border border-[#E6E1F0] rounded-xl text-[#201B2B] placeholder:text-[#5C5470]/60 focus:border-[#30245D] focus:ring-2 focus:ring-[#30245D]/15 outline-none';
const labelCls = 'block text-xs font-semibold text-[#30245D] mb-1.5';

export function ArticleSubmitModal({
  open,
  onClose,
  defaultCategory = 'NGOs & Impact',
}: ArticleSubmitModalProps) {
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<ArticleCategory>(defaultCategory);
  const [authorName, setAuthorName] = useState('');
  const [authorRole, setAuthorRole] = useState('');
  const [authorOrganization, setAuthorOrganization] = useState('');
  const [authorContact, setAuthorContact] = useState('');
  const [summary, setSummary] = useState('');
  const [content, setContent] = useState('');
  const [consent, setConsent] = useState(true);
  const [websiteTrap, setWebsiteTrap] = useState(''); // Honeypot spam trap
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (open) {
      setCategory(defaultCategory);
      setError('');
    }
  }, [open, defaultCategory]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  const resetAndClose = () => {
    setSubmitted(false);
    setTitle('');
    setAuthorName('');
    setAuthorRole('');
    setAuthorOrganization('');
    setAuthorContact('');
    setSummary('');
    setContent('');
    setError('');
    onClose();
  };

  if (!open) return null;

  const wordCount = content.trim() ? content.trim().split(/\s+/).filter(Boolean).length : 0;
  const estMinutes = wordCount > 0 ? estimateReadMinutes(content) : 0;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');

    if (websiteTrap.trim()) {
      setError('Submission blocked. Please try again.');
      return;
    }

    const cleanTitle = title.trim();
    const cleanName = authorName.trim();
    const cleanContact = authorContact.trim();
    const cleanContent = content.trim();

    if (cleanTitle.length < 4) {
      return setError('Please add a clear article title (at least 4 characters).');
    }
    if (cleanName.length < 2) {
      return setError('Please enter your name.');
    }
    const contactDigits = cleanContact.replace(/\D/g, '');
    if (!isValidEmail(cleanContact) && contactDigits.length < 7) {
      return setError('Enter a valid email address or mobile number so we can reach you privately.');
    }
    if (cleanContent.length < 60) {
      return setError('Please write at least 60 characters for your article draft.');
    }
    if (!consent) {
      return setError('Please confirm editorial review permission before submitting.');
    }

    setSubmitting(true);
    try {
      await submitPublicArticle({
        title: cleanTitle,
        category,
        summary: summary.trim(),
        content: cleanContent,
        authorName: cleanName,
        authorRole: authorRole.trim(),
        authorOrganization: authorOrganization.trim(),
        authorContact: cleanContact,
      });
      setSubmitted(true);
    } catch (err) {
      console.error('Article submission failed:', err);
      setError('Could not send your article right now. Please check your connection and try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#201B2B]/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Send Your Article"
      onClick={resetAndClose}
    >
      <div
        className="bg-white border border-[#E6E1F0] rounded-t-2xl sm:rounded-2xl max-w-2xl w-full max-h-[92vh] overflow-y-auto p-6 sm:p-7 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 pb-4 mb-5 border-b border-[#E6E1F0]">
          <div>
            <p className="text-xs font-semibold text-[#5C5470] mb-1 inline-flex items-center gap-1.5">
              <PenLine className="w-3.5 h-3.5 text-[#30245D]" />
              No account needed
            </p>
            <h2 className="text-xl sm:text-2xl font-extrabold text-[#30245D] leading-tight">
              Send Your Article
            </h2>
            <p className="text-xs sm:text-sm text-[#5C5470] mt-1 leading-relaxed">
              Share a story, lesson, or reflection from your NGO, volunteering, corporate CSR initiative, or campus. Your email or phone stays strictly private.
            </p>
          </div>
          <button
            type="button"
            onClick={resetAndClose}
            aria-label="Close"
            className="p-2 rounded-lg text-[#5C5470] hover:bg-[#F5F3FA] cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {submitted ? (
          <div className="py-10 text-center space-y-4">
            <div className="w-12 h-12 rounded-full bg-[#F4C542]/25 text-[#30245D] flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold text-[#30245D]">Article received. Thank you!</h3>
            <p className="text-sm text-[#5C5470] max-w-md mx-auto leading-relaxed">
              Our editorial team will review your submission and reach out privately if we need any edits before publishing it live on SUNFLOWR.
            </p>
            <div className="pt-2">
              <button
                type="button"
                onClick={resetAndClose}
                className="px-6 py-2.5 text-sm font-bold bg-[#30245D] text-white rounded-xl hover:bg-[#241A47] cursor-pointer"
              >
                Back to Articles
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Honeypot */}
            <input
              type="text"
              tabIndex={-1}
              autoComplete="off"
              aria-hidden="true"
              className="hidden"
              value={websiteTrap}
              onChange={(e) => setWebsiteTrap(e.target.value)}
            />

            <div>
              <label htmlFor="art-title" className={labelCls}>
                Article title *
              </label>
              <input
                id="art-title"
                className={inputCls}
                maxLength={160}
                placeholder="e.g., What a 4-week reading circle taught our volunteers"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="art-category" className={labelCls}>
                  Category *
                </label>
                <select
                  id="art-category"
                  className={inputCls}
                  value={category}
                  onChange={(e) => setCategory(e.target.value as ArticleCategory)}
                >
                  {ARTICLE_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="art-name" className={labelCls}>
                  Your name *
                </label>
                <input
                  id="art-name"
                  className={inputCls}
                  maxLength={100}
                  placeholder="Shown as the author"
                  value={authorName}
                  onChange={(e) => setAuthorName(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="art-org" className={labelCls}>
                  Organisation / college / company (optional)
                </label>
                <input
                  id="art-org"
                  className={inputCls}
                  maxLength={120}
                  placeholder="NGO, club, CSR team, or institution"
                  value={authorOrganization}
                  onChange={(e) => setAuthorOrganization(e.target.value)}
                />
              </div>
              <div>
                <label htmlFor="art-role" className={labelCls}>
                  Your role (optional)
                </label>
                <input
                  id="art-role"
                  className={inputCls}
                  maxLength={100}
                  placeholder="Volunteer, Educator, CSR Lead, Student..."
                  value={authorRole}
                  onChange={(e) => setAuthorRole(e.target.value)}
                />
              </div>
            </div>

            <div>
              <label htmlFor="art-contact" className={labelCls}>
                Private email or mobile number *
              </label>
              <input
                id="art-contact"
                className={inputCls}
                maxLength={200}
                placeholder="Never shown publicly — only for editorial follow-up"
                value={authorContact}
                onChange={(e) => setAuthorContact(e.target.value)}
                required
              />
            </div>

            <div>
              <label htmlFor="art-summary" className={labelCls}>
                One-line summary (optional)
              </label>
              <input
                id="art-summary"
                className={inputCls}
                maxLength={400}
                placeholder="Brief teaser shown on the article card"
                value={summary}
                onChange={(e) => setSummary(e.target.value)}
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label htmlFor="art-content" className="text-xs font-semibold text-[#30245D]">
                  Your article *
                </label>
                <span className="text-[11px] font-medium text-[#5C5470] tabular-nums">
                  {wordCount} words{estMinutes > 0 ? ` · ~${estMinutes} min read` : ''}
                </span>
              </div>
              <textarea
                id="art-content"
                rows={8}
                maxLength={25000}
                className={`${inputCls} leading-relaxed`}
                placeholder="Write clearly in plain paragraphs. Blank lines create new paragraphs."
                value={content}
                onChange={(e) => setContent(e.target.value)}
                required
              />
            </div>

            <label className="flex items-start gap-2.5 text-xs text-[#5C5470] leading-relaxed cursor-pointer">
              <input
                type="checkbox"
                checked={consent}
                onChange={(e) => setConsent(e.target.checked)}
                className="mt-0.5 accent-[#30245D]"
              />
              <span>
                This is my own original writing or authorised by my organisation. I consent to SUNFLOWR reviewing and editing it for clarity before publication. My contact detail remains private.
              </span>
            </label>

            {error ? (
              <p className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-lg px-3.5 py-2.5">
                {error}
              </p>
            ) : null}

            <div className="flex flex-col-reverse sm:flex-row sm:items-center justify-end gap-3 pt-3 border-t border-[#E6E1F0]">
              <button
                type="button"
                onClick={resetAndClose}
                className="px-4 py-2.5 text-sm font-medium text-[#5C5470] border border-[#E6E1F0] rounded-xl hover:bg-[#F5F3FA] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center justify-center gap-2 px-6 py-2.5 text-sm font-bold bg-[#F4C542] text-[#201B2B] rounded-xl hover:bg-[#E5B42E] disabled:opacity-60 cursor-pointer min-h-[44px]"
              >
                {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <PenLine className="w-4 h-4" />}
                {submitting ? 'Sending...' : 'Send Article for Review'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
