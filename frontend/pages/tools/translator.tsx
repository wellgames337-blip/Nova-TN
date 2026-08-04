// pages/tools/translator.tsx
import type { NextPage } from 'next';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Languages, Wand2 } from 'lucide-react';
import { ToolShell } from '../../src/components/ToolShell';
import { Button } from '../../src/components/ui/Button';
import { callAssistant } from '../../src/lib/callAssistant';
import { useSupabase } from '../../src/context/SupabaseContext';

const TranslatorPage: NextPage = () => {
  const { t } = useTranslation();
  const { supabase } = useSupabase();
  const [input, setInput] = useState('');
  const [result, setResult] = useState('');
  const [loading, setLoading] = useState(false);

  const translate = async () => {
    if (!input.trim()) return;
    setLoading(true);
    setResult('');
    const { reply } = await callAssistant(supabase, input, { tool: 'translator' });
    setResult(reply);
    setLoading(false);
  };

  return (
    <ToolShell
      title={t('tools.translator.title') as string}
      icon={<Languages size={19} />}
      tone="teal"
      description={t('tools.translator.description') as string}
    >
      <label className="mb-2 block text-sm font-medium text-text-secondary">{t('tools.translator.label')}</label>
      <textarea
        dir="auto"
        rows={5}
        value={input}
        onChange={(e) => setInput(e.target.value)}
        placeholder="\u0643\u064a\u0641\u0627\u0634 \u062d\u0627\u0644\u0643\u061f / Comment vas-tu ? / How are you?"
        className="w-full resize-y rounded-[var(--radius-md)] border border-border bg-white/[0.04] px-4 py-3 text-[15px] text-text-primary placeholder:text-text-muted outline-none focus:border-primary-soft focus:bg-white/[0.06]"
      />
      <Button className="mt-4" loading={loading} onClick={translate} disabled={!input.trim()}>
        {!loading && <Wand2 size={15} />}
        {t('tools.translator.submit')}
      </Button>

      {result && (
        <div dir="auto" className="mt-6 whitespace-pre-wrap rounded-[var(--radius-md)] border border-border bg-white/[0.03] p-5 text-[15px] leading-relaxed text-text-primary">
          {result}
        </div>
      )}
    </ToolShell>
  );
};

export default TranslatorPage;
