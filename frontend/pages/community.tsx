// pages/community.tsx
// Community posts feed — same data flow as before, restyled onto the new system.

import type { NextPage } from 'next';
import type React from 'react';
import Head from 'next/head';
import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { MessageSquare, Plus, AlertCircle } from 'lucide-react';
import { useSupabase } from '../src/context/SupabaseContext';
import { NavBar } from '../src/components/NavBar';
import { Card } from '../src/components/ui/Card';
import { Button } from '../src/components/ui/Button';
import { Input } from '../src/components/ui/Input';
import { EmptyState } from '../src/components/ui/EmptyState';
import { Skeleton } from '../src/components/ui/Skeleton';

interface Post {
  id: string;
  title: string;
  content: string;
  created_at: string;
  user_id: string;
}

const CommunityPage: NextPage = () => {
  const { t, i18n } = useTranslation();
  const { session, supabase } = useSupabase();
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ title: '', content: '' });
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const fetchPosts = async () => {
    setLoading(true);
    setError(null);
    try {
      const { data, error } = await supabase.functions.invoke('posts', { method: 'GET' });
      if (error) throw error;
      setPosts(data?.posts || []);
    } catch (e: any) {
      setError(e.message || 'Failed to load posts');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPosts();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!session) return;
    setSubmitting(true);
    setFormError(null);
    try {
      const { data, error } = await supabase.functions.invoke('posts', { body: form });
      if (error) throw error;
      if (data?.error) throw new Error(data.error);
      setForm({ title: '', content: '' });
      setShowForm(false);
      fetchPosts();
    } catch (e: any) {
      setFormError(e.message || 'Failed to create post');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <Head>
        <title>Community \u2013 NOVA</title>
        <meta name="description" content="Read and share posts from the NOVA community." />
      </Head>
      <NavBar />

      <main className="container-nova max-w-[720px] px-4 py-8">
        <div className="mb-7 flex flex-wrap items-start justify-between gap-3">
          <div>
            <h1 className="mb-1.5 flex items-center gap-2.5 font-display text-2xl font-bold">
              <MessageSquare size={22} className="text-gold-soft" />
              {t('community.title')}
            </h1>
            <p className="text-sm text-text-secondary">{t('community.subtitle')}</p>
          </div>
          {session && (
            <Button variant={showForm ? 'secondary' : 'primary'} onClick={() => setShowForm((v) => !v)}>
              {!showForm && <Plus size={15} />}
              {showForm ? t('common.cancel') : t('community.newPost')}
            </Button>
          )}
        </div>

        {showForm && session && (
          <Card className="mb-7">
            <h2 className="mb-4 font-semibold">{t('community.writePost')}</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <Input
                required
                label={t('community.titleLabel') as string}
                placeholder={t('community.titlePlaceholder') as string}
                value={form.title}
                onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
              />
              <div>
                <label className="mb-2 block text-sm font-medium text-text-secondary">{t('community.contentLabel')}</label>
                <textarea
                  required
                  rows={4}
                  value={form.content}
                  onChange={(e) => setForm((f) => ({ ...f, content: e.target.value }))}
                  placeholder={t('community.contentPlaceholder') as string}
                  className="w-full resize-y rounded-[var(--radius-md)] border border-border bg-white/[0.04] px-4 py-3 text-[15px] text-text-primary placeholder:text-text-muted outline-none focus:border-primary-soft focus:bg-white/[0.06]"
                />
              </div>
              {formError && <p className="text-sm text-danger">{formError}</p>}
              <Button type="submit" loading={submitting}>
                {t('community.publish')}
              </Button>
            </form>
          </Card>
        )}

        {loading ? (
          <div className="flex flex-col gap-4">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-[110px]" />
            ))}
          </div>
        ) : error ? (
          <EmptyState
            icon={<AlertCircle size={24} />}
            title={t('community.errorTitle') as string}
            description={error}
            action={<Button onClick={fetchPosts}>{t('common.retry')}</Button>}
          />
        ) : posts.length === 0 ? (
          <EmptyState
            icon={<MessageSquare size={24} />}
            title={t('community.emptyTitle') as string}
            description={(session ? t('community.emptySignedIn') : t('community.emptySignedOut')) as string}
          />
        ) : (
          <div className="flex flex-col gap-4">
            {posts.map((post) => (
              <Card key={post.id}>
                <h2 className="mb-2 font-semibold">{post.title}</h2>
                <p className="mb-3 text-sm leading-relaxed text-text-secondary">{post.content}</p>
                <span className="text-xs text-text-muted">
                  {new Date(post.created_at).toLocaleDateString(i18n.language, { day: 'numeric', month: 'short', year: 'numeric' })}
                </span>
              </Card>
            ))}
          </div>
        )}
      </main>
    </>
  );
};

export default CommunityPage;
