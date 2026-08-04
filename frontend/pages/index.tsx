// pages/index.tsx
// NOVA Home — an AI product, not a feed. The entire hero is built around the
// floating assistant input; everything else is secondary.

import type { NextPage } from 'next';
import Head from 'next/head';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { motion } from 'framer-motion';
import { Sparkles, Send, FileText, ScrollText, Languages, ArrowRight, ShoppingBag, Briefcase, Home as HomeIcon } from 'lucide-react';
import { NavBar } from '../src/components/NavBar';
import { Card } from '../src/components/ui/Card';
import { Badge } from '../src/components/ui/Badge';
import { Illustration } from '../src/components/illustrations/Illustration';

const prompts = ['\u0648\u064a\u0646 \u0646\u0644\u0642\u0649 \u0637\u0628\u064a\u0628\u061f', 'Comment faire un CV ?', 'Best cafe near me?'];

const tools = [
  { href: '/assistant', icon: Sparkles, key: 'askNova', tone: 'teal' as const },
  { href: '/tools/cv-builder', icon: FileText, key: 'cvBuilder', tone: 'primary' as const },
  { href: '/tools/document-explainer', icon: ScrollText, key: 'documentExplainer', tone: 'gold' as const },
  { href: '/tools/translator', icon: Languages, key: 'translator', tone: 'teal' as const },
] as const;

const comingSoon = [ShoppingBag, Briefcase, HomeIcon];

const fadeUp = {
  initial: { opacity: 0, y: 16 },
  animate: (i: number) => ({ opacity: 1, y: 0, transition: { duration: 0.5, delay: i * 0.06, ease: [0.16, 1, 0.3, 1] as const } }),
};

const Home: NextPage = () => {
  const router = useRouter();
  const { t } = useTranslation();
  const [query, setQuery] = useState('');

  const ask = (text: string) => {
    if (!text.trim()) return;
    router.push(`/assistant?q=${encodeURIComponent(text)}`);
  };

  return (
    <>
      <Head>
        <title>NOVA \u2014 The AI Super App for Tunisia</title>
        <meta
          name="description"
          content="NOVA is an AI-first app for Tunisia. Ask anything in Tunisian, French, or English, and get things done."
        />
      </Head>

      <NavBar />

      {/* Hero */}
      <section className="container-nova relative flex flex-col items-center px-4 pb-16 pt-14 text-center sm:pt-20">
        <div className="pointer-events-none absolute left-1/2 top-4 -z-10 -translate-x-1/2 opacity-70 sm:top-0">
          <Illustration name="assistant" size={340} />
        </div>

        <motion.div initial="initial" animate="animate" custom={0} variants={fadeUp}>
          <Badge tone="teal" icon={<Sparkles size={12} />} className="mb-6">
            {t('home.badge')}
          </Badge>
        </motion.div>

        <motion.h1
          initial="initial" animate="animate" custom={1} variants={fadeUp}
          className="mb-4 max-w-xl font-display text-4xl font-bold leading-[1.08] sm:text-6xl"
        >
          {t('home.titleLine1')}
          <br />
          <span className="bg-gradient-to-r from-primary-soft via-teal-soft to-gold-soft bg-clip-text text-transparent">
            {t('home.titleLine2')}
          </span>
        </motion.h1>
        <motion.p
          initial="initial" animate="animate" custom={2} variants={fadeUp}
          className="mb-9 max-w-md text-[17px] leading-relaxed text-text-secondary"
        >
          {t('home.subtitle')}
        </motion.p>

        {/* The floating command input — the centerpiece of the whole app */}
        <motion.form
          initial="initial" animate="animate" custom={3} variants={fadeUp}
          onSubmit={(e) => { e.preventDefault(); ask(query); }}
          className="glass-raised flex w-full max-w-xl items-center gap-2 rounded-[var(--radius-full)] p-2 pl-6 shadow-[var(--shadow-glow-teal)] transition-shadow focus-within:shadow-[var(--shadow-glow-primary)]"
        >
          <Sparkles size={18} className="shrink-0 text-teal-soft" />
          <input
            dir="auto"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t('home.inputPlaceholder') as string}
            className="h-12 flex-1 bg-transparent text-[16px] text-text-primary placeholder:text-text-muted outline-none"
          />
          <button
            type="submit"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-primary text-white transition-transform hover:scale-105 active:scale-95"
            aria-label="Ask Nova"
          >
            <Send size={16} />
          </button>
        </motion.form>

        <motion.div initial="initial" animate="animate" custom={4} variants={fadeUp} className="mt-4 flex flex-wrap justify-center gap-2">
          {prompts.map((q) => (
            <button
              key={q}
              dir="auto"
              onClick={() => ask(q)}
              className="rounded-full border border-border bg-white/[0.03] px-3.5 py-1.5 text-xs text-text-secondary transition-colors hover:border-border-strong hover:text-text-primary"
            >
              {q}
            </button>
          ))}
        </motion.div>
      </section>

      {/* Live tools */}
      <section className="container-nova px-4 pb-16">
        <div className="mb-6 flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-text-muted">
          <span className="h-1.5 w-1.5 rounded-full bg-teal" />
          {t('home.liveNow')}
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {tools.map((tool, i) => {
            const Icon = tool.icon;
            return (
              <motion.div
                key={tool.href}
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-40px' }}
                transition={{ duration: 0.45, delay: i * 0.05, ease: [0.16, 1, 0.3, 1] as const }}
              >
                <Link href={tool.href}>
                  <Card interactive glow={tool.tone === 'gold' ? 'none' : tool.tone} className="h-full">
                    <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl bg-white/[0.06]">
                      <Icon size={18} className="text-teal-soft" />
                    </div>
                    <h3 className="mb-1.5 font-display text-base font-semibold">{t(`home.tools.${tool.key}.title`)}</h3>
                    <p className="text-sm leading-relaxed text-text-secondary">{t(`home.tools.${tool.key}.desc`)}</p>
                  </Card>
                </Link>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* Coming soon teaser — honest, not hidden, just secondary */}
      <section className="container-nova px-4 pb-20">
        <Link href="/explore" className="block">
          <Card interactive className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="mb-1 flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-text-muted">
                {t('home.comingNext')}
              </div>
              <p className="text-sm text-text-secondary">{t('home.comingNextDesc')}</p>
            </div>
            <div className="flex items-center gap-3">
              <div className="flex -space-x-2">
                {comingSoon.map((Icon, i) => (
                  <span key={i} className="flex h-9 w-9 items-center justify-center rounded-full border border-ink bg-white/[0.06] text-text-muted">
                    <Icon size={15} />
                  </span>
                ))}
              </div>
              <ArrowRight size={16} className="text-text-secondary" />
            </div>
          </Card>
        </Link>
      </section>
    </>
  );
};

export default Home;
