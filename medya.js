/* ============================================================
   CANLI GÖZLEM: KAMERA (gösterge ışıkları, motor bölmesi, sızıntı) ve MİKROFON (motor/arıza sesi)
   - Fotoğraflar tarayıcıda küçültülüp JPEG yapılır (en çok 4 adet, uzun kenar 1024 px)
   - Ses kaydı en çok 20 sn; gürültü bastırma KAPALI alınır (aksi halde motor sesi filtrelenir)
     ve 16 kHz mono WAV'a çevrilerek gönderilir
   - Hiçbir şey cihazda kalıcı saklanmaz; "Değerlendir" ile yapay zeka servisine gönderilir
   Gerekir: ortak.js
   ============================================================ */

const MEDYA_ENCOK_FOTO = 4;
const MEDYA_ENCOK_SES_SN = 20;
const MEDYA_FOTO_UZUN_KENAR = 1024;

const medya = {
  fotolar: [],            // [{ veri: base64 (JPEG), onizleme: dataURL }]
  ses: null,              // { veri: base64 (WAV), sure: sn, url: objectURL }
  kameraAkisi: null,
  mikrofonAkisi: null,
  kaydedici: null,
  parcalar: [],
  sesBaglami: null,
  analizci: null,
  cizimId: 0,
  sayacId: 0,
  baslangic: 0
};

const $m = (id) => document.getElementById(id);

function medyaMesaji(metin, hata) {
  const m = $m("medyaMesaj");
  if (!m) return;
  m.textContent = metin || "";
  m.className = "form-mesaj" + (metin ? (hata ? " hata" : " tamam") : "");
}

/* ---------------- Fotoğraf ---------------- */
async function kameraAc() {
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    medyaMesaji("Bu tarayıcı kamerayı desteklemiyor. “Dosyadan seç” ile fotoğraf ekleyebilirsiniz.", true);
    return;
  }
  try {
    medya.kameraAkisi = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: "environment" } }, audio: false });
    const v = $m("kameraVideo");
    v.srcObject = medya.kameraAkisi;
    await v.play().catch(() => {});
    $m("kameraAlan").classList.remove("gizli");
    $m("medyaKameraAc").classList.add("gizli");
    medyaMesaji("", false);
  } catch (e) {
    medyaMesaji("Kamera açılamadı (izin verilmemiş veya kamera yok). “Dosyadan seç” ile fotoğraf ekleyebilirsiniz.", true);
  }
}

function kameraKapat() {
  if (medya.kameraAkisi) { medya.kameraAkisi.getTracks().forEach(t => t.stop()); medya.kameraAkisi = null; }
  const v = $m("kameraVideo");
  if (v) v.srcObject = null;
  const alan = $m("kameraAlan"); if (alan) alan.classList.add("gizli");
  const ac = $m("medyaKameraAc"); if (ac) ac.classList.remove("gizli");
}

function canvastanFoto(kaynak, genislik, yukseklik) {
  const oran = Math.min(1, MEDYA_FOTO_UZUN_KENAR / Math.max(genislik, yukseklik));
  const c = document.createElement("canvas");
  c.width = Math.round(genislik * oran);
  c.height = Math.round(yukseklik * oran);
  c.getContext("2d").drawImage(kaynak, 0, 0, c.width, c.height);
  const url = c.toDataURL("image/jpeg", 0.8);
  return { veri: url.split(",")[1], onizleme: url };
}

function fotografCek() {
  const v = $m("kameraVideo");
  if (!v || !v.videoWidth) { medyaMesaji("Kamera henüz hazır değil, bir saniye bekleyin.", true); return; }
  if (medya.fotolar.length >= MEDYA_ENCOK_FOTO) { medyaMesaji("En fazla " + MEDYA_ENCOK_FOTO + " fotoğraf eklenebilir.", true); return; }
  medya.fotolar.push(canvastanFoto(v, v.videoWidth, v.videoHeight));
  medyaMesaji("", false);
  fotolariCiz();
}

function dosyadanFotoEkle(dosyalar) {
  Array.from(dosyalar || []).forEach(d => {
    if (medya.fotolar.length >= MEDYA_ENCOK_FOTO) { medyaMesaji("En fazla " + MEDYA_ENCOK_FOTO + " fotoğraf eklenebilir.", true); return; }
    if (!/^image\//.test(d.type)) return;
    const url = URL.createObjectURL(d);
    const img = new Image();
    img.onload = () => {
      medya.fotolar.push(canvastanFoto(img, img.naturalWidth, img.naturalHeight));
      URL.revokeObjectURL(url);
      fotolariCiz();
    };
    img.onerror = () => { URL.revokeObjectURL(url); medyaMesaji("Bu görsel okunamadı.", true); };
    img.src = url;
  });
}

function fotoSil(i) { medya.fotolar.splice(i, 1); fotolariCiz(); }

function fotolariCiz() {
  const liste = $m("fotoListe");
  if (!liste) return;
  liste.innerHTML = "";
  medya.fotolar.forEach((f, i) => {
    const kutu = document.createElement("div");
    kutu.className = "foto-kutu";
    const img = document.createElement("img");
    img.src = f.onizleme; img.alt = "Eklenen fotoğraf " + (i + 1);
    const sil = document.createElement("button");
    sil.type = "button"; sil.className = "foto-sil"; sil.setAttribute("aria-label", "Fotoğrafı kaldır"); sil.textContent = "×";
    sil.onclick = () => fotoSil(i);
    kutu.appendChild(img); kutu.appendChild(sil);
    liste.appendChild(kutu);
  });
}

/* ---------------- Ses ---------------- */
function baytlariBase64(bayt) {
  let s = "";
  const adim = 0x8000;
  for (let i = 0; i < bayt.length; i += adim) s += String.fromCharCode.apply(null, bayt.subarray(i, i + adim));
  return btoa(s);
}

function wavYap(ornekler, ornekHizi) {
  const tampon = new ArrayBuffer(44 + ornekler.length * 2);
  const v = new DataView(tampon);
  const yaz = (o, s) => { for (let i = 0; i < s.length; i++) v.setUint8(o + i, s.charCodeAt(i)); };
  yaz(0, "RIFF"); v.setUint32(4, 36 + ornekler.length * 2, true); yaz(8, "WAVE");
  yaz(12, "fmt "); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
  v.setUint32(24, ornekHizi, true); v.setUint32(28, ornekHizi * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true);
  yaz(36, "data"); v.setUint32(40, ornekler.length * 2, true);
  for (let i = 0; i < ornekler.length; i++) {
    const x = Math.max(-1, Math.min(1, ornekler[i]));
    v.setInt16(44 + i * 2, x < 0 ? x * 0x8000 : x * 0x7fff, true);
  }
  return new Uint8Array(tampon);
}

async function sesiWavaCevir(arrayBuffer) {
  const AC = window.AudioContext || window.webkitAudioContext;
  const ctx = new AC();
  try {
    const cozulmus = await new Promise((coz, red) => {
      const p = ctx.decodeAudioData(arrayBuffer, coz, red);
      if (p && p.then) p.then(coz, red);
    });
    const HEDEF = 16000;
    const uzunluk = Math.max(1, Math.ceil(cozulmus.duration * HEDEF));
    const cevrim = new OfflineAudioContext(1, uzunluk, HEDEF);   // çok kanallı kaynak otomatik tek kanala karıştırılır
    const kaynak = cevrim.createBufferSource();
    kaynak.buffer = cozulmus;
    kaynak.connect(cevrim.destination);
    kaynak.start();
    const sonuc = await cevrim.startRendering();
    const veri = sonuc.getChannelData(0);
    const sn = Math.min(cozulmus.duration, MEDYA_ENCOK_SES_SN);
    const kes = veri.subarray(0, Math.floor(sn * HEDEF));
    return { bayt: wavYap(kes, HEDEF), sure: sn };
  } finally {
    if (ctx.close) ctx.close().catch(() => {});
  }
}

async function sesiKaydet(blob) {
  try {
    const { bayt, sure } = await sesiWavaCevir(await blob.arrayBuffer());
    if (medya.ses && medya.ses.url) URL.revokeObjectURL(medya.ses.url);
    const url = URL.createObjectURL(new Blob([bayt], { type: "audio/wav" }));
    medya.ses = { veri: baytlariBase64(bayt), sure: Math.round(sure), url };
    const a = $m("sesOnizleme");
    a.src = url;
    $m("sesSonuc").classList.remove("gizli");
    medyaMesaji("Ses kaydı hazır (" + medya.ses.sure + " sn). Dinleyip silebilirsiniz.", false);
  } catch (e) {
    medyaMesaji("Ses işlenemedi. Başka bir kayıt veya dosya deneyin.", true);
  }
}

async function kayitBaslat() {
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || typeof MediaRecorder === "undefined") {
    medyaMesaji("Bu tarayıcı ses kaydını desteklemiyor. “Ses dosyası seç” ile ekleyebilirsiniz.", true);
    return;
  }
  try {
    medya.mikrofonAkisi = await navigator.mediaDevices.getUserMedia({
      audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false }
    });
  } catch (e) {
    medyaMesaji("Mikrofon açılamadı (izin verilmemiş olabilir). “Ses dosyası seç” ile ekleyebilirsiniz.", true);
    return;
  }
  medya.parcalar = [];
  medya.kaydedici = new MediaRecorder(medya.mikrofonAkisi);
  medya.kaydedici.ondataavailable = (e) => { if (e.data && e.data.size) medya.parcalar.push(e.data); };
  medya.kaydedici.onstop = async () => {
    const tur = medya.kaydedici.mimeType || "audio/webm";
    mikrofonuBirak();
    if (medya.parcalar.length) await sesiKaydet(new Blob(medya.parcalar, { type: tur }));
  };
  medya.kaydedici.start();

  // canlı seviye göstergesi
  const AC = window.AudioContext || window.webkitAudioContext;
  medya.sesBaglami = new AC();
  const kaynak = medya.sesBaglami.createMediaStreamSource(medya.mikrofonAkisi);
  medya.analizci = medya.sesBaglami.createAnalyser();
  medya.analizci.fftSize = 1024;
  kaynak.connect(medya.analizci);
  medya.baslangic = Date.now();
  $m("sesBaslat").classList.add("gizli");
  $m("sesDurdur").classList.remove("gizli");
  $m("sesCanvasAlan").classList.remove("gizli");
  medyaMesaji("Kayıt sürüyor… Aracı park halinde ve motoru çalışır durumda mikrofona yaklaştırın.", false);
  canliCiz();
  medya.sayacId = setInterval(() => {
    const sn = (Date.now() - medya.baslangic) / 1000;
    $m("sesSayac").textContent = sn.toFixed(0) + " / " + MEDYA_ENCOK_SES_SN + " sn";
    if (sn >= MEDYA_ENCOK_SES_SN) kayitDurdur();
  }, 250);
}

function canliCiz() {
  const c = $m("sesCanvas");
  if (!c || !medya.analizci) return;
  const g = c.getContext("2d");
  const veri = new Uint8Array(medya.analizci.fftSize);
  const ciz = () => {
    if (!medya.analizci) return;
    medya.analizci.getByteTimeDomainData(veri);
    const stil = getComputedStyle(document.documentElement);
    g.clearRect(0, 0, c.width, c.height);
    g.lineWidth = 2;
    g.strokeStyle = (stil.getPropertyValue("--vurgu") || "#ff9500").trim();
    g.beginPath();
    for (let i = 0; i < veri.length; i++) {
      const x = i / (veri.length - 1) * c.width;
      const y = veri[i] / 255 * c.height;
      if (i === 0) g.moveTo(x, y); else g.lineTo(x, y);
    }
    g.stroke();
    medya.cizimId = requestAnimationFrame(ciz);
  };
  ciz();
}

function mikrofonuBirak() {
  cancelAnimationFrame(medya.cizimId);
  clearInterval(medya.sayacId);
  if (medya.mikrofonAkisi) { medya.mikrofonAkisi.getTracks().forEach(t => t.stop()); medya.mikrofonAkisi = null; }
  if (medya.sesBaglami && medya.sesBaglami.close) medya.sesBaglami.close().catch(() => {});
  medya.sesBaglami = null; medya.analizci = null;
  const b = $m("sesBaslat"); if (b) b.classList.remove("gizli");
  const d = $m("sesDurdur"); if (d) d.classList.add("gizli");
  const a = $m("sesCanvasAlan"); if (a) a.classList.add("gizli");
}

function kayitDurdur() {
  if (medya.kaydedici && medya.kaydedici.state !== "inactive") medya.kaydedici.stop();
  else mikrofonuBirak();
}

function sesiSil() {
  if (medya.ses && medya.ses.url) URL.revokeObjectURL(medya.ses.url);
  medya.ses = null;
  const a = $m("sesOnizleme"); if (a) { a.removeAttribute("src"); a.load(); }
  const s = $m("sesSonuc"); if (s) s.classList.add("gizli");
  const sy = $m("sesSayac"); if (sy) sy.textContent = "0 / " + MEDYA_ENCOK_SES_SN + " sn";
}

async function dosyadanSesEkle(dosya) {
  if (!dosya) return;
  if (!/^audio\//.test(dosya.type) && !/^video\//.test(dosya.type)) { medyaMesaji("Lütfen bir ses dosyası seçin.", true); return; }
  medyaMesaji("Ses dosyası işleniyor…", false);
  await sesiKaydet(dosya);
}

/* ---------------- Dışarıya ---------------- */
/* Yapay zekaya gidecek paket: { parcalar:[{tur,mime,veri}], aciklama } */
function medyaPaketiHazirla() {
  const parcalar = [];
  const notlar = [];
  if (medya.fotolar.length) {
    medya.fotolar.forEach(f => parcalar.push({ tur: "gorsel", mime: "image/jpeg", veri: f.veri }));
    const konu = $m("fotoKonu") ? $m("fotoKonu").value : "";
    notlar.push(medya.fotolar.length + " fotoğraf eklendi" + (konu ? " (" + konu + ")" : "") + ".");
  }
  if (medya.ses) {
    parcalar.push({ tur: "ses", mime: "audio/wav", veri: medya.ses.veri });
    const kosul = $m("sesKosul") ? $m("sesKosul").value : "";
    notlar.push(medya.ses.sure + " sn ses kaydı eklendi" + (kosul ? " (kayıt anı: " + kosul + ")" : "") + ".");
  }
  return { parcalar, aciklama: notlar.join(" ") };
}

function medyaSifirla() {
  kameraKapat();
  if (medya.kaydedici && medya.kaydedici.state !== "inactive") { medya.kaydedici.onstop = null; medya.kaydedici.stop(); }
  mikrofonuBirak();
  medya.fotolar = [];
  fotolariCiz();
  sesiSil();
  medyaMesaji("", false);
}

function medyaBaslat() {
  if (!$m("medyaKutu")) return;
  $m("medyaKameraAc").addEventListener("click", kameraAc);
  $m("medyaFotoCek").addEventListener("click", fotografCek);
  $m("medyaKameraKapat").addEventListener("click", kameraKapat);
  $m("medyaDosya").addEventListener("change", (e) => { dosyadanFotoEkle(e.target.files); e.target.value = ""; });
  $m("sesBaslat").addEventListener("click", kayitBaslat);
  $m("sesDurdur").addEventListener("click", kayitDurdur);
  $m("sesSil").addEventListener("click", sesiSil);
  $m("sesDosya").addEventListener("change", (e) => { dosyadanSesEkle(e.target.files[0]); e.target.value = ""; });
  document.addEventListener("visibilitychange", () => { if (document.hidden) { kameraKapat(); if (medya.mikrofonAkisi) kayitDurdur(); } });
}
document.addEventListener("DOMContentLoaded", medyaBaslat);
