// pages/tools/document-explainer.tsx
import type { NextPage } from 'next';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ScrollText, Wand2 } from 'lucide-react';
import { ToolShell } from '../../src/components/ToolShell';
import { Button } from '../../src/components/ui/Button';
import { callAssistant } from '../../src/lib/callAssistant';
import { useSupabase } from '../../src/context/SupabaseContext';

const DocumentExplainerPage: NextPage = () => {
  const { t } = useTranslation();
  const { supabase } = useSupabase();
  const [input, setInput] = useState('');
  const [result, setResult] = useState('');
  const [loading, setLoading] = useState(false);

  const explain = async () => {
    if (!input.trim()) return;
    setLoading(true);
    setResult('');
    const { reply } = await callAssistant(supabase, input, { tool: 'document_explainer' });
    setResult(reply);
    setLoading(false);
  };

  return (
    <ToolShell
      title={t('tools.documentExplainer.title') as string}
      icon={<ScrollText size={19} />}
      tone="gold"
      description={t('tools.documentExplainer.description') as string}
    >
      <label className="mb-2 block text-sm font-medium text-text-secondary">{t('tools.documentExplainer.label')}</label>
      <textarea
        dir="auto"
        rows={7}
        value={input}
        onChange={(e) => setInput(e.target.value)}
        placeholder="Paste text from a government letter, contract, bank notice..."
        className="w-full resize-y rounded-[var(--radius-md)] border border-border bg-white/[0.04] px-4 py-3 text-[15px] text-text-primary placeholder:text-text-muted outline-none focus:border-primary-soft focus:bg-white/[0.06]"
      />
      <Button className="mt-4" loading={loading} onClick={explain} disabled={!input.trim()}>
        {!loading && <Wand2 size={15} />}
        {t('tools.documentExplainer.submit')}
      </Button>

      {result && (
        <div dir="auto" className="mt-6 rounded-[var(--radius-md)] border border-border bg-white/[0.03] p-5 text-[15px] leading-relaxed text-text-primary">
          {result}
        </div>
      )}
    </ToolShell>
  );
};

export default DocumentExplainerPage;
