import { useState } from 'react';
import {
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  type User,
} from 'firebase/auth';
import {
  AlertTriangle,
  CheckCircle2,
  Eye,
  EyeOff,
  Lock,
  Mail,
  RotateCw,
} from 'lucide-react';
import christmasAuthBackdrop from '../assets/images/christmas_auth_backdrop_1797722401231.jpg';
import { firebaseAuth, googleAuthProvider } from '../lib/firebase';
import { getFestiveSeasonInfo, type FestiveSeasonInfo } from '../lib/season';
import { ChristmasLightsStrand, HollyCornerSprig, SnowDriftBorder } from './FestiveDecorations';
import { FestiveSnowCanvas } from './FestiveSnowCanvas';
import { LyrihostLogo } from './LyrihostLogo';
import { MatrixRainCanvas } from './MatrixRainCanvas';
import type { AuthUser } from '../types/lyrihost';

interface AuthViewProps {
  onAuthenticated: (token: string, user: AuthUser) => void;
  season?: FestiveSeasonInfo;
}

type AuthTab = 'login' | 'signup';

function GoogleMark() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="h-4 w-4 shrink-0">
      <path
        fill="#4285F4"
        d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24z"
      />
      <path
        fill="#FBBC05"
        d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96z"
      />
    </svg>
  );
}

function mapFirebaseAuthError(err: unknown): string {
  const code =
    typeof err === 'object' && err !== null && 'code' in err
      ? String((err as { code?: unknown }).code)
      : '';
  switch (code) {
    case 'auth/invalid-email':
      return 'Please enter a valid email address.';
    case 'auth/user-disabled':
      return 'This account has been disabled.';
    case 'auth/user-not-found':
    case 'auth/wrong-password':
    case 'auth/invalid-credential':
      return 'Invalid email or password.';
    case 'auth/email-already-in-use':
      return 'An account with this email already exists. Please log in instead.';
    case 'auth/weak-password':
      return 'Password must be at least 6 characters.';
    case 'auth/too-many-requests':
      return 'Too many attempts. Please wait a moment and try again.';
    case 'auth/popup-closed-by-user':
      return 'Google sign-in popup was closed before completing sign-in.';
    case 'auth/popup-blocked':
      return 'Sign-in popup was blocked by your browser. Please allow popups and try again.';
    case 'auth/unauthorized-domain':
      return 'This domain is not authorized in Firebase Authentication → Settings → Authorized domains.';
    case 'auth/operation-not-allowed':
      return 'Email/Password sign-in is not enabled yet in Firebase Console (Authentication → Sign-in method → Email/Password).';
    default:
      return err instanceof Error ? err.message : 'Authentication failed. Please try again.';
  }
}

export function AuthView({ onAuthenticated, season }: AuthViewProps) {
  const activeSeason = season ?? getFestiveSeasonInfo();
  const [tab, setTab] = useState<AuthTab>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [googleBusy, setGoogleBusy] = useState(false);
  const [resetBusy, setResetBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [backdropFailed, setBackdropFailed] = useState(false);

  const exchangeFirebaseSession = async (fbUser: User, termsAccepted: boolean) => {
    const idToken = await fbUser.getIdToken(true);
    const resp = await fetch('/api/auth/firebase', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        idToken,
        acceptedTerms: termsAccepted,
      }),
    });
    const data = (await resp.json()) as {
      token?: string;
      user?: AuthUser;
      error?: string;
    };
    if (!resp.ok || !data.token || !data.user) {
      throw new Error(data.error || 'Unable to create Lyrihost session.');
    }
    onAuthenticated(data.token, data.user);
  };

  const switchTab = (next: AuthTab) => {
    setTab(next);
    setError(null);
    setNotice(null);
  };

  const handleGoogleSignIn = async () => {
    setError(null);
    setNotice(null);
    setGoogleBusy(true);
    try {
      const cred = await signInWithPopup(firebaseAuth, googleAuthProvider);
      await exchangeFirebaseSession(cred.user, true);
    } catch (err) {
      setError(mapFirebaseAuthError(err));
    } finally {
      setGoogleBusy(false);
    }
  };

  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setNotice(null);

    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(cleanEmail)) {
      setError('Please enter a valid email address.');
      return;
    }

    if (tab === 'signup') {
      if (password.length < 6) {
        setError('Password must be at least 6 characters.');
        return;
      }
      if (password !== confirmPassword) {
        setError('Passwords do not match.');
        return;
      }
      if (!acceptedTerms) {
        setError(
          'You must agree to the Lyrihost Acceptable Use Consent prohibiting bug bots, WhatsApp crashers, malware, and abusive scripts.'
        );
        return;
      }

      setSubmitting(true);
      try {
        const cred = await createUserWithEmailAndPassword(firebaseAuth, cleanEmail, password);
        await exchangeFirebaseSession(cred.user, true);
      } catch (err) {
        setError(mapFirebaseAuthError(err));
      } finally {
        setSubmitting(false);
      }
      return;
    }

    if (!password) {
      setError('Please enter your password.');
      return;
    }

    setSubmitting(true);
    try {
      const cred = await signInWithEmailAndPassword(firebaseAuth, cleanEmail, password);
      await exchangeFirebaseSession(cred.user, true);
    } catch (err) {
      setError(mapFirebaseAuthError(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleForgotPassword = async () => {
    setError(null);
    setNotice(null);
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(cleanEmail)) {
      setError('Enter your email address above first to receive a password reset link.');
      return;
    }

    setResetBusy(true);
    try {
      await sendPasswordResetEmail(firebaseAuth, cleanEmail);
      setNotice(`Password reset link sent to ${cleanEmail}. Check your inbox.`);
    } catch (err) {
      setError(mapFirebaseAuthError(err));
    } finally {
      setResetBusy(false);
    }
  };

  const isBusy = submitting || googleBusy || resetBusy;

  const isFestive = activeSeason.active;

  return (
    <div
      className={`relative flex min-h-screen flex-col justify-center overflow-x-clip px-4 py-12 text-slate-200 ${
        isFestive ? 'theme-christmas' : 'bg-[#080305]'
      }`}
    >
      {isFestive && !backdropFailed && (
        <>
          <img
            src={christmasAuthBackdrop}
            alt="Snowy evergreen pine forest framed with warm golden Christmas lights and ruby ornaments"
            referrerPolicy="no-referrer"
            onError={() => setBackdropFailed(true)}
            className="pointer-events-none fixed inset-0 h-full w-full object-cover opacity-80"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none fixed inset-0 bg-[radial-gradient(ellipse_60%_55%_at_50%_50%,rgba(6,14,10,0.68)_0%,rgba(5,11,8,0.52)_55%,rgba(3,7,5,0.78)_100%)]"
          />
        </>
      )}

      {isFestive && <ChristmasLightsStrand className="fixed inset-x-0 top-0 z-20" count={22} />}

      {isFestive ? (
        <FestiveSnowCanvas intensity="full" />
      ) : (
        <MatrixRainCanvas intensity="subtle" hasAlert={false} />
      )}

      <div className="relative z-10 mx-auto w-full max-w-md space-y-6">
        <div className="flex flex-col items-center text-center">
          <LyrihostLogo festive={isFestive} />
          {isFestive ? (
            <>
              <p className="mt-3 font-display text-2xl font-semibold tracking-wide text-amber-100 drop-shadow-[0_2px_10px_rgba(0,0,0,0.75)] sm:text-[26px]">
                Merry Christmas &amp; Happy Hosting
              </p>
              <p className="mt-1.5 text-xs text-emerald-100/90 drop-shadow-[0_1px_6px_rgba(0,0,0,0.8)]">
                Festive Bonus · {activeSeason.christmasMaxDeployments} Free Deployments ({activeSeason.freeDurationDays} Days)
              </p>
              <p className="mt-1 text-[11px] text-amber-200/95 tabular-nums drop-shadow-[0_1px_6px_rgba(0,0,0,0.85)]">
                {activeSeason.daysRemaining} {activeSeason.daysRemaining === 1 ? 'day' : 'days'} left · Returns to {activeSeason.normalMaxDeployments} free deployment on Jan 6
              </p>
            </>
          ) : (
            <p className="mt-2.5 text-xs text-slate-400">
              Bot Hosting Console · {activeSeason.normalMaxDeployments} Free Deployment ({activeSeason.freeDurationDays} Days)
            </p>
          )}
        </div>

        <section
          className={`relative rounded-lg border p-6 sm:p-7 ${
            isFestive
              ? 'christmas-auth-card border-amber-400/35'
              : 'atelier-panel border-red-500/30'
          }`}
        >
          {isFestive ? (
            <>
              <SnowDriftBorder />
              <HollyCornerSprig position="top-left" />
              <HollyCornerSprig position="top-right" />
            </>
          ) : (
            <>
              <span
                aria-hidden="true"
                className="pointer-events-none absolute left-0 top-0 h-2.5 w-2.5 border-l border-t border-red-400/70"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute right-0 top-0 h-2.5 w-2.5 border-r border-t border-red-400/70"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute bottom-0 left-0 h-2.5 w-2.5 border-b border-l border-red-400/70"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute bottom-0 right-0 h-2.5 w-2.5 border-b border-r border-red-400/70"
              />
            </>
          )}

          {/* Tab Switcher */}
          <div
            className={`grid grid-cols-2 gap-1 rounded-md border p-1 ${
              isFestive
                ? 'border-amber-400/25 bg-[#06120c]/90'
                : 'border-red-950/90 bg-[#080305]'
            }`}
          >
            <button
              type="button"
              onClick={() => switchTab('login')}
              className={`rounded py-2 text-xs font-semibold transition-colors ${
                tab === 'login'
                  ? isFestive
                    ? 'border border-amber-300/45 bg-emerald-700/45 text-amber-100'
                    : 'border border-red-500/40 bg-red-600/20 text-red-200'
                  : 'border border-transparent text-slate-400 hover:text-slate-200'
              }`}
            >
              Log In
            </button>
            <button
              type="button"
              onClick={() => switchTab('signup')}
              className={`rounded py-2 text-xs font-semibold transition-colors ${
                tab === 'signup'
                  ? isFestive
                    ? 'border border-amber-300/45 bg-emerald-700/45 text-amber-100'
                    : 'border border-red-500/40 bg-red-600/20 text-red-200'
                  : 'border border-transparent text-slate-400 hover:text-slate-200'
              }`}
            >
              Create Account
            </button>
          </div>

          <div className="mt-5">
            <h1 className="font-display text-2xl font-semibold text-slate-50">
              {tab === 'login'
                ? isFestive
                  ? 'Welcome Back'
                  : 'Operator Sign In'
                : isFestive
                  ? 'Join for the Holidays'
                  : 'Create Operator Account'}
            </h1>
            <p className={`mt-1 text-xs ${isFestive ? 'text-emerald-100/75' : 'text-slate-400'}`}>
              {tab === 'login'
                ? 'Sign in instantly with Google or your email and password.'
                : isFestive
                  ? `Claim ${activeSeason.christmasMaxDeployments} free 30-day bot deployments with Google or email.`
                  : 'Create your free account with Google or an email and password.'}
            </p>
          </div>

          {/* Primary Google Sign-In Button */}
          <button
            type="button"
            disabled={isBusy}
            onClick={() => void handleGoogleSignIn()}
            className={`mt-5 inline-flex w-full items-center justify-center gap-2.5 rounded-md border px-4 py-2.5 text-xs font-semibold text-slate-900 shadow-sm transition-colors hover:bg-white disabled:opacity-60 ${
              isFestive
                ? 'border-amber-200/60 bg-amber-50'
                : 'border-slate-300/25 bg-slate-100'
            }`}
          >
            {googleBusy ? <RotateCw className="h-4 w-4 animate-spin text-slate-700" /> : <GoogleMark />}
            {googleBusy ? 'Connecting Google...' : 'Continue with Google'}
          </button>

          <div className={`my-4 flex items-center gap-3 text-[11px] ${isFestive ? 'text-amber-100/60' : 'text-slate-500'}`}>
            <span className={`h-px flex-1 ${isFestive ? 'bg-amber-400/25' : 'bg-red-950/80'}`} />
            <span>or continue with email</span>
            <span className={`h-px flex-1 ${isFestive ? 'bg-amber-400/25' : 'bg-red-950/80'}`} />
          </div>

          <form onSubmit={handleEmailSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-slate-200">Email Address</label>
              <div className="relative mt-1.5">
                <Mail
                  className={`pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 ${
                    isFestive ? 'text-amber-300/90' : 'text-red-400'
                  }`}
                />
                <input
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="operator@domain.com"
                  className={`w-full rounded-md border py-2 pl-9 pr-3 text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none ${
                    isFestive
                      ? 'border-amber-400/25 bg-[#06120c]/90 focus:border-amber-300'
                      : 'border-red-950/90 bg-[#080305] focus:border-red-400'
                  }`}
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between">
                <label className="block text-xs font-medium text-slate-200">Password</label>
                {tab === 'login' && (
                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => void handleForgotPassword()}
                    className={`text-[11px] font-medium transition-colors disabled:opacity-50 ${
                      isFestive
                        ? 'text-amber-200 hover:text-amber-100'
                        : 'text-rose-300 hover:text-rose-200'
                    }`}
                  >
                    {resetBusy ? 'Sending reset...' : 'Forgot password?'}
                  </button>
                )}
              </div>
              <div className="relative mt-1.5">
                <Lock
                  className={`pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 ${
                    isFestive ? 'text-amber-300/90' : 'text-red-400'
                  }`}
                />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  autoComplete={tab === 'login' ? 'current-password' : 'new-password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={tab === 'signup' ? 'At least 6 characters' : 'Enter password'}
                  className={`w-full rounded-md border py-2 pl-9 pr-9 text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none ${
                    isFestive
                      ? 'border-amber-400/25 bg-[#06120c]/90 focus:border-amber-300'
                      : 'border-red-950/90 bg-[#080305] focus:border-red-400'
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200"
                >
                  {showPassword ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                </button>
              </div>
            </div>

            {tab === 'signup' && (
              <>
                <div>
                  <label className="block text-xs font-medium text-slate-200">Confirm Password</label>
                  <div className="relative mt-1.5">
                    <Lock
                      className={`pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 ${
                        isFestive ? 'text-amber-300/90' : 'text-rose-400'
                      }`}
                    />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      autoComplete="new-password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Repeat password"
                      className={`w-full rounded-md border py-2 pl-9 pr-3 text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none ${
                        isFestive
                          ? 'border-amber-400/25 bg-[#06120c]/90 focus:border-amber-300'
                          : 'border-red-950/90 bg-[#080305] focus:border-red-400'
                      }`}
                    />
                  </div>
                </div>

                <div
                  className={`rounded-md border p-3 ${
                    isFestive
                      ? 'border-amber-400/25 bg-[#06140d]/85'
                      : 'border-red-500/30 bg-[#0d0508]'
                  }`}
                >
                  <label className="flex cursor-pointer items-start gap-2.5">
                    <input
                      type="checkbox"
                      checked={acceptedTerms}
                      onChange={(e) => setAcceptedTerms(e.target.checked)}
                      className="mt-0.5 h-4 w-4 shrink-0 accent-red-600"
                    />
                    <span className="text-[11px] leading-relaxed text-slate-200">
                      <span className="font-semibold text-rose-200">
                        Acceptable Use &amp; Anti-Bug-Bot Consent (Required):
                      </span>{' '}
                      I agree that I will <strong className="text-red-300">NOT</strong> deploy bug bots, WhatsApp crashers, DDoS/spam flooders, crypto miners, malware, or harmful scripts on Lyrihost. Violations result in immediate bot termination and account suspension.
                    </span>
                  </label>
                </div>
              </>
            )}

            {error && (
              <div className="flex items-start gap-2 rounded-md border border-red-500/50 bg-red-500/15 p-3 text-xs text-red-200">
                <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-red-400" />
                <span>{error}</span>
              </div>
            )}

            {notice && (
              <div className="flex items-start gap-2 rounded-md border border-emerald-500/40 bg-emerald-500/10 p-3 text-xs text-emerald-200">
                <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-400" />
                <span>{notice}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={isBusy}
              className={`inline-flex w-full items-center justify-center gap-2 rounded-md px-4 py-2.5 text-xs font-semibold text-white transition-all disabled:opacity-60 ${
                isFestive
                  ? 'border border-amber-300/35 bg-gradient-to-b from-red-600 to-red-800 shadow-[0_2px_18px_rgba(220,38,38,0.4)] hover:from-red-500 hover:to-red-700'
                  : 'bg-gradient-to-b from-red-600 to-red-700 shadow-[0_1px_12px_rgba(220,38,38,0.28)] hover:from-red-500 hover:to-red-600'
              }`}
            >
              {submitting && <RotateCw className="h-3.5 w-3.5 animate-spin" />}
              {tab === 'login'
                ? submitting
                  ? 'Signing In...'
                  : 'Sign In with Email'
                : submitting
                  ? 'Creating Account...'
                  : 'Create Free Account'}
            </button>
          </form>
        </section>

        {isFestive && (
          <p className="text-center text-[11px] tracking-wide text-amber-100/75 drop-shadow-[0_1px_6px_rgba(0,0,0,0.85)]">
            Season&apos;s Greetings from Lyrihost · Warm Holidays &amp; Smooth Uptime
          </p>
        )}
      </div>
    </div>
  );
}
