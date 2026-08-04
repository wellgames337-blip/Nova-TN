// src/components/ui/EmptyState.tsx
import React from 'react';
import { cn } from '../../lib/cn';
import { Illustration } from '../illustrations/Illustration';

export function EmptyState({
  icon,
  illustration = false,
  title,
  description,
  action,
  className,
}: {
  icon?: React.ReactNode;
  illustration?: boolean;
  title: string;
  description: string;
  action?: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        'glass flex flex-col items-center rounded-[var(--radius-xl)] px-8 py-16 text-center',
        className
      )}
    >
      {illustration ? (
        <Illustration name="empty" size={104} className="mb-4" />
      ) : (
        <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-white/[0.06] text-text-secondary">
          {icon}
        </div>
      )}
      <h3 className="mb-2 font-display text-lg font-semibold text-text-primary">{title}</h3>
      <p className="max-w-sm text-sm leading-relaxed text-text-secondary">{description}</p>
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}
