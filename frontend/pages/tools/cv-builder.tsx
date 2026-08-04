// pages/tools/cv-builder.tsx
import type { NextPage } from 'next';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { FileText, Wand2, Copy, Check } from 'lucide-react';
import { ToolShell } from '../../src/components/ToolShell';
import { Button } from '../../src/components/ui/Button';
import { callAssistant } from '../../src/lib/callAssistant';
import { useSupabase } from '../../src/context/SupabaseContext';

const CvBuilderPage: NextPage = () => {
  const { t } = useTranslation();
  const { supabase } = useSupabase();
  const [input, setInput] = useState('');
  const [result, setResult] = useState('');
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  const generate = async () => {
    if (!input.trim()) return;
    setLoading(true);
    setResult('');
    const { reply } = await callAssistant(supabase, input, { tool: 'cv_builder' });
    setResult(reply);
    setLoading(false);
  };

  const copy = () => {
    navigator.clipboard.writeText(result);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <ToolShell
      title={t('tools.cvBuilder.title') as string}
      icon={<FileText size={19} />}
      tone="primary"
      description={t('tools.cvBuilder.description') as string}
    >
      <label className="mb-2 block text-sm font-medium text-text-secondary">{t('tools.cvBuilder.label')}</label>
      <textarea
        dir="auto"
        rows={6}
        value={input}
        onChange={(e) => setInput(e.target.value)}
        placeholder="e.g. I studied computer science at ISET Rades, worked 1 year as a junior web developer at a Tunis startup, know React and Python, want to work in fintech..."
        className="w-full resize-y rounded-[var(--radius-md)] border border-border bg-white/[0.04] px-4 py-3 text-[15px] text-text-primary placeholder:text-text-muted outline-none focus:border-primary-soft focus:bg-white/[0.06]"
      />
      <Button className="mt-4" loading={loading} onClick={generate} disabled={!input.trim()}>
        {!loading && <Wand2 size={15} />}
        {t('tools.cvBuilder.generate')}
      </Button>

      {result && (
        <div className="mt-6 rounded-[var(--radius-md)] border border-border bg-white/[0.03] p-5">
          <div className="mb-3 flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wide text-text-muted">{t('tools.cvBuilder.resultLabel')}</span>
            <button onClick={copy} className="flex items-center gap-1.5 text-xs font-medium text-primary-soft hover:underline">
              {copied ? <Check size={13} /> : <Copy size={13} />}
              {copied ? t('common.copied') : t('common.copy')}
            </button>
          </div>
          <pre className="whitespace-pre-wrap font-sans text-[15px] leading-relaxed text-text-primary">{result}</pre>
        </div>
      )}
    </ToolShell>
  );
};

export default CvBuilderPage;
