// pages/reset-password.tsx
// Step 2 of the forgot-password flow. The user arrives here from the link
// emailed by supabase.auth.resetPasswordForEmail (see login.tsx +
// SupabaseContext.tsx). Supabase's client SDK detects the recovery token in
// the URL automatically (detectSessionInUrl: true) and turns it into a
// short-lived "recovery" session, which is enough to call updateUser().
import type { NextPage } from 'next';
import Head from 'next/head';
import { useRouter } from 'next/router';
import { useEffect, useState } from 'react';
import type React from 'react';
import { useTranslation } from 'react-i18next';
import { Lock, ArrowRight, CheckCircle2, ShieldAlert } from 'lucide-react';
import { useSupabase } from '../src/context/SupabaseContext';
import { Input } from '../src/components/ui/Input';
import { Button } from '../src/components/ui/Button';
import { NavBar } from '../src/components/NavBar';

const ResetPasswordPage: NextPage = () => {
  const { t } = useTranslation();
  const { supabase, updatePassword } = useSupabase();
  const router = useRouter();

  // Supabase's recovery link redirect can carry an error in the URL hash
  // (e.g. expired/used link) instead of a valid session — surface that
  // clearly rather than showing a form that will just fail.
  const [linkError, setLinkError] = useState<string | null>(null);
  const [checkingLink, setCheckingLink] = useState(true);
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const hash = new URLSearchParams(window.location.hash.replace(/^#/, ''));
    const hashError = hash.get('error_description') || hash.get('error');
    if (hashError) {
      setLinkError(decodeURIComponent(hashError.replace(/\+/g, ' ')));
      setCheckingLink(false);
      return;
    }
    // Give supabase-js a moment to parse the recovery token from the URL
    // into a session (detectSessionInUrl runs on client init).
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (!session) {
        setLinkError(t('reset.linkInvalid') as string);
      }
      setCheckingLink(false);
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [supabase]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (password.length < 6) {
      setError(t('reset.tooShort') as string);
      return;
    }
    if (password !== confirmPassword) {
      setError(t('reset.mismatch') as string);
      return;
    }

    setLoading(true);
    const { error } = await updatePassword(password);
    setLoading(false);
    if (error) {
      setError(error);
      return;
    }
    setDone(true);
  };

  return (
    <>
      <Head>
        <title>Reset password – NOVA</title>
        <meta name="description" content="Set a new password for your NOVA account." />
      </Head>
      <NavBar />

      <main className="container-nova flex min-h-[calc(100vh-140px)] items-center justify-center py-10">
        <div className="mx-auto w-full max-w-[420px]">
          {checkingLink ? null : linkError ? (
            <div className="glass rounded-[var(--radius-lg)] p-6 text-center">
              <ShieldAlert size={32} className="mx-auto mb-3 text-danger" />
              <h3 className="mb-1 font-semibold">{t('auth.linkExpiredTitle')}</h3>
              <p className="mb-5 text-sm text-text-secondary">{linkError}</p>
              <Button variant="secondary" onClick={() => router.push('/login')} className="w-full">
                {t('common.backToSignIn')}
              </Button>
            </div>
          ) : done ? (
            <div className="glass rounded-[var(--radius-lg)] p-6 text-center">
              <CheckCircle2 size={32} className="mx-auto mb-3 text-teal-soft" />
              <h3 className="mb-1 font-semibold">{t('auth.passwordUpdated')}</h3>
              <p className="mb-5 text-sm text-text-secondary">{t('auth.passwordUpdatedDesc')}</p>
              <Button onClick={() => router.push('/profile')} className="w-full">
                {t('common.goToDashboard')}
              </Button>
            </div>
          ) : (
            <>
              <div className="mb-8">
                <h2 className="mb-2 font-display text-2xl font-bold">{t('auth.setNewPassword')}</h2>
                <p className="text-sm text-text-secondary">{t('auth.setNewPasswordDesc')}</p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                <Input
                  id="new-password"
                  type="password"
                  required
                  minLength={6}
                  label={t('auth.newPassword') as string}
                  placeholder="\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022"
                  icon={<Lock size={16} />}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
                <Input
                  id="confirm-password"
                  type="password"
                  required
                  minLength={6}
                  label={t('auth.confirmNewPassword') as string}
                  placeholder="\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022"
                  icon={<Lock size={16} />}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                />

                {error && (
                  <p className="rounded-[var(--radius-sm)] border border-danger/30 bg-danger/10 px-4 py-2.5 text-sm text-danger">
                    {error}
                  </p>
                )}

                <Button id="reset-submit" type="submit" loading={loading} className="w-full justify-center" size="lg">
                  {t('auth.updatePassword')}
                  {!loading && <ArrowRight size={16} />}
                </Button>
              </form>
            </>
          )}
        </div>
      </main>
    </>
  );
};

export default ResetPasswordPage;
