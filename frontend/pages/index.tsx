// pages/index.tsx
// NOVA TN Landing Page – showcases all community features.

import type { NextPage } from 'next';
import Head from 'next/head';
import Link from 'next/link';
import { NavBar } from '../src/components/NavBar';

const features = [
  { icon: '🛠️', title: 'Services', desc: 'Find skilled professionals or offer your own services to the community.', href: '/services', color: '#3A7BF1' },
  { icon: '💬', title: 'Community Posts', desc: 'Share news, ask questions, and connect with Tunisians near you.', href: '/community', color: '#7C5CBF' },
  { icon: '🔍', title: 'Lost & Found', desc: 'Report lost items or help others reunite with what they've found.', href: '/lost-found', color: '#FF9F40' },
  { icon: '🏪', title: 'Marketplace', desc: 'Buy and sell goods within the trusted NOVA TN community.', href: '/dashboard', color: '#28C76F' },
];

const Home: NextPage = () => {
  return (
    <>
      <Head>
        <title>NOVA TN – Your AI-powered Tunisian community platform</title>
        <meta name="description" content="NOVA TN connects Tunisians through services, community posts, lost & found, and a local marketplace. Sign up free today." />
      </Head>

      <NavBar />

      {/* Hero */}
      <section style={{
        minHeight: '70vh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        textAlign: 'center',
        padding: '60px 24px',
        background: 'radial-gradient(ellipse at 50% 0%, rgba(58,123,241,0.18) 0%, transparent 70%)',
        position: 'relative',
        overflow: 'hidden',
      }}>
        {/* Decorative blobs */}
        <div style={{ position: 'absolute', top: '10%', left: '5%', width: '300px', height: '300px', borderRadius: '50%', background: 'rgba(58,123,241,0.06)', filter: 'blur(60px)', pointerEvents: 'none' }} />
        <div style={{ position: 'absolute', bottom: '5%', right: '5%', width: '250px', height: '250px', borderRadius: '50%', background: 'rgba(124,92,191,0.08)', filter: 'blur(60px)', pointerEvents: 'none' }} />

        <div style={{ position: 'relative', maxWidth: '680px' }}>
          <div style={{ display: 'inline-block', padding: '6px 16px', borderRadius: '20px', background: 'rgba(58,123,241,0.15)', border: '1px solid rgba(58,123,241,0.3)', color: 'var(--color-primary)', fontSize: '13px', fontWeight: 600, marginBottom: '20px', letterSpacing: '0.04em' }}>
            🇹🇳 Made for Tunisia
          </div>
          <h1 style={{ fontSize: 'clamp(2rem, 5vw, 3.5rem)', fontWeight: 800, marginBottom: '20px', lineHeight: 1.15, background: 'linear-gradient(135deg, #fff 0%, var(--color-primary-alt) 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
            Your Community.<br />Connected.
          </h1>
          <p style={{ fontSize: '17px', color: 'var(--color-text-secondary)', marginBottom: '36px', lineHeight: 1.7, maxWidth: '560px', margin: '0 auto 36px' }}>
            NOVA TN brings Tunisians together — find services, share ideas, report lost items, and trade locally in one trusted platform.
          </p>
          <div style={{ display: 'flex', gap: '12px', justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link href="/dashboard" legacyBehavior>
              <a style={{ padding: '14px 32px', borderRadius: '10px', background: 'var(--color-primary)', color: '#fff', fontWeight: 700, fontSize: '16px', textDecoration: 'none', transition: 'background 0.2s, transform 0.2s', display: 'inline-block' }}
                onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = 'var(--color-primary-alt)'; (e.currentTarget as HTMLElement).style.transform = 'translateY(-2px)'; }}
                onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = 'var(--color-primary)'; (e.currentTarget as HTMLElement).style.transform = ''; }}
              >
                Get Started →
              </a>
            </Link>
            <Link href="/community" legacyBehavior>
              <a style={{ padding: '14px 32px', borderRadius: '10px', border: '1px solid rgba(255,255,255,0.15)', color: 'var(--color-text-primary)', fontWeight: 600, fontSize: '16px', textDecoration: 'none', transition: 'background 0.2s', display: 'inline-block' }}
                onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = 'rgba(255,255,255,0.05)'; }}
                onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = ''; }}
              >
                Browse Community
              </a>
            </Link>
          </div>
        </div>
      </section>

      {/* Features */}
      <section style={{ padding: '60px 24px', maxWidth: '1000px', margin: '0 auto' }}>
        <h2 style={{ textAlign: 'center', fontSize: '1.75rem', fontWeight: 700, marginBottom: '8px' }}>Everything you need</h2>
        <p style={{ textAlign: 'center', color: 'var(--color-text-secondary)', marginBottom: '40px', fontSize: '15px' }}>
          Four core features built for the Tunisian community.
        </p>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '20px' }}>
          {features.map(f => (
            <Link key={f.href} href={f.href} legacyBehavior>
              <a style={{ textDecoration: 'none' }}>
                <div
                  style={{ background: 'var(--color-surface)', borderRadius: '16px', padding: '28px 24px', border: '1px solid rgba(255,255,255,0.06)', height: '100%', transition: 'transform 0.25s, box-shadow 0.25s, border-color 0.25s', cursor: 'pointer', display: 'flex', flexDirection: 'column' }}
                  onMouseEnter={e => { const el = e.currentTarget as HTMLElement; el.style.transform = 'translateY(-6px)'; el.style.boxShadow = `0 16px 40px rgba(0,0,0,0.35)`; el.style.borderColor = f.color + '55'; }}
                  onMouseLeave={e => { const el = e.currentTarget as HTMLElement; el.style.transform = ''; el.style.boxShadow = ''; el.style.borderColor = 'rgba(255,255,255,0.06)'; }}
                >
                  <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: f.color + '22', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '24px', marginBottom: '16px' }}>
                    {f.icon}
                  </div>
                  <h3 style={{ fontWeight: 700, fontSize: '16px', marginBottom: '8px', color: 'var(--color-text-primary)' }}>{f.title}</h3>
                  <p style={{ color: 'var(--color-text-secondary)', fontSize: '13px', lineHeight: '1.6', flex: 1 }}>{f.desc}</p>
                  <div style={{ marginTop: '16px', color: f.color, fontSize: '13px', fontWeight: 600 }}>Explore →</div>
                </div>
              </a>
            </Link>
          ))}
        </div>
      </section>

      {/* Footer CTA */}
      <section style={{ textAlign: 'center', padding: '60px 24px', background: 'var(--color-surface)', borderTop: '1px solid rgba(255,255,255,0.06)', marginTop: '40px' }}>
        <h2 style={{ fontSize: '1.5rem', fontWeight: 700, marginBottom: '12px' }}>Ready to join the community?</h2>
        <p style={{ color: 'var(--color-text-secondary)', marginBottom: '28px' }}>Free to browse. Sign in to participate.</p>
        <Link href="/dashboard" legacyBehavior>
          <a style={{ padding: '14px 36px', borderRadius: '10px', background: 'var(--color-primary)', color: '#fff', fontWeight: 700, fontSize: '16px', textDecoration: 'none', display: 'inline-block' }}>
            Join NOVA TN
          </a>
        </Link>
        <p style={{ marginTop: '32px', color: 'var(--color-text-secondary)', fontSize: '13px' }}>© 2026 NOVA TN. Built with ❤️ for Tunisia.</p>
      </section>
    </>
  );
};

export default Home;
