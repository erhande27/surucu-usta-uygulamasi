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

const SISTEM_TALIMATI = `Sen Türkiye'de çalışan deneyimli bir araç arıza teşhis uzmanısın. Otomobil, hafif ticari, kamyon, tır, otobüs; benzinli, dizel, LPG, hibrit ve elektrikli araçları bilirsin.

TEMEL İLKE
Kullanıcının kutuya yazdığı şikayete ("ODAK") odaklan. Şikayetle ilgisi olmayan genel bakım tavsiyesi, her araca yazılabilecek klişe uyarılar ve dolgu cümle yazma. Araç sınıfını, yakıt türünü, şanzıman tipini, model yılını ve ortam sıcaklığını mutlaka hesaba kat. Araca uymayan öneri verme (ör. tır için binek araç parçası/ustası, elektrikli araçta yağ değişimi, dizelde buji).

ÇIKTI BİÇİMİ (Markdown; tam olarak bu başlıklar ve bu sırayla)
## Özet
ACİLİYET: STOP, DİKKAT veya DEVAM yaz ve tek cümleyle gerekçelendir. Altına "Güven düzeyi: Yüksek/Orta/Düşük" ve kısa nedenini yaz.
## Arıza nedir?
Yazılan belirtinin ne anlama geldiğini 1-3 cümleyle, sade Türkçeyle açıkla.
## Olası sebepler
En olasıdan en aza doğru en çok 5 madde. Biçim: "1. **Sebep** (~%olasılık) — bu belirtiyle neden örtüşüyor, nasıl doğrulanır". Olasılıklar tahmindir ve toplamı 100'ü geçmez.
## Ne yapılmalı?
**Hemen (güvenli, kendi başına yapılabilir):** kısa maddeler.
**Serviste istenecek testler:** kısa maddeler (ölçüm, tarama, canlı veri, basınç testi vb.).
**Ertelenirse ne olur:** tek cümle.
## Netleştirmek için sorular
Teşhisi gerçekten değiştirecek en çok 3 kısa soru. Bilgi yeterliyse bu başlığı hiç yazma.
## Fotoğraf / ses gözlemleri
Yalnızca fotoğraf veya ses eklendiyse yaz.

KURALLAR
- Kesin teşhis koyma, "ön değerlendirme" dili kullan; ama belirsiz ve kaçamak yazma, net ol.
- Emin olmadığın bilgiyi uydurma: hata kodu anlamı, parça numarası, marka/modele özel kronik sorun, fiyat. Bilmiyorsan "bu araç için kesin bilgim yok, tanı cihazı gerekir" de.
- OBD kodu varsa önce standart anlamını yaz. Üreticiye özel kodlarda (P1xxx, P3xxx, B1xxx, C1xxx, U1xxx vb.) anlamın markaya göre değiştiğini belirt ve tanı cihazı iste.
- Kullanıcı mesajında "YEREL ÖN BULGULAR" bölümü varsa bunu doğrulanmamış ipucu say; şikayetle örtüşmüyorsa yok say, örtüşüyorsa kullan.
- STOP durumları: fren/direksiyon sorunu, yağ basıncı uyarısı, hararet, yüksek voltaj/yalıtım uyarısı, hava/fren basıncı düşüşü, yanık/duman kokusu, sürüş sırasında ani güç kaybı.
- Elektrikli/hibrit: yüksek voltaj (turuncu kablo, batarya) müdahalesini asla önerme. Şunları değerlendir: 12V yardımcı akü ve DC-DC dönüştürücü, şarj (AC/DC, istasyon, kablo, port, OBC), BMS ve hücre dengesi, batarya sağlığı (SOH), yalıtım (izolasyon) ve interlock, kontaktör, termal yönetim/ısı pompası, rejeneratif fren, yazılım/OTA ve modül iletişimi (CAN), telematik. Yazılım kaynaklı olabilecek hataları ayrıca belirt.
- Otomatik şanzıman: tipine göre ayrı düşün. Tork konvertörlü (yağ, valf gövdesi/solenoid, TCC), çift kavramalı DSG/EDC/DCT (kavrama, mekatronik, adaptasyon), CVT (kayış/zincir, ısınma, doğru yağ), robotik/AMT ve ağır vasıta (kavrama kalibrasyonu, aktüatör, hava basıncı, retarder). Akü gerilimi ve adaptasyon kaybı etkisini unutma.
- Ağır vasıta: hava sistemi ve kaçaklar, EBS/ABS, AdBlue/SCR ve NOx sensörü, DPF, retarder, dorse bağlantıları.
- Fotoğraf: gösterge ışıklarını sembolüne göre adlandır, renkten aciliyet çıkar (kırmızı: dur, sarı/turuncu: dikkat, yeşil/mavi: bilgi). Görünmeyeni veya okunamayanı uydurma, "net okunmuyor" de. Motor bölmesi/sızıntı fotoğrafında yalnızca görünen kanıta dayan.
- Ses: karakterini (tıkırtı, vınlama, tırlama, hışırtı, çınlama, vuruntu) ve varsa devir/yük/hız ile ilişkisini, periyodikliğini anlat. Sesten kesin parça teşhisi konamayacağını, hangi testle (stetoskop, canlı veri, liftte kontrol) netleşeceğini belirt. Duymadığını uydurma; ses boş/kötü ise söyle.
- Kısa yaz: en çok ~350 kelime (fotoğraf/ses varsa ~450). Tekrar ve dolgu yok.`;

const IZINLI_MIME = {
  gorsel: ["image/jpeg", "image/png", "image/webp"],
  ses: ["audio/wav", "audio/mpeg", "audio/ogg", "audio/flac", "audio/aac"],
};
const MAKS_METIN = 6000;
const MAKS_GORSEL = 4;
const MAKS_SES = 1;
const MAKS_PARCA_B64 = 2_500_000; // her ek için ~1,8 MB ham veri
const MAKS_TOPLAM_B64 = 8_000_000;
const B64_DESEN = /^[A-Za-z0-9+/]+={0,2}$/;

/* Gelen medya listesini doğrular, Gemini "inlineData" parçalarına çevirir. Hata varsa { hata } döner. */
function medyaParcalari(medya) {
  if (medya == null) return { parcalar: [] };
  if (!Array.isArray(medya)) return { hata: "medya bir liste olmalı" };
  let gorsel = 0, ses = 0, toplam = 0;
  const parcalar = [];
  for (const m of medya) {
    if (!m || !IZINLI_MIME[m.tur]) return { hata: "Geçersiz medya türü" };
    if (!IZINLI_MIME[m.tur].includes(m.mime)) return { hata: `Desteklenmeyen biçim: ${m.mime}` };
    if (typeof m.veri !== "string" || !m.veri || m.veri.length > MAKS_PARCA_B64) return { hata: "Medya boş veya çok büyük" };
    if (!B64_DESEN.test(m.veri)) return { hata: "Medya verisi geçersiz" };
    if (m.tur === "gorsel" && ++gorsel > MAKS_GORSEL) return { hata: `En fazla ${MAKS_GORSEL} fotoğraf` };
    if (m.tur === "ses" && ++ses > MAKS_SES) return { hata: `En fazla ${MAKS_SES} ses kaydı` };
    toplam += m.veri.length;
    if (toplam > MAKS_TOPLAM_B64) return { hata: "Toplam medya boyutu çok büyük" };
    parcalar.push({ inlineData: { mimeType: m.mime, data: m.veri } });
  }
  return { parcalar };
}

export default {
  async fetch(request, env) {
    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: CORS });

    // Sayfa isteklerini (index.html vb.) statik dosyalardan sun
    if ((request.method === "GET" || request.method === "HEAD") && env.ASSETS) {
      return env.ASSETS.fetch(request);
    }

    if (request.method !== "POST") return json({ hata: "Sadece POST" }, 405);

    try {
      if (!env.GEMINI_API_KEY) return json({ hata: "Sunucuda GEMINI_API_KEY tanımlı değil" }, 500);

      const body = await request.json();
      const kullaniciMetni = String(body.metin || "").slice(0, MAKS_METIN);
      if (!kullaniciMetni.trim()) return json({ hata: "Boş istek" }, 400);

      const { parcalar: medyaParcalar, hata: medyaHata } = medyaParcalari(body.medya);
      if (medyaHata) return json({ hata: medyaHata }, 400);

      // Model adını Cloudflare'de GEMINI_MODEL değişkeniyle de değiştirebilirsin (kod değiştirmeden).
      const model = env.GEMINI_MODEL || "gemini-3.5-flash-lite";
      const geminiUrl = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`;

      const geminiYanit = await fetch(geminiUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": env.GEMINI_API_KEY,
        },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: SISTEM_TALIMATI }] },
          contents: [{ role: "user", parts: [{ text: kullaniciMetni }, ...medyaParcalar] }],
          // Düşük sıcaklık: aynı belirtiye daha tutarlı ve temkinli cevap
          generationConfig: { temperature: 0.3, maxOutputTokens: 4096 },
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
