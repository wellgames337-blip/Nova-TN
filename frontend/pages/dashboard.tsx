// pages/dashboard.tsx
// User dashboard – shows session state and links to all features.

import type { NextPage } from 'next';
import Head from 'next/head';
import Link from 'next/link';
import { useEffect } from 'react';
import { useRouter } from 'next/router';
import { useSupabase } from '../src/context/SupabaseContext';
import { NavBar } from '../src/components/NavBar';

interface FeatureCard {
  href: string;
  icon: string;
  title: string;
  description: string;
  color: string;
}

const features: FeatureCard[] = [
  { href: '/services', icon: '🛠️', title: 'Services', description: 'List and discover local services in your area.', color: 'var(--color-primary)' },
  { href: '/community', icon: '💬', title: 'Community', description: 'Read and share news, tips, and updates.', color: '#7C5CBF' },
  { href: '/lost-found', icon: '🔍', title: 'Lost & Found', description: 'Report or find lost items in the community.', color: 'var(--color-accent)' },
];

const DashboardPage: NextPage = () => {
  const { session, supabase } = useSupabase();
  const router = useRouter();

  useEffect(() => {
    if (session === null && typeof window !== 'undefined') {
      // Redirect to login after a brief delay if no session
      const timer = setTimeout(() => router.push('/login'), 1500);
      return () => clearTimeout(timer);
    }
  }, [session]);

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    router.push('/');
  };

  return (
    <>
      <Head>
        <title>Dashboard – NOVA TN</title>
        <meta name="description" content="Your NOVA TN community dashboard." />
      </Head>
      <NavBar />

      <main style={{ padding: '24px', maxWidth: '900px', margin: '0 auto' }}>
        {/* Welcome Header */}
        <div style={{ background: 'linear-gradient(135deg, var(--color-primary) 0%, #7C5CBF 100%)', borderRadius: '16px', padding: '32px', marginBottom: '32px', position: 'relative', overflow: 'hidden' }}>
          <div style={{ position: 'absolute', top: '-40px', right: '-40px', width: '200px', height: '200px', borderRadius: '50%', background: 'rgba(255,255,255,0.05)' }} />
          <div style={{ position: 'absolute', bottom: '-60px', right: '60px', width: '150px', height: '150px', borderRadius: '50%', background: 'rgba(255,255,255,0.04)' }} />
          <h1 style={{ fontSize: '1.8rem', fontWeight: 700, marginBottom: '8px' }}>
            {session ? `Welcome back! 👋` : 'Your Dashboard'}
          </h1>
          <p style={{ color: 'rgba(255,255,255,0.8)', marginBottom: '20px', fontSize: '15px' }}>
            {session ? `Signed in as ${session.user?.email || session.user?.phone || 'Community Member'}` : 'Please sign in to access all features.'}
          </p>
          {session ? (
            <button
              onClick={handleSignOut}
              style={{ padding: '8px 20px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.4)', background: 'transparent', color: '#fff', fontWeight: 600, cursor: 'pointer', fontSize: '14px' }}
            >
              Sign Out
            </button>
          ) : (
            <Link href="/login" legacyBehavior>
              <a style={{ display: 'inline-block', padding: '8px 20px', borderRadius: '8px', background: '#fff', color: 'var(--color-primary)', fontWeight: 700, textDecoration: 'none', fontSize: '14px' }}>
                Sign In
              </a>
            </Link>
          )}
        </div>

        {/* Feature cards */}
        <h2 style={{ fontSize: '1.2rem', fontWeight: 700, marginBottom: '16px' }}>Explore Features</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', gap: '16px', marginBottom: '32px' }}>
          {features.map(f => (
            <Link key={f.href} href={f.href} legacyBehavior>
              <a style={{ textDecoration: 'none', display: 'block' }}>
                <div
                  style={{ background: 'var(--color-surface)', borderRadius: '14px', padding: '24px', border: '1px solid rgba(255,255,255,0.06)', transition: 'transform 0.2s, box-shadow 0.2s', cursor: 'pointer' }}
                  onMouseEnter={e => { (e.currentTarget as HTMLElement).style.transform = 'translateY(-4px)'; (e.currentTarget as HTMLElement).style.boxShadow = `0 12px 32px rgba(0,0,0,0.35)`; (e.currentTarget as HTMLElement).style.borderColor = f.color; }}
                  onMouseLeave={e => { (e.currentTarget as HTMLElement).style.transform = ''; (e.currentTarget as HTMLElement).style.boxShadow = ''; (e.currentTarget as HTMLElement).style.borderColor = 'rgba(255,255,255,0.06)'; }}
                >
                  <div style={{ fontSize: '36px', marginBottom: '12px' }}>{f.icon}</div>
                  <h3 style={{ fontWeight: 700, fontSize: '16px', marginBottom: '6px', color: 'var(--color-text-primary)' }}>{f.title}</h3>
                  <p style={{ color: 'var(--color-text-secondary)', fontSize: '13px', lineHeight: '1.5' }}>{f.description}</p>
                </div>
              </a>
            </Link>
          ))}
        </div>

        {/* Quick Stats */}
        {session && (
          <div style={{ background: 'var(--color-surface)', borderRadius: '14px', padding: '24px', border: '1px solid rgba(255,255,255,0.06)' }}>
            <h2 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '16px', color: 'var(--color-text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Your Account</h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: '12px' }}>
              {[
                { label: 'User ID', value: session.user?.id?.slice(0, 8) + '...' },
                { label: 'Auth Method', value: session.user?.email ? 'Email OTP' : 'Phone OTP' },
                { label: 'Status', value: '✅ Active' },
              ].map(stat => (
                <div key={stat.label} style={{ background: 'rgba(255,255,255,0.04)', borderRadius: '10px', padding: '14px 16px' }}>
                  <div style={{ fontSize: '11px', color: 'var(--color-text-secondary)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '4px' }}>{stat.label}</div>
                  <div style={{ fontWeight: 600, fontSize: '14px' }}>{stat.value}</div>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>
    </>
  );
};

export default DashboardPage;
