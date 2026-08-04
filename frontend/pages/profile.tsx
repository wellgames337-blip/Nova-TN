// pages/profile.tsx
import type { NextPage } from 'next';
import Head from 'next/head';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { LogOut, ShieldCheck, Sparkles, User, Check, Sun, Moon } from 'lucide-react';
import { useSupabase } from '../src/context/SupabaseContext';
import { useTheme } from '../src/context/ThemeContext';
import { NavBar } from '../src/components/NavBar';
import { Card } from '../src/components/ui/Card';
import { Button } from '../src/components/ui/Button';
import { Input } from '../src/components/ui/Input';
import { EmptyState } from '../src/components/ui/EmptyState';

const ProfilePage: NextPage = () => {
  const { t } = useTranslation();
  const { session, sessionLoading, supabase, signOut } = useSupabase();
  const { theme, toggleTheme } = useTheme();
  const router = useRouter();

  const [displayName, setDisplayName] = useState('');
  const [profileLoading, setProfileLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [profileError, setProfileError] = useState<string | null>(null);

  useEffect(() => {
    if (!session) {
      setProfileLoading(false);
      return;
    }
    let cancelled = false;
    (async () => {
      setProfileLoading(true);
      const { data, error } = await supabase
        .from('profiles')
        .select('display_name')
        .eq('id', session.user.id)
        .maybeSingle();
      if (!cancelled) {
        if (!error && data?.display_name) setDisplayName(data.display_name);
        setProfileLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [session, supabase]);

  const handleSaveProfile = async () => {
    if (!session) return;
    setSaving(true);
    setProfileError(null);
    setSaved(false);
    const { error } = await supabase
      .from('profiles')
      .upsert({ id: session.user.id, display_name: displayName.trim() || null });
    setSaving(false);
    if (error) {
      setProfileError(error.message);
    } else {
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    }
  };

  const handleSignOut = async () => {
    await signOut();
    router.push('/');
  };

  return (
    <>
      <Head>
        <title>Profile \u2013 NOVA</title>
        <meta name="description" content="Your NOVA profile." />
      </Head>
      <NavBar />

      <main className="container-nova max-w-[560px] px-4 py-8">
        {sessionLoading ? null : session ? (
          <>
            <Card glow="primary" className="mb-6">
              <div className="mb-5 flex items-center gap-4">
                <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-primary to-teal">
                  <User size={22} className="text-white" />
                </span>
                <div>
                  <h1 className="font-display text-lg font-bold">
                    {displayName || session.user?.email || session.user?.phone || 'Nova member'}
                  </h1>
                  <p className="text-xs text-text-secondary">
                    {session.user?.app_metadata?.provider === 'google' ? t('profile.signedInGoogle') : t('profile.signedInEmail')}
                  </p>
                </div>
              </div>
              <Button variant="secondary" onClick={handleSignOut} className="w-full justify-center">
                <LogOut size={15} />
                {t('common.signOut')}
              </Button>
            </Card>

            <Card className="mb-6">
              <h2 className="mb-4 flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-text-secondary">
                <ShieldCheck size={14} />
                {t('profile.account')}
              </h2>
              <div className="mb-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                {[
                  { label: t('profile.userId'), value: `${session.user?.id?.slice(0, 8)}\u2026` },
                  { label: t('profile.status'), value: t('profile.active') },
                ].map((stat) => (
                  <div key={stat.label as string} className="rounded-[var(--radius-md)] bg-white/[0.04] px-4 py-3">
                    <div className="mb-1 text-[11px] font-medium uppercase tracking-wide text-text-muted">{stat.label}</div>
                    <div className="text-sm font-semibold">{stat.value}</div>
                  </div>
                ))}
              </div>

              {!profileLoading && (
                <div className="flex items-end gap-2">
                  <div className="flex-1">
                    <Input
                      label={t('profile.displayNameLabel') as string}
                      placeholder={t('profile.displayNamePlaceholder') as string}
                      value={displayName}
                      onChange={(e) => setDisplayName(e.target.value)}
                    />
                  </div>
                  <Button variant="secondary" onClick={handleSaveProfile} loading={saving} className="mb-[1px]">
                    {saved ? <Check size={15} /> : null}
                    {saved ? t('common.saved') : t('common.save')}
                  </Button>
                </div>
              )}
              {profileError && <p className="mt-2 text-sm text-danger">{profileError}</p>}
            </Card>

            <Card className="mb-6">
              <h2 className="mb-4 flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-text-secondary">
                {theme === 'dark' ? <Moon size={14} /> : <Sun size={14} />}
                {t('profile.settings')}
              </h2>
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-sm font-semibold">{t('profile.appearance')}</div>
                  <div className="text-xs text-text-secondary">{t('profile.appearanceDesc')}</div>
                </div>
                <Button variant="secondary" onClick={toggleTheme}>
                  {theme === 'dark' ? <Moon size={15} /> : <Sun size={15} />}
                  {theme === 'dark' ? t('profile.dark') : t('profile.light')}
                </Button>
              </div>
            </Card>

            <Link href="/tools">
              <Card interactive className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Sparkles size={18} className="text-teal-soft" />
                  <span className="font-medium">{t('profile.openTools')}</span>
                </div>
              </Card>
            </Link>
          </>
        ) : (
          <EmptyState
            illustration
            title={t('profile.notSignedInTitle') as string}
            description={t('profile.notSignedInDesc') as string}
            action={
              <Link href="/login">
                <Button>{t('profile.signIn')}</Button>
              </Link>
            }
          />
        )}
      </main>
    </>
  );
};

export default ProfilePage;
