// src/components/ui/Button.tsx
import React, { ButtonHTMLAttributes, forwardRef } from 'react';
import { cn } from '../../lib/cn';

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger';
type Size = 'sm' | 'md' | 'lg';

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: Variant;
  size?: Size;
  loading?: boolean;
  icon?: React.ReactNode;
};

const variantClasses: Record<Variant, string> = {
  primary:
    'bg-primary text-white shadow-[0_8px_24px_rgba(46,111,242,0.35)] hover:bg-primary-soft active:scale-[0.98]',
  secondary:
    'glass-raised text-text-primary hover:border-border-strong hover:bg-white/[0.09] active:scale-[0.98]',
  ghost:
    'bg-transparent text-text-secondary hover:text-text-primary hover:bg-white/5 active:scale-[0.98]',
  danger:
    'bg-danger text-white hover:brightness-110 active:scale-[0.98]',
};

const sizeClasses: Record<Size, string> = {
  sm: 'text-sm px-4 py-2 rounded-[var(--radius-sm)] gap-1.5',
  md: 'text-[15px] px-5 py-2.5 rounded-[var(--radius-md)] gap-2',
  lg: 'text-base px-7 py-3.5 rounded-[var(--radius-md)] gap-2.5',
};

export const Button = forwardRef<HTMLButtonElement, Props>(
  ({ children, variant = 'primary', size = 'md', loading, icon, className, disabled, ...rest }, ref) => (
    <button
      ref={ref}
      disabled={disabled || loading}
      className={cn(
        'inline-flex items-center justify-center font-semibold transition-all duration-[var(--duration-base)]',
        'disabled:opacity-50 disabled:cursor-not-allowed disabled:active:scale-100',
        variantClasses[variant],
        sizeClasses[size],
        className
      )}
      {...rest}
    >
      {loading ? (
        <span className="h-4 w-4 rounded-full border-2 border-white/30 border-t-white animate-spin" />
      ) : (
        icon
      )}
      {children}
    </button>
  )
);
Button.displayName = 'Button';
