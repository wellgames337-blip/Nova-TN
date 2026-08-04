// src/components/ui/Card.tsx
import React from 'react';
import { cn } from '../../lib/cn';

type Props = React.HTMLAttributes<HTMLDivElement> & {
  glow?: 'none' | 'primary' | 'teal';
  interactive?: boolean;
};

export const Card = React.forwardRef<HTMLDivElement, Props>(
  ({ children, className, glow = 'none', interactive = false, ...rest }, ref) => (
    <div
      ref={ref}
      className={cn(
        'glass rounded-[var(--radius-lg)] p-6 transition-all duration-[var(--duration-base)] ease-[var(--ease-out-soft)]',
        interactive &&
          'cursor-pointer hover:-translate-y-1 hover:border-border-strong hover:bg-white/[0.065]',
        glow === 'primary' && 'shadow-[var(--shadow-glow-primary)]',
        glow === 'teal' && 'shadow-[var(--shadow-glow-teal)]',
        className
      )}
      {...rest}
    >
      {children}
    </div>
  )
);
Card.displayName = 'Card';
