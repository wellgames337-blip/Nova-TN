// pages/login.tsx
import { useState } from 'react';
import type React from 'react';
import { useRouter } from 'next/router';
import Head from 'next/head';
import type { NextPage } from 'next';
import { useTranslation } from 'react-i18next';
import { Mail, Lock, Sparkles, ArrowRight, CheckCircle2 } from 'lucide-react';
import { useSupabase } from '../src/context/SupabaseContext';
import { Input } from '../src/components/ui/Input';
import { Button } from '../src/components/ui/Button';
import { NavBar } from '../src/components/NavBar';

type Mode = 'password' | 'magic-link' | 'forgot-password';

const Login: NextPage = () => {
  const { t } = useTranslation();
  const { signInWithPassword, signUpWithPassword, signInWithMagicLink, signInWithGoogle, sendPasswordReset } = useSupabase();
  const router = useRouter();

  const [mode, setMode] = useState<Mode>('password');
  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [magicLinkSent, setMagicLinkSent] = useState(false);
  const [resetEmailSent, setResetEmailSent] = useState(false);

  const features = [t('auth.feature1'), t('auth.feature2'), t('auth.feature3')];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    if (mode === 'magic-link') {
      const { error } = await signInWithMagicLink(email);
      setLoading(false);
      if (error) return setError(error);
      return setMagicLinkSent(true);
    }

    if (mode === 'forgot-password') {
      const { error } = await sendPasswordReset(email);
      setLoading(false);
      if (error) return setError(error);
      return setResetEmailSent(true);
    }

    const { error } = isSignUp
      ? await signUpWithPassword(email, password)
      : await signInWithPassword(email, password);
    setLoading(false);
    if (error) return setError(error);
    router.push('/profile');
  };

  const handleGoogle = async () => {
    setError(null);
    const { error } = await signInWithGoogle();
    if (error) setError(error);
  };

  return (
    <>
      <Head>
        <title>Sign in – NOVA</title>
        <meta name="description" content="Sign in to NOVA, the AI super app for Tunisia." />
      </Head>
      <NavBar />

      <main className="container-nova grid min-h-[calc(100vh-140px)] items-center gap-10 py-10 lg:grid-cols-2 lg:gap-16">
        {/* Left: identity panel — shown on large screens only */}
        <div className="relative hidden overflow-hidden rounded-[var(--radius-xl)] p-10 lg:block glass-raised shadow-[var(--shadow-glow-primary)]">
          <div
            className="absolute inset-0 opacity-70"
            style={{
              background:
                'radial-gradient(ellipse 70% 60% at 20% 10%, rgba(46,111,242,0.35), transparent 60%), radial-gradient(ellipse 60% 50% at 90% 90%, rgba(31,182,166,0.28), transparent 60%)',
            }}
          />
          <div className="relative flex h-full flex-col justify-between">
            <div className="flex items-center gap-2 font-display text-lg font-bold">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-primary to-teal">
                <Sparkles size={17} className="text-white" />
              </span>
              NOVA
            </div>
            <div>
              <h1 className="mb-4 font-display text-4xl font-bold leading-tight">
                {t('auth.tagline1')}
                <br />
                {t('auth.tagline2')}
                <br />
                {t('auth.tagline3')}
              </h1>
              <p className="max-w-sm text-text-secondary">{t('auth.taglineDesc')}</p>
            </div>
            <ul className="space-y-3 text-sm text-text-secondary">
              {features.map((line) => (
                <li key={line} className="flex items-center gap-2.5">
                  <CheckCircle2 size={16} className="text-teal-soft" />
                  {line}
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Right: auth form */}
        <div className="mx-auto w-full max-w-[420px]">
          <div className="mb-8">
            <h2 className="mb-2 font-display text-2xl font-bold">
              {mode === 'magic-link'
                ? t('auth.signInWithLink')
                : mode === 'forgot-password'
                ? t('auth.resetPassword')
                : isSignUp
                ? t('auth.createAccount')
                : t('auth.welcomeBack')}
            </h2>
            <p className="text-sm text-text-secondary">
              {mode === 'magic-link'
                ? t('auth.magicLinkSubtitle')
                : mode === 'forgot-password'
                ? t('auth.resetSubtitle')
                : isSignUp
                ? t('auth.signUpSubtitle')
                : t('auth.signInSubtitle')}
            </p>
          </div>

          {magicLinkSent ? (
            <div className="glass rounded-[var(--radius-lg)] p-6 text-center">
              <CheckCircle2 size={32} className="mx-auto mb-3 text-teal-soft" />
              <h3 className="mb-1 font-semibold">{t('auth.checkInbox')}</h3>
              <p className="mb-5 text-sm text-text-secondary">
                {t('auth.magicLinkSentTo')} <span className="text-text-primary">{email}</span>.
              </p>
              <Button variant="secondary" onClick={() => router.push('/profile')} className="w-full">
                {t('common.goToDashboard')}
              </Button>
            </div>
          ) : resetEmailSent ? (
            <div className="glass rounded-[var(--radius-lg)] p-6 text-center">
              <CheckCircle2 size={32} className="mx-auto mb-3 text-teal-soft" />
              <h3 className="mb-1 font-semibold">{t('auth.checkInbox')}</h3>
              <p className="mb-5 text-sm text-text-secondary">
                {t('auth.resetLinkSentTo')} <span className="text-text-primary">{email}</span>.
              </p>
              <Button
                variant="secondary"
                onClick={() => {
                  setResetEmailSent(false);
                  setMode('password');
                }}
                className="w-full"
              >
                {t('common.backToSignIn')}
              </Button>
            </div>
          ) : (
            <>
              {mode !== 'forgot-password' && (
                <>
                  <Button variant="secondary" onClick={handleGoogle} className="w-full justify-center" size="lg">
                    <svg width="18" height="18" viewBox="0 0 18 18">
                      <path fill="#4285F4" d="M17.64 9.2c0-.64-.06-1.25-.16-1.84H9v3.48h4.84a4.14 4.14 0 0 1-1.8 2.72v2.26h2.9c1.7-1.57 2.7-3.88 2.7-6.62z" />
                      <path fill="#34A853" d="M9 18c2.43 0 4.47-.8 5.96-2.18l-2.9-2.26c-.8.54-1.84.86-3.06.86-2.35 0-4.34-1.59-5.05-3.72H.96v2.33A9 9 0 0 0 9 18z" />
                      <path fill="#FBBC05" d="M3.95 10.7A5.4 5.4 0 0 1 3.67 9c0-.59.1-1.17.28-1.7V4.97H.96A9 9 0 0 0 0 9c0 1.45.35 2.83.96 4.03l2.99-2.33z" />
                      <path fill="#EA4335" d="M9 3.58c1.32 0 2.5.46 3.44 1.35l2.58-2.58C13.46.89 11.43 0 9 0A9 9 0 0 0 .96 4.97l2.99 2.33C4.66 5.17 6.65 3.58 9 3.58z" />
                    </svg>
                    {t('auth.continueWithGoogle')}
                  </Button>

                  <div className="my-6 flex items-center gap-3">
                    <div className="h-px flex-1 bg-border" />
                    <span className="text-xs font-medium text-text-muted">{t('auth.or')}</span>
                    <div className="h-px flex-1 bg-border" />
                  </div>
                </>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">
                <Input
                  id="login-email"
                  type="email"
                  required
                  label={t('auth.emailLabel') as string}
                  placeholder="you@example.com"
                  icon={<Mail size={16} />}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
                {mode === 'password' && (
                  <Input
                    id="login-password"
                    type="password"
                    required
                    minLength={6}
                    label={t('auth.passwordLabel') as string}
                    placeholder="\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022"
                    icon={<Lock size={16} />}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                )}

                {error && (
                  <p className="rounded-[var(--radius-sm)] border border-danger/30 bg-danger/10 px-4 py-2.5 text-sm text-danger">
                    {error}
                  </p>
                )}

                {mode === 'password' && !isSignUp && (
                  <div className="text-right">
                    <button
                      type="button"
                      onClick={() => {
                        setError(null);
                        setMode('forgot-password');
                      }}
                      className="text-xs font-medium text-primary-soft hover:underline"
                    >
                      {t('auth.forgotPassword')}
                    </button>
                  </div>
                )}

                <Button id="login-submit" type="submit" loading={loading} className="w-full justify-center" size="lg">
                  {mode === 'magic-link'
                    ? t('auth.sendMagicLink')
                    : mode === 'forgot-password'
                    ? t('auth.sendResetLink')
                    : isSignUp
                    ? t('auth.createAccountBtn')
                    : t('auth.signIn')}
                  {!loading && <ArrowRight size={16} />}
                </Button>
              </form>

              <div className="mt-6 flex flex-col items-center gap-2 text-sm">
                {mode === 'password' ? (
                  <>
                    <button onClick={() => setIsSignUp((v) => !v)} className="text-text-secondary hover:text-text-primary">
                      {isSignUp ? t('auth.alreadyHaveAccount') : t('auth.newHere')}
                    </button>
                    <button onClick={() => setMode('magic-link')} className="font-medium text-primary-soft hover:underline">
                      {t('auth.useMagicLink')}
                    </button>
                  </>
                ) : (
                  <button
                    onClick={() => {
                      setError(null);
                      setMode('password');
                    }}
                    className="font-medium text-primary-soft hover:underline"
                  >
                    {t('auth.usePassword')}
                  </button>
                )}
              </div>
            </>
          )}
        </div>
      </main>
    </>
  );
};

export default Login;
