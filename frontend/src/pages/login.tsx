// pages/login.tsx
import { useState } from 'react';
import { useSupabase } from '../src/context/SupabaseContext';
import { Input } from '../src/components/Input';
import { Button } from '../src/components/Button';
import { useTranslation } from 'react-i18next';
import { useRouter } from 'next/router';
import Head from 'next/head';

const Login = () => {
  const { supabase } = useSupabase();
  const { t } = useTranslation();
  const router = useRouter();

  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      // Prefer phone OTP if provided, otherwise email OTP
      if (phone) {
        const { error } = await supabase.auth.signInWithOtp({
          phone,
        });
        if (error) throw error;
      } else {
        const { error } = await supabase.auth.signInWithOtp({
          email,
        });
        if (error) throw error;
      }
      // After OTP request, navigate to a “check‑mail/phone” placeholder
      router.push('/dashboard');
    } catch (err: any) {
      setError(err.message || t('login.error'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Head>
        <title>{t('login.title')}</title>
      </Head>
      <main className="container mx-auto p-6" style={{ maxWidth: '420px' }}>
        <h1 className="text-2xl font-bold mb-4" dir="ltr">
          {t('login.heading')}
        </h1>
        <form onSubmit={handleSubmit}>
          <Input
            type="email"
            label={t('login.email')}
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <Input
            type="tel"
            label={t('login.phone')}
            placeholder="+216 20 000 000"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
          />
          {error && (
            <p style={{ color: 'var(--color-error)', marginBottom: 'calc(var(--spacing-unit) * 1)' }}>
              {error}
            </p>
          )}
          <Button type="submit" disabled={loading} style={{ width: '100%' }}>
            {loading ? t('login.loading') : t('login.submit')}
          </Button>
        </form>
      </main>
    </>
  );
};

export default Login;
