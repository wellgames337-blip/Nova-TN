// src/lib/callAssistant.ts
import type { SupabaseClient } from '@supabase/supabase-js';

/** Calls the shared `assistant` edge function, optionally in a specific tool mode
 * (cv_builder | document_explainer | translator). Uses supabase.functions.invoke
 * so the URL and auth headers are always correct, in both local dev and
 * production, without hand-building endpoint URLs. Falls back to a labeled
 * demo string on any failure so tool pages never show a dead end. */
export async function callAssistant(
  supabase: SupabaseClient,
  message: string,
  opts: { tool?: 'cv_builder' | 'document_explainer' | 'translator' } = {}
): Promise<{ reply: string; demo: boolean }> {
  try {
    const { data, error } = await supabase.functions.invoke('assistant', {
      body: { message, tool: opts.tool },
    });
    if (error) throw error;
    if (!data?.reply) throw new Error('Empty response');
    return { reply: data.reply, demo: !!data.demo };
  } catch {
    return {
      reply:
        'This is a preview \u2014 set the GEMINI_API_KEY secret in Supabase (see supabase/functions/assistant) to get real results here.',
      demo: true,
    };
  }
}
