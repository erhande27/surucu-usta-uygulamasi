/* ============================================================
   OBD MODÜLÜ
   1) Kod yorumlama: sözlükte olmayan P/B/C/U kodları için yapıya göre (SAE J2012) genel yorum,
      ağır vasıta için J1939 SPN/FMI yorumu.
   2) Adaptör okuma (yalnızca OKUMA): ELM327 uyumlu Bluetooth LE adaptörden Web Bluetooth ile
      kayıtlı/bekleyen/kalıcı arıza kodları, birkaç canlı veri ve VIN okunur. Kod silme/sıfırlama YOKTUR.
   Gerekir: ortak.js
   ============================================================ */

/* ---------- 1) KOD YORUMLAMA ---------- */
const OBD_P_ALT_SISTEM = [
  [0x0000, 0x00FF, "yakıt/hava ölçümü ve yardımcı emisyon kontrolleri"],
  [0x0100, 0x01FF, "yakıt ve hava ölçümü (sensör devreleri)"],
  [0x0200, 0x02FF, "yakıt ve hava ölçümü (enjektör devreleri)"],
  [0x0300, 0x03FF, "ateşleme sistemi veya ateşleme kaçırma"],
  [0x0400, 0x04FF, "yardımcı emisyon kontrolleri (EGR, EVAP, katalitik konvertör, ikincil hava)"],
  [0x0500, 0x05FF, "hız kontrolü, rölanti kontrolü ve yardımcı girişler"],
  [0x0600, 0x06FF, "bilgisayar (ECU) ve çıkış devreleri"],
  [0x0700, 0x08FF, "şanzıman"],
  [0x0900, 0x09FF, "şanzıman (debriyaj/aktüatör)"],
  [0x0A00, 0x0AFF, "hibrit / elektrikli tahrik sistemi"]
];

function obdKodYapisi(kod) {
  const m = /^([PBCU])([0-3])([0-9A-F]{3})$/.exec(String(kod).toUpperCase());
  if (!m) return null;
  return { sistem: m[1], hane: Number(m[2]), kalan: m[3] };
}

/* Sözlükte bulunmayan kod için yapıya dayalı güvenilir genel yorum. Anlamı bilinmeyen alt kodu uydurmaz. */
function obdGenelYorum(kod) {
  kod = String(kod).toUpperCase();
  const y = obdKodYapisi(kod);
  if (!y) return null;
  const { sistem, hane } = y;
  const ad = { P: "Motor/şanzıman (güç aktarma)", B: "Gövde (airbag, klima, aydınlatma, kilit)", C: "Şasi (ABS, fren, direksiyon, süspansiyon)", U: "İletişim ağı (CAN, modüller arası hat)" }[sistem];
  let metin = ad + " kodu";
  if (sistem === "P") {
    const deger = parseInt(kod.slice(1), 16);
    if (hane === 0) {
      const aralik = OBD_P_ALT_SISTEM.find(a => deger >= a[0] && deger <= a[1]);
      metin += " (standart/genel)" + (aralik ? ", alan: " + aralik[2] : "");
      const sil = /^P030([1-9A-C])$/.exec(kod);
      if (sil) metin += ". Silindir " + parseInt(sil[1], 16) + " ateşleme kaçırması: buji, bobin, enjektör veya sıkıştırma kontrolü";
    } else if (hane === 2) {
      metin += " (standart/genel, genişletilmiş alan: yakıt/hava ölçümü, emisyon ve dizel sistemleri gibi çeşitli alt sistemler)";
    } else {
      metin += " (üreticiye özel)";
    }
  } else if (hane === 0) {
    metin += " (standart/genel)";
  } else if (hane === 3) {
    metin += " (ayrılmış/üreticiye özel)";
  } else {
    metin += " (üreticiye özel)";
  }
  const uretici = (sistem === "P" ? hane === 1 || hane === 3 : hane !== 0);
  metin += uretici
    ? ". Anlamı markaya göre değişir; markanın tanı cihazı veya servis verisi olmadan kesin yorum yapılamaz."
    : ". Bu kodun tam adı sözlükte yok; yukarıdaki alan arıza aramasının başlangıç noktasıdır. Canlı veri ve ilgili devre ölçümüyle doğrulanmalıdır.";
  return metin;
}

/* J1939 (kamyon/çekici/otobüs): SPN = parametre, FMI = hata türü */
const J1939_FMI = {
  0: "Değer çok yüksek (kritik)", 1: "Değer çok düşük (kritik)", 2: "Veri hatalı / aralıklı / uyumsuz",
  3: "Gerilim yüksek veya devre +'ya kısa", 4: "Gerilim düşük veya devre şaseye kısa", 5: "Akım düşük veya açık devre",
  6: "Akım yüksek veya şaseye kısa", 7: "Mekanik sistem yanıt vermiyor/ayar dışı", 8: "Anormal frekans/darbe genişliği",
  9: "Anormal güncelleme hızı", 10: "Anormal değişim hızı", 11: "Kök neden bilinmiyor",
  12: "Arızalı cihaz veya bileşen", 13: "Ayar/kalibrasyon dışı", 14: "Özel talimat", 15: "Değer yüksek (hafif)",
  16: "Değer yüksek (orta)", 17: "Değer düşük (hafif)", 18: "Değer düşük (orta)", 19: "Ağ veri hatası", 20: "Veri sürüklenmesi yüksek",
  21: "Veri sürüklenmesi düşük", 31: "Koşul mevcut"
};
const J1939_SPN = {
  84: "Taşıt hızı (tekerlek tabanlı)", 91: "Gaz pedalı konumu", 94: "Yakıt besleme basıncı", 100: "Motor yağ basıncı",
  102: "Turbo/emme manifoldu basıncı", 105: "Emme manifoldu sıcaklığı", 110: "Motor soğutma suyu sıcaklığı", 157: "Yakıt rayı basıncı",
  168: "Akü / sistem voltajı", 171: "Ortam hava sıcaklığı", 174: "Yakıt sıcaklığı", 190: "Motor devri",
  1761: "AdBlue (DEF) tankı seviyesi", 3216: "NOx sensörü 1 (SCR girişi)", 3226: "NOx sensörü 2 (SCR çıkışı)",
  3251: "DPF fark basıncı", 3719: "DPF is (kurum) yükü", 5246: "SCR/AdBlue performans kısıtlaması (güç sınırlama)"
};

function j1939Yorum(spn, fmi) {
  const sp = J1939_SPN[spn];
  const fm = J1939_FMI[fmi];
  let m = "SPN " + spn + " / FMI " + fmi + ": ";
  m += sp ? sp : "bu SPN sözlükte yok (üretici/parametre tablosundan bakılmalı)";
  m += fm ? " — " + fm : " — bilinmeyen FMI";
  if ([3226, 3216, 1761, 5246].includes(spn)) m += ". AdBlue/SCR hattı: uzun süre ihmal edilirse araç güç sınırlamasına girebilir.";
  if ([3251, 3719].includes(spn)) m += ". DPF hattı: tıkanma/rejenerasyon durumu kontrol edilmeli.";
  if ([100].includes(spn) && [1, 17, 18].includes(fmi)) m += ". Yağ basıncı düşük: motoru durdurun.";
  return m;
}

function j1939KodlariBul(metin) {
  const sonuc = [];
  const re = /SPN\s*[:=]?\s*(\d{1,6})\s*[-\/,;\s]*\s*FMI\s*[:=]?\s*(\d{1,2})/gi;
  let m;
  while ((m = re.exec(String(metin))) !== null) sonuc.push({ spn: Number(m[1]), fmi: Number(m[2]) });
  const seen = new Set();
  return sonuc.filter(x => { const k = x.spn + "/" + x.fmi; if (seen.has(k)) return false; seen.add(k); return true; });
}

/* ---------- 2) OKUMA: ELM327 ayrıştırıcıları (saf fonksiyonlar, test edilebilir) ---------- */
function elmSatirlar(ham) {
  return String(ham).replace(/\r/g, "\n").split("\n")
    .map(s => s.replace(/>/g, "").trim().toUpperCase())
    .filter(s => s && !/^(SEARCHING|BUS INIT|STOPPED|OK$|ATZ|AT[A-Z0-9 ]*$)/.test(s) && s !== "...")
    .map(s => s.replace(/^[0-9A-F]:\s*/, ""))        // çok çerçeveli "0: ..." ön eki
    .filter(s => !/^[0-9A-F]{3}$/.test(s));            // uzunluk satırı (ör. "014")
}
function elmBaytlar(ham) {
  return elmSatirlar(ham).map(s => s.replace(/[^0-9A-F]/g, "").match(/.{2}/g) || []);
}
function dtcMetni(b1, b2) {
  const tur = ["P", "C", "B", "U"][(b1 >> 6) & 3];
  return tur + ((b1 >> 4) & 3) + (b1 & 15).toString(16).toUpperCase() + ((b2 >> 4) & 15).toString(16).toUpperCase() + (b2 & 15).toString(16).toUpperCase();
}
/* servis: "43" (kayıtlı), "47" (bekleyen), "4A" (kalıcı). can: CAN protokolünde ilk bayt kod sayısıdır. */
function elmKodlariCozumle(ham, servis, can) {
  const kodlar = [];
  elmBaytlar(ham).forEach(satir => {
    const i = satir.indexOf(servis);
    if (i === -1) return;
    let b = satir.slice(i + 1).map(x => parseInt(x, 16));
    if (can) b = b.slice(1);
    for (let k = 0; k + 1 < b.length; k += 2) {
      if (b[k] === 0 && b[k + 1] === 0) continue;
      kodlar.push(dtcMetni(b[k], b[k + 1]));
    }
  });
  return [...new Set(kodlar)];
}
function elmVinCozumle(ham) {
  let ascii = "";
  elmBaytlar(ham).forEach(satir => {
    let b = satir.slice();
    for (let i = 0; i + 2 < b.length; i++) { if (b[i] === "49" && b[i + 1] === "02") { b.splice(i, 3); i--; } }
    b.forEach(x => { const c = parseInt(x, 16); if (c >= 48 && c <= 90) ascii += String.fromCharCode(c); });
  });
  const m = /[A-HJ-NPR-Z0-9]{17}/.exec(ascii);
  return m ? m[0] : "";
}

const ELM_PIDLER = [
  { pid: "010C", ad: "Motor devri", birim: "dev/dk", f: b => ((b[0] * 256) + b[1]) / 4 },
  { pid: "010D", ad: "Hız", birim: "km/sa", f: b => b[0] },
  { pid: "0105", ad: "Soğutma suyu sıcaklığı", birim: "°C", f: b => b[0] - 40 },
  { pid: "0104", ad: "Motor yükü", birim: "%", f: b => Math.round(b[0] * 100 / 255) },
  { pid: "010F", ad: "Emme havası sıcaklığı", birim: "°C", f: b => b[0] - 40 },
  { pid: "0111", ad: "Gaz kelebeği konumu", birim: "%", f: b => Math.round(b[0] * 100 / 255) },
  { pid: "012F", ad: "Yakıt seviyesi", birim: "%", f: b => Math.round(b[0] * 100 / 255) },
  { pid: "0142", ad: "Kontrol modülü voltajı", birim: "V", f: b => ((b[0] * 256) + b[1]) / 1000 },
  { pid: "015C", ad: "Yağ sıcaklığı", birim: "°C", f: b => b[0] - 40 }
];
function elmPidCozumle(ham, tanim) {
  const kod = "41" + tanim.pid.slice(2);
  for (const satir of elmBaytlar(ham)) {
    const i = satir.indexOf("41");
    if (i !== -1 && satir[i + 1] === tanim.pid.slice(2)) {
      const b = satir.slice(i + 2).map(x => parseInt(x, 16));
      if (!b.length) return null;
      const need = tanim.pid === "010C" || tanim.pid === "0142" ? 2 : 1;
      if (b.length < need) return null;
      const d = tanim.f(b);
      return Math.round(d * 10) / 10;
    }
  }
  return null;
}

/* ---------- 2b) OKUMA: Web Bluetooth taşıma katmanı ---------- */
const OBD_BLE_SERVISLERI = [0xFFF0, 0xFFE0, 0x18F0, "e7810a71-73ae-499d-8c15-faa9aef0c3f2"];

function obdDesteklenir() { return typeof navigator !== "undefined" && !!navigator.bluetooth; }

/* ---------- J1939 (kamyon / çekici / otobüs): DM1 = aktif arıza mesajı ---------- */
/* ELM327 ATDM1 çıktısı satırları: "18FECA00 04 FF 9A 0C 04 01 FF FF" (başlıklı) veya yalnızca veri baytları.
   Veri: bayt0-1 lamba durumu, sonrası 4'er baytlık DTC: SPN(19 bit) + FMI(5 bit) + oluşma sayısı. */
function j1939Dm1Cozumle(ham) {
  const dtcler = [];
  const lamba = { mil: false, kirmizi: false, sari: false, koruma: false };
  let dm1Goruldu = false;
  String(ham).replace(/\r/g, "\n").split("\n").forEach(satir => {
    let t = satir.replace(/>/g, "").trim().toUpperCase();
    if (!t || /^(OK|SEARCHING|BUS INIT|STOPPED|NO DATA|\?|ELM|AT)/.test(t)) return;
    let parcalar = t.split(/\s+/).filter(Boolean);
    if (parcalar[0] && parcalar[0].length >= 6 && /^[0-9A-F]+$/.test(parcalar[0]) && parcalar[0].length !== 2) {
      if (!/FECA/.test(parcalar[0])) return;               // yalnızca DM1 (PGN FECA)
      parcalar = parcalar.slice(1);
    }
    const b = parcalar.filter(x => /^[0-9A-F]{2}$/.test(x)).map(x => parseInt(x, 16));
    if (b.length < 2) return;
    dm1Goruldu = true;
    const l = b[0];
    if (((l >> 6) & 3) === 1) lamba.mil = true;
    if (((l >> 4) & 3) === 1) lamba.kirmizi = true;
    if (((l >> 2) & 3) === 1) lamba.sari = true;
    if ((l & 3) === 1) lamba.koruma = true;
    for (let i = 2; i + 3 < b.length; i += 4) {
      const spn = b[i] | (b[i + 1] << 8) | (((b[i + 2] >> 5) & 7) << 16);
      const fmi = b[i + 2] & 31;
      const sayi = b[i + 3] & 127;
      if (b[i] === 255 && b[i + 1] === 255 && b[i + 2] === 255 && b[i + 3] === 255) continue;   // dolgu
      if (spn === 0 && fmi === 0) continue;
      if (spn >= 0x7FFFF) continue;                                  // "kullanılamaz" değeri
      if (!dtcler.some(x => x.spn === spn && x.fmi === fmi)) dtcler.push({ spn, fmi, sayi });
    }
  });
  return { dtcler, lamba, goruldu: dm1Goruldu };
}

class ElmBaglanti {
  constructor() { this.tampon = ""; this.bekleyen = null; this.yaz = null; this.cihaz = null; this.noWR = false; }
  async baglan() {
    this.cihaz = await navigator.bluetooth.requestDevice({ acceptAllDevices: true, optionalServices: OBD_BLE_SERVISLERI });
    const sunucu = await this.cihaz.gatt.connect();
    let yaz = null, oku = null;
    const servisler = await sunucu.getPrimaryServices();
    for (const sv of servisler) {
      const ozellikler = await sv.getCharacteristics();
      for (const c of ozellikler) {
        if (!oku && (c.properties.notify || c.properties.indicate)) oku = c;
        if (!yaz && (c.properties.write || c.properties.writeWithoutResponse)) yaz = c;
      }
      if (yaz && oku) break;
    }
    if (!yaz || !oku) throw new Error("Bu cihaz ELM327 tipi Bluetooth LE adaptör gibi görünmüyor.");
    this.yaz = yaz;
    this.noWR = !yaz.properties.write && yaz.properties.writeWithoutResponse;
    await oku.startNotifications();
    oku.addEventListener("characteristicvaluechanged", (e) => {
      this.tampon += new TextDecoder().decode(e.target.value);
      if (this.tampon.includes(">") && this.bekleyen) { const r = this.bekleyen; this.bekleyen = null; const t = this.tampon; this.tampon = ""; r(t); }
    });
  }
  gonder(komut, zamanAsimi) {
    return new Promise(async (coz, red) => {
      this.tampon = "";
      const sure = setTimeout(() => { this.bekleyen = null; red(new Error("Adaptör yanıt vermedi (" + komut + ")")); }, zamanAsimi || 6000);
      this.bekleyen = (t) => { clearTimeout(sure); coz(t); };
      try {
        const veri = new TextEncoder().encode(komut + "\r");
        for (let i = 0; i < veri.length; i += 20) {
          const parca = veri.slice(i, i + 20);
          if (this.noWR) await this.yaz.writeValueWithoutResponse(parca); else await this.yaz.writeValue(parca);
        }
      } catch (e) { clearTimeout(sure); this.bekleyen = null; red(e); }
    });
  }
  /* İzleme komutu (ATDM1 gibi): ms boyunca dinler, sonra herhangi bir karakterle durdurur ve çıktıyı döndürür. */
  dinle(komut, ms) {
    return new Promise(async (coz, red) => {
      this.tampon = "";
      try {
        await this._yaz(komut + "\r");
        setTimeout(async () => {
          try {
            this.bekleyen = (t) => coz(t);
            await this._yaz("\r");
            setTimeout(() => { if (this.bekleyen) { this.bekleyen = null; coz(this.tampon); } }, 3000);
          } catch (e) { red(e); }
        }, ms);
      } catch (e) { red(e); }
    });
  }
  async _yaz(metin) {
    const veri = new TextEncoder().encode(metin);
    for (let i = 0; i < veri.length; i += 20) {
      const parca = veri.slice(i, i + 20);
      if (this.noWR) await this.yaz.writeValueWithoutResponse(parca); else await this.yaz.writeValue(parca);
    }
  }
  kapat() { try { if (this.cihaz && this.cihaz.gatt.connected) this.cihaz.gatt.disconnect(); } catch (e) { /* yoksay */ } }
}

/* Ağır vasıta (J1939) okuma senaryosu: yalnızca aktif arıza mesajı (DM1) dinlenir. */
async function obdOkuAgir(durum) {
  const bag = new ElmBaglanti();
  const sonuc = { kodlar: [], bekleyen: [], kalici: [], canli: [], vin: "", protokol: "J1939", j1939: [], lamba: null };
  try {
    durum("Adaptör seçiliyor…");
    await bag.baglan();
    durum("Adaptör J1939 için hazırlanıyor…");
    await bag.gonder("ATZ", 4000).catch(() => {});
    for (const k of ["ATE0", "ATL0", "ATS0", "ATH1", "ATSPA"]) await bag.gonder(k, 3000);
    durum("Aktif arıza mesajları dinleniyor (kontak açık, motor çalışır veya kontak ON)…");
    const ham = await bag.dinle("ATDM1", 5000);
    const r = j1939Dm1Cozumle(ham);
    if (!r.goruldu) throw new Error("J1939 arıza mesajı alınmadı. Adaptör J1939 ve 24 V desteklemiyor olabilir; kablo/soketi ve kontağı kontrol edin.");
    sonuc.j1939 = r.dtcler;
    sonuc.lamba = r.lamba;
    return sonuc;
  } finally { bag.kapat(); }
}

/* Okuma senaryosu. durum(metin) ilerleme bildirir. Yalnızca 01/03/07/09/0A servisleri kullanılır; kod silme (04) gönderilmez. */
async function obdOku(durum) {
  const bag = new ElmBaglanti();
  const sonuc = { kodlar: [], bekleyen: [], kalici: [], canli: [], vin: "", protokol: "" };
  try {
    durum("Adaptör seçiliyor…");
    await bag.baglan();
    durum("Adaptör hazırlanıyor…");
    await bag.gonder("ATZ", 4000).catch(() => {});
    for (const k of ["ATE0", "ATL0", "ATS0", "ATH0", "ATSP0"]) await bag.gonder(k, 3000);
    durum("Araç protokolü aranıyor (kontak açık olmalı)…");
    const pid0 = await bag.gonder("0100", 15000);
    if (/UNABLE TO CONNECT|CAN ERROR|BUS ERROR|NO DATA/i.test(pid0) && !pid0.replace(/\s/g, "").includes("4100")) {
      throw new Error("Araçla bağlantı kurulamadı. Kontağı açın, adaptörü OBD soketine tam takın. (Ağır vasıta ve motosiklet bu aşamada desteklenmiyor.)");
    }
    const dp = await bag.gonder("ATDPN", 3000);
    const protoSatir = elmSatirlar(dp)[0] || "";
    sonuc.protokol = protoSatir;
    const can = /^A?[6-9BC]/.test(protoSatir);
    durum("Arıza kodları okunuyor…");
    sonuc.kodlar = elmKodlariCozumle(await bag.gonder("03", 8000).catch(() => ""), "43", can);
    sonuc.bekleyen = elmKodlariCozumle(await bag.gonder("07", 8000).catch(() => ""), "47", can);
    sonuc.kalici = elmKodlariCozumle(await bag.gonder("0A", 8000).catch(() => ""), "4A", can);
    durum("Canlı veriler okunuyor…");
    for (const t of ELM_PIDLER) {
      const h = await bag.gonder(t.pid, 3000).catch(() => "");
      const d = elmPidCozumle(h, t);
      if (d !== null && !isNaN(d)) sonuc.canli.push({ ad: t.ad, deger: d, birim: t.birim });
    }
    sonuc.vin = elmVinCozumle(await bag.gonder("0902", 6000).catch(() => ""));
    return sonuc;
  } finally { bag.kapat(); }
}

function obdSonucMetni(s) {
  const p = [];
  if (s.j1939 && s.j1939.length) p.push("Aktif J1939 arızaları (DM1): " + s.j1939.map(x => "SPN " + x.spn + " FMI " + x.fmi + " (" + x.sayi + " kez)").join("; "));
  if (s.j1939 && !s.j1939.length && s.protokol === "J1939") p.push("J1939 DM1: aktif arıza bildirilmedi");
  if (s.lamba) { const l = []; if (s.lamba.kirmizi) l.push("KIRMIZI STOP lambası"); if (s.lamba.sari) l.push("sarı uyarı lambası"); if (s.lamba.mil) l.push("MIL (arıza) lambası"); if (s.lamba.koruma) l.push("koruma lambası"); p.push("Araç lambaları (araçtan okundu): " + (l.join(", ") || "yanan lamba yok")); }
  if (s.kodlar.length) p.push("Kayıtlı arıza kodları: " + s.kodlar.join(", "));
  if (s.bekleyen.length) p.push("Bekleyen kodlar: " + s.bekleyen.join(", "));
  if (s.kalici.length) p.push("Kalıcı kodlar: " + s.kalici.join(", "));
  if (s.canli.length) p.push("Canlı veri: " + s.canli.map(x => x.ad + " " + x.deger + " " + x.birim).join("; "));
  return p.join("\n");
}
