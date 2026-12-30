import { useState, type ReactNode } from 'react';
import { signInWithPopup, signOut, type User } from 'firebase/auth';
import { ArrowLeft, LogOut, ShieldAlert } from 'lucide-react';
import { BrandMark } from '../../components/BrandMark';
import { auth, googleProvider } from '../../lib/firebase';
import { useRouter } from '../../lib/router';

interface AdminAuthGateProps {
  user: User | null;
  authReady: boolean;
  isAuthorizedAdmin: boolean;
  children: ReactNode;
}

export function AdminAuthGate({
  user,
  authReady,
  isAuthorizedAdmin,
  children,
}: AdminAuthGateProps) {
  const { navigate } = useRouter();
  const [signingIn, setSigningIn] = useState(false);
  const [error, setError] = useState('');

  const handleSignIn = async () => {
    setError('');
    setSigningIn(true);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      console.error(err);
      setError('Sign-in was cancelled or could not be completed. Please try again.');
    } finally {
      setSigningIn(false);
    }
  };

  if (!authReady) {
    return (
      <div className="min-h-screen bg-[#F5F3FA] flex items-center justify-center p-6">
        <p className="text-sm text-[#5C5470]">Checking administrator session...</p>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-[#F5F3FA] flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-white border border-[#E6E1F0] rounded-xl p-8">
          <div className="flex items-center gap-2.5 mb-6">
            <BrandMark size={26} />
            <span
              className="text-lg font-extrabold tracking-tight text-[#30245D]"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              SUNFLOWR
            </span>
          </div>
          <h1 className="text-2xl font-bold text-[#30245D]">Administrator Access</h1>
          <p className="mt-2 text-sm text-[#5C5470] leading-relaxed">
            This private workspace is restricted to the authorized SUNFLOWR administrator. Public visitors cannot register or create accounts.
          </p>

          {error ? (
            <p role="alert" className="mt-4 text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg px-3.5 py-2.5">
              {error}
            </p>
          ) : null}

          <button
            type="button"
            onClick={handleSignIn}
            disabled={signingIn}
            className="mt-6 w-full py-3 px-5 text-sm font-semibold bg-[#30245D] text-white rounded-lg hover:bg-[#241A47] disabled:opacity-60 transition-colors cursor-pointer min-h-[44px]"
          >
            {signingIn ? 'Signing in...' : 'Sign in with Google'}
          </button>

          <button
            type="button"
            onClick={() => navigate('/')}
            className="mt-4 w-full py-2.5 text-sm font-medium text-[#5C5470] hover:text-[#30245D] inline-flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            Return to public website
          </button>
        </div>
      </div>
    );
  }

  if (!isAuthorizedAdmin) {
    return (
      <div className="min-h-screen bg-[#F5F3FA] flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-white border border-[#E6E1F0] rounded-xl p-8">
          <ShieldAlert className="w-8 h-8 text-[#30245D] mb-4" strokeWidth={1.75} />
          <h1 className="text-2xl font-bold text-[#30245D]">Access Restricted</h1>
          <p className="mt-2 text-sm text-[#5C5470] leading-relaxed">
            You are signed in as <span className="font-medium text-[#201B2B]">{user.email}</span>, which is not authorized to manage SUNFLOWR.
          </p>
          <p className="mt-3 text-xs text-[#5C5470] leading-relaxed">
            Please sign in with an authorized SUNFLOWR administrator account.
          </p>
          <div className="mt-6 flex flex-col gap-3">
            <button
              type="button"
              onClick={() => signOut(auth)}
              className="w-full py-2.5 px-4 text-sm font-semibold bg-[#30245D] text-white rounded-lg hover:bg-[#241A47] inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              Sign out
            </button>
            <button
              type="button"
              onClick={() => navigate('/')}
              className="w-full py-2 text-sm font-medium text-[#5C5470] hover:text-[#30245D] cursor-pointer"
            >
              Return to public website
            </button>
          </div>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
