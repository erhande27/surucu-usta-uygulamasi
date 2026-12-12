/* ============================================================
   USTA / SERVİS KAYITLARI VE ARAÇ TÜRÜNE GÖRE EŞLEŞTİRME
   Kural: Bir usta yalnızca ilgilendiği araç türleri (ve varsa markaları) için önerilir.
   Tır ustasına binek araç, binek tamircisine çekici/otobüs önerilmez.
   Gerekir: ortak.js
   ============================================================ */

/* Usta API'sinin adresi (worker.js, Cloudflare D1). index.html yapay zeka çağrısında da bunu kullanır. */
const WORKER_ADRES = "https://surucu-usta-uygulamasi.erhandemirci-1984.workers.dev";
let sunucuUstalar = [];   // yönetici onaylı, herkese açık kayıtlar

const ARAC_TURLERI = [
  { id: "otomobil",     ad: "Otomobil" },
  { id: "motosiklet",   ad: "Motosiklet / Skuter" },
  { id: "hafif_ticari", ad: "Hafif ticari / Kamyonet" },
  { id: "kamyon",       ad: "Kamyon" },
  { id: "tir",          ad: "Tır / Çekici / Dorse" },
  { id: "otobus",       ad: "Otobüs / Minibüs" }
];

const UZMANLIKLAR = [
  { id: "mekanik",   ad: "Mekanik / Motor / Alt takım" },
  { id: "sanziman",  ad: "Şanzıman" },
  { id: "elektrik",  ad: "Elektrik / Elektronik" },
  { id: "elektrikli", ad: "Elektrikli / Hibrit (yüksek voltaj)" },
  { id: "kaporta",   ad: "Kaporta / Boya" },
  { id: "lpg",       ad: "LPG" },
  { id: "klima",     ad: "Klima" }
];

/* Aynı çatı altındaki markalar tek marka gibi eşleşir (Tofaş üretir, Fiat markasıyla satılır) */
const MARKA_ESLERI = [["fiat", "tofas"]];

/* Örnek kayıtlar: numaralar sahte, varsayılan olarak gizlidir (yalnızca ?demo ile görünür) */
const ORNEK_USTALAR = [
  { id: "ornek-1", ornek: true, tur: "usta", ad: "Usta Mehmet — Mekanik, Ses & Alt Takım", tel: "05000000001", wp: "905000000001",
    araclar: ["otomobil", "hafif_ticari"], markalar: [], uzmanlik: ["mekanik", "sanziman"] },
  { id: "ornek-2", ornek: true, tur: "usta", ad: "Usta Hakan — Kaporta, Boya & Göçük", tel: "05000000002", wp: "905000000002",
    araclar: ["otomobil", "hafif_ticari"], markalar: [], uzmanlik: ["kaporta"] },
  { id: "ornek-3", ornek: true, tur: "usta", ad: "Usta Emre — Elektrik, Elektronik, LPG & Ağır Vasıta", tel: "05000000003", wp: "905000000003",
    araclar: ["otomobil", "hafif_ticari", "kamyon", "tir", "otobus"], markalar: [], uzmanlik: ["elektrik", "lpg"] }
];

const USTA_ANAHTAR = "ustaKayitlari_v1";
const ORNEK_GIZLI_ANAHTAR = "ustaOrnekGizli_v1";
let ustaBellek = [];          // localStorage kullanılamazsa oturum boyunca burada tutulur
const DEMO_MODU = /[?&]demo\b/.test(location.search);   // örnek (sahte numaralı) kayıtlar yalnızca ?demo ile görünür
let ornekGizliBellek = !DEMO_MODU;

function depoOku(anahtar) {
  try { return localStorage.getItem(anahtar); } catch (e) { return undefined; }
}
function depoYaz(anahtar, deger) {
  try { localStorage.setItem(anahtar, deger); return true; } catch (e) { return false; }
}

function ozelUstalar() {
  const ham = depoOku(USTA_ANAHTAR);
  if (ham === undefined) return ustaBellek;   // depo kullanılamıyor
  try { const v = JSON.parse(ham || "[]"); return Array.isArray(v) ? v : []; } catch (e) { return []; }
}
function ozelUstalariKaydet(liste) {
  ustaBellek = liste;
  depoYaz(USTA_ANAHTAR, JSON.stringify(liste));
}
function ornekGizliMi() {
  const v = depoOku(ORNEK_GIZLI_ANAHTAR);
  if (v === "evet") return true;
  if (v === "hayir") return false;
  return v === undefined ? ornekGizliBellek : !DEMO_MODU;
}
function tumUstalar() {
  return sunucuUstalar.concat(ozelUstalar(), ornekGizliMi() ? [] : ORNEK_USTALAR);
}

async function sunucuyuYukle() {
  try {
    const r = await fetch(WORKER_ADRES + "/api/ustalar");
    if (!r.ok) return;
    const v = await r.json();
    if (Array.isArray(v.ustalar)) sunucuUstalar = v.ustalar.map(u => ({ ...u, id: "s" + u.id, sunucu: true }));
  } catch (e) { /* çevrimdışı veya veritabanı yok: yalnızca yerel kayıtlar kullanılır */ }
}

/* ---------- Telefon ---------- */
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

/* ---------- Araç bağlamı ---------- */
function aracKategorisi(sinif) {
  switch (sinif) {
    case "Motosiklet": return "motosiklet";
    case "Kamyonet": return "hafif_ticari";
    case "Kamyon": return "kamyon";
    case "Tır / Çekici": return "tir";
    case "Dorse": return "tir";
    case "Otobüs": return "otobus";
    default: return "otomobil";
  }
}
function aracTuruAdi(id) { const t = ARAC_TURLERI.find(x => x.id === id); return t ? t.ad : id; }
function uzmanlikAdi(id) { const t = UZMANLIKLAR.find(x => x.id === id); return t ? t.ad : id; }

function markaEsdegerleri(marka) {
  const m = trKatla(marka).trim();
  const grup = MARKA_ESLERI.find(g => g.includes(m));
  return grup ? grup : [m];
}
function markaEslesirMi(ustaMarkalari, modelMetni) {
  const metin = trKatla(modelMetni);
  return ustaMarkalari.some(um => markaEsdegerleri(um).some(m => m && anahtarGeciyor(metin, m)));
}

/* Şikayetten hangi uzmanlıkların gerektiği çıkarılır */
function gerekliUzmanliklar(baglam) {
  if (baglam.sekme === "kaporta") return ["kaporta"];
  const t = baglam.metin;
  const gerek = [];
  const var_ = (liste) => liste.some(k => anahtarGeciyor(t, k));
  if (baglam.yakit === "Elektrikli" || baglam.yakit === "Hibrit") gerek.push("elektrikli");
  if (var_(["aku", "sarj", "elektrik", "sensor", "far", "mars", "sigorta", "lamba", "abs", "airbag", "esp", "ebs", "ariza isigi"])) gerek.push("elektrik");
  if (baglam.sanziman || var_(["sanziman", "vites", "dsg", "dct", "cvt", "edc", "tiptronic", "retarder"])) gerek.push("sanziman");
  if (var_(["lpg"]) || baglam.yakit === "Benzin & LPG" || baglam.yakit === "LPG") gerek.push("lpg");
  if (var_(["klima", "kalorifer", "kompresor"])) gerek.push("klima");
  if (!gerek.length || var_(["motor", "rolanti", "ses", "tik", "tak", "alt takim", "direksiyon", "fren", "balata", "duman", "yag", "hararet", "turbo"])) gerek.push("mekanik");
  return [...new Set(gerek)];
}

/* ---------- Eşleştirme ---------- */
/* baglam: { sinif, modelMetni, yakit, sekme: "ariza"|"kaporta", metin: (yazılan şikayet+lambalar) , sanziman: bool } */
function ustaEsle(baglam) {
  const kategori = aracKategorisi(baglam.sinif);
  const metin = trKatla(baglam.metin || "");
  const gerek = gerekliUzmanliklar({ ...baglam, metin });
  const elektrikliArac = baglam.yakit === "Elektrikli";
  const sonuc = [];
  const notlar = [];

  tumUstalar().forEach(u => {
    if (!u.araclar.includes(kategori)) return;                                   // araç türü uymuyor
    const markaOzel = u.markalar && u.markalar.length > 0;
    if (markaOzel && !markaEslesirMi(u.markalar, baglam.modelMetni)) return;     // marka uymuyor
    const uz = u.uzmanlik || [];
    if (baglam.sekme === "kaporta") { if (!uz.includes("kaporta")) return; }
    else {
      if (uz.length && uz.every(x => x === "kaporta")) return;                   // yalnızca kaportacı arıza için önerilmez
      if (elektrikliArac && !uz.includes("elektrikli")) return;                  // yüksek voltaj için yetkin olmayan önerilmez
    }

    let skor = 1;
    const nedenler = [];
    nedenler.push(aracTuruAdi(kategori) + " ile ilgileniyor");
    if (markaOzel) { skor += 4; nedenler.push(u.markalar.join(" / ") + " markası için kayıtlı"); }
    const uyan = gerek.filter(g => uz.includes(g));
    uyan.forEach(g => { skor += 2; nedenler.push(uzmanlikAdi(g) + " uzmanı"); });
    if (u.tur === "servis") skor += 1;
    sonuc.push({ usta: u, skor, nedenler });
  });

  sonuc.sort((a, b) => b.skor - a.skor);

  const markaGrubu = ["fiat", "tofas"];
  const fiatTofas = markaGrubu.some(m => anahtarGeciyor(trKatla(baglam.modelMetni), m));
  if (fiatTofas && !sonuc.some(s => s.usta.markalar && s.usta.markalar.length)) {
    notlar.push("Tofaş / Fiat için kayıtlı bir yetkili servis yok. Aşağıdaki “Usta / Servis Ekle” bölümünden Tofaş-Fiat servisinin numarasını ekleyin; bir sonraki sorguda bu araçta ilk sırada çıkar.");
  }
  if (!sonuc.length) {
    const ad = aracTuruAdi(kategori);
    let m = ad + " için kayıtlı uygun usta/servis yok. Uygun olmayan ustalar bilerek önerilmedi.";
    if (elektrikliArac) m += " Elektrikli araçta yüksek voltaj sistemine yetkisiz müdahale tehlikelidir; markanın yetkili servisine başvurun veya yetkin bir elektrikli araç servisi ekleyin.";
    else if (kategori === "motosiklet") m += " Motosiklet servisi veya ustasını aşağıdan ekleyebilirsiniz.";
    else if (kategori === "otobus") m += " Otobüs servisi veya ustasını aşağıdan ekleyebilirsiniz.";
    else if (kategori === "tir" || kategori === "kamyon") m += " Ağır vasıta servisi veya ustasını aşağıdan ekleyebilirsiniz.";
    notlar.push(m);
  } else if (elektrikliArac) {
    notlar.push("Elektrikli araç: yüksek voltaj hatlarına yalnızca yetkin servis müdahale etmelidir. Listelenenler bu uzmanlığı belirtmiştir.");
  }
  return { liste: sonuc, notlar, kategori, gerek };
}

/* ---------- Listeleme ---------- */
function etiketOlustur(metin, sinif) {
  const e = document.createElement("span");
  e.className = "etiket" + (sinif ? " " + sinif : "");
  e.textContent = metin;
  return e;
}

function ustaKartiOlustur(kayit) {
  const u = kayit.usta;
  const kart = document.createElement("div");
  kart.className = "usta-kart";

  const ust = document.createElement("div");
  ust.className = "usta-ust";
  const ad = document.createElement("strong");
  ad.textContent = u.ad;
  ust.appendChild(ad);
  ust.appendChild(etiketOlustur(u.tur === "servis" ? "Servis" : "Usta", u.tur === "servis" ? "mavi" : "gri"));
  if (u.ornek) ust.appendChild(etiketOlustur("Örnek kayıt", "sari"));
  kart.appendChild(ust);

  const alan = document.createElement("div");
  alan.className = "etiket-satir";
  u.araclar.forEach(a => alan.appendChild(etiketOlustur(aracTuruAdi(a), "gri")));
  alan.appendChild(etiketOlustur(u.markalar && u.markalar.length ? u.markalar.join(", ") : "Tüm markalar", u.markalar && u.markalar.length ? "mavi" : "gri"));
  (u.uzmanlik || []).forEach(x => alan.appendChild(etiketOlustur(uzmanlikAdi(x), "yesil")));
  kart.appendChild(alan);

  const neden = document.createElement("div");
  neden.className = "usta-neden";
  neden.textContent = "Neden önerildi: " + kayit.nedenler.join(" · ");
  kart.appendChild(neden);

  const butonlar = document.createElement("div");
  butonlar.className = "buton-ikili";
  const b1 = document.createElement("button");
  b1.type = "button"; b1.className = "btn-ara"; b1.textContent = "Ara · " + u.tel;
  b1.onclick = () => { window.location.href = "tel:" + u.tel.replace(/\s/g, ""); };
  const b2 = document.createElement("button");
  b2.type = "button"; b2.className = "btn-whatsapp"; b2.textContent = "WhatsApp'a Gönder";
  b2.onclick = () => whatsappGonder(u.wp);
  butonlar.appendChild(b1); butonlar.appendChild(b2);
  kart.appendChild(butonlar);
  return kart;
}

function ustalariGoster(baglam) {
  const alan = document.getElementById("ustaListe");
  alan.innerHTML = "";
  const sonuc = ustaEsle(baglam);
  const ozet = document.createElement("div");
  ozet.className = "usta-ozet";
  ozet.textContent = "Araç türü: " + aracTuruAdi(sonuc.kategori) + " · Aranan uzmanlık: " + sonuc.gerek.map(uzmanlikAdi).join(", ");
  alan.appendChild(ozet);
  sonuc.liste.forEach(k => alan.appendChild(ustaKartiOlustur(k)));
  sonuc.notlar.forEach(n => {
    const d = document.createElement("div");
    d.className = "not-kutu";
    d.textContent = n;
    alan.appendChild(d);
  });
  return sonuc;
}

/* ---------- Kayıt formu ---------- */
function ustaFormuHazirla() {
  const a = document.getElementById("ustaFormAraclar");
  const u = document.getElementById("ustaFormUzmanlik");
  if (!a || !u) return;
  a.innerHTML = ""; u.innerHTML = "";
  ARAC_TURLERI.forEach(t => {
    const l = document.createElement("label"); l.className = "cip";
    const c = document.createElement("input"); c.type = "checkbox"; c.value = t.id;
    l.appendChild(c); l.appendChild(document.createTextNode(" " + t.ad)); a.appendChild(l);
  });
  UZMANLIKLAR.forEach(t => {
    const l = document.createElement("label"); l.className = "cip";
    const c = document.createElement("input"); c.type = "checkbox"; c.value = t.id;
    l.appendChild(c); l.appendChild(document.createTextNode(" " + t.ad)); u.appendChild(l);
  });
  kayitListesiniCiz();
}

function formMesaji(metin, hata) {
  const m = document.getElementById("ustaFormMesaj");
  if (!m) return;
  m.textContent = metin || "";
  m.className = "form-mesaj" + (metin ? (hata ? " hata" : " tamam") : "");
}

async function ustaFormKaydet() {
  const ad = document.getElementById("ustaAd").value.trim();
  const tur = document.getElementById("ustaTur").value;
  const tel = telefonDuzenle(document.getElementById("ustaTel").value);
  const markalar = document.getElementById("ustaMarkalar").value.split(/[,;\n]/).map(s => s.trim()).filter(Boolean);
  const araclar = Array.from(document.querySelectorAll("#ustaFormAraclar input:checked")).map(c => c.value);
  const uzmanlik = Array.from(document.querySelectorAll("#ustaFormUzmanlik input:checked")).map(c => c.value);

  if (!ad) return formMesaji("Usta/servis adı gerekli.", true);
  if (!tel) return formMesaji("Telefon numarası geçersiz. Örn: 0532 123 45 67", true);
  if (!araclar.length) return formMesaji("En az bir araç türü seçin; böylece yanlış araca önerilmez.", true);
  if (!uzmanlik.length) return formMesaji("En az bir uzmanlık alanı seçin.", true);

  const kayit = { tur, ad, tel: tel.tel, wp: tel.wp, araclar, markalar, uzmanlik };
  const dogrudan = !!(yoneticiSifre && document.getElementById("ustaDogrudan") && document.getElementById("ustaDogrudan").checked);
  let sunucu = null;
  try {
    const r = await fetch(WORKER_ADRES + (dogrudan ? "/api/admin/ekle" : "/api/usta-oner"), { method: "POST", headers: dogrudan ? { "Content-Type": "application/json", "X-Admin-Sifre": yoneticiSifre } : { "Content-Type": "application/json" }, body: JSON.stringify(kayit) });
    sunucu = { durum: r.status, veri: await r.json().catch(() => ({})) };
  } catch (e) { /* ulaşılamadı */ }

  let mesaj;
  if (sunucu && sunucu.durum === 200) {
    mesaj = dogrudan ? "Yayınlandı: tüm kullanıcılara görünür." : "Öneriniz alındı. Yönetici onayladıktan sonra tüm kullanıcılara görünür.";
    if (dogrudan) { await sunucuyuYukle(); if (yoneticiDurum === "onayli") yoneticiListele("onayli"); }
  } else if (sunucu && sunucu.durum === 401) {
    yoneticiSifre = ""; yoneticiDogrudanGoster(false);
    return formMesaji("Yönetici şifresi geçersiz; panelden yeniden giriş yapın.", true);
  } else if (sunucu && sunucu.durum !== 503 && sunucu.durum !== 404) {
    return formMesaji(sunucu.veri.hata || "Öneri gönderilemedi.", true);   // doğrulama / limit hatası: kaydetme
  } else {
    // Veritabanı yok veya sunucuya ulaşılamadı: yalnızca bu cihazda sakla
    const liste = ozelUstalar().slice();
    liste.push({ id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6), ...kayit });
    ozelUstalariKaydet(liste);
    mesaj = "Sunucuya ulaşılamadı; kayıt yalnızca bu cihazda saklandı.";
  }

  document.getElementById("ustaAd").value = "";
  document.getElementById("ustaTel").value = "";
  document.getElementById("ustaMarkalar").value = "";
  document.querySelectorAll("#ustaFormAraclar input, #ustaFormUzmanlik input").forEach(c => { c.checked = false; });
  formMesaji(mesaj, false);
  kayitListesiniCiz();
}

/* ---------- Yönetici: bekleyen önerileri onayla / reddet ---------- */
let yoneticiSifre = "";   // yalnızca bellekte tutulur

function yoneticiMesaji(metin, hata) {
  const m = document.getElementById("yonMesaj");
  if (!m) return;
  m.textContent = metin || "";
  m.className = "form-mesaj" + (metin ? (hata ? " hata" : " tamam") : "");
}

/* Yönetici bölümü herkese görünmez: yalnızca adrese ?yonetici eklenince açılır (güvenlik şifre ile sunucuda zaten sağlanır). */
(function () {
  if (/[?&]yonetici\b/.test(location.search)) {
    const k = document.getElementById("yonetimKutu");
    if (k) k.classList.remove("gizli");
    const d = document.getElementById("ustaYonetim");
    if (d) d.open = true;
  }
})();

let yoneticiDurum = "bekliyor";   // panelde hangi liste açık: bekliyor | onayli

function bekleyenleriGetir() { return yoneticiListele("bekliyor"); }
function yayindakileriGetir() { return yoneticiListele("onayli"); }

async function yoneticiListele(durum) {
  yoneticiDurum = durum;
  const girilen = document.getElementById("yonSifre").value;
  if (girilen) yoneticiSifre = girilen;
  const alan = document.getElementById("yonListe");
  alan.innerHTML = "";
  if (!yoneticiSifre) return yoneticiMesaji("Yönetici şifresini girin.", true);
  try {
    const r = await fetch(WORKER_ADRES + "/api/admin/liste?durum=" + durum, { headers: { "X-Admin-Sifre": yoneticiSifre } });
    const v = await r.json().catch(() => ({}));
    if (!r.ok) { yoneticiSifre = ""; yoneticiDogrudanGoster(false); return yoneticiMesaji(r.status === 401 ? "Şifre yanlış." : (v.hata || "Liste alınamadı."), true); }
    yoneticiDogrudanGoster(true);
    const onayli = durum === "onayli";
    yoneticiMesaji(v.ustalar.length
      ? v.ustalar.length + (onayli ? " usta/servis yayında." : " öneri onay bekliyor.")
      : (onayli ? "Yayında usta/servis yok." : "Onay bekleyen öneri yok."), false);
    v.ustalar.forEach(u => {
      const satir = document.createElement("div");
      satir.className = "usta-kart";
      const ust = document.createElement("div"); ust.className = "usta-ust";
      const ad = document.createElement("strong"); ad.textContent = u.ad;
      ust.appendChild(ad); ust.appendChild(etiketOlustur(u.tur === "servis" ? "Servis" : "Usta", u.tur === "servis" ? "mavi" : "gri"));
      satir.appendChild(ust);
      const bilgi = document.createElement("div"); bilgi.className = "usta-neden";
      bilgi.textContent = u.tel + " · " + u.araclar.map(aracTuruAdi).join(", ") + " · " + (u.markalar.length ? u.markalar.join(", ") : "Tüm markalar") + " · " + u.uzmanlik.map(uzmanlikAdi).join(", ");
      satir.appendChild(bilgi);
      const b = document.createElement("div"); b.className = "buton-ikili";
      if (onayli) {
        const sil = document.createElement("button"); sil.type = "button"; sil.className = "btn-kayit"; sil.textContent = "Sil / yayından kaldır";
        sil.onclick = () => { if (confirm("\"" + u.ad + "\" kalıcı olarak silinsin mi?")) oneriKarari(u.id, "sil"); };
        b.appendChild(sil);
      } else {
        const on = document.createElement("button"); on.type = "button"; on.className = "btn-ara"; on.textContent = "Onayla";
        on.onclick = () => oneriKarari(u.id, "onayla");
        const red = document.createElement("button"); red.type = "button"; red.className = "btn-ikincil"; red.textContent = "Reddet";
        red.onclick = () => oneriKarari(u.id, "reddet");
        b.appendChild(on); b.appendChild(red);
      }
      satir.appendChild(b);
      alan.appendChild(satir);
    });
  } catch (e) { yoneticiMesaji("Sunucuya ulaşılamadı.", true); }
}

function yoneticiDogrudanGoster(goster) {
  const k = document.getElementById("ustaDogrudanKutu");
  if (k) k.classList.toggle("gizli", !goster);
  if (!goster) { const c = document.getElementById("ustaDogrudan"); if (c) c.checked = false; }
}

async function oneriKarari(id, karar) {
  try {
    const r = await fetch(WORKER_ADRES + "/api/admin/karar", { method: "POST", headers: { "Content-Type": "application/json", "X-Admin-Sifre": yoneticiSifre }, body: JSON.stringify({ id, karar }) });
    if (!r.ok) return yoneticiMesaji("İşlem yapılamadı.", true);
    await sunucuyuYukle();
    await yoneticiListele(yoneticiDurum);
  } catch (e) { yoneticiMesaji("Sunucuya ulaşılamadı.", true); }
}

function ustaSil(id) {
  ozelUstalariKaydet(ozelUstalar().filter(u => u.id !== id));
  kayitListesiniCiz();
}

function ornekGizleDegistir() {
  const yeni = !ornekGizliMi();
  ornekGizliBellek = yeni;
  depoYaz(ORNEK_GIZLI_ANAHTAR, yeni ? "evet" : "hayir");
  kayitListesiniCiz();
}

function kayitListesiniCiz() {
  const alan = document.getElementById("ustaKayitListesi");
  if (!alan) return;
  alan.innerHTML = "";
  const liste = ozelUstalar();
  if (!liste.length) {
    const b = document.createElement("div");
    b.className = "bos";
    b.textContent = "Henüz kendi kaydınız yok.";
    alan.appendChild(b);
  }
  liste.forEach(u => {
    const satir = document.createElement("div");
    satir.className = "kayit-satir";
    const bilgi = document.createElement("div");
    const ad = document.createElement("strong"); ad.textContent = u.ad;
    const alt = document.createElement("div"); alt.className = "kayit-alt";
    alt.textContent = u.tel + " · " + u.araclar.map(aracTuruAdi).join(", ") + " · " + (u.markalar.length ? u.markalar.join(", ") : "Tüm markalar");
    bilgi.appendChild(ad); bilgi.appendChild(alt);
    const sil = document.createElement("button");
    sil.type = "button"; sil.className = "btn-ikincil kucuk"; sil.textContent = "Sil";
    sil.onclick = () => ustaSil(u.id);
    satir.appendChild(bilgi); satir.appendChild(sil);
    alan.appendChild(satir);
  });
  const d = document.getElementById("ornekGizleBtn");
  if (d && DEMO_MODU) d.classList.remove("gizli");
  if (d) d.textContent = ornekGizliMi() ? "Örnek kayıtları göster" : "Örnek kayıtları gizle";
}
