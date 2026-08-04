// src/components/ui/Input.tsx
import React, { InputHTMLAttributes, forwardRef } from 'react';
import { cn } from '../../lib/cn';

type Props = InputHTMLAttributes<HTMLInputElement> & {
  label?: string;
  error?: string;
  icon?: React.ReactNode;
};

export const Input = forwardRef<HTMLInputElement, Props>(
  ({ label, error, icon, className, id, ...rest }, ref) => (
    <div className="w-full">
      {label && (
        <label htmlFor={id} className="mb-2 block text-sm font-medium text-text-secondary">
          {label}
        </label>
      )}
      <div className="relative">
        {icon && (
          <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-text-muted">
            {icon}
          </span>
        )}
        <input
          ref={ref}
          id={id}
          className={cn(
            'w-full rounded-[var(--radius-md)] border border-border bg-white/[0.04] px-4 py-3 text-[15px] text-text-primary',
            'placeholder:text-text-muted outline-none transition-all duration-[var(--duration-base)]',
            'focus:border-primary-soft focus:bg-white/[0.06] focus:shadow-[0_0_0_4px_rgba(46,111,242,0.15)]',
            icon && 'pl-11',
            error && 'border-danger focus:border-danger focus:shadow-[0_0_0_4px_rgba(239,83,80,0.15)]',
            className
          )}
          {...rest}
        />
      </div>
      {error && <p className="mt-1.5 text-sm text-danger">{error}</p>}
    </div>
  )
);
Input.displayName = 'Input';
