/* ============================================================
   ELEKTRİKLİ ARAÇ BİLGİ TABANI
   - Kronik / yazılımsal arızalar (belirti → neden → yapılacak)
   - Marka-model bazlı sık bildirilen sorunlar
   - Genel (SAE) yüksek voltaj / hibrit-EV arıza kodları
   Not: Markaya özel kodlar (P1xxx, B1xxx vb.) üreticinin tanı cihazıyla okunmalıdır.
   Bu içerik ön değerlendirme içindir; kesin teşhis yerine geçmez.
   Gerekir: ortak.js
   ============================================================ */

/* a: aciliyet (stop | dikkat | devam), s: yazılım kaynaklı olabilir mi */
const EV_SORUNLARI = [
  {
    id: "hv_uyari", baslik: "Yüksek voltaj (HV) sistemi / yalıtım (izolasyon) uyarısı", a: "stop", s: false,
    k: ["yuksek voltaj", "hv", "kirmizi uyari", "izolasyon", "yalitim", "isolation", "interlock", "kontaktor", "contactor", "klik sesi", "guvenli sekilde durdur", "batarya sistemi hatasi", "ev sistemi", "elektrikli arac sistemini kontrol"],
    n: ["Yalıtım direncinin düşmesi: nem/su girişi, soğutma sıvısı sızıntısı veya hasarlı yüksek voltaj kablosu",
        "Yüksek voltaj kilit (interlock) hattının açık kalması: konnektör veya servis fişi",
        "Ana kontaktörün yapışması ya da kapanmaması",
        "Batarya yönetim sistemi (BMS) korumaya geçmiş olabilir"],
    y: ["Güvenli yerde durun, aracı kapatın ve araçtan inin",
        "Turuncu renkli kablolara ve batarya altına dokunmayın; araç ıslaksa veya su altında kaldıysa yaklaşmayın",
        "Aracı kendi gücüyle kullanmayın; platformlu çekici ile yetkili servise taşıyın",
        "Yüksek voltaj parçalarını söküp açmaya çalışmayın"]
  },
  {
    id: "ani_guc_kaybi", baslik: "Sürüş sırasında ani güç kaybı / araç durdu", a: "stop", s: true,
    k: ["aniden durdu", "giderken durdu", "yolda kaldi", "guc kesildi", "gucu kesildi", "ready kayboldu", "hiz kesildi", "ani guc kaybi", "kendiliginden kapandi", "surus sirasinda kapandi"],
    n: ["12V akü veya DC-DC dönüştürücü kaynaklı gerilim düşmesi (araç modülleri kapanır)",
        "BMS'in batarya koruması (aşırı sıcaklık, düşük hücre gerilimi, akım sınırı)",
        "Yüksek voltaj kilit hattı veya kontaktör hatası",
        "İnvertör veya motor kontrol yazılımı hatası"],
    y: ["Dörtlüleri yakıp güvenli şekilde yola kenara çekin",
        "Aracı kapatıp 2-3 dakika sonra yeniden başlatmayı deneyin; açılmazsa tekrar tekrar denemeyin",
        "12V akü gerilimini ölçtürün ve arıza kodlarını okutun",
        "Tekrarlıyorsa yetkili servise çekici ile gidin"]
  },
  {
    id: "on_iki_volt", baslik: "12V yardımcı akü / DC-DC dönüştürücü sorunu", a: "dikkat", s: true,
    k: ["12v", "12 v", "yardimci aku", "aku*", "arac acilmiyor", "uyanmiyor", "hazir degil", "ready", "kapi acilmiyor", "kontak", "dc-dc", "dcdc", "iccu"],
    n: ["12V akünün ömrünü tamamlaması veya derin boşalması (EV'lerde en yaygın nedenlerden biri)",
        "DC-DC dönüştürücü (bazı modellerde ICCU) şarjı yetersiz kalıyor",
        "Araç beklerken fazla akım çekiyor (uyku moduna geçmeyen modül / yazılım)",
        "Soğuk hava aküyü zayıflatıyor"],
    y: ["12V akü gerilimini ölçün: dinlenmede yaklaşık 12,4V altı zayıf, araç hazırken yaklaşık 13,5-14,5V arası olmalı",
        "Araç açılmıyorsa markanın kılavuzundaki 12V takviye noktasından takviye yapın; yüksek voltaj kablolarına dokunmayın",
        "Aküyü değiştirirken markanın önerdiği tip ve prosedürü kullanın (bazı araçlar akü kaydı ister)",
        "Akü iyiyse DC-DC dönüştürücü ve bekleme akımı testi için servise başvurun; bekleyen yazılım güncellemesini kontrol edin"]
  },
  {
    id: "coklu_uyari", baslik: "Birden fazla rastgele uyarı / modül iletişim hatası / donan ekran", a: "dikkat", s: true,
    k: ["rastgele", "ayni anda", "bircok uyari", "uyari yagmuru", "sistem hatasi", "servis gerekli", "kendiliginden", "yeniden basliyor", "donuyor", "dondu", "ekran", "multimedya", "siyah ekran", "reset", "acilip kapaniyor", "iletisim", "modul", "can", "u0293", "u0111", "hatalari birden", "ekran kapaniyor"],
    n: ["Düşük 12V gerilimi (çoğu zaman bütün uyarıların kök nedeni)",
        "Modül yazılımının eski veya hatalı sürümü",
        "CAN/Ethernet iletişim kopması veya konnektör temassızlığı",
        "Yarım kalmış yazılım güncellemesi"],
    y: ["Önce 12V akü ve şarj gerilimini kontrol ettirin",
        "Aracı tamamen kapatıp kapıları kilitleyin, 5 dakika bekleyip yeniden açın (markanın yeniden başlatma yöntemi varsa onu uygulayın)",
        "Bekleyen yazılım güncellemesi var mı bakın; güncellemeyi araç şarjdayken ve iyi bağlantıda yapın",
        "Tüm modüllerin tam taramasını yaptırın (U kodları iletişim sorununu gösterir)"]
  },
  {
    id: "ota_guncelleme", baslik: "Yazılım (OTA) güncellemesi takıldı / başarısız", a: "devam", s: true,
    k: ["guncelleme", "update", "ota", "yazilim guncelle", "surum", "takildi", "guncellenmiyor", "yuklenmiyor"],
    n: ["12V akü zayıf veya batarya seviyesi çok düşük (güncelleme güvenlik nedeniyle durur)",
        "Zayıf Wi-Fi/mobil bağlantı veya sunucu tarafı sorun",
        "Önceki güncellemenin yarım kalması, önbellek hatası",
        "Güncelleme sırasında aracın kullanılması veya şarjın kesilmesi"],
    y: ["Aracı şarja takın, bataryayı güvenli seviyede tutun (markalar genelde %30-50 üzeri ister) ve iyi Wi-Fi'ye bağlayın",
        "Güncelleme sürerken kapı açmayın, aracı kullanmayın",
        "Aracı kapatıp bekleterek yeniden deneyin; yine olmazsa yeniden başlatın ve ertesi gün tekrar edin",
        "Sürekli başarısızsa servis, güncellemeyi tanı cihazıyla zorla yükleyebilir"]
  },
  {
    id: "ac_sarj", baslik: "AC şarj başlamıyor / şarj sürekli kesiliyor", a: "devam", s: true,
    k: ["sarj olmuyor", "sarj baslamiyor", "sarj kesiliyor", "sarj durdu", "sarj istasyonu", "wallbox", "type 2", "ac sarj", "sarj hatasi", "sarj edilmiyor", "sarj kablosu", "soket", "sarj etmiyor", "evse", "kacak akim"],
    n: ["Şarj istasyonu/wallbox kaynaklı: yetkilendirme, arıza, kaçak akım rölesi atması veya düşük şebeke gerilimi",
        "Şarj kablosu ya da konnektör pimlerinde kirlilik/yanma izi",
        "Araç şarj portu kilit mekanizması veya sıcaklık sensörü",
        "Araç içi şarj cihazı (OBC) hatası veya istasyonla iletişim (el sıkışma) uyumsuzluğu - çoğu zaman yazılım güncellemesiyle düzelir",
        "Aşırı sıcak/soğuk batarya nedeniyle şarj akımının sınırlanması"],
    y: ["Başka bir istasyon veya başka bir kablo ile deneyin; sorun aracın mı istasyonun mu anlaşılır",
        "Şarj portunu ve konnektör pimlerini gözle kontrol edin (yanık, su, yabancı cisim)",
        "Evde ise kaçak akım rölesi ve sigortayı kontrol edin; araçtaki şarj akımı limitini düşürerek deneyin",
        "Aracı yeniden başlatın ve güncel yazılım olduğundan emin olun",
        "Tüm istasyon ve kablolarda olursa araç şarj sistemi için servis"]
  },
  {
    id: "dc_hizli", baslik: "DC hızlı şarj yavaş veya hiç başlamıyor", a: "devam", s: true,
    k: ["dc", "hizli sarj", "ccs", "chademo", "yavas sarj", "sarj hizi", "dusuk hiz", "kw dusuk", "istasyon yavas", "gucunu cekmiyor"],
    n: ["Batarya sıcaklığı uygun değil: soğuk bataryada şarj gücü düşürülür (ön ısıtma gerekir)",
        "Şarj seviyesi yüksek: %80 sonrası güç doğal olarak azalır",
        "İstasyonda güç paylaşımı veya istasyon arızası",
        "CCS konnektör/kontaktör sorunu veya batarya sağlığının düşmesi",
        "Yazılımın şarj eğrisini sınırlaması"],
    y: ["Seyir halindeyken hızlı şarj istasyonuna gidiyorsanız navigasyonla bataryayı önceden ısıtın (varsa)",
        "Hızlı şarjı %10-80 aralığında kullanın",
        "Başka istasyon/port deneyin; sorun sürerse batarya sağlığı (SOH) ve şarj sistemi testi yaptırın"]
  },
  {
    id: "kablo_kilit", baslik: "Şarj kablosu çıkmıyor / şarj kapağı açılmıyor", a: "devam", s: true,
    k: ["kablo cikmiyor", "kilit", "kilitli", "fis cikmiyor", "cikarilamiyor", "kilit acilmiyor", "sarj kapagi", "kapak acilmiyor", "kapak kapanmiyor", "port kapagi"],
    n: ["Araç kilitli olduğu için kablo kilidinin serbest kalmaması (güvenlik)",
        "Kilit aktüatörü arızası veya soğukta donma",
        "12V akü zayıflığı veya yazılım hatası"],
    y: ["Aracın kilidini açıp şarjı uygulamadan/ekrandan durdurun, birkaç saniye bekleyip çekin",
        "Zorlamayın; kılavuzdaki acil kilit açma kolu/halkasını kullanın",
        "Soğuk havada kapak donmuşsa ısınmasını bekleyin, kapağa buz çözücü sıkmayın",
        "Tekrarlıyorsa aktüatör ve yazılım için servis"]
  },
  {
    id: "menzil", baslik: "Menzil beklenenden düşük / yüzde ve kalan km dalgalanıyor", a: "devam", s: true,
    k: ["menzil", "range", "km dusuyor", "sarj cabuk bitiyor", "batarya cabuk", "yuzde dusuyor", "tahmin", "soguk hava", "yuzde atliyor", "kalan km", "yuzde hizli"],
    n: ["Soğuk hava, yüksek hız, ısıtma/klima kullanımı ve düşük lastik basıncı",
        "Batarya yaşlanması (SOH düşüşü) veya hücre dengesizliği",
        "BMS'in şarj yüzdesi hesabında kalibrasyon kayması (yazılım)",
        "Soğutma/ısıtma sistemi veya ısı pompasının verimsiz çalışması"],
    y: ["Lastik basıncını kontrol edin; ön ısıtmayı şarjdayken yapın, Eco/enerji tasarruf modunu deneyin",
        "Batarya sağlığı (SOH) testini serviste yaptırın; yüzde sıçraması varsa hücre dengesi de bakılmalı",
        "Markanın BMS kalibrasyon önerisi varsa (yavaş şarj, ara ara tam şarj ve dinlendirme) kılavuza göre uygulayın",
        "Menzil tahmini güncel yazılımla düzelebilir; güncelleme kontrol edin"]
  },
  {
    id: "soh", baslik: "Batarya sağlığı (SOH) düşüşü / hücre dengesizliği", a: "dikkat", s: false,
    k: ["batarya sagligi", "soh", "kapasite", "hucre", "dengesiz", "degradation", "batarya omru", "kapasite kaybi", "kapasite dustu", "garanti"],
    n: ["Yaşlanma, çok sık hızlı şarj ve sıcak iklimde uzun süre %100 bekletme",
        "Zayıf bir hücre grubu (dengesizlik); BMS bu gruba göre tüm paketi sınırlar",
        "Soğutma sistemi yetersizliği"],
    y: ["Servisten yazıyla SOH raporu isteyin (üretici batarya garantisini kapasite yüzdesi üzerinden verir)",
        "Günlük şarjı %20-80 arasında tutmayı tercih edin; hızlı şarjı sıklaştırmayın",
        "Sürekli düşüş veya hücre farkı varsa hücre/modül değişimi veya garanti kapsamı için yetkili servis"]
  },
  {
    id: "guc_sinirli", baslik: "Güç sınırlı / hızlanma zayıf (kaplumbağa) modu", a: "dikkat", s: true,
    k: ["guc sinirli", "limp", "kaplumbaga", "hizlanmiyor", "gucu azaldi", "performans dustu", "power reduced", "reduced power", "hiz sinirli", "yavas gidiyor", "gaz vermiyor"],
    n: ["Batarya çok soğuk, çok sıcak veya şarj seviyesi çok düşük (normal koruma)",
        "Motor/invertör aşırı ısınması veya soğutma sistemi arızası",
        "Gaz pedalı sensörü, 12V veya BMS hatası",
        "Yazılım koruma modu: tek bir hata kodu nedeniyle sistem gücü kısıyor"],
    y: ["Güvenli yerde durun, aracı kapatıp bekleyin; batarya sıcaklığı ve şarj seviyesine bakın",
        "Yeniden başlatınca düzeliyorsa arızayı not edin ve kodları okutun",
        "Sürekli ya da şarj/sıcaklıkla ilgisizse servis; sürüşe devam ederken güvenliğiniz için hız ve mesafeyi düşük tutun"]
  },
  {
    id: "rejen_fren", baslik: "Rejeneratif fren çalışmıyor / fren pedalı hissi değişti", a: "dikkat", s: true,
    k: ["rejeneratif", "rejen", "motor freni", "fren pedali", "fren hissi", "one pedal", "regen", "fren yumusak", "pedal sertlesti", "pedal sert", "fren zayif", "pedal boslugu"],
    n: ["Batarya tam dolu veya çok soğuksa rejenerasyon doğal olarak kısılır (arıza değil)",
        "Elektrikli fren yardımcısı/vakum pompası zayıflığı veya arızası",
        "Fren pedalı sensörü, ABS/ESP modülü veya yazılım",
        "Balata/disk aşınması ve fren hidroliği"],
    y: ["Batarya doluyken veya çok soğukken olması normaldir; ısındıkça/boşaldıkça dönüyor mu izleyin",
        "Pedal ani sertleşiyor, çok derine gidiyor veya fren azalıyorsa aracı kullanmayın (fren güvenliği)",
        "Fren hidroliği, balata ve ilgili uyarı kodlarını kontrol ettirin"]
  },
  {
    id: "isitma_klima", baslik: "Isıtma / klima / ısı pompası sorunu", a: "devam", s: true,
    k: ["isitma", "klima", "kalorifer", "isi pompasi", "heat pump", "cam bugu", "sogutmuyor", "isitmiyor", "ptc", "kabin isitici", "cam buguleniyor"],
    n: ["Yüksek voltajlı klima kompresörü veya PTC ısıtıcı arızası",
        "Isı pompası vanası/soğutucu akışkan veya sensör arızası",
        "Batarya/kabin soğutma devresinde hava veya sıvı eksikliği",
        "Yazılım: ısıtma stratejisi veya sensör kalibrasyonu"],
    y: ["Soğutma sıvısı seviyesine yalnızca motor soğukken ve kılavuzdaki hazneden göz atın (kapağı sıcakken açmayın)",
        "Klima gazı ve yüksek voltajlı kompresörle ilgili işlemler yalnızca yetkin servis tarafından yapılmalıdır",
        "Cam buğusu güvenlik riskidir; buğu çözücüyü çalıştırın, giderilmezse sürmeyin"]
  },
  {
    id: "sogutma", baslik: "Batarya / invertör soğutma ve sıcaklık uyarısı", a: "dikkat", s: false,
    k: ["batarya sicak", "batarya sogutma", "sogutma sivisi", "pompa", "fan*", "asiri isinma", "sicaklik uyarisi", "coolant", "termal", "hararet", "motor sicak", "invertor sicak", "su pompasi"],
    n: ["Soğutma sıvısı eksik veya hava almış devre",
        "Elektrikli su pompası, fan ya da termal yönetim vanası arızası",
        "Sıcaklık sensörü hatası veya hatalı yazılım stratejisi",
        "Yoğun hızlı şarj ve sıcak hava"],
    y: ["Sıcaklık uyarısında yavaşlayın, durup aracı bekletin; gerekiyorsa şarjı/sürüşü bırakın",
        "Soğutma sıvısını yalnızca soğukken kontrol edin; eksik sıvıyı kendi kafanıza göre eklemeyin (EV'ye özgü sıvı gerekir)",
        "Tekrarlıyorsa pompa/fan/vana testi için servis"]
  },
  {
    id: "motor_ses", baslik: "Motor, redüktör veya invertörden ses / titreşim", a: "dikkat", s: false,
    k: ["vizilti", "islik", "ugultu", "inleme", "motor sesi", "inverter", "invertor", "titreme", "sarsinti", "tirmalama", "disli", "reduktor", "sirilti", "tiz ses"],
    n: ["Redüktör (tek kademe dişli) yağı eksikliği veya rulman/dişli aşınması",
        "Motor veya tekerlek rulmanı",
        "Motor/şanzıman takozları",
        "Resolver (rotor konum) sensörü ya da kontrol yazılımı kaynaklı titreşim"],
    y: ["Sesin hıza mı, gaz pedalına mı, rejenerasyona mı bağlı olduğunu not edin",
        "Redüktör yağı seviyesi/ömrü ve rulmanlar için liftte kontrol ettirin",
        "Hafif invertör sesi normal olabilir; ses yeni ve artıyorsa ertelemeyin"]
  },
  {
    id: "baglanti", baslik: "Uygulama / uzaktan kumanda / dijital anahtar bağlantı sorunu", a: "devam", s: true,
    k: ["uygulama", "baglanti", "telematik", "uzaktan", "dijital anahtar", "bluetooth", "wifi", "internet", "sim", "3g", "baglanmiyor", "app", "navigasyon", "baglanti yok"],
    n: ["Araç telematik modülünün (SIM) çevrimdışı olması; eski modellerde 2G/3G ağ kapatmaları",
        "Hesap/oturum eşleşmesinin bozulması veya üretici sunucu sorunu",
        "Zayıf 12V veya modül yazılımı"],
    y: ["Uygulamadan çıkıp yeniden giriş yapın, aracı uygulamadan yeniden eşleştirin",
        "Aracın bağlantı aboneliğini ve modem desteğini üreticiden doğrulayın",
        "Hiçbiri olmazsa telematik modül yazılımı/donanımı için servis"]
  },
  {
    id: "yaya_sesi", baslik: "Düşük hız yaya uyarı sesi (AVAS) çalışmıyor", a: "devam", s: true,
    k: ["yaya uyari", "avas", "ses cikarmiyor", "yaya sesi", "dusuk hiz sesi"],
    n: ["Hoparlör veya kablo", "Modül yazılımı", "Sigorta"],
    y: ["Sigorta ve ayarlardan sesin kapalı olup olmadığını kontrol edin", "Yasal bir donanımdır; çalışmıyorsa servis"]
  }
];

/* Marka / modele özel sık bildirilen sorunlar (kesin değildir; benzer şikâyetler için ipucu) */
const EV_MARKA_NOTLARI = [
  { m: ["ioniq 5", "ioniq 6", "ev6", "ev9"], not: "Hyundai/Kia E-GMP platformu (Ioniq 5/6, EV6, EV9): ICCU (entegre şarj ve kontrol ünitesi) arızası nedeniyle 12V akünün boşalması ve “elektrikli araç sistemini kontrol edin” uyarısı sık bildirilen bir sorundur. Yazılım güncellemesi ve gerekirse ICCU değişimi için yetkili servise başvurun." },
  { m: ["tesla", "model 3", "model y", "model s", "model x"], not: "Tesla: ekranın donması/yeniden başlaması için markanın yeniden başlatma yöntemi (direksiyondaki iki düğmeye basılı tutma) kullanılır. Eski donanımlı araçlarda ekran/bellek aşınmasıyla yavaşlama ve siyah ekran bildirilmiştir. 12V akü uyarıları için akü durumu kontrol edilmelidir." },
  { m: ["id.3", "id.4", "id.5", "id. buzz", "volkswagen id"], not: "Volkswagen ID. serisi: yazılım sürümüne bağlı ekran donması, “sistem hatası” mesajları, şarj bağlantısı ve kapı/şarj kilidi sorunları bildirilmiştir. Güncel yazılım ve 12V akü kontrolü ilk adımdır." },
  { m: ["leaf"], not: "Nissan Leaf: hava soğutmalı bataryası nedeniyle sıcak iklimde kapasite kaybı daha hızlı olabilir; batarya çubuğu kaybı ve CHAdeMO şarj sorunları için batarya sağlığı raporu alın." },
  { m: ["zoe"], not: "Renault Zoe: bazı AC istasyonlarla şarj uyumluluğu sorunu ve 12V akü zayıflığında çoklu uyarı bildirilmiştir. Farklı istasyon deneyin, 12V aküyü kontrol ettirin." },
  { m: ["togg", "t10x"], not: "Togg T10X: yazılım güncellemeleri uzaktan (OTA) gelir; yazılımla ilgili hatalarda önce güncelleme durumu ve 12V akü kontrol edilmeli, sürmeyen sorunlarda yetkili servis ile iletişime geçilmelidir." }
];

/* Genel (SAE) hibrit/EV kodları. Markaya özel kodlar üretici tanı cihazıyla okunur. */
const EV_KODLARI = [
  ["P0A0A", "Yüksek Voltaj Sistemi Kilit (Interlock) Devre Arızası: yüksek voltaj konnektörü/servis fişi veya kablo.", "Yüksek voltaj hatlarına yetkisiz müdahale tehlikelidir; yetkili servis."],
  ["P0A0B", "Yüksek Voltaj Kilit Devresi Aralık/Performans: konnektör temassızlığı veya kablo.", "Yetkili servis; aracı kullanmayın."],
  ["P0A0C", "Yüksek Voltaj Kilit Devresi Düşük: konnektör veya kablo.", "Yetkili servis; aracı kullanmayın."],
  ["P0A0D", "Yüksek Voltaj Kilit Devresi Yüksek: konnektör veya kablo.", "Yetkili servis; aracı kullanmayın."],
  ["P0A1F", "Batarya Enerji Kontrol Modülü (BMS/BECM) Arızası: batarya yönetim ünitesi, besleme veya yazılım.", "Önce 12V gerilim ve yazılım güncellemesi; sonra modül."],
  ["P0A3F", "Sürüş Motoru Konum Sensörü (resolver) Devre Arızası: sensör, kablo veya motor konnektörü.", "Güç kaybı veya titreşimle birlikte görülebilir."],
  ["P0A78", "Sürüş Motoru İnvertör Performansı: invertör, soğutma veya yazılım.", "Yetkili servis tanısı gerekir."],
  ["P0AA1", "Batarya Pozitif Kontaktör Yapışık (Kapalı Kaldı): kontaktör arızası.", "Güvenlik riski: aracı kullanmayın, yetkili servis."],
  ["P0AA4", "Batarya Negatif Kontaktör Yapışık (Kapalı Kaldı): kontaktör arızası.", "Güvenlik riski: aracı kullanmayın, yetkili servis."],
  ["U0111", "Batarya Enerji Kontrol Modülü ile İletişim Kaybı: BMS besleme, iletişim hattı veya modül.", "12V gerilim ve konnektörler kontrol edilir."],
  ["U0293", "Hibrit/EV Güç Aktarma Kontrol Modülü ile İletişim Kaybı: iletişim hattı, besleme veya modül.", "12V gerilim, sigorta ve yazılım ilk bakılacak noktalardır."]
];

/* Gösterge ışığı ve kod → sorun eşleştirmesi */
const EV_LAMBA_ANAHTAR = {
  ev_yuksek_voltaj: "yuksek voltaj hv kirmizi uyari batarya sistemi hatasi",
  ev_sarj: "sarj hatasi sarj edilmiyor sarj kablosu",
  ev_guc_sinir: "guc sinirli kaplumbaga reduced power",
  ev_sogutma: "batarya sicak sicaklik uyarisi sogutma sivisi",
  aku_sarj: "12v aku yardimci aku",
  fren_balata: "fren pedali fren hissi",
  hava_fren_dorse: "fren pedali fren hissi"
};
const EV_KOD_ANAHTAR = {
  P0A0A: "yuksek voltaj interlock", P0A0B: "yuksek voltaj interlock", P0A0C: "yuksek voltaj interlock", P0A0D: "yuksek voltaj interlock",
  P0AA1: "yuksek voltaj kontaktor", P0AA4: "yuksek voltaj kontaktor", P0AA6: "yuksek voltaj izolasyon",
  P0A94: "12v dc-dc", P0A93: "batarya sogutma invertor sicak", P0A1F: "sistem hatasi modul",
  U0111: "modul iletisim can", U0293: "modul iletisim can", P0A3F: "titreme sarsinti guc sinirli", P0A78: "invertor guc sinirli",
  P0AFA: "12v batarya sistem hatasi", P0A7F: "batarya sagligi kapasite", P0A80: "batarya sagligi kapasite"
};

/* Genel kodları OBD sözlüğüne ekler (varsa dokunmaz). index.html sözlüğü kurduktan sonra çağırır. */
function evKodlariniEkle() {
  EV_KODLARI.forEach(r => {
    if (!OBD_SOZLUK[r[0]]) OBD_SOZLUK[r[0]] = { aciklama: r[1], deneyim: r[2], kapsam: "hibrit" };
  });
}

/* Girdi: { metin, model, lambalar:[], kodlar:[] } → eşleşen sorunlar (en alakalıdan) ve marka notları */
function evAnaliz(girdi) {
  const lambaMetni = (girdi.lambalar || []).map(l => EV_LAMBA_ANAHTAR[l] || "").join(" ");
  const kodMetni = (girdi.kodlar || []).map(k => EV_KOD_ANAHTAR[k] || "").join(" ");
  const metin = trKatla([girdi.metin, lambaMetni, kodMetni].join(" "));
  const sonuc = [];
  EV_SORUNLARI.forEach(s => {
    const { skor, eslesen } = anahtarSkoru(metin, s.k);
    if (skor > 0) sonuc.push({ ...s, skor, eslesen });
  });
  const sira = { stop: 0, dikkat: 1, devam: 2 };
  sonuc.sort((a, b) => (b.skor - a.skor) || (sira[a.a] - sira[b.a]));
  const model = trKatla(girdi.model);
  const notlar = EV_MARKA_NOTLARI.filter(n => n.m.some(m => anahtarGeciyor(model, trKatla(m)))).map(n => n.not);
  return { sorunlar: sonuc.slice(0, 3), notlar };
}

/* Sonucu HTML'e çevirir */
function evAnalizHtml(sonuc) {
  if (!sonuc.sorunlar.length && !sonuc.notlar.length) return "";
  const etiket = { stop: "Acil", dikkat: "Dikkat", devam: "Takip" };
  let h = "";
  sonuc.sorunlar.forEach(s => {
    h += '<div class="bilgi-kart ' + s.a + '"><div class="bilgi-baslik">' + htmlKacis(s.baslik) +
         ' <span class="etiket ' + (s.a === "stop" ? "kirmizi" : s.a === "dikkat" ? "sari" : "yesil") + '">' + etiket[s.a] + '</span>' +
         (s.s ? ' <span class="etiket mavi">Yazılım kaynaklı olabilir</span>' : "") + '</div>' +
         '<div class="bilgi-alt">Olası nedenler</div><ul>' + s.n.map(x => "<li>" + htmlKacis(x) + "</li>").join("") + '</ul>' +
         '<div class="bilgi-alt">Yapılması gerekenler</div><ol>' + s.y.map(x => "<li>" + htmlKacis(x) + "</li>").join("") + '</ol></div>';
  });
  sonuc.notlar.forEach(n => { h += '<div class="kronik-kutu">' + htmlKacis(n) + "</div>"; });
  return h;
}

/* Yapay zekaya gidecek kısa özet */
function evAnalizMetni(sonuc) {
  const p = [];
  sonuc.sorunlar.forEach(s => p.push("- " + s.baslik + " (olası nedenler: " + s.n.slice(0, 3).join("; ") + ")"));
  sonuc.notlar.forEach(n => p.push("- Marka notu: " + n));
  return p.join("\n");
}
