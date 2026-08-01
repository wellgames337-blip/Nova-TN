// pages/community.tsx
// Community posts feed – public reading, authenticated posting.

import type { NextPage } from 'next';
import Head from 'next/head';
import { useState, useEffect } from 'react';
import { useSupabase } from '../src/context/SupabaseContext';
import { NavBar } from '../src/components/NavBar';

const FUNC_URL = process.env.NEXT_PUBLIC_SUPABASE_URL?.replace('.supabase.co', '.functions.supabase.co') || '';

interface Post {
  id: string;
  title: string;
  content: string;
  created_at: string;
  user_id: string;
}

const CommunityPage: NextPage = () => {
  const { session } = useSupabase();
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ title: '', content: '' });
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const fetchPosts = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`${FUNC_URL}/functions/v1/posts`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to load posts');
      setPosts(data.posts || []);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchPosts(); }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!session) return;
    setSubmitting(true);
    setFormError(null);
    try {
      const res = await fetch(`${FUNC_URL}/functions/v1/posts`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${session.access_token}` },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to create post');
      setSuccessMsg('Post published!');
      setForm({ title: '', content: '' });
      setShowForm(false);
      fetchPosts();
    } catch (e: any) {
      setFormError(e.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <Head>
        <title>Community – NOVA TN</title>
        <meta name="description" content="Read and share posts from the Tunisian NOVA TN community." />
      </Head>
      <NavBar />

      <main style={{ padding: '24px', maxWidth: '760px', margin: '0 auto' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '28px', flexWrap: 'wrap', gap: '12px' }}>
          <div>
            <h1 style={{ fontSize: '2rem', fontWeight: 700, marginBottom: '6px' }}>💬 Community</h1>
            <p style={{ color: 'var(--color-text-secondary)' }}>Stay connected. Share news, tips, and stories.</p>
          </div>
          {session && (
            <button onClick={() => setShowForm(!showForm)} style={{ padding: '10px 22px', borderRadius: '20px', border: 'none', background: 'var(--color-primary)', color: '#fff', fontWeight: 600, cursor: 'pointer' }}>
              {showForm ? 'Cancel' : '+ New Post'}
            </button>
          )}
        </div>

        {successMsg && <div style={{ background: '#1a3a2a', border: '1px solid var(--color-success)', borderRadius: '8px', padding: '12px 16px', marginBottom: '20px', color: 'var(--color-success)' }}>{successMsg}</div>}

        {showForm && session && (
          <form onSubmit={handleSubmit} style={{ background: 'var(--color-surface)', borderRadius: '12px', padding: '24px', marginBottom: '28px', border: '1px solid rgba(255,255,255,0.06)' }}>
            <h2 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '16px' }}>Write a Post</h2>
            <div style={{ marginBottom: '12px' }}>
              <label style={{ display: 'block', marginBottom: '6px', fontSize: '14px', color: 'var(--color-text-secondary)' }}>Title *</label>
              <input type="text" required value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} placeholder="Post title" style={{ width: '100%', padding: '10px 14px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.1)', background: 'rgba(255,255,255,0.05)', color: 'var(--color-text-primary)', fontSize: '14px' }} />
            </div>
            <div style={{ marginBottom: '16px' }}>
              <label style={{ display: 'block', marginBottom: '6px', fontSize: '14px', color: 'var(--color-text-secondary)' }}>Content *</label>
              <textarea required value={form.content} onChange={e => setForm(f => ({ ...f, content: e.target.value }))} placeholder="What's on your mind?" rows={5} style={{ width: '100%', padding: '10px 14px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.1)', background: 'rgba(255,255,255,0.05)', color: 'var(--color-text-primary)', fontSize: '14px', resize: 'vertical' }} />
            </div>
            {formError && <p style={{ color: 'var(--color-error)', marginBottom: '12px', fontSize: '14px' }}>{formError}</p>}
            <button type="submit" disabled={submitting} style={{ padding: '10px 24px', borderRadius: '8px', border: 'none', background: 'var(--color-primary)', color: '#fff', fontWeight: 600, fontSize: '15px', cursor: submitting ? 'not-allowed' : 'pointer', opacity: submitting ? 0.7 : 1 }}>
              {submitting ? 'Publishing...' : 'Publish'}
            </button>
          </form>
        )}

        {loading ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {[1, 2, 3].map(i => <div key={i} style={{ height: '120px', borderRadius: '12px', background: 'var(--color-surface)', animation: 'pulse 1.5s ease-in-out infinite' }} />)}
          </div>
        ) : error ? (
          <div style={{ textAlign: 'center', padding: '48px', color: 'var(--color-error)' }}>
            <p>⚠️ {error}</p>
            <button onClick={fetchPosts} style={{ marginTop: '16px', padding: '10px 20px', borderRadius: '8px', border: 'none', background: 'var(--color-primary)', color: '#fff', cursor: 'pointer' }}>Retry</button>
          </div>
        ) : posts.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '80px 24px', background: 'var(--color-surface)', borderRadius: '16px', border: '1px dashed rgba(255,255,255,0.1)' }}>
            <div style={{ fontSize: '48px', marginBottom: '16px' }}>💬</div>
            <h2 style={{ fontSize: '1.25rem', fontWeight: 600, marginBottom: '8px' }}>No posts yet</h2>
            <p style={{ color: 'var(--color-text-secondary)' }}>{session ? 'Start the conversation!' : 'Sign in to post.'}</p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {posts.map(post => (
              <article key={post.id} style={{ background: 'var(--color-surface)', borderRadius: '12px', padding: '20px 24px', border: '1px solid rgba(255,255,255,0.06)', transition: 'box-shadow 0.2s' }}
                onMouseEnter={e => { (e.currentTarget as HTMLElement).style.boxShadow = '0 4px 16px rgba(0,0,0,0.25)'; }}
                onMouseLeave={e => { (e.currentTarget as HTMLElement).style.boxShadow = ''; }}
              >
                <h2 style={{ fontWeight: 700, fontSize: '16px', marginBottom: '8px' }}>{post.title}</h2>
                <p style={{ color: 'var(--color-text-secondary)', fontSize: '14px', lineHeight: '1.6', marginBottom: '12px' }}>{post.content}</p>
                <span style={{ fontSize: '12px', color: 'var(--color-text-secondary)' }}>{new Date(post.created_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
              </article>
            ))}
          </div>
        )}
      </main>

      <style jsx>{`@keyframes pulse { 0%, 100% { opacity: 1; } 50% { opacity: 0.4; } }`}</style>
    </>
  );
};

export default CommunityPage;
