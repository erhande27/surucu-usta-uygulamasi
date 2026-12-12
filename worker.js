const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, X-Admin-Sifre, X-Cihaz",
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
- Motosiklet/skuter (1000 cc'ye kadar, elektrikli dahil): Araç sınıfı "Motosiklet" ise otomobil bilgisi kullanma. Önce tipi ayırt et (vitesli / skuter varyatörlü / elektrikli), motor hacmi ve soğutma türünü (hava, yağ, sıvı) dikkate al. Öncelikli sistemler: fren (hidrolik, balata, disk), lastik ve basınç, zincir-dişli veya kayış-varyatör, debriyaj (ıslak debriyajda JASO MA/MA2 yağ), akü-şarj-regülatör, yakıt (enjeksiyon/karbüratör), gidon-çatal-direksiyon yatağı. Sürücü güvenliği önceliklidir: fren kaybı, gidon yalpası/titremesi, zincir kopması, gaz kolu takılması, yakıt kaçağı, kaza/devrilme sonrası, yağ basıncı ve aşırı ısınma STOP'tur. Motosikletlerde standart OBD-II soketi yoktur: hata kodlarını markaya özel tanı cihazı veya gösterge menüsüyle okunur de, kod anlamı uydurma. Elektrikli motosiklette yüksek voltaj müdahalesi önerme. 1000 cc üzeri motorlarda bilgin sınırlı olabilir, bunu belirt.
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


/* ============================================================
   USTA / SERVİS API'Sİ (Cloudflare D1)
   Herkes öneri gönderir (durum: bekliyor), yönetici onaylayınca herkese görünür.
   Yönetici şifresi: Cloudflare'de ADMIN_SIFRE gizli değişkeni (wrangler secret put ADMIN_SIFRE)
   ============================================================ */
const IZINLI_ARAC = ["otomobil", "motosiklet", "hafif_ticari", "kamyon", "tir", "otobus"];
const IZINLI_UZMANLIK = ["mekanik", "sanziman", "elektrik", "elektrikli", "kaporta", "lpg", "klima"];
const GUNLUK_AI_LIMITI = 20;        // aynı kişiden (IP özeti) 24 saatte en çok yapay zekâ sorgusu
const DAKIKALIK_AI_LIMITI = 4;      // aynı kişiden 1 dakikada en çok sorgu (otomatik istekleri keser)
const IP_GUNLUK_AI_LIMITI = 200;    // aynı IP'den (operatör IP'sini paylaşan çok kişi olabilir) gevşek üst sınır
const IP_DAKIKALIK_AI_LIMITI = 25;
const GUNLUK_ONERI_LIMITI = 5;     // aynı kişiden (IP özeti) 24 saatte en çok
const MAKS_BEKLEYEN = 200;         // toplam bekleyen öneri tavanı

function telefonDuzenle(ham) {
  const s = String(ham || "").trim();
  let d = s.replace(/\D/g, "");
  if (d.startsWith("00")) d = d.slice(2);
  if (d.length === 11 && d[0] === "0") return { tel: d, wp: "90" + d.slice(1) };
  if (d.length === 10) return { tel: "0" + d, wp: "90" + d };
  if (d.length === 12 && d.startsWith("90")) return { tel: "0" + d.slice(2), wp: d };
  if (s.startsWith("+") && d.length >= 8 && d.length <= 15) return { tel: "+" + d, wp: d };
  return null;
}

function ustaSatiri(r) {
  return { id: r.id, tur: r.tur, ad: r.ad, tel: r.tel, wp: r.wp, araclar: JSON.parse(r.araclar), markalar: JSON.parse(r.markalar), uzmanlik: JSON.parse(r.uzmanlik), durum: r.durum, olusturma: r.olusturma };
}

async function ipOzeti(request, env) {
  const ip = request.headers.get("CF-Connecting-IP") || "bilinmiyor";
  const veri = new TextEncoder().encode(ip + "|" + (env.ADMIN_SIFRE || "tuz"));
  const ozet = await crypto.subtle.digest("SHA-256", veri);
  return Array.from(new Uint8Array(ozet)).slice(0, 12).map((b) => b.toString(16).padStart(2, "0")).join("");
}

let kullanimTablosuHazir = false;

/* Yapay zekâ ucu için kişi başı sınır. Kayıt tutulamazsa (DB yok/hata) sorgu engellenmez. */
async function ozetle(deger, env) {
  const veri = new TextEncoder().encode(deger + "|" + (env.ADMIN_SIFRE || "tuz"));
  const ozet = await crypto.subtle.digest("SHA-256", veri);
  return Array.from(new Uint8Array(ozet)).slice(0, 12).map((b) => b.toString(16).padStart(2, "0")).join("");
}

/* Sınır cihaza bağlıdır (uygulamanın ürettiği anonim kimlik, giriş gerektirmez). Operatörler çok kişiyi aynı IP'den
   çıkardığı için IP'ye yalnızca gevşek bir üst sınır konur; geçerli cihaz kimliği yoksa sıkı sınır IP'ye uygulanır. */
async function aiSinirKontrol(request, env) {
  if (!env.DB) return null;
  try {
    if (!kullanimTablosuHazir) {
      await env.DB.prepare("CREATE TABLE IF NOT EXISTS ai_kullanim (ip_hash TEXT NOT NULL, zaman TEXT NOT NULL DEFAULT (datetime('now')))").run();
      await env.DB.prepare("CREATE INDEX IF NOT EXISTS idx_ai_kullanim ON ai_kullanim (ip_hash, zaman)").run();
      kullanimTablosuHazir = true;
    }
    const cihazHam = request.headers.get("X-Cihaz") || "";
    const cihazVar = /^[A-Za-z0-9_-]{16,64}$/.test(cihazHam);
    const ip = "i:" + (await ipOzeti(request, env));
    const kontroller = cihazVar
      ? [{ anahtar: "c:" + (await ozetle(cihazHam, env)), gun: GUNLUK_AI_LIMITI, dk: DAKIKALIK_AI_LIMITI }, { anahtar: ip, gun: IP_GUNLUK_AI_LIMITI, dk: IP_DAKIKALIK_AI_LIMITI }]
      : [{ anahtar: ip, gun: GUNLUK_AI_LIMITI, dk: DAKIKALIK_AI_LIMITI }];
    for (const k of kontroller) {
      const r = await env.DB.prepare("SELECT COUNT(*) AS gun, SUM(CASE WHEN zaman > datetime('now', '-1 minute') THEN 1 ELSE 0 END) AS dk FROM ai_kullanim WHERE ip_hash = ? AND zaman > datetime('now', '-1 day')").bind(k.anahtar).first();
      if (r && r.gun >= k.gun) return "Günlük sorgu sınırına ulaştınız. Yarın tekrar deneyebilirsiniz.";
      if (r && (r.dk || 0) >= k.dk) return "Çok hızlı sorgu gönderiyorsunuz. Lütfen bir dakika bekleyip tekrar deneyin.";
    }
    for (const k of kontroller) await env.DB.prepare("INSERT INTO ai_kullanim (ip_hash) VALUES (?)").bind(k.anahtar).run();
    if (Math.random() < 0.02) await env.DB.prepare("DELETE FROM ai_kullanim WHERE zaman < datetime('now', '-2 day')").run();
  } catch (e) { /* sınır kontrolü başarısızsa servisi durdurma */ }
  return null;
}

function yoneticiMi(request, env) {
  const gelen = request.headers.get("X-Admin-Sifre") || "";
  const dogru = env.ADMIN_SIFRE || "";
  if (!dogru || gelen.length !== dogru.length) return false;
  let fark = 0;
  for (let i = 0; i < dogru.length; i++) fark |= gelen.charCodeAt(i) ^ dogru.charCodeAt(i);
  return fark === 0;
}

function oneriDogrula(b) {
  const ad = String(b.ad || "").trim();
  if (ad.length < 3 || ad.length > 80) return { hata: "Ad 3-80 karakter olmalı" };
  const tur = b.tur === "servis" ? "servis" : "usta";
  const telefon = telefonDuzenle(b.tel);
  if (!telefon) return { hata: "Telefon numarası geçersiz" };
  const araclar = [...new Set((Array.isArray(b.araclar) ? b.araclar : []).filter((x) => IZINLI_ARAC.includes(x)))];
  if (!araclar.length) return { hata: "En az bir araç türü seçin" };
  const uzmanlik = [...new Set((Array.isArray(b.uzmanlik) ? b.uzmanlik : []).filter((x) => IZINLI_UZMANLIK.includes(x)))];
  if (!uzmanlik.length) return { hata: "En az bir uzmanlık seçin" };
  const markalar = [...new Set((Array.isArray(b.markalar) ? b.markalar : []).map((m) => String(m).trim().slice(0, 30)).filter(Boolean))].slice(0, 10);
  return { kayit: { tur, ad, tel: telefon.tel, wp: telefon.wp, araclar, markalar, uzmanlik } };
}

async function apiIsle(request, env, url) {
  if (!env.DB) return json({ hata: "Veritabanı bağlı değil" }, 503);
  const yol = url.pathname;

  if (request.method === "GET" && yol === "/api/ustalar") {
    const { results } = await env.DB.prepare("SELECT * FROM ustalar WHERE durum = 'onayli' ORDER BY id DESC LIMIT 500").all();
    return json({ ustalar: results.map(ustaSatiri) });
  }

  if (request.method === "POST" && yol === "/api/usta-oner") {
    const govde = await request.json().catch(() => null);
    if (!govde || typeof govde !== "object") return json({ hata: "Geçersiz istek" }, 400);
    const { kayit, hata } = oneriDogrula(govde);
    if (hata) return json({ hata }, 400);
    const ip = await ipOzeti(request, env);
    const bugun = await env.DB.prepare("SELECT COUNT(*) AS n FROM ustalar WHERE ip_hash = ? AND olusturma > datetime('now', '-1 day')").bind(ip).first();
    if (bugun && bugun.n >= GUNLUK_ONERI_LIMITI) return json({ hata: "Günlük öneri sınırına ulaştınız, yarın tekrar deneyin" }, 429);
    const bekleyen = await env.DB.prepare("SELECT COUNT(*) AS n FROM ustalar WHERE durum = 'bekliyor'").first();
    if (bekleyen && bekleyen.n >= MAKS_BEKLEYEN) return json({ hata: "Şu an yeni öneri alınamıyor" }, 503);
    await env.DB.prepare("INSERT INTO ustalar (durum, tur, ad, tel, wp, araclar, markalar, uzmanlik, ip_hash) VALUES ('bekliyor', ?, ?, ?, ?, ?, ?, ?, ?)")
      .bind(kayit.tur, kayit.ad, kayit.tel, kayit.wp, JSON.stringify(kayit.araclar), JSON.stringify(kayit.markalar), JSON.stringify(kayit.uzmanlik), ip).run();
    return json({ tamam: true });
  }

  if (yol.startsWith("/api/admin/")) {
    if (!env.ADMIN_SIFRE) return json({ hata: "Yönetici şifresi sunucuda tanımlı değil" }, 503);
    if (!yoneticiMi(request, env)) return json({ hata: "Yetkisiz" }, 401);

    if (request.method === "GET" && (yol === "/api/admin/bekleyenler" || yol === "/api/admin/liste")) {
      const onayli = yol === "/api/admin/liste" && url.searchParams.get("durum") === "onayli";
      const { results } = await env.DB.prepare("SELECT * FROM ustalar WHERE durum = ? ORDER BY id " + (onayli ? "DESC" : "ASC") + " LIMIT 500").bind(onayli ? "onayli" : "bekliyor").all();
      return json({ ustalar: results.map(ustaSatiri) });
    }
    // Yönetici: öneri beklemeden doğrudan yayınla (sınır yok)
    if (request.method === "POST" && yol === "/api/admin/ekle") {
      const govde = await request.json().catch(() => null);
      if (!govde || typeof govde !== "object") return json({ hata: "Geçersiz istek" }, 400);
      const { kayit, hata } = oneriDogrula(govde);
      if (hata) return json({ hata }, 400);
      await env.DB.prepare("INSERT INTO ustalar (durum, tur, ad, tel, wp, araclar, markalar, uzmanlik, ip_hash) VALUES ('onayli', ?, ?, ?, ?, ?, ?, ?, NULL)")
        .bind(kayit.tur, kayit.ad, kayit.tel, kayit.wp, JSON.stringify(kayit.araclar), JSON.stringify(kayit.markalar), JSON.stringify(kayit.uzmanlik)).run();
      return json({ tamam: true });
    }
    if (request.method === "POST" && yol === "/api/admin/karar") {
      const b = await request.json().catch(() => ({}));
      const id = Number(b.id);
      if (!Number.isInteger(id)) return json({ hata: "Geçersiz kayıt" }, 400);
      if (b.karar === "onayla") await env.DB.prepare("UPDATE ustalar SET durum = 'onayli' WHERE id = ?").bind(id).run();
      else if (b.karar === "reddet" || b.karar === "sil") await env.DB.prepare("DELETE FROM ustalar WHERE id = ?").bind(id).run();
      else return json({ hata: "Geçersiz karar" }, 400);
      return json({ tamam: true });
    }
  }
  return json({ hata: "Bulunamadı" }, 404);
}

export default {
  async fetch(request, env) {
    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: CORS });

    const url = new URL(request.url);
    if (url.pathname.startsWith("/api/")) {
      try { return await apiIsle(request, env, url); } catch (hata) { return json({ hata: hata.message }, 500); }
    }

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

      const sinirMesaji = await aiSinirKontrol(request, env);
      if (sinirMesaji) return json({ hata: sinirMesaji }, 429);

      // Model adını Cloudflare'de GEMINI_MODEL değişkeniyle de değiştirebilirsin (kod değiştirmeden).
      const model = env.GEMINI_MODEL || "gemini-3.5-flash-lite";
      const geminiUrl = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`;

      const govde = JSON.stringify({
        systemInstruction: { parts: [{ text: SISTEM_TALIMATI }] },
        contents: [{ role: "user", parts: [{ text: kullaniciMetni }, ...medyaParcalar] }],
        // Düşük sıcaklık: aynı belirtiye daha tutarlı ve temkinli cevap
        generationConfig: { temperature: 0.3, maxOutputTokens: 4096 },
      });
      const metniCikar = (v) => (v.candidates?.[0]?.content?.parts || []).map((p) => p.text || "").join("").trim();

      // Gemini zaman zaman yoğun (503/429) ya da boş cevap dönüyor: kullanıcıya hata göstermeden en çok 3 kez dene.
      let geminiYanit, veri;
      for (let deneme = 0; deneme < 3; deneme++) {
        if (deneme) await new Promise((r) => setTimeout(r, deneme * 900));
        try {
          geminiYanit = await fetch(geminiUrl, {
            method: "POST",
            headers: { "Content-Type": "application/json", "x-goog-api-key": env.GEMINI_API_KEY },
            body: govde,
          });
        } catch (e) { geminiYanit = null; continue; }
        veri = await geminiYanit.json().catch(() => ({}));
        const gecici = [429, 500, 502, 503, 504].includes(geminiYanit.status);
        const bos = geminiYanit.ok && !metniCikar(veri);
        if (!gecici && !bos) break;
      }
      if (!geminiYanit) return json({ hata: "Gemini'ye ulaşılamadı" }, 502);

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
