import { useState, type FormEvent } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { submitPublicEnquiry } from '../lib/dataService';
import {
  isValidEmail,
  type EnquiryType,
  type RelatedEntityType,
} from '../types/sunflowr';

export type QuickFormMode =
  | 'event'
  | 'volunteer'
  | 'community'
  | 'partnership'
  | 'enquiry';

interface QuickActionFormProps {
  mode: QuickFormMode;
  relatedType?: RelatedEntityType;
  relatedId?: string;
  relatedTitle?: string;
  defaultSubject?: string;
  enquiryTypeOverride?: EnquiryType;
  submitLabel?: string;
  optionalPrompt?: string;
  onSubmitted?: () => void;
}

const VOLUNTEER_AREAS = [
  'Teaching & Tutoring',
  'Mentoring',
  'Events & Meetups',
  'Content & Writing',
  'Community Support',
  'Other',
];

const MODE_DEFAULTS: Record<
  QuickFormMode,
  {
    enquiryType: EnquiryType;
    subject: string;
    submitLabel: string;
    successTitle: string;
    successBody: string;
  }
> = {
  event: {
    enquiryType: 'Event participation',
    subject: 'Event registration',
    submitLabel: 'Join Event',
    successTitle: "You're registered!",
    successBody: "We'll contact you with the details.",
  },
  volunteer: {
    enquiryType: 'Education volunteering',
    subject: 'Volunteer interest',
    submitLabel: 'Apply to Volunteer',
    successTitle: 'Thanks for your interest.',
    successBody: "We'll be in touch.",
  },
  community: {
    enquiryType: 'WhatsApp group access',
    subject: 'Community joining request',
    submitLabel: 'Join Community',
    successTitle: 'Request received!',
    successBody: 'Your joining request has been received.',
  },
  partnership: {
    enquiryType: 'Educational collaboration',
    subject: 'Partnership enquiry',
    submitLabel: 'Send Partnership Note',
    successTitle: 'Thank you!',
    successBody: "Partnership enquiry received. We'll be in touch soon.",
  },
  enquiry: {
    enquiryType: 'General enquiry',
    subject: 'General enquiry',
    submitLabel: 'Send Enquiry',
    successTitle: 'Message received.',
    successBody: 'Thank you! We will respond using your contact detail.',
  },
};

export function inferFormModeFromType(type: EnquiryType): QuickFormMode {
  if (type === 'Event participation' || type === 'Organising an event') return 'event';
  if (type === 'Education volunteering' || type === 'Knowledge-sharing contribution') {
    return 'volunteer';
  }
  if (type === 'WhatsApp group access' || type === 'Community participation') return 'community';
  if (type === 'Educational collaboration') return 'partnership';
  return 'enquiry';
}

function parseContact(raw: string): { email: string; phone: string } | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  if (trimmed.includes('@')) {
    return isValidEmail(trimmed) ? { email: trimmed.toLowerCase(), phone: '' } : null;
  }
  const digits = trimmed.replace(/[^\d]/g, '');
  if (digits.length >= 7 && digits.length <= 15) {
    return { email: '', phone: trimmed.slice(0, 40) };
  }
  return null;
}

export function QuickActionForm({
  mode,
  relatedType = 'none',
  relatedId = '',
  relatedTitle = '',
  defaultSubject,
  enquiryTypeOverride,
  submitLabel,
  optionalPrompt,
  onSubmitted,
}: QuickActionFormProps) {
  const cfg = MODE_DEFAULTS[mode];

  const [name, setName] = useState('');
  const [organisation, setOrganisation] = useState('');
  const [contact, setContact] = useState('');
  const [area, setArea] = useState(VOLUNTEER_AREAS[0]);
  const [note, setNote] = useState('');
  const [websiteTrap, setWebsiteTrap] = useState('');
  const [loadedAt] = useState<number>(() => Date.now());
  const [cooldownUntil, setCooldownUntil] = useState<number>(0);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [done, setDone] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');

    // Silent honeypot drop for bots
    if (websiteTrap.trim() !== '') {
      setDone(true);
      return;
    }
    if (Date.now() < cooldownUntil) {
      setError('Please wait a moment before sending again.');
      return;
    }
    if (Date.now() - loadedAt < 800) {
      setError('Please try submitting again in a moment.');
      return;
    }

    if (mode === 'partnership' && organisation.trim().length < 2) {
      setError('Please enter your organisation or group name.');
      return;
    }
    if (name.trim().length < 2) {
      setError('Please enter your name.');
      return;
    }
    const parsed = parseContact(contact);
    if (!parsed) {
      setError('Please enter a valid email address or mobile number.');
      return;
    }
    if ((mode === 'enquiry' || mode === 'partnership') && note.trim().length < 3) {
      setError('Please add a short message.');
      return;
    }

    const finalSubject = (
      defaultSubject ||
      (mode === 'partnership'
        ? `Partner: ${organisation.trim()}`
        : relatedTitle
          ? `${cfg.subject}: ${relatedTitle}`
          : mode === 'volunteer'
            ? `Volunteer: ${area}`
            : cfg.subject)
    ).slice(0, 160);

    const finalMessage =
      mode === 'volunteer'
        ? `Area of interest: ${area}${note.trim() ? `\n${note.trim()}` : ''}`
        : mode === 'partnership'
          ? `Organisation: ${organisation.trim()}\n${note.trim()}`
          : note.trim();

    setSubmitting(true);
    try {
      await submitPublicEnquiry({
        fullName: name.trim(),
        email: parsed.email,
        phone: parsed.phone,
        enquiryType: enquiryTypeOverride || cfg.enquiryType,
        subject: finalSubject,
        message: finalMessage,
        relatedType,
        relatedId,
        relatedTitle: relatedTitle || (mode === 'partnership' ? organisation.trim() : ''),
      });
      setDone(true);
      setCooldownUntil(Date.now() + 25000);
      setName('');
      setOrganisation('');
      setContact('');
      setNote('');
      onSubmitted?.();
    } catch (err) {
      console.error(err);
      setError('Could not save right now. Please check your connection and try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (done) {
    return (
      <div className="bg-[#F5F3FA] border border-[#E6E1F0] rounded-xl p-6 text-center">
        <CheckCircle2 className="w-7 h-7 text-[#30245D] mx-auto mb-2.5" strokeWidth={1.9} />
        <p className="text-base font-bold text-[#30245D]">{cfg.successTitle}</p>
        <p className="mt-1 text-sm text-[#5C5470]">{cfg.successBody}</p>
        <button
          type="button"
          onClick={() => setDone(false)}
          className="mt-4 text-xs font-semibold text-[#30245D] underline underline-offset-4 cursor-pointer"
        >
          Submit another
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3.5" noValidate>
      {/* Hidden honeypot for basic spam protection */}
      <div aria-hidden="true" className="hidden">
        <label htmlFor={`qf-url-${mode}`}>Website</label>
        <input
          id={`qf-url-${mode}`}
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={websiteTrap}
          onChange={(e) => setWebsiteTrap(e.target.value)}
        />
      </div>

      {mode === 'partnership' ? (
        <div>
          <label className="block text-xs font-semibold text-[#201B2B] mb-1">
            Organisation name
          </label>
          <input
            type="text"
            required
            maxLength={120}
            value={organisation}
            onChange={(e) => setOrganisation(e.target.value)}
            placeholder="NGO, community, college club, or institution"
            className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#E6E1F0] rounded-lg text-[#201B2B] focus:border-[#30245D] focus:ring-2 focus:ring-[#30245D]/15 outline-none"
          />
        </div>
      ) : null}

      <div>
        <label className="block text-xs font-semibold text-[#201B2B] mb-1">
          {mode === 'partnership' ? "Contact person's name" : 'Name'}
        </label>
        <input
          type="text"
          required
          maxLength={120}
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Your name"
          className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#E6E1F0] rounded-lg text-[#201B2B] focus:border-[#30245D] focus:ring-2 focus:ring-[#30245D]/15 outline-none"
        />
      </div>

      <div>
        <label className="block text-xs font-semibold text-[#201B2B] mb-1">
          Email or mobile number
        </label>
        <input
          type="text"
          required
          maxLength={200}
          value={contact}
          onChange={(e) => setContact(e.target.value)}
          placeholder="you@example.com or +91 98..."
          className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#E6E1F0] rounded-lg text-[#201B2B] focus:border-[#30245D] focus:ring-2 focus:ring-[#30245D]/15 outline-none"
        />
      </div>

      {mode === 'volunteer' ? (
        <div>
          <label className="block text-xs font-semibold text-[#201B2B] mb-1.5">
            Area of interest
          </label>
          <div className="flex flex-wrap gap-1.5">
            {VOLUNTEER_AREAS.map((opt) => (
              <button
                key={opt}
                type="button"
                onClick={() => setArea(opt)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                  area === opt
                    ? 'bg-[#30245D] text-white'
                    : 'bg-[#F5F3FA] text-[#5C5470] hover:text-[#30245D]'
                }`}
              >
                {opt}
              </button>
            ))}
          </div>
        </div>
      ) : null}

      {mode === 'event' ? (
        <div>
          <label className="block text-xs font-semibold text-[#201B2B] mb-1">
            {optionalPrompt || 'Any question for the host?'}{' '}
            <span className="font-normal text-[#5C5470]">(optional)</span>
          </label>
          <input
            type="text"
            maxLength={300}
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Optional note or topic question"
            className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#E6E1F0] rounded-lg text-[#201B2B] focus:border-[#30245D] focus:ring-2 focus:ring-[#30245D]/15 outline-none"
          />
        </div>
      ) : null}

      {mode === 'community' ? (
        <div>
          <label className="block text-xs font-semibold text-[#201B2B] mb-1">
            Why would you like to join?{' '}
            <span className="font-normal text-[#5C5470]">(optional)</span>
          </label>
          <input
            type="text"
            maxLength={300}
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="A few words is plenty"
            className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#E6E1F0] rounded-lg text-[#201B2B] focus:border-[#30245D] focus:ring-2 focus:ring-[#30245D]/15 outline-none"
          />
        </div>
      ) : null}

      {mode === 'enquiry' || mode === 'partnership' ? (
        <div>
          <label className="block text-xs font-semibold text-[#201B2B] mb-1">
            {mode === 'partnership' ? 'Short message' : 'Message'}
          </label>
          <textarea
            rows={3}
            required
            maxLength={1000}
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder={
              mode === 'partnership'
                ? 'How would you like to collaborate?'
                : 'How can we help?'
            }
            className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#E6E1F0] rounded-lg text-[#201B2B] focus:border-[#30245D] focus:ring-2 focus:ring-[#30245D]/15 outline-none resize-y"
          />
        </div>
      ) : null}

      {error ? (
        <p
          role="alert"
          className="text-xs font-medium text-red-700 bg-red-50 border border-red-200 rounded-lg px-3.5 py-2"
        >
          {error}
        </p>
      ) : null}

      <button
        type="submit"
        disabled={submitting}
        className="w-full sm:w-auto inline-flex items-center justify-center px-6 py-2.5 text-sm font-bold bg-[#F4C542] text-[#201B2B] rounded-lg hover:bg-[#E5B42E] disabled:opacity-60 transition-colors cursor-pointer min-h-[44px]"
      >
        {submitting ? 'Submitting...' : submitLabel || cfg.submitLabel}
      </button>

      <p className="text-[11px] text-[#5C5470] leading-relaxed">
        No account needed. Your contact detail is kept private and used only to respond to this request.
      </p>
    </form>
  );
}
