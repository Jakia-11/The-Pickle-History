import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { UserCheck } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext.tsx';
import { useStore } from '../contexts/StoreContext.tsx';
import { Button } from '../components/Button.tsx';

export function AuthPage() {
  const {
    user,
    googleOAuthEnabled,
    signInWithEmail,
    registerWithEmail,
    signInWithGoogle,
    signInAsGuest,
  } = useAuth();
  const { showToast } = useStore();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const redirectTo = searchParams.get('redirect') || '/profile';

  const [mode, setMode] = useState<'signin' | 'register'>('signin');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [guestLoading, setGuestLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (user) {
      navigate(redirectTo, { replace: true });
    }
  }, [user, navigate, redirectTo]);

  async function handleEmailSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      if (mode === 'signin') {
        await signInWithEmail(email.trim(), password);
        showToast('Welcome back to The Pickle Story!');
      } else {
        await registerWithEmail(email.trim(), password, fullName.trim());
        showToast('Account created! Welcome to our cellar.');
      }
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Authentication failed.');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleGuest() {
    setError(null);
    setGuestLoading(true);
    try {
      await signInAsGuest();
      showToast('Continuing as Guest — your cart and orders are saved for this session.');
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Guest sign-in is currently unavailable.');
    } finally {
      setGuestLoading(false);
    }
  }

  async function handleGoogle() {
    setError(null);
    try {
      await signInWithGoogle();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Google sign-in is not configured yet.');
    }
  }

  return (
    <div className="mx-auto max-w-md px-4 py-12">
      <div className="rounded-md border border-[#E8DCC4] bg-white p-6 sm:p-8 shadow-warm space-y-6">
        <div className="text-center">
          <h1 className="font-serif text-3xl font-semibold text-[#301102]">
            {mode === 'signin' ? 'Welcome Back' : 'Create Your Pantry Account'}
          </h1>
          <p className="mt-1.5 text-sm text-[#51443E]">
            Sign in to view past orders, saved Dhaka addresses, or continue instantly as a guest.
          </p>
        </div>

        {/* Continue as Guest — Prominent & Always Working */}
        <div className="rounded-md border border-[#E8DCC4] bg-[#F4EBD9] p-4 space-y-2.5">
          <Button
            variant="primary"
            size="lg"
            isLoading={guestLoading}
            onClick={handleGuest}
            className="w-full"
          >
            <UserCheck className="h-4 w-4" />
            Continue as Guest
          </Button>
          <p className="text-[11px] text-center text-[#51443E]">
            Shop, save wishlist jars, and place demo orders without creating a password. You can upgrade later on checkout confirmation.
          </p>
        </div>

        <div className="relative flex items-center py-1">
          <div className="flex-grow border-t border-[#E8DCC4]" />
          <span className="mx-3 text-xs text-[#84746D]">or with email</span>
          <div className="flex-grow border-t border-[#E8DCC4]" />
        </div>

        {/* Mode Switcher */}
        <div className="grid grid-cols-2 gap-1 rounded-sm bg-[#F4EBD9] p-1">
          <button
            type="button"
            onClick={() => setMode('signin')}
            className={`rounded-sm py-2 text-xs font-semibold cursor-pointer ${
              mode === 'signin' ? 'bg-white text-[#301102] shadow-xs' : 'text-[#51443E]'
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => setMode('register')}
            className={`rounded-sm py-2 text-xs font-semibold cursor-pointer ${
              mode === 'register' ? 'bg-white text-[#301102] shadow-xs' : 'text-[#51443E]'
            }`}
          >
            Register
          </button>
        </div>

        <form onSubmit={handleEmailSubmit} className="space-y-4">
          {mode === 'register' && (
            <label className="block">
              <span className="text-xs font-semibold text-[#51443E]">Full Name</span>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Ayesha Rahman"
                className="mt-1 w-full rounded-sm border border-[#E8DCC4] bg-[#FAF5EB] px-3.5 py-2.5 text-sm text-[#1D1C16]"
              />
            </label>
          )}

          <label className="block">
            <span className="text-xs font-semibold text-[#51443E]">Email Address</span>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="mt-1 w-full rounded-sm border border-[#E8DCC4] bg-[#FAF5EB] px-3.5 py-2.5 text-sm text-[#1D1C16]"
            />
          </label>

          <label className="block">
            <span className="text-xs font-semibold text-[#51443E]">Password</span>
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Minimum 6 characters"
              className="mt-1 w-full rounded-sm border border-[#E8DCC4] bg-[#FAF5EB] px-3.5 py-2.5 text-sm text-[#1D1C16]"
            />
          </label>

          {error && (
            <div
              role="alert"
              className="rounded-sm border border-[#B23B15]/40 bg-[#FFF5F5] px-3 py-2 text-xs text-[#93000A]"
            >
              {error}
            </div>
          )}

          <Button type="submit" variant="secondary" size="lg" isLoading={submitting} className="w-full">
            {mode === 'signin' ? 'Sign In with Email' : 'Create Account'}
          </Button>
        </form>

        {/* Google OAuth Button — gracefully disabled when not configured */}
        <div className="pt-2 border-t border-[#E8DCC4]">
          <button
            type="button"
            disabled={!googleOAuthEnabled}
            onClick={handleGoogle}
            className="flex w-full items-center justify-center gap-2 rounded-sm border border-[#E8DCC4] bg-white px-4 py-2.5 text-sm font-semibold text-[#301102] hover:bg-[#FAF5EB] disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
          >
            Continue with Google
          </button>
          {!googleOAuthEnabled && (
            <p className="mt-2 text-[11px] text-center text-[#84746D]">
              Google sign-in is disabled until Google OAuth is enabled in your Supabase &amp; Vercel settings. Guest and Email sign-in work immediately.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
