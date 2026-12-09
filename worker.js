export default {
  async fetch(request, env) {
    if (request.method === "OPTIONS") {
      return new Response(null, { headers: { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Methods": "POST", "Access-Control-Allow-Headers": "Content-Type" }});
    }
    if (request.method !== "POST") {
      return new Response("Sadece POST", { status: 405 });
    }

    try {
      const body = await request.json();
      const kullaniciMetni = body.metin || "";

      // BURAYA KENDİ API ANAHTARINI YAPIŞTIR (Tırnak işaretlerinin içine)
      const API_KEY = "AQ.Ab8RN6L5Q6pW9iQfSNebcZka10StYSh3WQf3o32mwAIW7yOguQ";

      const geminiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash-lite:generateContent?key=${API_KEY}`;

      const geminiYanit = await fetch(geminiUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{
            parts: [{
              text: `Sen bir araç arıza teşhis uzmanısın. Kullanıcının şu şikayetini analiz et ve olası nedenleri, aciliyet durumunu (STOP/DİKKAT/DEVAM) ve yapılması gerekenleri Türkçe olarak, kısa ve net maddeler halinde yaz. Kesin teşhis koyma, sadece ön değerlendirme yap. Şikayet: "${kullaniciMetni}"`
            }]
          }]
        })
      });

      const veri = await geminiYanit.json();
      const cevap = veri.candidates?.[0]?.content?.parts?.[0]?.text || "Yapay zeka yanıt veremedi.";

      return new Response(JSON.stringify({ cevap }), {
        headers: { "Content-Type": "application/json", "Access-Control-Allow-Origin": "*" }
      });

    } catch (hata) {
      return new Response(JSON.stringify({ hata: hata.message }), {
        status: 500,
        headers: { "Content-Type": "application/json", "Access-Control-Allow-Origin": "*" }
      });
    }
  }
};
