// pages/explore.tsx
import type { NextPage } from 'next';
import Head from 'next/head';
import Link from 'next/link';
import { useTranslation } from 'react-i18next';
import { motion } from 'framer-motion';
import {
  Sparkles, FileText, ScrollText, Languages, Wrench, MessageSquare, Search,
  Briefcase, Home as HomeIcon, GraduationCap, Landmark, ShoppingBag, Plane,
} from 'lucide-react';
import { NavBar } from '../src/components/NavBar';
import { Card } from '../src/components/ui/Card';
import { Badge } from '../src/components/ui/Badge';

const liveTools = [
  { href: '/assistant', icon: Sparkles, key: 'askNova', tone: 'teal' as const },
  { href: '/tools/cv-builder', icon: FileText, key: 'cvBuilder', tone: 'primary' as const },
  { href: '/tools/document-explainer', icon: ScrollText, key: 'documentExplainer', tone: 'gold' as const },
  { href: '/tools/translator', icon: Languages, key: 'translator', tone: 'teal' as const },
] as const;

const secondary = [
  { href: '/services', icon: Wrench, key: 'services' },
  { href: '/community', icon: MessageSquare, key: 'community' },
  { href: '/lost-found', icon: Search, key: 'lostFound' },
] as const;

const upcoming = [
  { icon: ShoppingBag, key: 'marketplace' },
  { icon: Briefcase, key: 'jobs' },
  { icon: HomeIcon, key: 'housing' },
  { icon: GraduationCap, key: 'studentHub' },
  { icon: Landmark, key: 'govAssistant' },
  { icon: Plane, key: 'travelPlanner' },
] as const;

const secondaryLabelKeys: Record<string, string> = {
  services: 'services.title',
  community: 'community.title',
  lostFound: 'lostFound.title',
};

const upcomingLabels: Record<string, string> = {
  marketplace: 'Marketplace',
  jobs: 'Jobs',
  housing: 'Housing',
  studentHub: 'Student Hub',
  govAssistant: 'Government Assistant',
  travelPlanner: 'Travel Planner',
};

const sectionFade = {
  initial: { opacity: 0, y: 12 },
  animate: (i: number) => ({ opacity: 1, y: 0, transition: { duration: 0.4, delay: i * 0.05, ease: "easeOut" as const, } }),
};

const ExplorePage: NextPage = () => {
  const { t } = useTranslation();
  return (
    <>
      <Head>
        <title>Explore \u2013 NOVA</title>
        <meta name="description" content="Everything NOVA offers, in one place." />
      </Head>
      <NavBar />

      <main className="container-nova px-4 py-8">
        <div className="mb-8">
          <h1 className="mb-1.5 font-display text-2xl font-bold">{t('explore.title')}</h1>
          <p className="text-sm text-text-secondary">{t('explore.subtitle')}</p>
        </div>

        <div className="mb-4 flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-text-muted">
          <span className="h-1.5 w-1.5 rounded-full bg-teal" />
          {t('explore.liveNow')}
        </div>
        <div className="mb-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {liveTools.map((f, i) => {
            const Icon = f.icon;
            return (
              <motion.div key={f.href} initial="initial" whileInView="animate" viewport={{ once: true }} custom={i} variants={sectionFade}>
                <Link href={f.href}>
                  <Card interactive glow={f.tone === 'gold' ? 'none' : f.tone} className="h-full">
                    <div className="mb-3.5 flex h-10 w-10 items-center justify-center rounded-xl bg-white/[0.06]">
                      <Icon size={18} className="text-teal-soft" />
                    </div>
                    <h3 className="mb-1 font-semibold">{t(`home.tools.${f.key}.title`)}</h3>
                    <p className="text-sm text-text-secondary">{t(`home.tools.${f.key}.desc`)}</p>
                  </Card>
                </Link>
              </motion.div>
            );
          })}
        </div>

        <div className="mb-4 flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-text-muted">
          <span className="h-1.5 w-1.5 rounded-full bg-white/40" />
          {t('explore.alsoAvailable')}
        </div>
        <div className="mb-10 grid grid-cols-1 gap-4 sm:grid-cols-3">
          {secondary.map((f) => {
            const Icon = f.icon;
            return (
              <Link key={f.href} href={f.href}>
                <Card interactive className="flex items-center gap-3 py-4">
                  <Icon size={18} className="text-text-secondary" />
                  <span className="font-medium">{t(secondaryLabelKeys[f.key])}</span>
                </Card>
              </Link>
            );
          })}
        </div>

        <div className="mb-4 flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-text-muted">
          <span className="h-1.5 w-1.5 rounded-full bg-white/20" />
          {t('explore.comingNext')}
        </div>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
          {upcoming.map((f) => {
            const Icon = f.icon;
            return (
              <Card key={f.key} className="flex flex-col items-center py-6 text-center opacity-60">
                <Icon size={20} className="mb-2.5 text-text-muted" />
                <span className="mb-2 text-sm font-medium">{upcomingLabels[f.key]}</span>
                <Badge tone="neutral">{t('common.comingSoon')}</Badge>
              </Card>
            );
          })}
        </div>
      </main>
    </>
  );
};

export default ExplorePage;
