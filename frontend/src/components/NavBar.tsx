// src/components/NavBar.tsx
import Link from 'next/link';
import { useRouter } from 'next/router';
import { useTranslation } from 'react-i18next';
import { Sparkles, Compass, Wand2, User, Globe } from 'lucide-react';
import { useState } from 'react';
import { useSupabase } from '../context/SupabaseContext';
import { cn } from '../lib/cn';

const links = [
  { href: '/assistant', key: 'askNova', icon: Sparkles },
  { href: '/tools', key: 'tools', icon: Wand2 },
  { href: '/explore', key: 'explore', icon: Compass },
] as const;

const languages = [
  { code: 'en', label: 'EN' },
  { code: 'fr', label: 'FR' },
  { code: 'ar', label: '\u0639\u0631' },
];

export const NavBar = () => {
  const { t, i18n } = useTranslation();
  const { session } = useSupabase();
  const router = useRouter();
  const [langOpen, setLangOpen] = useState(false);

  const changeLanguage = (lng: string) => {
    i18n.changeLanguage(lng);
    setLangOpen(false);
  };

  return (
    <header className="sticky top-0 z-50 px-4 pt-4">
      <nav className="glass-raised container-nova flex items-center justify-between rounded-[var(--radius-full)] px-3 py-2 shadow-[var(--shadow-glass)] max-w-[1120px]">
        <Link
          href="/"
          className="flex items-center gap-2 rounded-full px-3 py-1.5 font-display text-[15px] font-bold tracking-tight text-text-primary"
        >
          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-br from-primary to-teal">
            <Sparkles size={14} className="text-white" />
          </span>
          NOVA
        </Link>

        <div className="hidden items-center gap-1 md:flex">
          {links.map((link) => {
            const Icon = link.icon;
            const active = router.pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  'flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-medium text-text-secondary transition-colors duration-[var(--duration-fast)]',
                  'hover:bg-white/[0.06] hover:text-text-primary',
                  active && 'bg-primary/15 text-primary-soft'
                )}
              >
                <Icon size={15} />
                {t(`nav.${link.key}`)}
              </Link>
            );
          })}
        </div>

        <div className="flex items-center gap-2">
          <div className="relative">
            <button
              onClick={() => setLangOpen((v) => !v)}
              aria-label="Change language"
              className="flex items-center gap-1 rounded-full border border-border bg-white/[0.04] px-3 py-1.5 text-xs font-semibold text-text-secondary hover:text-text-primary"
            >
              <Globe size={13} />
              {languages.find((l) => l.code === i18n.language)?.label ?? 'EN'}
            </button>
            {langOpen && (
              <div className="glass-raised absolute right-0 top-11 flex flex-col gap-0.5 rounded-[var(--radius-md)] p-1.5 shadow-[var(--shadow-glass)]">
                {languages.map((l) => (
                  <button
                    key={l.code}
                    onClick={() => changeLanguage(l.code)}
                    className="rounded-lg px-4 py-2 text-left text-sm font-medium text-text-secondary hover:bg-white/[0.06] hover:text-text-primary"
                  >
                    {l.label}
                  </button>
                ))}
              </div>
            )}
          </div>

          <Link
            href="/profile"
            className={cn(
              'hidden items-center gap-1.5 rounded-full px-4 py-2 text-sm font-semibold sm:flex',
              session ? 'bg-white/[0.06] text-text-primary hover:bg-white/[0.1]' : 'bg-primary text-white hover:bg-primary-soft'
            )}
          >
            <User size={15} />
            {session ? t('nav.profile') : t('nav.signIn')}
          </Link>
        </div>
      </nav>
    </header>
  );
};
