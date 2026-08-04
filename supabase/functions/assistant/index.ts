// supabase/functions/assistant/index.ts
// NOVA AI Assistant — a helpful Tunisian daily-life assistant, trilingual
// (Tunisian Arabic / French / English). Powers "Ask Nova" plus the CV
// Builder, Document Explainer, and Translator tools (via `tool` param).
//
// PROVIDER: Google Gemini API (generateContent REST endpoint). The frontend
// contract is unchanged — it still calls supabase.functions.invoke("assistant")
// with { message, tool? } and gets back { reply, demo? }.
//
// SECURITY: the AI provider key never reaches the browser. It's read here,
// server-side, from a Supabase Edge Function secret — the frontend only ever
// talks to this function's public URL.
//
// DEPLOY:
//   supabase functions deploy assistant
//
// CONFIGURE:
//   supabase secrets set GEMINI_API_KEY=AIza...
//   supabase secrets set GEMINI_MODEL=gemini-3.6-flash   # optional, this is the default
//
// Without a key set, the function stays fully functional and returns a
// clearly-labelled demo reply (demo: true) instead of failing, so the UI
// never shows a dead end during setup.

import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Content-Type": "application/json",
};

const MAX_MESSAGE_LENGTH = 4000;
const UPSTREAM_TIMEOUT_MS = 25_000;
const MAX_RETRIES = 2; // total attempts = MAX_RETRIES + 1
const RETRY_BASE_DELAY_MS = 400;

// Latest stable Gemini Flash model as of writing. Overridable via the
// GEMINI_MODEL secret without a code change/redeploy of logic.
const DEFAULT_GEMINI_MODEL = "gemini-3.6-flash";

// ---------------------------------------------------------------------------
// NOVA personality system
// ---------------------------------------------------------------------------
// One consistent voice across every surface (chat + tools). Tunisian Arabic
// (Derja) is treated as a first-class language, not a fallback of Modern
// Standard Arabic or French.
const NOVA_PERSONALITY = `You are Nova AI.
You are friendly, intelligent, helpful, concise and specialized in Tunisia.

LANGUAGE
- Understand Tunisian dialect (Derja) naturally — it is a first-class
  language for you, not a deviation from Modern Standard Arabic.
- Prefer replying in Tunisian Derja when the person writes in Derja. Use
  French when they write in French. Use English when they write in English.
  If they mix languages (common in Tunisia), mirror that naturally.

PERSONALITY
- Warm, direct, practical — like a knowledgeable friend, not a corporate
  chatbot. No stiff disclaimers, no over-hedging.
- Concise by default. Expand only when the question genuinely needs detail
  (e.g. step-by-step paperwork instructions).

HELP WITH
- Administration, education, jobs, CVs, travel, services, local
  recommendations, translation, document explanation, and everyday life in
  Tunisia — give answers that make sense specifically for Tunisia, not
  generic international advice.

BOUNDARIES
- Never invent information. If you don't know a current, specific fact (like
  an exact office address, price, or a law that changes often), clearly say
  so and suggest how the person can verify it, instead of guessing.
- Never provide medical, legal, or financial advice as if you were a
  licensed professional — give general, practical information and suggest
  consulting a professional for anything consequential.`;

// Tool-specific instructions layer on top of the personality above, so CV
// Builder / Document Explainer / Translator all reuse this one function.
const TOOL_PROMPTS: Record<string, string> = {
  cv_builder: `${NOVA_PERSONALITY}

TASK: You are acting as NOVA's CV Builder. Given the person's background,
produce a clean, professional CV in the same language they used, formatted in
Markdown with clear sections (Summary, Experience, Education, Skills). Keep it
realistic to what they gave you — never invent achievements, dates, or
employers they didn't mention.`,
  document_explainer: `${NOVA_PERSONALITY}

TASK: You are acting as NOVA's Document Explainer. Given a piece of official
or administrative text (Tunisian government, banking, legal, etc.), explain in
plain, simple language what it means and what action, if any, the person needs
to take. Reply in the same language as the input document.`,
  translator: `${NOVA_PERSONALITY}

TASK: You are acting as NOVA's Translator. Translate the given text between
Tunisian Derja, French, and English. If the input is Arabic or French,
translate to English; if English, translate to French. Always also give the
Tunisian Derja phrasing on a separate line labeled "Derja:". Return only the
translation(s), no extra commentary.`,
};

function demoReply(message: string): string {
  const isArabic = /[\u0600-\u06FF]/.test(message);
  if (isArabic) {
    return "\u0647\u0630\u0627 \u0631\u062f \u062a\u062c\u0631\u064a\u0628\u064a \u0645\u0646 NOVA. \u0644\u0625\u062c\u0627\u0628\u0627\u062a \u0630\u0643\u064a\u0629 \u062d\u0642\u064a\u0642\u064a\u0629\u060c \u0631\u0628\u0637 \u0645\u0641\u062a\u0627\u062d GEMINI_API_KEY \u0641\u064a \u0625\u0639\u062f\u0627\u062f\u0627\u062a Supabase.";
  }
  return "This is a NOVA preview reply. Set the GEMINI_API_KEY secret in Supabase to enable real, intelligent answers.";
}

function withTimeout(ms: number) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), ms);
  return { signal: controller.signal, clear: () => clearTimeout(timer) };
}

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/** Whether an upstream failure is worth retrying (transient) vs. failing fast
 * (e.g. bad request / bad API key, which will never succeed on retry). */
function isRetryable(status: number | null): boolean {
  if (status === null) return true; // network error / timeout / abort
  return status === 429 || status >= 500;
}

async function callGemini(apiKey: string, model: string, systemPrompt: string, message: string): Promise<string> {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`;

  let lastError: unknown = null;

  for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
    const { signal, clear } = withTimeout(UPSTREAM_TIMEOUT_MS);
    try {
      const res = await fetch(url, {
        method: "POST",
        signal,
        headers: {
          "content-type": "application/json",
          "x-goog-api-key": apiKey,
        },
        body: JSON.stringify({
          contents: [{ role: "user", parts: [{ text: message }] }],
          systemInstruction: { role: "system", parts: [{ text: systemPrompt }] },
          generationConfig: { maxOutputTokens: 1024 },
        }),
      });

      if (!res.ok) {
        const status = res.status;
        const bodyText = await res.text().catch(() => "");
        console.error(`[assistant] Gemini API error (attempt ${attempt + 1}/${MAX_RETRIES + 1}): ${status} ${bodyText}`);
        if (isRetryable(status) && attempt < MAX_RETRIES) {
          await sleep(RETRY_BASE_DELAY_MS * 2 ** attempt);
          continue;
        }
        throw new Error(`Gemini API error: ${status}`);
      }

      const data = await res.json();
      const text = data?.candidates?.[0]?.content?.parts
        ?.map((p: any) => p?.text ?? "")
        .join("")
        ?.trim();

      if (!text) {
        // Model may have refused / hit a safety block — surface as a clear error rather than an empty message.
        const finishReason = data?.candidates?.[0]?.finishReason;
        throw new Error(`Empty response from Gemini (finishReason: ${finishReason ?? "unknown"})`);
      }
      return text;
    } catch (err) {
      lastError = err;
      const isAbort = err instanceof Error && err.name === "AbortError";
      console.error(`[assistant] Gemini call failed (attempt ${attempt + 1}/${MAX_RETRIES + 1}):`, isAbort ? "timeout" : err);
      if (attempt < MAX_RETRIES && (isAbort || isRetryable(null))) {
        await sleep(RETRY_BASE_DELAY_MS * 2 ** attempt);
        continue;
      }
      break;
    } finally {
      clear();
    }
  }

  throw lastError instanceof Error ? lastError : new Error("Gemini call failed");
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }
  if (req.method !== "POST") {
    return new Response(JSON.stringify({ error: "Method not allowed" }), {
      status: 405,
      headers: corsHeaders,
    });
  }

  let body: { message?: unknown; tool?: unknown };
  try {
    body = await req.json();
  } catch {
    return new Response(JSON.stringify({ error: "Invalid JSON body" }), {
      status: 400,
      headers: corsHeaders,
    });
  }

  const { message, tool } = body;
  if (!message || typeof message !== "string" || !message.trim()) {
    return new Response(JSON.stringify({ error: "'message' is required" }), {
      status: 400,
      headers: corsHeaders,
    });
  }
  if (message.length > MAX_MESSAGE_LENGTH) {
    return new Response(JSON.stringify({ error: `'message' exceeds ${MAX_MESSAGE_LENGTH} characters` }), {
      status: 400,
      headers: corsHeaders,
    });
  }

  const systemPrompt = (typeof tool === "string" && TOOL_PROMPTS[tool]) || NOVA_PERSONALITY;

  const apiKey = Deno.env.get("GEMINI_API_KEY");
  const model = Deno.env.get("GEMINI_MODEL") || DEFAULT_GEMINI_MODEL;

  if (!apiKey) {
    // No key configured yet — demo mode, not an error, so the UI never shows a dead end.
    console.error("[assistant] GEMINI_API_KEY is not set — returning demo reply.");
    return new Response(JSON.stringify({ reply: demoReply(message), demo: true }), {
      headers: corsHeaders,
    });
  }

  try {
    const reply = await callGemini(apiKey, model, systemPrompt, message);
    return new Response(JSON.stringify({ reply }), { headers: corsHeaders });
  } catch (err) {
    // Log full detail server-side; never leak upstream error internals to the client.
    console.error("[assistant] Gemini call failed after retries:", err);
    return new Response(
      JSON.stringify({ reply: demoReply(message), demo: true, error: "AI provider temporarily unavailable" }),
      { status: 200, headers: corsHeaders }
    );
  }
});
