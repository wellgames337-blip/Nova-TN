// src/components/ui/Skeleton.tsx
import React from 'react';
import { cn } from '../../lib/cn';

export function Skeleton({ className, style }: { className?: string; style?: React.CSSProperties }) {
  return <div className={cn('nova-skeleton rounded-[var(--radius-md)]', className)} style={style} />;
}

/** A grid of skeleton cards, matching the shape of a listing grid while data loads. */
export function SkeletonGrid({ count = 6, height = 150 }: { count?: number; height?: number }) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: count }).map((_, i) => (
        <Skeleton key={i} style={{ height }} />
      ))}
    </div>
  );
}
