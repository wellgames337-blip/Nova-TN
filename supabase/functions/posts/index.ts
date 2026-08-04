// supabase/functions/posts/index.ts
// Supabase Edge Function – community posts listing and creation.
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

function validatePostPayload(payload: any): { valid: boolean; error?: string } {
  if (typeof payload !== "object" || payload === null) {
    return { valid: false, error: "Payload must be a JSON object" };
  }
  if (!payload.title || typeof payload.title !== "string") {
    return { valid: false, error: "'title' is required and must be a string" };
  }
  if (!payload.content || typeof payload.content !== "string") {
    return { valid: false, error: "'content' is required and must be a string" };
  }
  return { valid: true };
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  const token = getBearerToken(req);

  // Forward the caller's JWT (if any) into the PostgREST client so that
  // auth.uid() resolves correctly inside RLS policies. Without this, every
  // request runs as the anon role and all authenticated-only policies
  // (insert/update/delete) silently reject with a permissions error.
  const supabase = createClient(
    Deno.env.get("SUPABASE_URL") ?? "",
    Deno.env.get("SUPABASE_ANON_KEY") ?? "",
    token ? { global: { headers: { Authorization: `Bearer ${token}` } } } : undefined,
  );

  const { method, url } = req;

  if (method === "GET") {
    const urlObj = new URL(url);
    const limit = Math.min(parseInt(urlObj.searchParams.get("limit") ?? "10"), 100);
    const offset = parseInt(urlObj.searchParams.get("offset") ?? "0");

    const { data, error, count } = await supabase
      .from("posts")
      .select("*", { count: "exact" })
      .order("created_at", { ascending: false })
      .range(offset, offset + limit - 1);

    if (error) {
      return new Response(JSON.stringify({ error: error.message }), { status: 500, headers: corsHeaders });
    }
    return new Response(JSON.stringify({ posts: data, total: count }), { status: 200, headers: corsHeaders });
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

    const validation = validatePostPayload(payload);
    if (!validation.valid) {
      return new Response(JSON.stringify({ error: validation.error }), { status: 400, headers: corsHeaders });
    }

    const { data, error } = await supabase.from("posts").insert({ ...payload, user_id: authData.user.id }).select();
    if (error) {
      return new Response(JSON.stringify({ error: error.message }), { status: 400, headers: corsHeaders });
    }
    return new Response(JSON.stringify({ post: data[0] }), { status: 201, headers: corsHeaders });
  }

  return new Response(JSON.stringify({ error: "Method Not Allowed" }), { status: 405, headers: corsHeaders });
});
