// pages/lost-found.tsx
// Lost & Found page — public browsing with authenticated item creation.

import type { NextPage } from 'next';
import Head from 'next/head';
import { useState, useEffect } from 'react';
import { useSupabase } from '../src/context/SupabaseContext';
import { NavBar } from '../src/components/NavBar';

const SUPABASE_FUNC_URL = process.env.NEXT_PUBLIC_SUPABASE_URL?.replace('.supabase.co', '.functions.supabase.co') || '';

interface Item {
  id: string;
  title: string;
  description: string;
  image_url?: string;
  status: 'lost' | 'found';
  type?: string;
  created_at: string;
  user_id: string;
}

const LostFoundPage: NextPage = () => {
  const { session } = useSupabase();
  const [items, setItems] = useState<Item[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<'all' | 'lost' | 'found'>('all');
  const [showForm, setShowForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({ title: '', description: '', status: 'lost' as 'lost' | 'found' });
  const [formError, setFormError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const fetchItems = async () => {
    setLoading(true);
    setError(null);
    try {
      const typeParam = filter !== 'all' ? `?type=${filter}` : '';
      const res = await fetch(`${SUPABASE_FUNC_URL}/functions/v1/lostfound${typeParam}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to load items');
      setItems(data.items || []);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchItems(); }, [filter]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!session) return;
    setSubmitting(true);
    setFormError(null);
    setSuccessMsg(null);
    try {
      const res = await fetch(`${SUPABASE_FUNC_URL}/functions/v1/lostfound`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${session.access_token}`,
        },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to create item');
      setSuccessMsg(`${form.status === 'lost' ? 'Lost item' : 'Found item'} reported successfully!`);
      setForm({ title: '', description: '', status: 'lost' });
      setShowForm(false);
      fetchItems();
    } catch (e: any) {
      setFormError(e.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <Head>
        <title>Lost &amp; Found – NOVA TN</title>
        <meta name="description" content="Report lost or found items in Tunisia. NOVA TN community Lost & Found board." />
      </Head>
      <NavBar />

      <main style={{ padding: '24px', maxWidth: '900px', margin: '0 auto' }}>
        {/* Hero */}
        <div style={{ marginBottom: '32px' }}>
          <h1 style={{ fontSize: '2rem', fontWeight: 700, marginBottom: '8px' }}>
            🔍 Lost &amp; Found
          </h1>
          <p style={{ color: 'var(--color-text-secondary)', marginBottom: '16px' }}>
            Browse reported lost and found items. Help your community by posting what you've lost or found.
          </p>

          {/* Filter tabs */}
          <div style={{ display: 'flex', gap: '8px', marginBottom: '16px', flexWrap: 'wrap' }}>
            {(['all', 'lost', 'found'] as const).map(f => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                style={{
                  padding: '8px 20px',
                  borderRadius: '20px',
                  border: 'none',
                  cursor: 'pointer',
                  fontWeight: 600,
                  fontSize: '14px',
                  background: filter === f ? 'var(--color-primary)' : 'var(--color-surface)',
                  color: filter === f ? '#fff' : 'var(--color-text-secondary)',
                  transition: 'all 0.2s',
                }}
              >
                {f === 'all' ? 'All Items' : f === 'lost' ? '🚨 Lost' : '✅ Found'}
              </button>
            ))}

            {session && (
              <button
                onClick={() => setShowForm(!showForm)}
                style={{
                  marginLeft: 'auto',
                  padding: '8px 20px',
                  borderRadius: '20px',
                  border: 'none',
                  cursor: 'pointer',
                  fontWeight: 600,
                  fontSize: '14px',
                  background: 'var(--color-accent)',
                  color: '#fff',
                  transition: 'all 0.2s',
                }}
              >
                {showForm ? 'Cancel' : '+ Report Item'}
              </button>
            )}
          </div>

          {/* Success message */}
          {successMsg && (
            <div style={{ background: '#1a3a2a', border: '1px solid var(--color-success)', borderRadius: '8px', padding: '12px 16px', marginBottom: '16px', color: 'var(--color-success)' }}>
              {successMsg}
            </div>
          )}

          {/* Create form */}
          {showForm && session && (
            <form onSubmit={handleSubmit} style={{ background: 'var(--color-surface)', borderRadius: '12px', padding: '24px', marginBottom: '24px', border: '1px solid rgba(255,255,255,0.06)' }}>
              <h2 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '16px' }}>Report an Item</h2>

              <div style={{ marginBottom: '12px' }}>
                <label style={{ display: 'block', marginBottom: '6px', fontSize: '14px', color: 'var(--color-text-secondary)' }}>Type *</label>
                <div style={{ display: 'flex', gap: '8px' }}>
                  {(['lost', 'found'] as const).map(s => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setForm(f => ({ ...f, status: s }))}
                      style={{
                        padding: '8px 20px', borderRadius: '8px', border: '2px solid',
                        borderColor: form.status === s ? (s === 'lost' ? 'var(--color-error)' : 'var(--color-success)') : 'rgba(255,255,255,0.1)',
                        background: form.status === s ? (s === 'lost' ? 'rgba(255,90,95,0.15)' : 'rgba(40,199,111,0.15)') : 'transparent',
                        color: 'var(--color-text-primary)', cursor: 'pointer', fontWeight: 600, fontSize: '14px',
                      }}
                    >
                      {s === 'lost' ? '🚨 I Lost Something' : '✅ I Found Something'}
                    </button>
                  ))}
                </div>
              </div>

              <div style={{ marginBottom: '12px' }}>
                <label style={{ display: 'block', marginBottom: '6px', fontSize: '14px', color: 'var(--color-text-secondary)' }}>Title *</label>
                <input
                  type="text"
                  required
                  value={form.title}
                  onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
                  placeholder="e.g. Black iPhone 15 with cracked screen"
                  style={{ width: '100%', padding: '10px 14px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.1)', background: 'rgba(255,255,255,0.05)', color: 'var(--color-text-primary)', fontSize: '14px' }}
                />
              </div>

              <div style={{ marginBottom: '16px' }}>
                <label style={{ display: 'block', marginBottom: '6px', fontSize: '14px', color: 'var(--color-text-secondary)' }}>Description *</label>
                <textarea
                  required
                  value={form.description}
                  onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
                  placeholder="Describe the item and where/when it was lost or found..."
                  rows={3}
                  style={{ width: '100%', padding: '10px 14px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.1)', background: 'rgba(255,255,255,0.05)', color: 'var(--color-text-primary)', fontSize: '14px', resize: 'vertical' }}
                />
              </div>

              {formError && <p style={{ color: 'var(--color-error)', marginBottom: '12px', fontSize: '14px' }}>{formError}</p>}

              <button
                type="submit"
                disabled={submitting}
                style={{
                  padding: '10px 24px', borderRadius: '8px', border: 'none',
                  background: 'var(--color-primary)', color: '#fff',
                  fontWeight: 600, fontSize: '15px', cursor: submitting ? 'not-allowed' : 'pointer',
                  opacity: submitting ? 0.7 : 1, transition: 'all 0.2s',
                }}
              >
                {submitting ? 'Submitting...' : 'Submit Report'}
              </button>
            </form>
          )}
        </div>

        {/* Items list */}
        {loading ? (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '16px' }}>
            {[1, 2, 3, 4, 5, 6].map(i => (
              <div key={i} style={{ height: '140px', borderRadius: '12px', background: 'var(--color-surface)', animation: 'pulse 1.5s ease-in-out infinite' }} />
            ))}
          </div>
        ) : error ? (
          <div style={{ textAlign: 'center', padding: '48px', color: 'var(--color-error)' }}>
            <p style={{ fontSize: '18px' }}>⚠️ {error}</p>
            <button onClick={fetchItems} style={{ marginTop: '16px', padding: '10px 20px', borderRadius: '8px', border: 'none', background: 'var(--color-primary)', color: '#fff', cursor: 'pointer' }}>Retry</button>
          </div>
        ) : items.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '80px 24px', background: 'var(--color-surface)', borderRadius: '16px', border: '1px dashed rgba(255,255,255,0.1)' }}>
            <div style={{ fontSize: '48px', marginBottom: '16px' }}>🔍</div>
            <h2 style={{ fontSize: '1.25rem', fontWeight: 600, marginBottom: '8px' }}>No items yet</h2>
            <p style={{ color: 'var(--color-text-secondary)' }}>
              {session ? 'Be the first to report a lost or found item!' : 'Sign in to report items.'}
            </p>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '16px' }}>
            {items.map(item => (
              <div
                key={item.id}
                style={{
                  background: 'var(--color-surface)',
                  borderRadius: '12px',
                  padding: '20px',
                  border: `1px solid ${(item.type || item.status) === 'lost' ? 'rgba(255,90,95,0.25)' : 'rgba(40,199,111,0.25)'}`,
                  transition: 'transform 0.2s, box-shadow 0.2s',
                  cursor: 'default',
                }}
                onMouseEnter={e => { (e.currentTarget as HTMLElement).style.transform = 'translateY(-3px)'; (e.currentTarget as HTMLElement).style.boxShadow = '0 8px 24px rgba(0,0,0,0.3)'; }}
                onMouseLeave={e => { (e.currentTarget as HTMLElement).style.transform = ''; (e.currentTarget as HTMLElement).style.boxShadow = ''; }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '10px' }}>
                  <span style={{
                    padding: '3px 10px', borderRadius: '12px', fontSize: '12px', fontWeight: 700,
                    background: (item.type || item.status) === 'lost' ? 'rgba(255,90,95,0.15)' : 'rgba(40,199,111,0.15)',
                    color: (item.type || item.status) === 'lost' ? 'var(--color-error)' : 'var(--color-success)',
                  }}>
                    {(item.type || item.status) === 'lost' ? '🚨 LOST' : '✅ FOUND'}
                  </span>
                  <span style={{ marginLeft: 'auto', fontSize: '12px', color: 'var(--color-text-secondary)' }}>
                    {new Date(item.created_at).toLocaleDateString()}
                  </span>
                </div>
                <h3 style={{ fontWeight: 700, marginBottom: '8px', fontSize: '15px' }}>{item.title}</h3>
                <p style={{ color: 'var(--color-text-secondary)', fontSize: '13px', lineHeight: '1.5', overflow: 'hidden', display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical' }}>
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        )}
      </main>

      <style jsx>{`
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.4; }
        }
      `}</style>
    </>
  );
};

export default LostFoundPage;
