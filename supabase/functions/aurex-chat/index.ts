import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return new Response(JSON.stringify({ error: "Method not allowed" }), { status: 405, headers: { ...cors, "Content-Type": "application/json" } });
  try {
    const authHeader = req.headers.get("Authorization") || "";
    const token = authHeader.replace(/^Bearer\s+/i, "");
    if (!token) return new Response(JSON.stringify({ error: "Giriş gerekli." }), { status: 401, headers: { ...cors, "Content-Type": "application/json" } });
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const anonKey = Deno.env.get("SUPABASE_ANON_KEY")!;
    const supabase = createClient(supabaseUrl, anonKey, { global: { headers: { Authorization: "Bearer " + token } } });
    const { data: authData, error: authError } = await supabase.auth.getUser(token);
    if (authError || !authData.user) return new Response(JSON.stringify({ error: "Oturum doğrulanamadı." }), { status: 401, headers: { ...cors, "Content-Type": "application/json" } });
    const apiKey = Deno.env.get("AI_API_KEY");
    if (!apiKey) return new Response(JSON.stringify({ error: "AI_API_KEY sunucu sırrı henüz tanımlanmamış." }), { status: 503, headers: { ...cors, "Content-Type": "application/json" } });
    const body = await req.json();
    const messages = Array.isArray(body.messages) ? body.messages : [];
    if (!messages.length || messages.length > 24) return new Response(JSON.stringify({ error: "Mesaj geçmişi geçersiz." }), { status: 400, headers: { ...cors, "Content-Type": "application/json" } });
    const safeMessages = messages.map((m: { role: string; content: string }) => {
      if (!["user", "assistant"].includes(m.role) || typeof m.content !== "string" || m.content.length > 12000) throw new Error("Mesaj biçimi geçersiz.");
      return { role: m.role, content: m.content };
    });
    const baseUrl = (Deno.env.get("AI_BASE_URL") || "https://api.openai.com/v1/chat/completions").replace(/\/+$/, "");
    const defaultModel = Deno.env.get("AI_MODEL") || "gpt-4o-mini";
    const allowedModels = (Deno.env.get("AI_ALLOWED_MODELS") || defaultModel).split(",").map((s) => s.trim()).filter(Boolean);
    const requestedModel = body.model === "fast" ? (allowedModels[1] || allowedModels[0]) : allowedModels[0];
    const upstream = await fetch(baseUrl, {
      method: "POST",
      headers: { "Authorization": "Bearer " + apiKey, "Content-Type": "application/json" },
      body: JSON.stringify({
        model: requestedModel,
        messages: [{ role: "system", content: "You are AUREX, a helpful, clear, thoughtful AI assistant. Respond in the user's language. Be honest about uncertainty and do not claim to have performed actions you have not performed." }, ...safeMessages],
        temperature: 0.7,
        stream: false
      })
    });
    const result = await upstream.json();
    if (!upstream.ok) return new Response(JSON.stringify({ error: result?.error?.message || "AI sağlayıcısı isteği reddetti." }), { status: 502, headers: { ...cors, "Content-Type": "application/json" } });
    const reply = result?.choices?.[0]?.message?.content;
    if (typeof reply !== "string" || !reply.trim()) throw new Error("AI sağlayıcısından yanıt alınamadı.");
    return new Response(JSON.stringify({ reply: reply.trim(), model: requestedModel }), { headers: { ...cors, "Content-Type": "application/json" } });
  } catch (error) {
    return new Response(JSON.stringify({ error: error instanceof Error ? error.message : "Sunucu hatası." }), { status: 500, headers: { ...cors, "Content-Type": "application/json" } });
  }
});