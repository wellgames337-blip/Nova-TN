// supabase/functions/lostfound/index.ts
// Supabase Edge Function – Lost & Found items.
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

function validateItemPayload(payload: any): { valid: boolean; error?: string } {
  if (typeof payload !== "object" || payload === null) {
    return { valid: false, error: "Payload must be a JSON object" };
  }
  if (!payload.title || typeof payload.title !== "string") {
    return { valid: false, error: "'title' is required and must be a string" };
  }
  if (!payload.description || typeof payload.description !== "string") {
    return { valid: false, error: "'description' is required and must be a string" };
  }
  if (!payload.status || (payload.status !== "lost" && payload.status !== "found")) {
    return { valid: false, error: "'status' must be either 'lost' or 'found'" };
  }
  return { valid: true };
}

const tableName = (status: string) => status === "lost" ? "lost_items" : "found_items";

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  const token = getBearerToken(req);

  // Forward the caller's JWT (if any) so RLS auth.uid() resolves correctly.
  const supabase = createClient(
    Deno.env.get("SUPABASE_URL") ?? "",
    Deno.env.get("SUPABASE_ANON_KEY") ?? "",
    token ? { global: { headers: { Authorization: `Bearer ${token}` } } } : undefined,
  );

  const url = new URL(req.url);
  const method = req.method;
  const typeFilter = url.searchParams.get("type"); // "lost" | "found" | null
  const limit = Math.min(parseInt(url.searchParams.get("limit") ?? "20"), 100);
  const offset = parseInt(url.searchParams.get("offset") ?? "0");

  // PUBLIC GET – list lost/found items
  if (method === "GET") {
    const tables = typeFilter ? [typeFilter] : ["lost", "found"];
    const results: any[] = [];
    let totalCount = 0;

    for (const t of tables) {
      const { data, error, count } = await supabase
        .from(tableName(t))
        .select("*", { count: "exact" })
        .order("created_at", { ascending: false })
        .range(offset, offset + limit - 1);

      if (error) {
        return new Response(JSON.stringify({ error: error.message }), { status: 500, headers: corsHeaders });
      }
      results.push(...(data ?? []).map((item: any) => ({ ...item, type: t })));
      totalCount += count ?? 0;
    }

    return new Response(JSON.stringify({ items: results, total: totalCount }), { status: 200, headers: corsHeaders });
  }

  // All write operations require authentication
  if (!token) {
    return new Response(JSON.stringify({ error: "Authentication required" }), { status: 401, headers: corsHeaders });
  }

  const { data: authData, error: authError } = await supabase.auth.getUser(token);
  if (authError || !authData.user) {
    return new Response(JSON.stringify({ error: "Invalid authentication token" }), { status: 401, headers: corsHeaders });
  }
  const userId = authData.user.id;

  let payload: any = {};
  try {
    payload = await req.json();
  } catch (_) {
    return new Response(JSON.stringify({ error: "Invalid JSON body" }), { status: 400, headers: corsHeaders });
  }

  // POST – create item
  if (method === "POST") {
    const validation = validateItemPayload(payload);
    if (!validation.valid) {
      return new Response(JSON.stringify({ error: validation.error }), { status: 400, headers: corsHeaders });
    }

    const { data, error } = await supabase
      .from(tableName(payload.status))
      .insert({ ...payload, user_id: userId })
      .select();

    if (error) {
      return new Response(JSON.stringify({ error: error.message }), { status: 400, headers: corsHeaders });
    }
    return new Response(JSON.stringify({ item: data[0] }), { status: 201, headers: corsHeaders });
  }

  // PUT/PATCH – update owned item
  if (method === "PUT" || method === "PATCH") {
    if (!payload.id) {
      return new Response(JSON.stringify({ error: "'id' is required" }), { status: 400, headers: corsHeaders });
    }
    if (!payload.status || (payload.status !== "lost" && payload.status !== "found")) {
      return new Response(JSON.stringify({ error: "Valid 'status' required" }), { status: 400, headers: corsHeaders });
    }

    const { data, error } = await supabase
      .from(tableName(payload.status))
      .update(payload)
      .eq("id", payload.id)
      .select();

    if (error) {
      return new Response(JSON.stringify({ error: error.message }), { status: 400, headers: corsHeaders });
    }
    return new Response(JSON.stringify({ item: data[0] }), { status: 200, headers: corsHeaders });
  }

  // DELETE – remove owned item (RLS enforced)
  if (method === "DELETE") {
    if (!payload.id || !payload.status) {
      return new Response(JSON.stringify({ error: "'id' and 'status' are required" }), { status: 400, headers: corsHeaders });
    }

    const { error } = await supabase
      .from(tableName(payload.status))
      .delete()
      .eq("id", payload.id);

    if (error) {
      return new Response(JSON.stringify({ error: error.message }), { status: 400, headers: corsHeaders });
    }
    return new Response(JSON.stringify({ success: true }), { status: 200, headers: corsHeaders });
  }

  return new Response(JSON.stringify({ error: "Method Not Allowed" }), { status: 405, headers: corsHeaders });
});
