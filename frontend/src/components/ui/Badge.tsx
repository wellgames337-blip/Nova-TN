// src/components/ui/Badge.tsx
import React from 'react';
import { cn } from '../../lib/cn';

type Tone = 'primary' | 'crimson' | 'teal' | 'gold' | 'neutral';

const toneClasses: Record<Tone, string> = {
  primary: 'bg-primary/15 text-primary-soft border-primary/25',
  crimson: 'bg-crimson/15 text-crimson-soft border-crimson/25',
  teal: 'bg-teal/15 text-teal-soft border-teal/25',
  gold: 'bg-gold/15 text-gold-soft border-gold/25',
  neutral: 'bg-white/[0.06] text-text-secondary border-border',
};

export function Badge({
  children,
  tone = 'neutral',
  icon,
  className,
}: {
  children: React.ReactNode;
  tone?: Tone;
  icon?: React.ReactNode;
  className?: string;
}) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold',
        toneClasses[tone],
        className
      )}
    >
      {icon}
      {children}
    </span>
  );
}
