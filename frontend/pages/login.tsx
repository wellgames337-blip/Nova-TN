// pages/login.tsx
import { useState } from 'react';
import { useSupabase } from '../src/context/SupabaseContext';
import { useRouter } from 'next/router';
import Head from 'next/head';
import { NavBar } from '../src/components/NavBar';

const Login = () => {
  const { supabase } = useSupabase();
  const router = useRouter();

  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const { error } = await supabase.auth.signInWithOtp({ email });
      if (error) throw error;
      setSent(true);
    } catch (err: any) {
      setError(err.message || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Head>
        <title>Sign In – NOVA TN</title>
        <meta name="description" content="Sign in to NOVA TN with a magic link sent to your email." />
      </Head>
      <NavBar />
      <main style={{ minHeight: '80vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '24px' }}>
        <div style={{ width: '100%', maxWidth: '420px' }}>
          <div style={{ textAlign: 'center', marginBottom: '32px' }}>
            <div style={{ fontSize: '40px', marginBottom: '12px' }}>🔐</div>
            <h1 style={{ fontSize: '1.75rem', fontWeight: 700, marginBottom: '8px' }}>Welcome back</h1>
            <p style={{ color: 'var(--color-text-secondary)' }}>Enter your email to receive a sign-in link.</p>
          </div>

          {sent ? (
            <div style={{ background: 'rgba(40,199,111,0.1)', border: '1px solid var(--color-success)', borderRadius: '12px', padding: '24px', textAlign: 'center' }}>
              <div style={{ fontSize: '32px', marginBottom: '12px' }}>📬</div>
              <h2 style={{ fontWeight: 700, marginBottom: '8px', color: 'var(--color-success)' }}>Check your inbox!</h2>
              <p style={{ color: 'var(--color-text-secondary)', fontSize: '14px' }}>We sent a magic link to <strong>{email}</strong>. Click it to sign in.</p>
              <button onClick={() => router.push('/dashboard')} style={{ marginTop: '20px', padding: '10px 24px', borderRadius: '8px', border: 'none', background: 'var(--color-primary)', color: '#fff', fontWeight: 600, cursor: 'pointer' }}>
                Go to Dashboard
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} style={{ background: 'var(--color-surface)', borderRadius: '16px', padding: '32px', border: '1px solid rgba(255,255,255,0.06)' }}>
              <div style={{ marginBottom: '20px' }}>
                <label style={{ display: 'block', marginBottom: '8px', fontSize: '14px', fontWeight: 600, color: 'var(--color-text-secondary)' }}>
                  Email address
                </label>
                <input
                  id="login-email"
                  type="email"
                  required
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  style={{ width: '100%', padding: '12px 16px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.1)', background: 'rgba(255,255,255,0.05)', color: 'var(--color-text-primary)', fontSize: '15px', outline: 'none', transition: 'border-color 0.2s' }}
                  onFocus={e => { (e.target as HTMLElement).style.borderColor = 'var(--color-primary)'; }}
                  onBlur={e => { (e.target as HTMLElement).style.borderColor = 'rgba(255,255,255,0.1)'; }}
                />
              </div>

              {error && <p style={{ color: 'var(--color-error)', marginBottom: '16px', fontSize: '14px', padding: '10px', borderRadius: '8px', background: 'rgba(255,90,95,0.1)' }}>{error}</p>}

              <button
                id="login-submit"
                type="submit"
                disabled={loading}
                style={{ width: '100%', padding: '12px', borderRadius: '8px', border: 'none', background: 'var(--color-primary)', color: '#fff', fontWeight: 700, fontSize: '16px', cursor: loading ? 'not-allowed' : 'pointer', opacity: loading ? 0.7 : 1, transition: 'all 0.2s' }}
              >
                {loading ? 'Sending...' : 'Send Magic Link ✨'}
              </button>
            </form>
          )}
        </div>
      </main>
    </>
  );
};

export default Login;
