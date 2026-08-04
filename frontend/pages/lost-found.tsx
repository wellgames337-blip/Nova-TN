// pages/lost-found.tsx
// Lost & Found board — same data flow as before, restyled onto the new system.

import type { NextPage } from 'next';
import type React from 'react';
import Head from 'next/head';
import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Search, Plus, AlertCircle, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { useSupabase } from '../src/context/SupabaseContext';
import { NavBar } from '../src/components/NavBar';
import { Card } from '../src/components/ui/Card';
import { Button } from '../src/components/ui/Button';
import { Input } from '../src/components/ui/Input';
import { Badge } from '../src/components/ui/Badge';
import { EmptyState } from '../src/components/ui/EmptyState';
import { SkeletonGrid } from '../src/components/ui/Skeleton';
import { cn } from '../src/lib/cn';

interface Item {
  id: string;
  title: string;
  description: string;
  status: 'lost' | 'found';
  type?: string;
  created_at: string;
  user_id: string;
}

const LostFoundPage: NextPage = () => {
  const { t, i18n } = useTranslation();
  const { session, supabase } = useSupabase();
  const [items, setItems] = useState<Item[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<'all' | 'lost' | 'found'>('all');
  const [showForm, setShowForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({ title: '', description: '', status: 'lost' as 'lost' | 'found' });
  const [formError, setFormError] = useState<string | null>(null);

  const filters = [
    { key: 'all', label: t('lostFound.filterAll') },
    { key: 'lost', label: t('lostFound.filterLost') },
    { key: 'found', label: t('lostFound.filterFound') },
  ] as const;

  const fetchItems = async () => {
    setLoading(true);
    setError(null);
    try {
      const fnName = filter !== 'all' ? `lostfound?type=${filter}` : 'lostfound';
      const { data, error } = await supabase.functions.invoke(fnName, { method: 'GET' });
      if (error) throw error;
      setItems(data?.items || []);
    } catch (e: any) {
      setError(e.message || 'Failed to load items');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchItems();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filter]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!session) return;
    setSubmitting(true);
    setFormError(null);
    try {
      const { data, error } = await supabase.functions.invoke('lostfound', { body: form });
      if (error) throw error;
      if (data?.error) throw new Error(data.error);
      setForm({ title: '', description: '', status: 'lost' });
      setShowForm(false);
      fetchItems();
    } catch (e: any) {
      setFormError(e.message || 'Failed to create item');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <Head>
        <title>Lost &amp; Found \u2013 NOVA</title>
        <meta name="description" content="Report lost or found items in Tunisia on NOVA." />
      </Head>
      <NavBar />

      <main className="container-nova px-4 py-8">
        <div className="mb-5">
          <h1 className="mb-1.5 flex items-center gap-2.5 font-display text-2xl font-bold">
            <Search size={22} className="text-crimson-soft" />
            {t('lostFound.title')}
          </h1>
          <p className="text-sm text-text-secondary">{t('lostFound.subtitle')}</p>
        </div>

        <div className="mb-6 flex flex-wrap items-center gap-2">
          {filters.map((f) => (
            <button
              key={f.key}
              onClick={() => setFilter(f.key)}
              className={cn(
                'rounded-full px-4 py-2 text-sm font-semibold transition-colors',
                filter === f.key ? 'bg-primary text-white' : 'bg-white/[0.04] text-text-secondary hover:text-text-primary'
              )}
            >
              {f.label}
            </button>
          ))}
          {session && (
            <Button variant={showForm ? 'secondary' : 'primary'} size="sm" className="ml-auto" onClick={() => setShowForm((v) => !v)}>
              {!showForm && <Plus size={14} />}
              {showForm ? t('common.cancel') : t('lostFound.reportItem')}
            </Button>
          )}
        </div>

        {showForm && session && (
          <Card className="mb-7">
            <h2 className="mb-4 font-semibold">{t('lostFound.reportTitle')}</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="mb-2 block text-sm font-medium text-text-secondary">{t('lostFound.typeLabel')}</label>
                <div className="flex gap-2">
                  {(['lost', 'found'] as const).map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setForm((f) => ({ ...f, status: s }))}
                      className={cn(
                        'flex-1 rounded-[var(--radius-md)] border-2 px-4 py-2.5 text-sm font-semibold transition-colors',
                        form.status === s
                          ? s === 'lost'
                            ? 'border-crimson bg-crimson/15 text-crimson-soft'
                            : 'border-teal bg-teal/15 text-teal-soft'
                          : 'border-border text-text-secondary'
                      )}
                    >
                      {s === 'lost' ? t('lostFound.iLost') : t('lostFound.iFound')}
                    </button>
                  ))}
                </div>
              </div>
              <Input
                required
                label={t('lostFound.titleLabel') as string}
                placeholder={t('lostFound.titlePlaceholder') as string}
                value={form.title}
                onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
              />
              <div>
                <label className="mb-2 block text-sm font-medium text-text-secondary">{t('lostFound.descriptionLabel')}</label>
                <textarea
                  required
                  rows={3}
                  value={form.description}
                  onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                  placeholder={t('lostFound.descriptionPlaceholder') as string}
                  className="w-full resize-y rounded-[var(--radius-md)] border border-border bg-white/[0.04] px-4 py-3 text-[15px] text-text-primary placeholder:text-text-muted outline-none focus:border-primary-soft focus:bg-white/[0.06]"
                />
              </div>
              {formError && <p className="text-sm text-danger">{formError}</p>}
              <Button type="submit" loading={submitting}>
                {t('lostFound.submit')}
              </Button>
            </form>
          </Card>
        )}

        {loading ? (
          <SkeletonGrid count={6} height={150} />
        ) : error ? (
          <EmptyState
            icon={<AlertCircle size={24} />}
            title={t('lostFound.errorTitle') as string}
            description={error}
            action={<Button onClick={fetchItems}>{t('common.retry')}</Button>}
          />
        ) : items.length === 0 ? (
          <EmptyState
            icon={<Search size={24} />}
            title={t('lostFound.emptyTitle') as string}
            description={(session ? t('lostFound.emptySignedIn') : t('lostFound.emptySignedOut')) as string}
          />
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((item) => {
              const status = item.type || item.status;
              return (
                <Card key={item.id}>
                  <div className="mb-3 flex items-center gap-2">
                    <Badge tone={status === 'lost' ? 'crimson' : 'teal'} icon={status === 'lost' ? <AlertTriangle size={12} /> : <CheckCircle2 size={12} />}>
                      {status === 'lost' ? t('lostFound.lost') : t('lostFound.found')}
                    </Badge>
                    <span className="ml-auto text-xs text-text-muted">{new Date(item.created_at).toLocaleDateString(i18n.language)}</span>
                  </div>
                  <h3 className="mb-2 font-semibold leading-snug">{item.title}</h3>
                  <p className="line-clamp-3 text-sm leading-relaxed text-text-secondary">{item.description}</p>
                </Card>
              );
            })}
          </div>
        )}
      </main>
    </>
  );
};

export default LostFoundPage;
