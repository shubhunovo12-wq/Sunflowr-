import { useState, type FormEvent } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { submitNewsletterSubscription } from '../lib/dataService';
import { isValidEmail } from '../types/sunflowr';

interface NewsletterBarProps {
  variant?: 'default' | 'prashna';
}

export function NewsletterBar({ variant = 'default' }: NewsletterBarProps) {
  const isPrashna = variant === 'prashna';
  const [email, setEmail] = useState('');
  const [trap, setTrap] = useState('');
  const [loadedAt] = useState<number>(() => Date.now());
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');

    if (trap.trim() !== '') {
      setSubscribed(true);
      return;
    }
    if (Date.now() - loadedAt < 700) {
      setError('Please try again.');
      return;
    }
    if (!isValidEmail(email)) {
      setError('Enter a valid email address.');
      return;
    }

    setSubmitting(true);
    try {
      await submitNewsletterSubscription(email);
      setSubscribed(true);
      setEmail('');
    } catch (err) {
      console.error(err);
      setError('Could not subscribe right now. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (subscribed) {
    return (
      <div
        className={`inline-flex items-center gap-2 text-xs font-semibold ${
          isPrashna ? 'text-[#E36A47]' : 'text-[#F4C542]'
        }`}
      >
        <CheckCircle2 className="w-4 h-4 shrink-0" />
        <span>Subscribed! Thank you for staying in touch.</span>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-2 max-w-sm" noValidate>
      <div aria-hidden="true" className="hidden">
        <input
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={trap}
          onChange={(e) => setTrap(e.target.value)}
        />
      </div>
      <div className="flex flex-col sm:flex-row gap-2">
        <input
          type="email"
          required
          maxLength={200}
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Your email for updates"
          aria-label="Email address for newsletter"
          className={
            isPrashna
              ? 'flex-1 min-w-0 px-3.5 py-2.5 text-sm rounded-none bg-[#1B1A18] border border-[#F4F1EA]/25 text-[#F4F1EA] placeholder:text-[#A8A29E] focus:border-[#D94E28] focus:outline-none transition-colors'
              : 'flex-1 min-w-0 px-3.5 py-2 text-sm rounded-lg bg-white/10 border border-white/25 text-white placeholder:text-white/60 focus:border-[#F4C542] focus:outline-none'
          }
        />
        <button
          type="submit"
          disabled={submitting}
          className={
            isPrashna
              ? 'px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] rounded-none bg-[#D94E28] text-[#F4F1EA] hover:bg-[#BE4120] disabled:opacity-60 transition-colors whitespace-nowrap shrink-0 cursor-pointer'
              : 'px-4 py-2 text-xs font-bold rounded-lg bg-[#F4C542] text-[#201B2B] hover:bg-[#E5B42E] disabled:opacity-60 transition-colors whitespace-nowrap shrink-0 cursor-pointer'
          }
        >
          {submitting ? 'Saving...' : 'Subscribe'}
        </button>
      </div>
      {error ? (
        <p
          role="alert"
          className={`text-[11px] ${isPrashna ? 'text-[#E36A47]' : 'text-[#F4C542]'}`}
        >
          {error}
        </p>
      ) : (
        <p className={`text-[11px] ${isPrashna ? 'text-[#A8A29E]' : 'text-white/60'}`}>
          Occasional event & community updates. Email only, kept private.
        </p>
      )}
    </form>
  );
}
