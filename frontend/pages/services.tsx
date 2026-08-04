// pages/services.tsx
// Services marketplace — same data flow as before, restyled onto the new system.

import type { NextPage } from 'next';
import type React from 'react';
import Head from 'next/head';
import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Wrench, Plus, AlertCircle } from 'lucide-react';
import { useSupabase } from '../src/context/SupabaseContext';
import { NavBar } from '../src/components/NavBar';
import { Card } from '../src/components/ui/Card';
import { Button } from '../src/components/ui/Button';
import { Input } from '../src/components/ui/Input';
import { Badge } from '../src/components/ui/Badge';
import { EmptyState } from '../src/components/ui/EmptyState';
import { SkeletonGrid } from '../src/components/ui/Skeleton';

interface Service {
  id: string;
  name: string;
  description?: string;
  price?: number;
  created_at: string;
  owner_id: string;
}

const ServicesPage: NextPage = () => {
  const { t, i18n } = useTranslation();
  const { session, supabase } = useSupabase();
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: '', description: '', price: '' });
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const fetchServices = async () => {
    setLoading(true);
    setError(null);
    try {
      const { data, error } = await supabase.functions.invoke('services', { method: 'GET' });
      if (error) throw error;
      setServices(data?.services || []);
    } catch (e: any) {
      setError(e.message || 'Failed to load services');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchServices();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!session) return;
    setSubmitting(true);
    setFormError(null);
    try {
      const { data, error } = await supabase.functions.invoke('services', {
        body: { name: form.name, description: form.description, price: form.price ? parseFloat(form.price) : undefined },
      });
      if (error) throw error;
      if (data?.error) throw new Error(data.error);
      setForm({ name: '', description: '', price: '' });
      setShowForm(false);
      fetchServices();
    } catch (e: any) {
      setFormError(e.message || 'Failed to create service');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <Head>
        <title>Services \u2013 NOVA</title>
        <meta name="description" content="Browse and offer local services on NOVA." />
      </Head>
      <NavBar />

      <main className="container-nova px-4 py-8">
        <div className="mb-7 flex flex-wrap items-start justify-between gap-3">
          <div>
            <h1 className="mb-1.5 flex items-center gap-2.5 font-display text-2xl font-bold">
              <Wrench size={22} className="text-primary-soft" />
              {t('services.title')}
            </h1>
            <p className="text-sm text-text-secondary">{t('services.subtitle')}</p>
          </div>
          {session && (
            <Button variant={showForm ? 'secondary' : 'primary'} onClick={() => setShowForm((v) => !v)}>
              {!showForm && <Plus size={15} />}
              {showForm ? t('common.cancel') : t('services.listService')}
            </Button>
          )}
        </div>

        {showForm && session && (
          <Card className="mb-7">
            <h2 className="mb-4 font-semibold">{t('services.newListing')}</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <Input
                required
                label={t('services.nameLabel') as string}
                placeholder={t('services.namePlaceholder') as string}
                value={form.name}
                onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
              />
              <div>
                <label className="mb-2 block text-sm font-medium text-text-secondary">{t('services.descriptionLabel')}</label>
                <textarea
                  rows={3}
                  value={form.description}
                  onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                  placeholder={t('services.descriptionPlaceholder') as string}
                  className="w-full resize-y rounded-[var(--radius-md)] border border-border bg-white/[0.04] px-4 py-3 text-[15px] text-text-primary placeholder:text-text-muted outline-none focus:border-primary-soft focus:bg-white/[0.06]"
                />
              </div>
              <Input
                type="number"
                min="0"
                step="0.5"
                label={t('services.priceLabel') as string}
                placeholder={t('services.pricePlaceholder') as string}
                className="max-w-[200px]"
                value={form.price}
                onChange={(e) => setForm((f) => ({ ...f, price: e.target.value }))}
              />
              {formError && <p className="text-sm text-danger">{formError}</p>}
              <Button type="submit" loading={submitting}>
                {t('services.submit')}
              </Button>
            </form>
          </Card>
        )}

        {loading ? (
          <SkeletonGrid count={6} height={140} />
        ) : error ? (
          <EmptyState
            icon={<AlertCircle size={24} />}
            title={t('services.errorTitle') as string}
            description={error}
            action={<Button onClick={fetchServices}>{t('common.retry')}</Button>}
          />
        ) : services.length === 0 ? (
          <EmptyState
            icon={<Wrench size={24} />}
            title={t('services.emptyTitle') as string}
            description={(session ? t('services.emptySignedIn') : t('services.emptySignedOut')) as string}
          />
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {services.map((svc) => (
              <Card key={svc.id} interactive>
                <div className="mb-2.5 flex items-start justify-between gap-2">
                  <h3 className="font-semibold leading-snug">{svc.name}</h3>
                  {svc.price != null && <Badge tone="gold">{svc.price} TND</Badge>}
                </div>
                {svc.description && (
                  <p className="mb-3 line-clamp-3 text-sm leading-relaxed text-text-secondary">{svc.description}</p>
                )}
                <span className="text-xs text-text-muted">{new Date(svc.created_at).toLocaleDateString(i18n.language)}</span>
              </Card>
            ))}
          </div>
        )}
      </main>
    </>
  );
};

export default ServicesPage;
