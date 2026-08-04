// src/components/illustrations/Illustration.tsx
//
// A single, reusable illustration surface for the whole app. Every page asks
// for an illustration by *name*, never by drawing its own SVG inline. Today
// each name resolves to a hand-built gradient/SVG composition (no raster
// image generation available in this environment). To swap in real
// AI-generated artwork later, only the renderer map below needs to change —
// e.g. `assistant: () => <img src="/illustrations/assistant.png" ... />` —
// every call site (<Illustration name="assistant" />) stays identical.

import React from 'react';

export type IllustrationName = 'assistant' | 'empty' | 'documents' | 'language' | 'success' | 'search';

function Blob({ id, cx, cy, r, color, opacity = 0.85, dur = '6s' }: { id: string; cx: number; cy: number; r: number; color: string; opacity?: number; dur?: string }) {
  return (
    <>
      <radialGradient id={id} cx="40%" cy="35%" r="65%">
        <stop offset="0%" stopColor={color} stopOpacity={opacity} />
        <stop offset="100%" stopColor={color} stopOpacity="0" />
      </radialGradient>
      <circle cx={cx} cy={cy} r={r} fill={`url(#${id})`} filter="url(#nova-illus-blur)">
        <animate attributeName="r" values={`${r - 5};${r + 5};${r - 5}`} dur={dur} repeatCount="indefinite" />
      </circle>
    </>
  );
}

function Frame({ children, viewBox = '0 0 200 200' }: { children: React.ReactNode; viewBox?: string }) {
  return (
    <svg viewBox={viewBox} className="h-full w-full" aria-hidden="true">
      <defs>
        <filter id="nova-illus-blur" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="9" />
        </filter>
      </defs>
      {children}
    </svg>
  );
}

const renderers: Record<IllustrationName, () => React.ReactNode> = {
  assistant: () => (
    <Frame>
      <Blob id="ill-assistant-a" cx={100} cy={100} r={90} color="#5b8cff" dur="6s" />
      <Blob id="ill-assistant-b" cx={100} cy={100} r={78} color="#3fd9c7" dur="7s" />
      <Blob id="ill-assistant-c" cx={100} cy={100} r={55} color="#f4cd82" opacity={0.7} dur="5s" />
      <circle cx={100} cy={100} r={34} fill="rgba(244,246,251,0.9)" filter="url(#nova-illus-blur)" opacity="0.14" />
    </Frame>
  ),
  empty: () => (
    <Frame viewBox="0 0 120 120">
      <linearGradient id="ill-empty-grad" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#5b8cff" stopOpacity="0.5" />
        <stop offset="100%" stopColor="#1fb6a6" stopOpacity="0.35" />
      </linearGradient>
      <circle cx="60" cy="60" r="46" fill="url(#ill-empty-grad)" opacity="0.5" />
      <rect x="34" y="40" width="40" height="30" rx="10" fill="rgba(244,246,251,0.08)" stroke="rgba(244,246,251,0.16)" />
      <circle cx="80" cy="38" r="9" fill="rgba(231,182,92,0.4)" />
      <circle cx="38" cy="82" r="6" fill="rgba(226,75,75,0.35)" />
    </Frame>
  ),
  documents: () => (
    <Frame viewBox="0 0 120 120">
      <linearGradient id="ill-docs-grad" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#e7b65c" stopOpacity="0.45" />
        <stop offset="100%" stopColor="#2e6ff2" stopOpacity="0.3" />
      </linearGradient>
      <circle cx="60" cy="60" r="46" fill="url(#ill-docs-grad)" opacity="0.55" />
      <rect x="40" y="34" width="30" height="40" rx="6" fill="rgba(244,246,251,0.1)" stroke="rgba(244,246,251,0.18)" />
      <rect x="50" y="46" width="30" height="40" rx="6" fill="rgba(244,246,251,0.14)" stroke="rgba(244,246,251,0.22)" />
      <line x1="58" y1="58" x2="72" y2="58" stroke="rgba(231,182,92,0.6)" strokeWidth="2" strokeLinecap="round" />
      <line x1="58" y1="65" x2="68" y2="65" stroke="rgba(231,182,92,0.4)" strokeWidth="2" strokeLinecap="round" />
    </Frame>
  ),
  language: () => (
    <Frame viewBox="0 0 120 120">
      <linearGradient id="ill-lang-grad" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#1fb6a6" stopOpacity="0.5" />
        <stop offset="100%" stopColor="#5b8cff" stopOpacity="0.35" />
      </linearGradient>
      <circle cx="60" cy="60" r="46" fill="url(#ill-lang-grad)" opacity="0.5" />
      <circle cx="48" cy="55" r="16" fill="none" stroke="rgba(244,246,251,0.28)" strokeWidth="2.5" />
      <circle cx="72" cy="65" r="16" fill="none" stroke="rgba(244,246,251,0.42)" strokeWidth="2.5" />
    </Frame>
  ),
  success: () => (
    <Frame viewBox="0 0 120 120">
      <linearGradient id="ill-success-grad" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#34d399" stopOpacity="0.5" />
        <stop offset="100%" stopColor="#1fb6a6" stopOpacity="0.3" />
      </linearGradient>
      <circle cx="60" cy="60" r="46" fill="url(#ill-success-grad)" opacity="0.55" />
      <path d="M42 61 L54 73 L80 47" fill="none" stroke="rgba(244,246,251,0.85)" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
    </Frame>
  ),
  search: () => (
    <Frame viewBox="0 0 120 120">
      <linearGradient id="ill-search-grad" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#e24b4b" stopOpacity="0.4" />
        <stop offset="100%" stopColor="#e7b65c" stopOpacity="0.35" />
      </linearGradient>
      <circle cx="60" cy="60" r="46" fill="url(#ill-search-grad)" opacity="0.5" />
      <circle cx="54" cy="54" r="17" fill="none" stroke="rgba(244,246,251,0.4)" strokeWidth="3" />
      <line x1="66" y1="66" x2="80" y2="80" stroke="rgba(244,246,251,0.4)" strokeWidth="3" strokeLinecap="round" />
    </Frame>
  ),
};

export function Illustration({
  name,
  size = 120,
  className = '',
}: {
  name: IllustrationName;
  size?: number;
  className?: string;
}) {
  return (
    <div style={{ width: size, height: size }} className={className}>
      {renderers[name]()}
    </div>
  );
}
