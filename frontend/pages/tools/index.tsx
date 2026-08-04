// pages/tools/index.tsx
import type { NextPage } from 'next';
import Head from 'next/head';
import Link from 'next/link';
import { useTranslation } from 'react-i18next';
import { motion } from 'framer-motion';
import { Sparkles, FileText, ScrollText, Languages } from 'lucide-react';
import { NavBar } from '../../src/components/NavBar';
import { Card } from '../../src/components/ui/Card';

const tools = [
  { href: '/assistant', icon: Sparkles, key: 'askNova', tone: 'teal' as const },
  { href: '/tools/cv-builder', icon: FileText, key: 'cvBuilder', tone: 'primary' as const },
  { href: '/tools/document-explainer', icon: ScrollText, key: 'documentExplainer', tone: 'gold' as const },
  { href: '/tools/translator', icon: Languages, key: 'translator', tone: 'teal' as const },
] as const;

const ToolsPage: NextPage = () => {
  const { t } = useTranslation();
  return (
    <>
      <Head>
        <title>Tools \u2013 NOVA</title>
        <meta name="description" content="NOVA's AI tools: Ask Nova, CV Builder, Document Explainer, Translator." />
      </Head>
      <NavBar />

      <main className="container-nova px-4 py-8">
        <div className="mb-8">
          <h1 className="mb-1.5 font-display text-2xl font-bold">{t('tools.title')}</h1>
          <p className="text-sm text-text-secondary">{t('tools.subtitle')}</p>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {tools.map((tool, i) => {
            const Icon = tool.icon;
            return (
              <motion.div
                key={tool.href}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: i * 0.06, ease: [0.16, 1, 0.3, 1] }}
              >
                <Link href={tool.href}>
                  <Card interactive glow={tool.tone === 'gold' ? 'none' : tool.tone} className="h-full">
                    <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-2xl bg-white/[0.06]">
                      <Icon size={19} className="text-teal-soft" />
                    </div>
                    <h3 className="mb-1.5 font-display text-base font-semibold">{t(`home.tools.${tool.key}.title`)}</h3>
                    <p className="text-sm leading-relaxed text-text-secondary">{t(`home.tools.${tool.key}.desc`)}</p>
                  </Card>
                </Link>
              </motion.div>
            );
          })}
        </div>
      </main>
    </>
  );
};

export default ToolsPage;
