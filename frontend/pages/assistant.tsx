// pages/assistant.tsx
// The flagship NOVA feature: a Tunisian-Arabic / French / English AI assistant.
//
// NOTE ON WIRING A REAL MODEL:
// This calls the `assistant` Supabase Edge Function (supabase/functions/assistant).
// That function returns demo replies until an AI provider key is configured.
// To make it fully intelligent, set the GEMINI_API_KEY secret (and
// optionally GEMINI_MODEL) on the Supabase project — no frontend changes needed:
//   supabase secrets set GEMINI_API_KEY=AIza...

import type { NextPage } from 'next';
import Head from 'next/head';
import { useRouter } from 'next/router';
import { useState, useRef, useEffect } from 'react';
import { Sparkles, Send, User } from 'lucide-react';
import { NavBar } from '../src/components/NavBar';
import { useSupabase } from '../src/context/SupabaseContext';
import { cn } from '../src/lib/cn';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  text: string;
}

const suggestions = [
  '\u0648\u064a\u0646 \u0646\u0644\u0642\u0649 \u0637\u0628\u064a\u0628\u061f',
  '\u0643\u064a\u0641\u0627\u0634 \u0646\u0639\u0645\u0644 CV\u061f',
  'Quels documents pour un visa \u00e9tudiant ?',
  'Best cafe near me?',
];

function isMostlyArabic(text: string) {
  const arabicChars = text.match(/[\u0600-\u06FF]/g)?.length ?? 0;
  return arabicChars > text.length * 0.3;
}

const AssistantPage: NextPage = () => {
  const { supabase } = useSupabase();
  const router = useRouter();
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'welcome',
      role: 'assistant',
      text: "\u0623\u0647\u0644\u0627! \u0627\u0633\u0623\u0644\u0646\u064a \u0623\u064a \u062d\u0627\u062c\u0629 \u2014 \u0628\u0627\u0644\u062a\u0648\u0646\u0633\u064a \u0648\u0644\u0627 \u0628\u0627\u0644\u0641\u0631\u0646\u0633\u064a\u0629 \u0648\u0644\u0627 \u0628\u0627\u0644\u0627\u0646\u0642\u0644\u064a\u0632\u064a\u0629.",
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  useEffect(() => {
    if (!router.isReady) return;
    const q = router.query.q;
    if (typeof q === 'string' && q.trim()) {
      send(q);
      router.replace('/assistant', undefined, { shallow: true });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [router.isReady]);

  const send = async (text: string) => {
    if (!text.trim() || loading) return;
    const userMsg: Message = { id: crypto.randomUUID(), role: 'user', text };
    setMessages((m) => [...m, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const { data, error } = await supabase.functions.invoke('assistant', {
        body: { message: text },
      });
      const replyText = !error && data?.reply ? data.reply : demoReply(text);
      setMessages((m) => [...m, { id: crypto.randomUUID(), role: 'assistant', text: replyText }]);
    } catch {
      setMessages((m) => [...m, { id: crypto.randomUUID(), role: 'assistant', text: demoReply(text) }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Head>
        <title>Assistant \u2013 NOVA</title>
        <meta name="description" content="Ask NOVA's AI assistant anything, in Tunisian, French, or English." />
      </Head>
      <NavBar />

      <main className="container-nova flex h-[calc(100vh-104px)] max-w-[760px] flex-col px-4 py-6">
        <div className="mb-4 flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-primary to-teal shadow-[var(--shadow-glow-teal)]">
            <Sparkles size={20} className="text-white" />
          </span>
          <div>
            <h1 className="font-display text-lg font-bold">NOVA Assistant</h1>
            <p className="text-xs text-text-secondary">Tunisian \u00b7 Fran\u00e7ais \u00b7 English</p>
          </div>
        </div>

        <div className="glass flex-1 overflow-y-auto rounded-[var(--radius-xl)] p-4 sm:p-6">
          <div className="flex flex-col gap-4">
            {messages.map((m) => (
              <div key={m.id} className={cn('flex items-end gap-2.5', m.role === 'user' && 'flex-row-reverse')}>
                <span
                  className={cn(
                    'flex h-8 w-8 shrink-0 items-center justify-center rounded-full',
                    m.role === 'assistant' ? 'bg-gradient-to-br from-primary to-teal' : 'bg-white/[0.08]'
                  )}
                >
                  {m.role === 'assistant' ? <Sparkles size={14} className="text-white" /> : <User size={14} />}
                </span>
                <div
                  dir={isMostlyArabic(m.text) ? 'rtl' : 'ltr'}
                  className={cn(
                    'max-w-[78%] rounded-[var(--radius-lg)] px-4 py-3 text-[15px] leading-relaxed',
                    m.role === 'assistant'
                      ? 'glass-raised rounded-bl-md text-text-primary'
                      : 'rounded-br-md bg-primary text-white'
                  )}
                >
                  {m.text}
                </div>
              </div>
            ))}
            {loading && (
              <div className="flex items-end gap-2.5">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-primary to-teal">
                  <Sparkles size={14} className="text-white" />
                </span>
                <div className="glass-raised flex gap-1.5 rounded-[var(--radius-lg)] rounded-bl-md px-4 py-3.5">
                  {[0, 1, 2].map((i) => (
                    <span
                      key={i}
                      className="h-1.5 w-1.5 rounded-full bg-text-muted nova-pulse-soft"
                      style={{ animationDelay: `${i * 0.15}s` }}
                    />
                  ))}
                </div>
              </div>
            )}
            <div ref={bottomRef} />
          </div>
        </div>

        {messages.length <= 1 && (
          <div className="mt-3 flex flex-wrap gap-2">
            {suggestions.map((q) => (
              <button
                key={q}
                dir="auto"
                onClick={() => send(q)}
                className="rounded-full border border-border bg-white/[0.03] px-3.5 py-1.5 text-xs text-text-secondary transition-colors hover:border-border-strong hover:text-text-primary"
              >
                {q}
              </button>
            ))}
          </div>
        )}

        <form
          onSubmit={(e) => {
            e.preventDefault();
            send(input);
          }}
          className="mt-4 flex items-center gap-2 rounded-[var(--radius-full)] border border-border bg-white/[0.04] p-1.5 pl-5"
        >
          <input
            dir="auto"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="\u0627\u0633\u0623\u0644 \u0623\u064a \u062d\u0627\u062c\u0629... / Ask anything..."
            className="flex-1 bg-transparent text-[15px] text-text-primary placeholder:text-text-muted outline-none"
          />
          <button
            type="submit"
            disabled={loading || !input.trim()}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary text-white transition-transform hover:scale-105 disabled:opacity-40 disabled:hover:scale-100"
            aria-label="Send"
          >
            <Send size={16} />
          </button>
        </form>
      </main>
    </>
  );
};

/** Local fallback so the UI always feels alive, used only if the edge function
 * isn't deployed yet or has no model key configured. */
function demoReply(question: string): string {
  if (isMostlyArabic(question)) {
    return '\u0647\u0630\u0627 \u0631\u062f \u062a\u062c\u0631\u064a\u0628\u064a \u2014 \u0627\u0644\u0645\u0633\u0627\u0639\u062f \u0627\u0644\u0630\u0643\u064a \u0627\u0644\u062d\u0642\u064a\u0642\u064a \u0644\u0645\u0627 \u064a\u062a\u0648\u0635\u0644 \u0628\u0645\u0641\u062a\u0627\u062d API.';
  }
  return "This is a preview reply \u2014 the real AI assistant activates once an LLM API key is connected on the backend.";
}

export default AssistantPage;
