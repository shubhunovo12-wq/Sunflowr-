import { ArrowLeft } from 'lucide-react';
import { useRouter } from '../lib/router';

export function LegalPage({ type }: { type: 'privacy' | 'terms' }) {
  const { navigate } = useRouter();
  const isPrivacy = type === 'privacy';

  return (
    <div className="bg-white border-b border-[#E6E1F0]">
      <div className="max-w-3xl mx-auto px-6 lg:px-8 py-16 lg:py-22">
        <button
          type="button"
          onClick={() => navigate('/')}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#5C5470] hover:text-[#30245D] mb-8 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Home
        </button>

        <h1 className="text-4xl font-bold text-[#30245D] mb-8">
          {isPrivacy ? 'Privacy Policy' : 'Terms & Conditions'}
        </h1>

        {isPrivacy ? (
          <div className="space-y-6 text-base text-[#201B2B]/85 leading-relaxed">
            <section>
              <h2 className="text-xl font-bold text-[#30245D] mb-2">Minimal information & no account required</h2>
              <p>
                Visitors can explore and participate across SUNFLOWR without creating an account or password. When you join an event, volunteer, request a community group, send a partnership note, or subscribe to updates, we collect only the minimum details needed (such as your name and either an email address or mobile number, or email only for the newsletter).
              </p>
            </section>
            <section>
              <h2 className="text-xl font-bold text-[#30245D] mb-2">How information is protected</h2>
              <p>
                Submitted contact details, registrations, subscriber emails, and administrator notes are readable exclusively by authorized SUNFLOWR administrators. They are never displayed publicly on the website or sold to third parties.
              </p>
            </section>
            <section>
              <h2 className="text-xl font-bold text-[#30245D] mb-2">Data retention</h2>
              <p>
                We keep event registrations, joining requests, and enquiries only as long as needed to coordinate the activity or respond to you. Inactive, duplicate, spam, or completed records are reviewed and deleted periodically by the administrator.
              </p>
            </section>
            <section>
              <h2 className="text-xl font-bold text-[#30245D] mb-2">WhatsApp groups</h2>
              <p>
                SUNFLOWR acts as a directory for discovering communities. Conversations inside WhatsApp occur on WhatsApp under WhatsApp’s own terms and privacy practices. Private group invitation links are never exposed publicly on this site.
              </p>
            </section>
            <section>
              <h2 className="text-xl font-bold text-[#30245D] mb-2">Updates & removal requests</h2>
              <p>
                If you would like your submitted details updated, unsubscribed, or permanently deleted, send a quick note through the Contact Us page.
              </p>
            </section>
          </div>
        ) : (
          <div className="space-y-6 text-base text-[#201B2B]/85 leading-relaxed">
            <section>
              <h2 className="text-xl font-bold text-[#30245D] mb-2">Purpose of the platform</h2>
              <p>
                SUNFLOWR is an independent education and social-impact platform designed to connect people through learning sessions, open discussions, knowledge sharing, volunteering, events, and moderated communities.
              </p>
            </section>
            <section>
              <h2 className="text-xl font-bold text-[#30245D] mb-2">Respectful participation</h2>
              <p>
                Participants joining sessions, discussions, meetups, or WhatsApp groups agree to interact respectfully, refrain from spam or harassment, and follow group-specific guidelines published on each community page.
              </p>
            </section>
            <section>
              <h2 className="text-xl font-bold text-[#30245D] mb-2">Schedules & links</h2>
              <p>
                Event schedules, session availability, and group invitation links are maintained by the SUNFLOWR administrator. Participation requests may be reviewed to preserve safe, focused learning spaces.
              </p>
            </section>
          </div>
        )}
      </div>
    </div>
  );
}
