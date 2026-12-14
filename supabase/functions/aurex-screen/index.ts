import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);

  try {
    const authorization = req.headers.get("Authorization") || "";
    if (!authorization.startsWith("Bearer ")) return json({ error: "Giriş yapmalısın." }, 401);

    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    const supabaseAnonKey = Deno.env.get("SUPABASE_ANON_KEY");
    const geminiKey = Deno.env.get("GEMINI_API_KEY");
    if (!supabaseUrl || !supabaseAnonKey || !geminiKey) {
      return json({ error: "Sunucu ayarları eksik. SUPABASE_URL, SUPABASE_ANON_KEY ve GEMINI_API_KEY gerekli." }, 500);
    }

    const token = authorization.slice("Bearer ".length);
    const supabase = createClient(supabaseUrl, supabaseAnonKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
    const { data: authData, error: authError } = await supabase.auth.getUser(token);
    if (authError || !authData.user) return json({ error: "Oturum doğrulanamadı." }, 401);

    const body = await req.json();
    const imageBase64 = typeof body.imageBase64 === "string" ? body.imageBase64 : "";
    const prompt = typeof body.prompt === "string" ? body.prompt.slice(0, 1200) : "";
    if (!imageBase64 || imageBase64.length > 2_500_000) {
      return json({ error: "Görüntü eksik veya çok büyük. Tekrar deneyip ekran çözünürlüğünü düşür." }, 400);
    }
    if (!/^[A-Za-z0-9+/]+={0,2}$/.test(imageBase64)) return json({ error: "Görüntü verisi geçersiz." }, 400);

    const geminiResponse = await fetch(
      "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=" + encodeURIComponent(geminiKey),
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{
            role: "user",
            parts: [
              { text: "Sen AUREX'in ekran yardımcısısın. Kullanıcının paylaştığı ekran görüntüsünü incele. Yalnızca görüntüde gerçekten görünen şeyler hakkında konuş; emin olmadığın noktaları belirt. Hata veya sorun görürsen nerede olduğunu tarif et ve güvenli, adım adım çözüm öner. Ekranda parola, özel mesaj veya kişisel bilgi görünüyorsa bunları tekrar etme; kullanıcıyı gizlemesi konusunda uyar. Kullanıcının isteği: " + (prompt || "Ekranımı incele ve dikkat etmem gereken hata veya sorunları söyle.") },
              { inlineData: { mimeType: "image/jpeg", data: imageBase64 } },
            ],
          }],
          generationConfig: { temperature: 0.3, maxOutputTokens: 500 },
        }),
      },
    );

    const result = await geminiResponse.json();
    if (!geminiResponse.ok) {
      const detail = result?.error?.message || "Gemini görüntü analizi başarısız oldu.";
      return json({ error: detail }, geminiResponse.status);
    }
    const reply = (result?.candidates?.[0]?.content?.parts || [])
      .map((part: { text?: string }) => part.text || "")
      .join("\n").trim();
    if (!reply) return json({ error: "Gemini bu görüntü için yanıt oluşturamadı." }, 502);
    return json({ reply, model: "gemini-3.5-flash-lite" });
  } catch (error) {
    return json({ error: error instanceof Error ? error.message : "Beklenmeyen sunucu hatası." }, 500);
  }
});