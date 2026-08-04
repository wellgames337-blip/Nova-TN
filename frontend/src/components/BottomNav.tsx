// src/components/BottomNav.tsx
import Link from 'next/link';
import { useRouter } from 'next/router';
import { useTranslation } from 'react-i18next';
import { motion } from 'framer-motion';
import { Home, Compass, Sparkles, User } from 'lucide-react';
import { cn } from '../lib/cn';

const items = [
  { href: '/', key: 'home', icon: Home },
  { href: '/explore', key: 'explore', icon: Compass },
  { href: '/tools', key: 'tools', icon: Sparkles },
  { href: '/profile', key: 'profile', icon: User },
] as const;

/** Native-feeling floating bottom tab bar, iOS-style, shown only on small screens. */
export const BottomNav = () => {
  const router = useRouter();
  const { t } = useTranslation();

  return (
    <nav className="glass-raised fixed bottom-4 left-4 right-4 z-50 flex items-center justify-around rounded-[var(--radius-full)] px-2 py-2 shadow-[var(--shadow-glass)] md:hidden">
      {items.map((item) => {
        const Icon = item.icon;
        const active = router.pathname === item.href;
        return (
          <Link
            key={item.href}
            href={item.href}
            className="relative flex flex-1 flex-col items-center gap-0.5 py-1.5"
          >
            {active && (
              <motion.span
                layoutId="bottom-nav-pill"
                className="absolute -top-0.5 h-9 w-9 rounded-full bg-primary/18"
                transition={{ type: 'spring', stiffness: 400, damping: 30 }}
              />
            )}
            <Icon size={19} className={cn('relative z-10', active ? 'text-primary-soft' : 'text-text-muted')} />
            <span className={cn('relative z-10 text-[10px] font-medium', active ? 'text-primary-soft' : 'text-text-muted')}>
              {t(`nav.${item.key}`)}
            </span>
          </Link>
        );
      })}
    </nav>
  );
};
