import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Shield } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { OfficialLogo } from '../components/OfficialLogo';

function formatAuthError(err: unknown, lang: 'en' | 'bn'): string {
  const code = (err as { code?: string })?.code || '';
  if (code === 'auth/popup-closed-by-user') {
    return lang === 'bn' ? 'লগইন উইন্ডো বন্ধ করা হয়েছে।' : 'Sign-in window was closed before completion.';
  }
  return (err as { message?: string })?.message || 'Authentication failed.';
}

export function AdminLoginPage() {
  const { lang, profile, isAdmin, ensureAuthReady, signInWithGoogle, logout } = useApp();
  const navigate = useNavigate();
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    ensureAuthReady();
  }, [ensureAuthReady]);

  useEffect(() => {
    if (isAdmin) navigate('/admin', { replace: true });
  }, [isAdmin, navigate]);

  const handleGoogle = async () => {
    setError('');
    setLoading(true);
    try {
      await signInWithGoogle();
    } catch (err) {
      setError(formatAuthError(err, lang));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F4F7F5] flex items-center justify-center px-4 py-12">
      <div className="max-w-md w-full bg-white border border-slate-200 rounded-2xl p-6 sm:p-8">
        <div className="flex flex-col items-center text-center mb-6">
          <OfficialLogo className="h-16 w-auto mb-3" />
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#D92638] mb-1">
            <Shield className="w-4 h-4" aria-hidden="true" />
            <span>{lang === 'bn' ? 'সুরক্ষিত অ্যাডমিন প্রবেশ' : 'Restricted Administrator Access'}</span>
          </div>
          <h1 className="font-display font-bold text-2xl text-slate-900">
            {lang === 'bn' ? 'অ্যাডমিন প্যানেল লগইন' : 'Admin Portal Sign In'}
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            {lang === 'bn'
              ? 'অনুমোদিত অ্যাডমিন অ্যাকাউন্ট দিয়ে প্রবেশ করুন।'
              : 'Sign in with an authorized administrator Google account.'}
          </p>
        </div>

        {error && (
          <div className="mb-4 p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-800">
            {error}
          </div>
        )}

        {profile && !isAdmin ? (
          <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-sm text-amber-900 space-y-3">
            <p>
              {lang === 'bn'
                ? `আপনি বর্তমানে ${profile.email} হিসেবে লগইন আছেন, যার অ্যাডমিন অনুমতি নেই।`
                : `Signed in as ${profile.email}, which does not hold administrator permissions.`}
            </p>
            <button
              type="button"
              onClick={logout}
              className="w-full py-2 px-4 text-xs font-semibold bg-white border border-amber-300 rounded-lg hover:bg-amber-100"
            >
              {lang === 'bn' ? 'অন্য অ্যাকাউন্ট ব্যবহার করুন' : 'Sign Out & Switch Account'}
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={handleGoogle}
            disabled={loading}
            className="w-full h-11 px-4 rounded-lg bg-[#006A4E] hover:bg-[#00543E] text-white text-sm font-semibold flex items-center justify-center gap-2 transition-colors disabled:opacity-50"
          >
            <span>{lang === 'bn' ? 'অ্যাডমিন Google লগইন' : 'Sign In with Google (Admin)'}</span>
          </button>
        )}

        <div className="mt-6 pt-4 border-t border-slate-100 text-center">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-[#006A4E]"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{lang === 'bn' ? 'পাবলিক ডিরেক্টরিতে ফিরুন' : 'Return to Public Directory'}</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
