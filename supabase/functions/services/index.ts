// supabase/functions/services/index.ts
// Supabase Edge Function – services listing and creation.
// Uses deno.land CDN imports compatible with Supabase hosted runtime.

import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Content-Type": "application/json",
};

function getBearerToken(req: Request): string | null {
  const auth = req.headers.get("authorization");
  if (!auth) return null;
  const parts = auth.split(" ");
  return parts.length === 2 && parts[0] === "Bearer" ? parts[1] : null;
}

function validateServicePayload(payload: any): { valid: boolean; error?: string } {
  if (typeof payload !== "object" || payload === null) {
    return { valid: false, error: "Payload must be a JSON object" };
  }
  if (!payload.name || typeof payload.name !== "string") {
    return { valid: false, error: "'name' is required and must be a string" };
  }
  return { valid: true };
}

serve(async (req) => {
  // Handle CORS preflight
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  const token = getBearerToken(req);

  // Forward the caller's JWT (if any) so RLS auth.uid() resolves correctly.
  // (Previously this called supabase.auth.setSession() with an empty
  // refresh_token, which is unawaited and does not authenticate the
  // PostgREST client — inserts silently failed RLS. Passing the JWT via the
  // client's default Authorization header is the correct, documented
  // pattern for Supabase Edge Functions.)
  const supabase = createClient(
    Deno.env.get("SUPABASE_URL") ?? "",
    Deno.env.get("SUPABASE_ANON_KEY") ?? "",
    token ? { global: { headers: { Authorization: `Bearer ${token}` } } } : undefined,
  );

  const { method } = req;

  if (method === "GET") {
    const { data, error } = await supabase.from("services").select("*").order("created_at", { ascending: false });
    if (error) {
      return new Response(JSON.stringify({ error: error.message }), { status: 500, headers: corsHeaders });
    }
    return new Response(JSON.stringify({ services: data }), { status: 200, headers: corsHeaders });
  }

  if (method === "POST") {
    if (!token) {
      return new Response(JSON.stringify({ error: "Authentication required" }), { status: 401, headers: corsHeaders });
    }
    const { data: authData, error: authError } = await supabase.auth.getUser(token);
    if (authError || !authData.user) {
      return new Response(JSON.stringify({ error: "Invalid authentication token" }), { status: 401, headers: corsHeaders });
    }

    let payload: any;
    try {
      payload = await req.json();
    } catch (_) {
      return new Response(JSON.stringify({ error: "Invalid JSON body" }), { status: 400, headers: corsHeaders });
    }

    const validation = validateServicePayload(payload);
    if (!validation.valid) {
      return new Response(JSON.stringify({ error: validation.error }), { status: 400, headers: corsHeaders });
    }

    const { data, error } = await supabase.from("services").insert({ ...payload, owner_id: authData.user.id }).select();
    if (error) {
      return new Response(JSON.stringify({ error: error.message }), { status: 400, headers: corsHeaders });
    }
    return new Response(JSON.stringify({ service: data[0] }), { status: 201, headers: corsHeaders });
  }

  return new Response(JSON.stringify({ error: "Method Not Allowed" }), { status: 405, headers: corsHeaders });
});
