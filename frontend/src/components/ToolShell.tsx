// src/components/ToolShell.tsx
import type React from 'react';
import Head from 'next/head';
import { NavBar } from './NavBar';
import { Card } from './ui/Card';

export function ToolShell({
  title,
  icon,
  tone,
  description,
  children,
}: {
  title: string;
  icon: React.ReactNode;
  tone: 'primary' | 'teal' | 'gold';
  description: string;
  children: React.ReactNode;
}) {
  return (
    <>
      <Head>
        <title>{title} \u2013 NOVA</title>
        <meta name="description" content={description} />
      </Head>
      <NavBar />
      <main className="container-nova max-w-[720px] px-4 py-8">
        <div className="mb-7 flex items-center gap-3">
          <span
            className="flex h-11 w-11 items-center justify-center rounded-2xl text-white"
            style={{
              background:
                tone === 'primary'
                  ? 'linear-gradient(135deg, var(--color-primary), var(--color-primary-soft))'
                  : tone === 'teal'
                  ? 'linear-gradient(135deg, var(--color-teal), var(--color-teal-soft))'
                  : 'linear-gradient(135deg, var(--color-gold), var(--color-gold-soft))',
            }}
          >
            {icon}
          </span>
          <div>
            <h1 className="font-display text-xl font-bold">{title}</h1>
            <p className="text-xs text-text-secondary">{description}</p>
          </div>
        </div>
        <Card>{children}</Card>
      </main>
    </>
  );
}
