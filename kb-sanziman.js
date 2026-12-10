/* ============================================================
   OTOMATİK ŞANZIMAN BİLGİ TABANI
   Tipler:
     tork = Tork konvertörlü klasik otomatik (ZF, Aisin, Jatco, Hyundai-Kia A6/A8 vb.)
     dct  = Çift kavramalı (DSG/S tronic, EDC, PowerShift, DCT)
     cvt  = Sürekli değişken (CVT / Xtronic / Multitronic)
     amt  = Tek kavramalı robotik (Dualogic, Easytronic, MTA) ve ağır vasıta robotik (I-Shift, AS Tronic, TraXon, Opticruise)
     agir = Otobüs/kamyon tork konvertörlü + retarder (ZF Ecomat, Voith vb.)
   Bu içerik ön değerlendirmedir; kesin teşhis şanzıman tanı cihazı ve yağ/mekanik kontrolle konur.
   Gerekir: ortak.js
   ============================================================ */

const SANZIMAN_TIPLERI = {
  tork: { ad: "Tork konvertörlü otomatik", ipucu: "Klasik otomatik: yağ ve valf gövdesi (solenoid) sağlığı en kritik konudur." },
  dct:  { ad: "Çift kavramalı (DSG / EDC / DCT / PowerShift)", ipucu: "Kuru kavramalı tipte düşük hızda titreme ve kavrama aşınması, ıslak kavramalıda yağ ve mekatronik ünite öne çıkar." },
  cvt:  { ad: "CVT (sürekli değişken)", ipucu: "Kayış/zincir ve kasnak ile çalışır; ısınma, yağ kalitesi ve kayma en sık sorunlardır. ATF ile karıştırılmamalıdır." },
  amt:  { ad: "Robotik (tek kavramalı) / ağır vasıta robotik", ipucu: "Kavrama ve vites aktüatörleri, kalibrasyon (öğrenme) ve hava basıncı belirleyicidir." },
  agir: { ad: "Ağır vasıta tork konvertörlü + retarder", ipucu: "Yağ sıcaklığı, retarder ve hava sistemi birlikte değerlendirilir." }
};

/* t: etkilenen tipler (boş = hepsi), a: aciliyet, k: anahtar kelimeler */
const SANZIMAN_SORUNLARI = [
  {
    id: "sert_gecis", baslik: "Vites geçişlerinde vurma / sert geçiş / sarsıntı", t: [], a: "dikkat",
    k: ["vurma", "vuruyor", "sarsinti", "sarsiyor", "klonk", "klank", "tak diye", "vurdu", "vites atarken", "sert geciyor", "sert vites", "sert vuruyor", "tokluyor"],
    n: ["Şanzıman yağı seviyesi düşük, yaşlanmış veya yanmış",
        "Solenoid/valf gövdesi (mekatronik) sorunu veya hidrolik basınç düşüklüğü",
        "Adaptasyon (öğrenme) değerlerinin sıfırlanması: akü değişimi veya modül sıfırlamasından sonra sık görülür",
        "Motor veya şanzıman takozlarının yıpranması"],
    y: ["Yağ seviyesi ve rengini üreticinin belirttiği sıcaklık/prosedürle kontrol ettirin (yağ yanık kokuyor ya da koyuysa ertelemeyin)",
        "Şanzıman kontrol ünitesi (TCM) arıza kayıtlarını okutun",
        "Akü değişimi sonrası başladıysa adaptasyon/öğrenme prosedürünü tanı cihazıyla yaptırın",
        "Yağ ve filtre değişimi kararını yağın durumuna göre verin (“ömür boyu” yağ ifadesi her zaman uzun ömür demek değildir)"]
  },
  {
    id: "titreme", baslik: "Kalkışta titreme / çekişte kırılma (shudder)", t: ["dct", "tork", "cvt", "amt"], a: "dikkat",
    k: ["titreme", "titriyor", "shudder", "kalkista", "kalkis", "kirilma", "kirilir", "kasiyor", "kasılıyor", "cirpiniyor", "dalgalaniyor", "tirtil", "yavas hizda"],
    n: ["Çift kavramalı (özellikle kuru tip) araçta kavrama balatası aşınması, ısınması veya kalibrasyon kayması",
        "Tork konvertörlü araçta konvertör kilitleme (TCC) kavramasının kayması veya yağın bozulması",
        "CVT'de kayış/zincir-kasnak yüzeyi aşınması ya da yağ kalitesi",
        "Motor tarafı (bobin, buji, takoz) titreşim yaratıyor olabilir"],
    y: ["Titremenin hangi hızda ve motor/devirde olduğunu not edin (kalkış, 40-60 km/s arası, kilitleme anı)",
        "Tanı cihazıyla kavrama ve kilitleme (TCC) verilerini ve arıza kayıtlarını okutun",
        "Yağ ve filtre durumunu kontrol ettirin; kavrama/yazılım kalibrasyonu gerekebilir",
        "Önce motor tekleme (bobin/buji) ihtimalini de eleyin"]
  },
  {
    id: "kayma", baslik: "Kayma: devir yükseliyor ama araç hızlanmıyor", t: [], a: "dikkat",
    k: ["kayma", "kayiyor", "slip", "devir yukseliyor", "devir artiyor ama", "gaza basiyorum ama", "hizlanmiyor", "bos devir", "kavrama kayiyor", "guc iletmiyor", "bosa dusuyor", "devir artiyor hiz"],
    n: ["Yağ seviyesi düşük veya yağ yanmış/bozulmuş",
        "Debriyaj paketi (veya kavrama balataları) aşınması",
        "Hidrolik basınç düşük: pompa, valf gövdesi veya solenoid",
        "CVT'de kayış/zincir kayması (en riskli durum: ani hasara dönüşebilir)"],
    y: ["Zorlayarak sürmeyin; kayma hasarı hızla büyütür",
        "Yağ seviyesini ve rengini kontrol ettirin",
        "Tanı cihazıyla kayma yüzdesi/basınç verilerini okutun",
        "Aracı yetkin şanzıman servisine götürün (çekici gerekebilir)"]
  },
  {
    id: "gecikme", baslik: "D/R'ye alırken gecikme, bekleme veya “N”de kalma", t: ["tork", "cvt", "dct", "agir"], a: "dikkat",
    k: ["gecikme", "gec geciyor", "gec vites", "gec tutuyor", "bekliyor", "d ye aliyor", "r ye aliyor", "geri vites gec", "n de kaliyor", "nötr", "notr", "vites almiyor", "vitese gecmiyor", "ileri vites yok", "geri vites yok", "arac gitmiyor"],
    n: ["Şanzıman yağı düşük; pompa basıncı yetersiz",
        "Valf gövdesi/solenoid veya basınç sensörü arızası",
        "Vites konum sensörü/kablosu veya kumanda mekanizması (kablo, bağlantı)",
        "Debriyaj/bant aşınması (özellikle geri vitesi tutan elemanlar)"],
    y: ["Yağ seviyesini kontrol ettirin; kaçak izi arayın",
        "Vites kolu konum sensörü ve kablo bağlantısını kontrol ettirin",
        "Arıza kayıtlarını okutun (örn. P0700, P0705, P0730 aileleri)",
        "Araç hareket etmiyorsa kendi imkânlarınızla zorlamayın, çekici çağırın"]
  },
  {
    id: "limp", baslik: "Acil durum (limp) modu: tek vitesde kalma, “şanzıman arızası” uyarısı", t: [], a: "dikkat",
    k: ["limp", "acil mod", "3. vites", "3 vites", "tek vites", "vites degistirmiyor", "sanziman arizasi", "sanziman uyari", "kontrol sanziman", "check trans", "vites gostergesi yanip", "yanip sonuyor", "kilitli vites", "vitese takilmis", "ucuncu vites", "hiz sinirli", "6000 devir", "yuksek devirde kaliyor"],
    n: ["TCM bir arıza algıladı ve şanzımanı korumaya aldı: hız sensörü, basınç/sıcaklık sensörü, solenoid, mekatronik",
        "Düşük akü gerilimi veya şase/besleme sorunu",
        "Yağ seviyesi/sıcaklığı veya aşırı ısınma",
        "Yazılım (TCM) hatası; bazı modellerde üretici güncellemesi vardır"],
    y: ["Güvenli yerde durup motoru kapatın, birkaç dakika bekleyip yeniden çalıştırın; düzelse bile arızayı kayıt altına aldırın",
        "Akü gerilimini ve şase bağlantılarını ölçtürün",
        "Arıza kodlarını okutun, canlı verilerle (devir sensörleri, yağ sıcaklığı) doğrulayın",
        "Limp modda uzun yol yapmayın; şanzıman ek hasar görebilir"]
  },
  {
    id: "isinma", baslik: "Şanzıman aşırı ısınması / yağ sıcaklığı uyarısı", t: [], a: "stop",
    k: ["sanziman sicak", "sanziman isiniyor", "sanziman hararet", "sanziman asiri", "yag sicaklik", "yag sicak", "sanziman uyari", "yanik kokusu", "yanik koku", "romork", "agir yuk", "trafikte isiniyor", "retarder"],
    n: ["Yağ düşük veya yanmış, yağ soğutucu/radyatör tıkalı",
        "Ağır yük, römork, yokuş veya yoğun dur-kalk trafik (özellikle CVT ve çift kavramalı)",
        "Kavrama kaymasının ısı üretmesi",
        "Soğutma devresi (yağ-su eşanjörü) arızası"],
    y: ["Aracı güvenle durdurun, motoru kapatmadan boşta çalıştırıp (park) bekletmek yerine kılavuzun önerdiği şekilde soğumasını bekleyin",
        "Yanık kokusu varsa ve uyarı sürüyorsa aracı sürmeyin",
        "Yağ seviyesi ve yağ soğutucu hatları/radyatör kontrol ettirin",
        "Ağır vasıta ve römork kullanımında hız ve retarder kullanımını uygun seçin"]
  },
  {
    id: "yag_sizinti", baslik: "Şanzıman yağı sızıntısı / kırmızı-kahverengi damla", t: [], a: "dikkat",
    k: ["kirmizi yag", "kahverengi yag", "atf", "sanziman yagi", "sanziman yag", "vites yagi", "sanziman sizinti", "sanziman sizdiriyor", "sanzimandan yag", "sanziman damliyor"],
    n: ["Şaft keçeleri, karter contası veya yağ soğutucu hortumları",
        "Havalandırma (breather) tıkanıklığı nedeniyle basınç birikimi",
        "Yağ seviyesi azaldıkça basınç düşer, kayma ve ısınma başlar"],
    y: ["Seviyeyi kontrol ettirip eksikse tamamlatın; kaçağın yerini belirleyin",
        "Damlayan sıvının rengi/kokusu (kırmızı: ATF, kahverengi/koyu: motor yağı) ile hangi sistem olduğunu ayırt edin",
        "Kaçağı sızdırmaz hale getirmeden sürmeye devam etmeyin"]
  },
  {
    id: "ses", baslik: "Şanzımandan uğultu, vınlama, çınlama, tıkırtı", t: [], a: "dikkat",
    k: ["sanziman ses", "sanzimandan ses", "sanziman ugultu", "sanziman vinlama", "vites ses", "vitesten ses", "ugultu", "vinlama", "cinlama", "tikirti", "inleme", "islik", "gicirti", "zincir sesi"],
    n: ["Rulman, planet dişli veya pompa aşınması",
        "CVT'de kayış/zincir-kasnak sesi (yük altında “ıslık/uğultu” karakterli)",
        "Çift kavramalı kuru tipte kavrama/volan titreşimi ve “takırtı”",
        "Yağ seviyesi/kalitesi"],
    y: ["Sesin hangi koşulda (hızlanma, rölanti, frenleme, belirli vites) çıktığını not edin",
        "Yağ seviyesini ve durumunu kontrol ettirin",
        "Ses artıyorsa ertelemeden servis; rulman hasarı şanzımanı tamamen yıkabilir"]
  },
  {
    id: "p_kilit", baslik: "P'den çıkmıyor / vites kolu kilitli / P'ye alınamıyor", t: [], a: "dikkat",
    k: ["p den cikmiyor", "p'den", "vites kilitli", "kol kilitli", "p ye almiyor", "vites kolu", "fren pedalina basinca", "kol sikismis", "vites kolu acilmiyor", "stop lambasi", "p konumundan"],
    n: ["Fren pedalı anahtarı (stop lambası) arızası: vites kilidi buna bağlıdır",
        "Vites kilit solenoidi veya kablo/sigorta",
        "Zayıf akü",
        "Park mekanizması veya vites kolu bağlantısı"],
    y: ["Fren lambalarının yanıp yanmadığını kontrol edin; yanmıyorsa fren pedalı anahtarını değiştirtin",
        "Akü gerilimini kontrol edin",
        "Acil durum serbest bırakma düğmesini (kolun yanındaki küçük kapak) kılavuza göre kullanın",
        "El frenini çekmeden bu işlemi yapmayın; araç hareket edebilir"]
  },
  {
    id: "park_kayma", baslik: "P konumunda araç kayıyor / park kilidi tutmuyor", t: ["tork", "dct", "cvt", "amt", "agir"], a: "stop",
    k: ["p de kayiyor", "park konumunda kayiyor", "park kilidi", "park tutmuyor", "yokusta kayiyor", "p de tutmuyor", "park halinde kayiyor"],
    n: ["Park mandalı/dişlisi aşınması veya kopması", "Vites kumanda mekanizması ayarsızlığı"],
    y: ["Aracı eğimde bırakmayın; el frenini mutlaka çekin ve tekerleğe takoz koyun",
        "Park kilidi ve kumanda mekanizmasını hemen servise kontrol ettirin"]
  },
  {
    id: "dct_mekatronik", baslik: "Çift kavramalı (DSG/EDC/DCT) mekatronik / kavrama arızası", t: ["dct"], a: "dikkat",
    k: ["dsg", "edc", "dct", "s tronic", "powershift", "mekatronik", "dq200", "dq250", "dq381", "cift kavrama", "dishli gostergesi", "vites sembolu", "yanip sonen vites"],
    n: ["Mekatronik ünite (solenoid, sensör, basınç aktüatörü) arızası veya iç kaçaklar",
        "Kavrama balatalarının aşınması/ısınması (kuru tip: düşük hızda sık dur-kalk bunu hızlandırır)",
        "Kavrama kalibrasyonunun (öğrenme) bozulması",
        "Ayrık kavrama yağı veya mekatronik yağ kalitesi (ıslak tip)",
        "Bazı modeller için üretici yazılım/geri çağırma kayıtları bulunabilir"],
    y: ["Tanı cihazıyla kavrama sıcaklığı, kavrama konumu ve adaptasyon değerlerini okutun",
        "Dur-kalk trafikte aracı sık sık “P”ye almadan bekletmek yerine yavaşça tam duruşa geçmeyi deneyin; yokuşta gazla tutmayın",
        "Kavrama ve mekatronik tamirinde orijinal/denk parça ve doğru yağ kullanılmalı",
        "Yetkili servisten bu şasi için yazılım güncellemesi/geri çağırma sorgulayın"]
  },
  {
    id: "cvt_sorun", baslik: "CVT sorunları: kayma, uğultu, devir dalgalanması, güç kaybı", t: ["cvt"], a: "dikkat",
    k: ["cvt", "xtronic", "multitronic", "kayis", "zincir", "lastik gibi", "devir dalgali", "hiz dalgali", "ugultu cvt", "kasnak", "jatco", "guc kaybi"],
    n: ["Yağ kalitesi/seviyesi veya yağ soğutucu: ısınma ile güç kısıtlaması",
        "Kayış/zincir ve kasnak yüzeyi aşınması",
        "Basınç solenoidi veya valf gövdesi arızası",
        "Yanlış yağ kullanımı (CVT'ye ATF konması hasar yapar)"],
    y: ["Üreticinin CVT yağı dışında yağ koymayın; yağ değişim aralığını kısa tutun",
        "Isınmada güç kaybı oluyorsa soğutucuyu ve yağ sıcaklık verilerini kontrol ettirin",
        "Kayma/uğultu artıyorsa ertelemeyin; CVT tamiri pahalıdır, erken müdahale tutarı düşürür"]
  },
  {
    id: "amt", baslik: "Robotik (tek kavramalı) şanzıman: vites geçmiyor, sarsıntı, kavrama koku", t: ["amt"], a: "dikkat",
    k: ["dualogic", "easytronic", "robotik", "amt", "mta", "i-shift", "ishift", "as tronic", "astronic", "traxon", "opticruise", "vites atmiyor", "vites gecmiyor", "kavrama kokusu", "debriyaj kokusu", "debriyaj", "aktuator", "kalibrasyon", "otomatik manuel"],
    n: ["Kavrama aşınması veya kavrama konumunun öğrenilmemiş olması (kalibrasyon kaybı)",
        "Vites seçme/geçirme aktüatör motoru veya sensörü arızası",
        "Ağır vasıtada hava basıncı yetersizliği, hava valfleri veya vites silindirleri",
        "Akü gerilimi düşüklüğü"],
    y: ["Akü ve şarj gerilimini kontrol ettirin",
        "Tanı cihazıyla kavrama öğrenme/kalibrasyon prosedürünü yaptırın",
        "Ağır vasıtada hava basıncı ve kaçağı kontrol edin; tavsiyeyi yetkili ağır vasıta servisi versin",
        "Ağır yük ve dur-kalk kullanımda kavrama aşınır; kullanım alışkanlığını gözden geçirin"]
  },
  {
    id: "agir_otomatik", baslik: "Otobüs/kamyon otomatik şanzıman ve retarder", t: ["agir", "amt"], a: "dikkat",
    k: ["retarder", "ecomat", "voith", "diwa", "zf", "otobus sanziman", "kamyon sanziman", "yokusta", "hava basinci", "yag sicakligi", "ebs"],
    n: ["Retarder kullanımında yağ sıcaklığı yükselmesi ve soğutma yetersizliği",
        "Hava sistemi (basınç, valfler) kaynaklı vites/kavrama sorunları",
        "Solenoid/valf gövdesi ve hız sensörleri",
        "Yağ seviyesi ve yağ kalitesi"],
    y: ["Yağ sıcaklığı ve retarder kullanımını izleyin; uzun inişlerde hız ve vites seçimi kritiktir",
        "Hava basıncı ve kaçak testi yaptırın",
        "Yetkili ağır vasıta/otobüs şanzıman servisinde arıza kayıtları okutulmalı"]
  },
  {
    id: "adaptasyon", baslik: "Akü değişimi veya sıfırlamadan sonra şanzıman bozuldu", t: [], a: "devam",
    k: ["aku degisti", "aku degisimi", "aku sonrasi", "aku takildi", "sifirlama", "reset", "akuyu cikardim", "aku cikar", "adaptasyon", "ogrenme"],
    n: ["Şanzıman adaptasyon (öğrenme) değerleri silinmiş", "Yeni akünün kaydedilmemesi veya düşük gerilim"],
    y: ["Üreticinin adaptasyon/öğrenme prosedürü varsa uygulayın (genellikle tanı cihazıyla)",
        "Bazı araçlarda belirli bir sürüş döngüsüyle kendiliğinden öğrenir: ılık motor, yumuşak hızlanma ve duruş",
        "Düzelmezse arıza kaydı ve yağ kontrolü"]
  }
];

/* Şanzıman tipini seçilen değerden, modelden veya yazılan metinden tahmin eder */
function sanzimanTipiBul(secim, sinif, modelMetni, notMetni) {
  if (secim === "manuel") return { tip: "manuel", kaynak: "secim" };
  if (secim && secim !== "bilmiyorum" && secim !== "otomatik_genel" && SANZIMAN_TIPLERI[secim]) return { tip: secim, kaynak: "secim" };
  const t = trKatla(modelMetni + " " + notMetni);
  const dct = ["dsg", "edc", "dct", "s tronic", "powershift", "dq200", "dq250", "dq381", "cift kavrama"];
  const cvt = ["cvt", "xtronic", "multitronic", "jatco"];
  const amt = ["dualogic", "easytronic", "robotik", "amt", "i-shift", "ishift", "as tronic", "traxon", "opticruise"];
  const tork = ["tiptronic", "aisin", "tork konvertor", "ecomat", "voith", "diwa"];
  const bul = (l) => l.some(k => anahtarGeciyor(t, trKatla(k)));
  if (bul(dct)) return { tip: "dct", kaynak: "tahmin" };
  if (bul(cvt)) return { tip: "cvt", kaynak: "tahmin" };
  if (bul(amt)) return { tip: "amt", kaynak: "tahmin" };
  if (bul(tork)) return { tip: ["Kamyon", "Tır / Çekici", "Otobüs"].includes(sinif) ? "agir" : "tork", kaynak: "tahmin" };
  if (secim === "otomatik_genel") return { tip: ["Kamyon", "Tır / Çekici", "Otobüs"].includes(sinif) ? "agir" : "tork", kaynak: "secim" };
  return { tip: null, kaynak: null };
}

/* Girdi: { secim, sinif, model, metin, lambalar, kodlar } */
function sanzimanAnaliz(girdi) {
  const metinHam = girdi.metin || "";
  const tipSonuc = sanzimanTipiBul(girdi.secim, girdi.sinif, girdi.model || "", metinHam);
  const kodlar = girdi.kodlar || [];
  const sanzimanKodu = kodlar.filter(k => /^P07[0-9]{2}$|^P08[0-9]{2}$|^P17[0-9]{2}$|^P27[0-9]{2}$|^U01[0-9]{2}$/.test(k));
  const metin = trKatla(metinHam);
  /* Yazıda şanzımana dair açık bir ifade var mı? Yoksa yalnızca güçlü eşleşmeler (2+ anahtar) gösterilir */
  const baglamVar = ["sanziman", "vites", "otomatik", "dsg", "dct", "cvt", "edc", "tiptronic", "retarder", "kavrama", "debriyaj", "atf", "tork konvertor"].some(k => anahtarGeciyor(metin, k));
  const esik = (baglamVar || sanzimanKodu.length) ? 1 : 2;
  const sonuc = [];
  SANZIMAN_SORUNLARI.forEach(s => {
    if (tipSonuc.tip && tipSonuc.tip !== "manuel" && s.t.length && !s.t.includes(tipSonuc.tip)) return;
    const { skor, eslesen } = anahtarSkoru(metin, s.k);
    if (skor >= esik) sonuc.push({ ...s, skor, eslesen });
  });
  const sira = { stop: 0, dikkat: 1, devam: 2 };
  sonuc.sort((a, b) => (b.skor - a.skor) || (sira[a.a] - sira[b.a]));
  return { tip: tipSonuc.tip, tipKaynak: tipSonuc.kaynak, sorunlar: sonuc.slice(0, 3), sanzimanKodu };
}

/* Bu analiz gösterilmeli mi? Manuel şanzımanda veya ilgi yoksa gösterme */
function sanzimanAnalizGerekli(sonuc) {
  if (sonuc.tip === "manuel") return false;
  return sonuc.sorunlar.length > 0 || sonuc.sanzimanKodu.length > 0;
}

function sanzimanAnalizHtml(sonuc) {
  let h = "";
  if (sonuc.tip && SANZIMAN_TIPLERI[sonuc.tip]) {
    const T = SANZIMAN_TIPLERI[sonuc.tip];
    h += '<div class="not-kutu"><b>Şanzıman tipi' + (sonuc.tipKaynak === "tahmin" ? " (yazdıklarınızdan tahmin edildi)" : "") + ':</b> ' + htmlKacis(T.ad) + ". " + htmlKacis(T.ipucu) + "</div>";
  } else {
    h += '<div class="not-kutu">Şanzıman tipi belirtilmedi. Ön bilgi formundaki “Şanzıman” alanını doldurursanız (DSG/EDC, CVT, klasik otomatik, robotik) öneriler tipe göre daha isabetli olur.</div>';
  }
  const etiket = { stop: "Acil", dikkat: "Dikkat", devam: "Takip" };
  sonuc.sorunlar.forEach(s => {
    h += '<div class="bilgi-kart ' + s.a + '"><div class="bilgi-baslik">' + htmlKacis(s.baslik) +
         ' <span class="etiket ' + (s.a === "stop" ? "kirmizi" : s.a === "dikkat" ? "sari" : "yesil") + '">' + etiket[s.a] + '</span></div>' +
         '<div class="bilgi-alt">Olası nedenler</div><ul>' + s.n.map(x => "<li>" + htmlKacis(x) + "</li>").join("") + '</ul>' +
         '<div class="bilgi-alt">Yapılması gerekenler</div><ol>' + s.y.map(x => "<li>" + htmlKacis(x) + "</li>").join("") + '</ol></div>';
  });
  return h;
}

function sanzimanAnalizMetni(sonuc) {
  const p = [];
  if (sonuc.tip && SANZIMAN_TIPLERI[sonuc.tip]) p.push("- Şanzıman tipi: " + SANZIMAN_TIPLERI[sonuc.tip].ad + (sonuc.tipKaynak === "tahmin" ? " (tahmin)" : ""));
  sonuc.sorunlar.forEach(s => p.push("- " + s.baslik + " (olası nedenler: " + s.n.slice(0, 3).join("; ") + ")"));
  return p.join("\n");
}

/* Hızlı şanzıman kodlarını OBD sözlüğüne ekler (varsa dokunmaz). index.html sözlüğü kurduktan sonra çağırır. */
function sanzimanKodlariniEkle() {
  const EK = [
    ["P0841", "Şanzıman Yağ Basınç Sensörü/Anahtarı A Aralık/Performans: basınç sensörü, valf gövdesi veya yağ basıncı.", "Yağ seviyesi ve basınç değeri canlı veriden doğrulanır."],
    ["P0868", "Şanzıman Yağ Basıncı Düşük: yağ seviyesi, pompa, filtre tıkanıklığı veya valf gövdesi.", "Önce yağ seviyesi; basınç düşüklüğü kayma ve ısınma yapar, sürmeyin."],
    ["P0894", "Şanzıman Bileşeni Kayıyor: debriyaj/kavrama kayması, düşük yağ basıncı.", "Zorlayarak sürmeyin; yağ ve basınç kontrol edilmeli."],
    ["P0896", "Vites Değiştirme Süresi Çok Uzun: solenoid, basınç veya debriyaj aşınması.", "Yağ ve adaptasyon değerleri kontrol edilir."],
    ["P2757", "Tork Konvertörü Kavrama Basınç Kontrol Solenoidi Performansı/Kapalı Takılı: solenoid, valf gövdesi veya yağ.", "Titreme ve yakıt tüketimi artışı olabilir."]
  ];
  EK.forEach(r => { if (!OBD_SOZLUK[r[0]]) OBD_SOZLUK[r[0]] = { aciklama: r[1], deneyim: r[2] }; });
}
