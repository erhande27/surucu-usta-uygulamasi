const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
};

const json = (obj, status = 200) =>
  new Response(JSON.stringify(obj), {
    status,
    headers: { ...CORS, "Content-Type": "application/json" },
  });

const SISTEM_TALIMATI =
  "Sen bir araç arıza teşhis uzmanısın. Kullanıcının verdiği araç ve şikayet bilgisini analiz et " +
  "ve olası nedenleri, aciliyet durumunu (STOP/DİKKAT/DEVAM) ve yapılması gerekenleri Türkçe olarak, " +
  "kısa ve net maddeler halinde yaz. Kesin teşhis koyma, sadece ön değerlendirme yap.";

export default {
  async fetch(request, env) {
    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: CORS });

    // Sayfa isteklerini (index.html vb.) statik dosyalardan sun
    if ((request.method === "GET" || request.method === "HEAD") && env.ASSETS) {
      return env.ASSETS.fetch(request);
    }

    if (request.method !== "POST") return json({ hata: "Sadece POST" }, 405);

    try {
      const body = await request.json();
      const kullaniciMetni = String(body.metin || "").slice(0, 3000);
      if (!kullaniciMetni.trim()) return json({ hata: "Boş istek" }, 400);

      if (!env.GEMINI_API_KEY) {
        return json({ hata: "AQ.Ab8RN6L5M5HCZRpwiu7CiEvbBqRvSoDtf6ibYxWO334-IaC5ug" }, 500);
      }

      const model = env.GEMINI_MODEL || "gemini-2.5-flash";
      const geminiUrl = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`;

      const geminiYanit = await fetch(geminiUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": env.GEMINI_API_KEY,
        },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: SISTEM_TALIMATI }] },
          contents: [{ role: "user", parts: [{ text: kullaniciMetni }] }],
        }),
      });

      const veri = await geminiYanit.json().catch(() => ({}));

      if (!geminiYanit.ok) {
        const mesaj = veri.error?.message || "Gemini hatası";
        return json({ hata: `Gemini ${geminiYanit.status} (${model}): ${mesaj}` }, 502);
      }

      const cevap = (veri.candidates?.[0]?.content?.parts || [])
        .map((p) => p.text || "")
        .join("")
        .trim();

      if (!cevap) {
        const neden = veri.candidates?.[0]?.finishReason || veri.promptFeedback?.blockReason || "bilinmiyor";
        return json({ hata: `Gemini boş cevap döndürdü (neden: ${neden})` }, 502);
      }

      return json({ cevap });
    } catch (hata) {
      return json({ hata: hata.message }, 500);
    }
  },
};
