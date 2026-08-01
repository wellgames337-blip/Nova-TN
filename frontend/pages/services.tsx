// pages/services.tsx
// Services marketplace listing – public browsing, authenticated posting.

import type { NextPage } from 'next';
import Head from 'next/head';
import { useState, useEffect } from 'react';
import { useSupabase } from '../src/context/SupabaseContext';
import { NavBar } from '../src/components/NavBar';

const FUNC_URL = process.env.NEXT_PUBLIC_SUPABASE_URL?.replace('.supabase.co', '.functions.supabase.co') || '';

interface Service {
  id: string;
  name: string;
  description?: string;
  price?: number;
  category_id?: number;
  created_at: string;
  owner_id: string;
}

const ServicesPage: NextPage = () => {
  const { session } = useSupabase();
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: '', description: '', price: '' });
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const fetchServices = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`${FUNC_URL}/functions/v1/services`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to load services');
      setServices(data.services || []);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchServices(); }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!session) return;
    setSubmitting(true);
    setFormError(null);
    try {
      const res = await fetch(`${FUNC_URL}/functions/v1/services`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${session.access_token}` },
        body: JSON.stringify({ name: form.name, description: form.description, price: form.price ? parseFloat(form.price) : undefined }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to create service');
      setSuccessMsg('Service listed successfully!');
      setForm({ name: '', description: '', price: '' });
      setShowForm(false);
      fetchServices();
    } catch (e: any) {
      setFormError(e.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <Head>
        <title>Services – NOVA TN</title>
        <meta name="description" content="Browse and offer services in the Tunisian community on NOVA TN." />
      </Head>
      <NavBar />

      <main style={{ padding: '24px', maxWidth: '900px', margin: '0 auto' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '28px', flexWrap: 'wrap', gap: '12px' }}>
          <div>
            <h1 style={{ fontSize: '2rem', fontWeight: 700, marginBottom: '6px' }}>🛠️ Services</h1>
            <p style={{ color: 'var(--color-text-secondary)' }}>Find or offer services in the community.</p>
          </div>
          {session && (
            <button
              onClick={() => setShowForm(!showForm)}
              style={{ padding: '10px 22px', borderRadius: '20px', border: 'none', background: 'var(--color-primary)', color: '#fff', fontWeight: 600, cursor: 'pointer' }}
            >
              {showForm ? 'Cancel' : '+ List Service'}
            </button>
          )}
        </div>

        {successMsg && <div style={{ background: '#1a3a2a', border: '1px solid var(--color-success)', borderRadius: '8px', padding: '12px 16px', marginBottom: '20px', color: 'var(--color-success)' }}>{successMsg}</div>}

        {showForm && session && (
          <form onSubmit={handleSubmit} style={{ background: 'var(--color-surface)', borderRadius: '12px', padding: '24px', marginBottom: '28px', border: '1px solid rgba(255,255,255,0.06)' }}>
            <h2 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '16px' }}>New Service Listing</h2>
            <div style={{ marginBottom: '12px' }}>
              <label style={{ display: 'block', marginBottom: '6px', fontSize: '14px', color: 'var(--color-text-secondary)' }}>Service Name *</label>
              <input type="text" required value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} placeholder="e.g. Web Design, Plumbing, Tutoring" style={{ width: '100%', padding: '10px 14px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.1)', background: 'rgba(255,255,255,0.05)', color: 'var(--color-text-primary)', fontSize: '14px' }} />
            </div>
            <div style={{ marginBottom: '12px' }}>
              <label style={{ display: 'block', marginBottom: '6px', fontSize: '14px', color: 'var(--color-text-secondary)' }}>Description</label>
              <textarea value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} placeholder="Describe what you offer..." rows={3} style={{ width: '100%', padding: '10px 14px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.1)', background: 'rgba(255,255,255,0.05)', color: 'var(--color-text-primary)', fontSize: '14px', resize: 'vertical' }} />
            </div>
            <div style={{ marginBottom: '16px' }}>
              <label style={{ display: 'block', marginBottom: '6px', fontSize: '14px', color: 'var(--color-text-secondary)' }}>Price (TND)</label>
              <input type="number" min="0" step="0.5" value={form.price} onChange={e => setForm(f => ({ ...f, price: e.target.value }))} placeholder="e.g. 50" style={{ width: '200px', padding: '10px 14px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.1)', background: 'rgba(255,255,255,0.05)', color: 'var(--color-text-primary)', fontSize: '14px' }} />
            </div>
            {formError && <p style={{ color: 'var(--color-error)', marginBottom: '12px', fontSize: '14px' }}>{formError}</p>}
            <button type="submit" disabled={submitting} style={{ padding: '10px 24px', borderRadius: '8px', border: 'none', background: 'var(--color-primary)', color: '#fff', fontWeight: 600, fontSize: '15px', cursor: submitting ? 'not-allowed' : 'pointer', opacity: submitting ? 0.7 : 1 }}>
              {submitting ? 'Listing...' : 'List Service'}
            </button>
          </form>
        )}

        {loading ? (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: '16px' }}>
            {[1, 2, 3, 4, 5, 6].map(i => <div key={i} style={{ height: '130px', borderRadius: '12px', background: 'var(--color-surface)', animation: 'pulse 1.5s ease-in-out infinite' }} />)}
          </div>
        ) : error ? (
          <div style={{ textAlign: 'center', padding: '48px', color: 'var(--color-error)' }}>
            <p>⚠️ {error}</p>
            <button onClick={fetchServices} style={{ marginTop: '16px', padding: '10px 20px', borderRadius: '8px', border: 'none', background: 'var(--color-primary)', color: '#fff', cursor: 'pointer' }}>Retry</button>
          </div>
        ) : services.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '80px 24px', background: 'var(--color-surface)', borderRadius: '16px', border: '1px dashed rgba(255,255,255,0.1)' }}>
            <div style={{ fontSize: '48px', marginBottom: '16px' }}>🛠️</div>
            <h2 style={{ fontSize: '1.25rem', fontWeight: 600, marginBottom: '8px' }}>No services listed yet</h2>
            <p style={{ color: 'var(--color-text-secondary)' }}>{session ? 'Be the first to list a service!' : 'Sign in to list your service.'}</p>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: '16px' }}>
            {services.map(svc => (
              <div key={svc.id} style={{ background: 'var(--color-surface)', borderRadius: '12px', padding: '20px', border: '1px solid rgba(255,255,255,0.06)', transition: 'transform 0.2s, box-shadow 0.2s' }}
                onMouseEnter={e => { (e.currentTarget as HTMLElement).style.transform = 'translateY(-3px)'; (e.currentTarget as HTMLElement).style.boxShadow = '0 8px 24px rgba(0,0,0,0.3)'; }}
                onMouseLeave={e => { (e.currentTarget as HTMLElement).style.transform = ''; (e.currentTarget as HTMLElement).style.boxShadow = ''; }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px' }}>
                  <h3 style={{ fontWeight: 700, fontSize: '15px' }}>{svc.name}</h3>
                  {svc.price != null && <span style={{ fontWeight: 700, color: 'var(--color-accent)' }}>{svc.price} TND</span>}
                </div>
                {svc.description && <p style={{ color: 'var(--color-text-secondary)', fontSize: '13px', lineHeight: '1.5', marginBottom: '12px', overflow: 'hidden', display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical' }}>{svc.description}</p>}
                <span style={{ fontSize: '12px', color: 'var(--color-text-secondary)' }}>{new Date(svc.created_at).toLocaleDateString()}</span>
              </div>
            ))}
          </div>
        )}
      </main>

      <style jsx>{`@keyframes pulse { 0%, 100% { opacity: 1; } 50% { opacity: 0.4; } }`}</style>
    </>
  );
};

export default ServicesPage;
