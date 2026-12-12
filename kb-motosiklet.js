/* ============================================================
   MOTOSİKLET / SKUTER BİLGİ TABANI (1000 cc'ye kadar, elektrikli motosiklet dahil)
   Marka veya modele özel iddia içermez; yalnızca tür bazında genel, doğrulanabilir bilgi verir.
   Motosikletlerde standart OBD-II soketi yoktur: arıza kodları markaya özel tanı cihazıyla okunur.
   Bu içerik ön değerlendirmedir; kesin teşhis servis kontrolüyle konur.
   Gerekir: ortak.js

   Alanlar: id, baslik, a (stop|dikkat|devam), t (etiketler; boş = hepsi),
            k (anahtar kelimeler), re (düzenli ifadeler, trKatla'lı metinde aranır),
            lamba (bu gösterge lambaları seçilince de eşleşir), n (nedenler), y (yapılacaklar)
   Etiketler: "ice" yanmalı motor, "ev" elektrikli, "skuter" varyatörlü skuter, "vites" dişli kutulu motosiklet
   ============================================================ */

const MOTO_SINIRI_CC = 1000;

const MOTO_SKUTER_MODELLERI = ["pcx", "nmax", "xmax", "tmax", "forza", "sh125", "sh150", "sh350", "sh mode", "burgman", "vespa", "primavera", "sprint", "gts", "liberty", "medley", "beverly", "agility", "people", "downtown", "xciting", "like", "kymco", "symphony", "cruisym", "jet", "mio", "scoopy", "lead", "adv", "x-adv", "xadv", "skuter", "scooter", "tricity", "aerox", "cygnus", "zuma", "metropolis", "address", "dink", "sr gt", "sr 160", "sxr", "ntorq", "jupiter", "dio", "activa", "zip", "elektrikli bisiklet", "ev-ys", "ev-01", "e-vespa", "iqube", "ather"];

const MOTO_TIPLERI = {
  vites: { ad: "Vitesli motosiklet", ipucu: "Zincir/dişli, debriyaj ve vites kutusu bakımı arıza nedenlerinin başında gelir." },
  skuter: { ad: "Skuter (otomatik, varyatörlü)", ipucu: "Kayış, varyatör ağırlıkları (rulolar) ve kavrama balatası çekiş sorunlarının başlıca nedenidir." },
  ev: { ad: "Elektrikli motosiklet / skuter", ipucu: "Yüksek voltaj batarya ve sürücü ünitesi içerir; yetkisiz müdahale tehlikelidir." }
};

const MOTO_SORUNLARI = [
  {
    id: "fren_kaybi", baslik: "Fren kolu/pedalı boşa gidiyor veya fren tutmuyor", a: "stop", t: [],
    re: [/fren\w*[^.!?\n]{0,40}(tutmuy|tutmaz|bosa|bosta|yumusak|sunger|sona kadar|gidiyor|kacir|yok\b|bitti|kayboldu)/, /(kol|pedal)\w*[^.!?\n]{0,25}(bosa|bosta|sona kadar|gidiyor|gomuluyor|yumusak|sunger)/, /fren (hidrolig|yagi|sivisi|suyu)[^.!?\n]{0,25}(yok|bitti|sizdir|akit|kacak|azal)/],
    n: ["Fren hidroliğinde hava, eksiklik veya sızıntı (hortum, kaliper, ana silindir)",
        "Balatanın bitmesi veya diskin aşınması/eğrilmesi",
        "Ana silindir veya kaliper contalarının yıpranması",
        "Eski, nem çekmiş hidrolik yağı (kaynama ile hava oluşumu)"],
    y: ["Motoru kullanmayın; gerekirse çekici veya nakliye ile servise gidin",
        "Hidrolik seviyesi, sızıntı izi (kaliper, hortum, ana silindir) ve balata kalınlığını kontrol ettirin",
        "Fren sistemi havası alınmadan ve test edilmeden yola çıkmayın",
        "Fren hidroliğini üreticinin belirttiği süreyle (genelde 2 yıl) yenileyin"]
  },
  {
    id: "fren_ses", baslik: "Fren cızırtısı, titreşimi veya tutuşta azalma", a: "dikkat", t: [], lamba: ["fren_balata"],
    k: ["fren cizirti", "fren gicirti", "fren sesi", "balata", "disk fren", "disk egri", "fren titre", "fren kolunda titre", "fren kolu titre", "fren kolu bosluk", "fren zayif", "frenler zayif", "fren titresim"],
    n: ["Balata aşınması veya cam gibi sertleşmesi (ısınma)",
        "Disk yüzeyinde aşınma, oluklanma veya eğrilik (fren kolunda titreme yapar)",
        "Kaliper pistonlarının yapışması, kaliper kızağının kuruması",
        "Fren hidroliğinde hava veya eskimiş yağ"],
    y: ["Balata kalınlığını ve disk yüzeyini kontrol ettirin; ön ve arka balatayı birlikte bakın",
        "Disk kalınlığı üretici sınırının altındaysa diski değiştirin",
        "Kaliper temizliği/yağlaması ve hidrolik yenilemesi yaptırın",
        "Düzelene kadar sakin sürün, takip mesafesini artırın"]
  },
  {
    id: "zincir_kopma", baslik: "Zincir koptu, atladı veya dişliden çıktı", a: "stop", t: ["vites"],
    re: [/zincir\w*[^.!?\n]{0,30}(kopt|atlad|atliyor|cikti|firlad|dustu|dusuyor|kirildi|sarkti)/, /(arka teker|teker)\w*[^.!?\n]{0,20}kilitlen/],
    n: ["Aşırı gevşek veya aşınmış zincir ve dişliler",
        "Bakımsız (kuru, paslı) zincirde halka sıkışması",
        "Zincir ayarının yanlış yapılması veya yağ eksikliği",
        "Arka tekerlek kilitlenmesi: zincir veya dişlinin parçası sıkışmış olabilir"],
    y: ["Hemen güvenli yerde durun, kopan zincir bacağa veya arka tekere zarar verebilir",
        "Kuplaj/ön dişli kapağında ve arka tekerde hasar var mı kontrol ettirin",
        "Zincir ve ön/arka dişli takımını birlikte değiştirin; yalnızca zincir değiştirmek ömrü kısaltır",
        "Zinciri düzenli yağlayın ve gerginliğini kullanım kılavuzundaki değerde tutun"]
  },
  {
    id: "zincir_bakim", baslik: "Zincir sesi, gevşeklik veya dişli aşınması", a: "dikkat", t: ["vites"],
    k: ["zincir", "dişli", "disli", "zincir ses", "zincir gicirti", "zincir sarkiyor", "zincir gevsek", "pinyon", "kuplaj", "zincir takirti", "zincir cikarti"],
    n: ["Zincir yağsız veya aşırı kirli",
        "Zincir gerginliği fazla gevşek ya da fazla sıkı",
        "Ön/arka dişlilerde dişlerin kancalaşması (aşınma)",
        "Zincir halkalarında sıkışma (ayakta tutulduğunda bazı halkalar dönmez)"],
    y: ["Zincir gerginliğini ve hizasını kontrol edin; her 500–1000 km'de yağlayın",
        "Dişliler 'köpekbalığı yüzgeci' gibi sivriyse set (zincir + dişliler) değiştirin",
        "Zincir yağı olarak zincir spreyi kullanın; motor yağı veya gres kullanmayın",
        "Gevşek ya da sıkı zincirde yola çıkmayın, kopma ve şanzıman yatağı hasarı riski vardır"]
  },
  {
    id: "skuter_kayis", baslik: "Skuterde gaz almasına rağmen çekmiyor, kalkışta titreme, kayış/varyatör sorunu", a: "dikkat", t: ["skuter"],
    k: ["varyator", "kayis", "makara", "rulo", "kalkista titre", "kalkista sars", "gaz aliyor cekmiyor", "devir yukseliyor ama", "hiz almiyor", "cekmiyor", "tirmaniyor", "kavrama balata", "tahrik", "gaz verince devir"],
    n: ["Varyatör kayışının aşınması, çatlaması veya yağlanması",
        "Varyatör ağırlıklarının (rulolarının) aşınması",
        "Kavrama (debriyaj) balatasının aşınması veya kayması",
        "Aşırı ısınmış, yağlı varyatör bölgesi (yağ sızdıran keçe)"],
    y: ["Kayış, rulolar ve kavrama balatasını açtırarak ölçtürün; üretici sınır değerleriyle karşılaştırılır",
        "Kayış ve ruloları birlikte değiştirmek genelde en sağlıklısıdır",
        "Varyatör kapağında yağ varsa keçe/yağ sızıntısını da giderin",
        "Kayış bakımı üretici aralığında yapılmalıdır; geciktirmek yolda kalma riskini artırır"]
  },
  {
    id: "debriyaj", baslik: "Debriyaj kayması, sertliği veya geç ayırması", a: "dikkat", t: ["vites"],
    k: ["debriyaj", "kavrama", "kayiyor", "kayma", "debriyaj sert", "debriyaj ayirmiyor", "debriyaj yapismiyor", "debriyaj yagi", "vites atinca ileri", "devir artiyor hiz artmiyor"],
    n: ["Debriyaj balata/disklerinin aşınması",
        "Debriyaj teli gevşek ya da pas yapmış (veya hidrolik sistemde hava)",
        "Yağ cinsi uygun değil (ıslak debriyajlı motorda JASO MA/MA2 gerekir; sürtünme düşürücü katkılı yağ kaydırır)",
        "Debriyaj yaylarının zayıflaması"],
    y: ["Tel boşluğunu (serbest oyun) kılavuz değerine ayarlatın veya hidrolik sistemi kontrol ettirin",
        "Yağın JASO MA/MA2 uyumlu olduğundan emin olun",
        "Debriyaj disk, plaka ve yayları ölçtürüp gerekirse set olarak yenileyin",
        "Yüklü, yokuşlu sürüşten kaçının; kayma arttıkça yolda kalma ihtimali artar"]
  },
  {
    id: "vites_sorun", baslik: "Vites girmiyor, boşa düşüyor veya nötr bulunamıyor", a: "dikkat", t: ["vites"],
    k: ["vites girmiyor", "vites atmiyor", "bosa dusuyor", "bosa atiyor", "notr", "vites zor", "vites sert", "vites pedali", "vites atlama", "vites kaciriyor", "vitese girmiyor"],
    n: ["Şanzıman yağı eksik veya uygunsuz",
        "Vites pedalı mekanizması/bağlantı gevşekliği ya da eğrilik (düşme sonrası)",
        "Debriyaj tam ayırmıyor",
        "Şanzıman içi (vites çatalı, dişli) aşınması"],
    y: ["Yağ seviyesini ve cinsini kontrol edin; debriyaj ayarını yaptırın",
        "Vites pedalı ve bağlantılarında eğrilik/boşluk var mı baktırın",
        "Vites boşa düşüyorsa sürüşe devam etmeyin, ani güç kesilmesi tehlikelidir",
        "Düzelmezse şanzıman iç kontrolü yaptırın"]
  },
  {
    id: "lastik", baslik: "Lastik basıncı, aşınması veya patlak riski", a: "dikkat", t: [],
    k: ["lastik", "lastigi inik", "lastik hava", "patlak", "civi", "teker hava", "lastik asinma", "lastik catlak", "lastik yaslanma"],
    re: [/lastik\w*[^.!?\n]{0,15}(patlad|yarildi|balon|sisti|bosald|iniyor)/],
    n: ["Hava basıncının eksik/fazla olması (kontrol dayanıklılığını bozar)",
        "Lastik dişinin aşınması veya yaşlanma (DOT tarihi 5–6 yılı geçmiş)",
        "Çivi/delik, supap sızıntısı veya jant sızdırması",
        "Yan duvarda yarık, çıkıntı (balon) hasarı"],
    y: ["Soğuk lastikte basıncı üreticinin belirttiği (etiket/kılavuz) değere getirin; her iki lastiği ayrı ayrı kontrol edin",
        "Yan duvarda çatlak veya balon varsa lastik hemen değişmeli",
        "Patlak onarım macunu ile uzun yola devam etmeyin, geçici çözümdür",
        "Lastikleri DOT tarihine ve diş derinliğine göre yenileyin"]
  },
  {
    id: "gidon_sallanma", baslik: "Gidon titremesi / sallanması (yalpa), direksiyon hakimiyeti kaybı", a: "stop", t: [],
    re: [/gidon\w*[^.!?\n]{0,35}(titr|sallan|yalpa|savrul|oynuyor|kilitlen|kayma|hakimiyet|kontrol)/, /(yalpa|savrulma|ani sallantı|ani sallanti)/, /motor\w*[^.!?\n]{0,20}(yalpa|savrul|sallan)/],
    n: ["Ön lastiğin dengesiz (balansı bozuk) veya basıncının hatalı olması",
        "Direksiyon yatağında gevşeklik veya aşınma",
        "Ön tekerlek yatağı, çatal veya jantta hasar/eğrilik",
        "Arka amortisör/rot ayarı hatası, yük dağılımı, lastik aşınması"],
    y: ["Hızı yavaşça düşürün: ani fren ve gaz kesme yapmayın, gidonu gevşek tutun",
        "Güvenli yerde durup gidonu, ön tekeri ve lastik basıncını kontrol edin",
        "Ön balans, direksiyon yatağı boşluğu ve çatal eğriliği için servise götürün",
        "Düzelmeden yüksek hızda sürmeyin"]
  },
  {
    id: "catal_amortisor", baslik: "Ön çatal / amortisör yağ sızdırıyor, çökük veya tıkırtı yapıyor", a: "dikkat", t: [],
    k: ["catal", "amortisor", "amortisor sizdir", "yag sizdir", "catal yag", "catal keçe", "catal kece", "cokuk", "cokme", "arka amor", "suspansiyon", "susp"],
    n: ["Çatal keçesinin yıpranması (yağ sızıntısı, fren diskine bulaşırsa fren tehlikelidir)",
        "Çatal veya amortisör yağının eskimesi ya da seviyesinin düşmesi",
        "Yay yorulması veya amortisörün ömrünü doldurması",
        "Çatal boruları (stanşonlar) üzerinde pas/çizik"],
    y: ["Çatal borusunda yağ izi ve fren diskine bulaşma var mı bakın; bulaşmışsa kullanmayın, frende kayıp olur",
        "Keçe ve yağ değişimi yaptırın; stanşonları temizletin",
        "Arka amortisörü ve yay önyükünü yük durumunuza göre ayarlatın",
        "Düzenli bakım aralığını (genelde 2–3 yıl veya belirli km) takip edin"]
  },
  {
    id: "direksiyon_yatagi", baslik: "Gidon boşluğu, bir yana çekme, düz gitmeme", a: "dikkat", t: [],
    k: ["gidon bosluk", "gidon tik", "direksiyon yatagi", "bir yana cekiyor", "duz gitmiyor", "saga cekiyor", "sola cekiyor", "on takim tik", "on tarafta tik"],
    n: ["Direksiyon yatağının gevşemesi veya aşınması",
        "Ön tekerlek yatağı boşluğu",
        "Çatalın eğrilmesi (düşme/çukur sonrası) veya hizasızlık",
        "Lastik basınç farkı veya düzensiz lastik aşınması"],
    y: ["Ön tekeri havaya kaldırarak gidonu sağa-sola çevirip tıkırtı/boşluk testi yaptırın",
        "Direksiyon yatağı sıkma ve yağlama veya değişim",
        "Çatal ve jant hizasını kontrol ettirin",
        "Düşme/çukur sonrası başladıysa servis kontrolü olmadan hızlanmayın"]
  },
  {
    id: "mars_aku", baslik: "Marş basmıyor, akü zayıf veya çalıştırmada zorluk", a: "dikkat", t: ["ice"], lamba: ["aku_sarj"],
    k: ["mars", "marsa basmiyor", "mars basmiyor", "aku bitti", "aku zayif", "tik tik", "tık tık", "calismiyor", "calistiramiyorum", "ilk basista", "kontak", "rolesi", "role", "kick", "pedal ile calistir"],
    n: ["Akünün zayıflaması veya boşalması (kısa mesafe, uzun park, soğuk hava)",
        "Aküde kutup oksitlenmesi veya gevşek bağlantı, kablo/şase sorunu",
        "Marş rölesi veya marş motoru arızası",
        "Yan sehpa, debriyaj/vites nötr anahtarı gibi emniyet şalterleri devrede olması",
        "Şarj sistemi yetersiz (regülatör/alternatör), akü dolmuyor"],
    y: ["Akü voltajını ölçtürün (dinlenmede yaklaşık 12,6 V; çalışırken yaklaşık 13,5–14,8 V arası beklenir)",
        "Kutup başlarını ve topraklama bağlantılarını temizleyip sıkın",
        "Yan sehpa kalkık mı, vites nötr mu, kill (stop) anahtarı RUN konumunda mı kontrol edin",
        "Kick starter varsa motoru onunla çalıştırmayı deneyin; akü sürekli bitiyorsa şarj sistemini ölçtürün"]
  },
  {
    id: "yakit_beslemesi", baslik: "Çalışmıyor, yakıt gelmiyor veya zor çalışıyor", a: "dikkat", t: ["ice"],
    k: ["yakit gelmiyor", "benzin gelmiyor", "benzin pompasi", "yakit pompasi", "enjektor", "karburator", "jikle", "musluk", "tank havalandirma", "benzin bitti", "yakit filtresi", "sogukta zor calisiyor", "zor calisiyor", "calismiyor"],
    n: ["Yakıt pompası veya filtresi tıkalı (enjeksiyonlu motorlarda)",
        "Karbüratör jikle/jetlerinin kirlenmesi (karbüratörlü motorlarda); uzun beklemede yakıt bozulması",
        "Tank havalandırma hortumunun tıkanması, benzin musluğu (vakumlu) arızası",
        "Buji, bobin veya enjektör arızası; kill anahtarı yanlış konumda",
        "Kirli veya yanlış yakıt"],
    y: ["Önce yakıt seviyesini, kill (stop) anahtarını ve yan sehpa sensörünü kontrol edin",
        "Uzun süre kullanılmadıysa yakıtı değiştirtin, karbüratör temizliği yaptırın",
        "Yakıt pompası sesi (kontakta kısa uğultu) duyuluyor mu, buji kıvılcımı var mı baktırın",
        "Arıza lambası yanıyorsa tanı cihazıyla kayıt taratın"]
  },
  {
    id: "rolanti_stop", baslik: "Rölantide stop ediyor, rölanti dalgalı veya gazı kesince sönüyor", a: "dikkat", t: ["ice"],
    k: ["rolanti", "stop ediyor", "soniyor", "sonuyor", "gaz kesince", "devir dalgalaniyor", "devir dusuyor", "stop etti", "vites takinca"],
    n: ["Hava filtresinin tıkanması, emme kaçağı, gaz kelebeği kirlenmesi",
        "Karbüratörde rölanti jeti/ayarı veya jikle sorunu",
        "Buji/bobin zayıflığı veya rölanti hava (ISC/IACV) valfi sorunu",
        "Yan sehpa/vites nötr anahtarı arızası: vites takınca veya sehpa inikken motor sönebilir",
        "Yakıt kalitesi, akü/şarj zayıflığı"],
    y: ["Hava filtresini ve bujiyi kontrol/temizleyin ya da yenileyin",
        "Gaz kelebeği temizliği ve rölanti ayarı (senkron) yaptırın",
        "Yan sehpa ve nötr anahtarının çalışmasını test ettirin",
        "Tekrarlıyorsa tanı cihazı ile arıza kaydına bakın"]
  },
  {
    id: "guc_kaybi", baslik: "Tekleme, güç kaybı veya çekiş zayıflığı", a: "dikkat", t: ["ice"], lamba: ["motor_ariza"],
    k: ["tekle", "tekliyor", "guc kayb", "guc dusuk", "cekmiyor", "cekis", "gaz tepki", "boguluyor", "silkeleniyor", "hizlanmiyor", "patlama"],
    n: ["Buji veya buji kapağı/bobin zayıflığı",
        "Hava filtresi tıkalı veya emme kaçağı",
        "Yakıt filtresi/pompası zayıf, kirli enjektör veya karbüratör jetleri",
        "Sensör hatası (gaz kelebeği konum, hava sıcaklık/basınç, oksijen), egzozda tıkanıklık",
        "Valf boşluğunun bozulması (valf ayarı)"],
    y: ["Buji, bobin kapağı ve hava filtresini kontrol edin; periyodik bakımı yapın",
        "Yakıt sistemini ve enjektör/jet temizliğini ölçtürün",
        "Valf boşluğunu üretici aralığında kontrol ettirin",
        "Arıza lambası varsa marka tanı cihazıyla kod taratın"]
  },
  {
    id: "asiri_isinma", baslik: "Aşırı ısınma / hararet", a: "stop", t: ["ice"], lamba: ["hararet_su"],
    k: ["hararet", "asiri isin", "kaynadi", "kaynıyor", "kayniyor", "sicaklik gosterge", "fan calismiyor", "radyator", "sogutma", "antifriz", "motor cok isiniyor", "cok isiniyor"],
    n: ["Sıvı soğutmalı motorda soğutma sıvısı eksikliği, sızıntı veya hava kabarcığı",
        "Fan, fan rölesi/sensörü, termostat veya su pompası arızası",
        "Radyatör peteğinin tıkanması veya dışarıdan kirlenmesi",
        "Hava soğutmalı motorda: yağ eksikliği/yaşlanması, trafikte uzun bekleme, zayıf hava akışı",
        "Zayıf karışım (yakıt/hava) veya emme kaçağı"],
    y: ["Hemen güvenli yerde durup motoru kapatın; motor soğumadan radyatör kapağını açmayın",
        "Soğuyunca soğutma sıvısı ve yağ seviyesini kontrol edin",
        "Fan ve termostat çalışmasını, hortum/radyatör sızıntısını kontrol ettirin",
        "Aşırı ısınan motorla yola devam etmeyin; motor sıkışması ve conta hasarı olabilir"]
  },
  {
    id: "yag_basinc", baslik: "Yağ lambası yanıyor, yağ azalıyor veya yağ basıncı düşük", a: "stop", t: ["ice"], lamba: ["yag_basinci"],
    re: [/yag\w*[^.!?\n]{0,30}(lamba|basinc|ikaz|uyari|azal|bitti|yok|yakiyor|eksil|kalmadi)/, /(motor|silindir)\w*[^.!?\n]{0,25}yag\w*[^.!?\n]{0,15}(yakiyor|azaliyor|aliyor)/],
    n: ["Yağ seviyesi düşük (motosikletlerde yağ tüketimi normal olabilir, ancak sınırı aşmamalı)",
        "Yağ pompası/filtresi veya yağ basınç şalteri arızası",
        "Aşınmış segman/subap keçesi nedeniyle yağ yakma (mavi duman)",
        "Yağ kaçağı (karter, filtre, conta) veya yanlış/eskimiş yağ"],
    y: ["Motoru derhal durdurun; devam etmek motoru kullanılmaz hale getirebilir",
        "Motoru düz zeminde dik tutup bekleyip yağ gözetleme camı/çubuktan seviyeye bakın",
        "Eksikse üretici yağıyla tamamlayın; lamba sönmüyorsa çalıştırmayın ve servise çektirin",
        "Yağ ve filtreyi periyodunda değiştirin; yağ cinsini kılavuza göre seçin"]
  },
  {
    id: "yag_secimi", baslik: "Yağ seçimi, yağ tüketimi ve bakım periyodu", a: "devam", t: ["ice"],
    k: ["yag degisim", "yag secimi", "yag cinsi", "hangi yag", "yag tuketimi", "periyodik bakim", "yag bakimi", "10w40", "10w-40", "jaso"],
    n: ["Islak debriyajlı motosikletlerde (çoğu vitesli motor) JASO MA/MA2 standardı gerekir",
        "Skuterlerde (ayrı debriyaj/şanzıman) JASO MB yağlar tercih edilir",
        "Viskozite ve yağ hacmi modele göre değişir (kılavuz esastır)"],
    y: ["Kılavuzdaki yağ cinsi, viskozite ve hacim değerini kullanın",
        "Yağı ve yağ filtresini üretici periyodunda (genelde 3.000–10.000 km arası, kullanıma göre) değiştirin",
        "Yağ seviyesini araç düz ve motor soğukken/sıcakken (kılavuzdaki yönteme göre) kontrol edin"]
  },
  {
    id: "sarj_sistemi", baslik: "Şarj sistemi: farlar zayıf, akü sürekli bitiyor, regülatör ısınıyor", a: "dikkat", t: ["ice"], lamba: ["aku_sarj"],
    k: ["sarj", "regulator", "alternator", "stator", "far zayif", "far soniyor", "aku sürekli", "aku surekli", "voltmetre", "voltaj dusuk", "aku kaynıyor", "aku kaynayan"],
    n: ["Regülatör/redresör arızası (aşırı şarj veya yetersiz şarj yapar)",
        "Stator (jeneratör) sargısı yanması",
        "Kablo/soket oksitlenmesi veya ısınması",
        "Akünün ömrünü doldurması, aşırı elektrikli aksesuar yükü"],
    y: ["Çalışır haldeyken akü kutuplarında voltaj ölçtürün: yaklaşık 13,5–14,8 V arası beklenir",
        "Şarj konnektörleri ve regülatör fişini kontrol ettirin (sıklıkla eriyen/kararan fişler olur)",
        "Aşırı şarj (15 V üzeri) durumunda akü şişebilir veya sızdırabilir, hemen servise gidin",
        "Ek aksesuar (usb, ısıtmalı gidon, ek far) güç ihtiyacını kontrol ettirin"]
  },
  {
    id: "far_sinyal", baslik: "Far, sinyal veya stop lambası arızası", a: "dikkat", t: [],
    k: ["far yanmiyor", "sinyal", "stop lambasi", "ampul", "sigorta", "far", "korna", "flasor", "sinyal hizli", "yanip soniyor"],
    n: ["Ampul veya LED modülü arızası; LED aksesuar sonrası sinyal hızlı yanıp sönmesi (yük uyumsuzluğu)",
        "Sigorta atması veya gevşek soket",
        "Anahtar takımı (gidon şalteri) kontak sorunu",
        "Şarj sistemi/regülatör kaynaklı voltaj dalgalanması"],
    y: ["Sigorta kutusunu ve soketleri kontrol edin",
        "Ampulleri aynı watt değerde değiştirin; LED'e geçişte röleyi/rezistansı uygun seçin",
        "Fren stop ve sinyal çalışmadan trafikte seyretmeyin; görünürlük güvenliği için önemli"]
  },
  {
    id: "fi_lambasi", baslik: "Motor arıza (FI/MIL) lambası ve tanı kodları", a: "dikkat", t: ["ice"], lamba: ["motor_ariza"],
    k: ["fi lambasi", "fi arıza", "fi ariza", "enjeksiyon lambasi", "ariza lambasi", "motor arıza lambasi", "check engine", "mil lambasi", "ecu", "motor ariza", "kod okut"],
    n: ["Sensör arızası (gaz kelebeği konum, hava sıcaklığı/basıncı, oksijen, yatış/devrilme sensörü)",
        "Yakıt/ateşleme sistemi (enjektör, bobin, pompa) hatası",
        "Akü voltajı düşüklüğü veya zayıf bağlantı kaynaklı geçici hata",
        "Marka kodu göstergeden 'flash' ile veya tanı cihazı ile okunur: motosikletlerde standart OBD-II soketi yoktur"],
    y: ["Yetkili/özel servisten markaya uygun tanı cihazıyla kayıt taratın",
        "Lamba sabit yanıyorsa dikkatli kısa mesafe, yanıp sönüyorsa (ateşleme/yakıt hatası riski) sürüşü bırakın",
        "Akü ve şarj sistemini de ölçtürün, çünkü düşük voltaj sahte hata üretir",
        "Hata kayıtlarını kendi başınıza silmeyin; önce nedeni bulun"]
  },
  {
    id: "abs_cekis", baslik: "ABS veya çekiş kontrol (TCS) lambası", a: "dikkat", t: [], lamba: ["abs_esp_ebs", "moto_cekis"],
    k: ["abs lamba", "abs yaniyor", "abs ariza", "cekis kontrol", "tcs", "kayma kontrol", "abs sensor", "teker hiz sensoru", "abs"],
    n: ["Tekerlek hız sensörü kirli, kablosu hasarlı veya mesafesi bozuk",
        "Sensör (reluktör) halkasında kırık, kirlenme veya pas",
        "Düşük akü voltajı, sigorta/soket arızası",
        "ABS modülü/hidrolik ünite arızası; lastik çapı değişikliği"],
    y: ["ABS devre dışı kalsa da normal fren çalışır; ancak kaygan zeminde tekerlek kilitlenebilir, mesafeyi artırın",
        "Sensörleri ve halkaları temizletip kablo/soket kontrolü yaptırın",
        "Akü voltajını ve sigortaları kontrol ettirin",
        "Lamba kalıcıysa ABS kayıtlarını tanı cihazıyla okutun"]
  },
  {
    id: "yakit_kacagi", baslik: "Benzin kokusu veya yakıt sızıntısı", a: "stop", t: ["ice"],
    re: [/(benzin|yakit)\w*[^.!?\n]{0,25}(koku|kacak|sizdir|akiyor|damliyor|fiskir|tasiyor)/, /benzin kokusu/],
    n: ["Yakıt hortumu, kelepçe veya tank bağlantısında sızıntı",
        "Karbüratör şamandırası/iğnesi takılması (taşma)",
        "Yakıt pompası/enjektör contası, tank kapağı veya havalandırma sorunu",
        "Devrilme sonrası tank/hortum hasarı"],
    y: ["Motoru kapatın, sigara ve kıvılcımdan uzak durun, sıcak egzoza damlıyorsa yangın riskidir",
        "Sızıntı kaynağını görmeden çalıştırmayın",
        "Hortumları, kelepçeleri ve karbüratör taşma hortumunu kontrol ettirin",
        "Yakıtla birlikte yol almayın; gerekirse nakliye isteyin"]
  },
  {
    id: "duman_patlama", baslik: "Egzozdan duman, patlama veya geri tepme", a: "dikkat", t: ["ice"],
    k: ["mavi duman", "beyaz duman", "siyah duman", "duman", "egzoz patl", "egzozdan patl", "geri tepme", "patliyor", "backfire", "egzoz ses", "egzoz delik"],
    n: ["Mavi duman: yağ yakma (segman, subap keçesi) veya aşırı yağ seviyesi",
        "Siyah duman: zengin karışım (hava filtresi, karbüratör ayarı, enjektör)",
        "Beyaz duman: soğukta normal buhar; uzun sürerse ve sıvı soğutmalıda soğutma suyu azalıyorsa conta arızası",
        "Egzoz patlaması: zayıf karışım, egzoz kaçağı, ateşleme/valf sorunu"],
    y: ["Duman rengini ve ne zaman olduğunu not edin (soğukta, yükte, gaz keserken)",
        "Yağ ve soğutma sıvısı seviyesini takip edin; azalıyorsa servise gidin",
        "Hava filtresi, buji ve yakıt/hava ayarı kontrolü",
        "Egzoz birleşim yerlerinde kaçak ve conta sorunu için baktırın"]
  },
  {
    id: "motor_ses", baslik: "Motordan metalik ses, tıkırtı veya vuruntu", a: "dikkat", t: ["ice"],
    k: ["motordan ses", "metal ses", "tikirti", "takirti", "vuruntu", "cingirak", "cingirtidir", "valf sesi", "zaman zinciri", "zincir gerg", "tik tik", "tak tak", "pistonda ses", "kumaş sesi", "cirtlama"],
    n: ["Valf boşluğunun bozulması (genelde soğukta belirgin tıkırtı)",
        "Zaman zinciri gergisinin zayıflaması (çıngırak sesi)",
        "Yağ eksikliği/yağ basıncı düşüklüğü",
        "Piston/segman veya krank yatağı aşınması (derin vuruntu: ciddi)",
        "Düşük oktanlı yakıt/ erken ateşleme (vuruntu)"],
    y: ["Yağ seviyesini hemen kontrol edin",
        "Derin, hızla artan vuruntu varsa motoru kullanmayın",
        "Valf ayarı ve zaman zinciri gergisi kontrolü yaptırın",
        "Önerilen oktanlı yakıtı ve doğru yağı kullanın"]
  },
  {
    id: "titresim", baslik: "Aşırı titreşim veya sarsıntı", a: "dikkat", t: [],
    k: ["titresim", "titriyor", "titresiyor", "sarsiyor", "vibrasyon", "gidon titriyor", "motor titriyor", "balans"],
    n: ["Lastik dengesizliği, jant eğriliği veya yanlış basınç",
        "Gevşek cıvata, motor/şase bağlantıları veya gevşemiş takozlar",
        "Zincir/dişli aşınması, tekerlek yatağı boşluğu",
        "Motor ateşleme sorunu (tek silindirin çalışmaması gibi) veya ayarsız karbüratör senkronu"],
    y: ["Önce lastik basıncı ve balansı kontrol edin",
        "Gevşeyen cıvata, egzoz bağlantısı, ayna ve tekerlek aksı sıkılığını kontrol ettirin",
        "Hıza göre değişiyorsa tekerlek/jant ve yatak, devire göre ise motor tarafı araştırın",
        "Ani artan şiddetli titreşimde sürüşü bırakın"]
  },
  {
    id: "yan_sehpa_sensor", baslik: "Yan sehpa/nötr anahtarı sorunu: vites takınca veya sehpa inikken motor sönüyor", a: "dikkat", t: ["vites"],
    k: ["yan sehpa", "sehpa sensor", "sehpa sali", "sehpa switch", "vites takinca soniyor", "vites takinca stop", "motor soniyor vites", "sehpa", "notr lamba"],
    n: ["Yan sehpa anahtarında kir, paslanma veya arıza",
        "Nötr/debriyaj emniyet anahtarı veya kablo hasarı",
        "Bu sistemin amacı sehpa iniğinde sürüşü engellemektir; arıza yanlış tetikleme yapar"],
    y: ["Anahtarı temizleyip kablo ve soketi kontrol ettirin",
        "Emniyet anahtarını devre dışı bırakmak (köprülemek) önerilmez: sehpa inikken devrilme riski yaratır",
        "Arızalı anahtarı yenileyin"]
  },
  {
    id: "immobilizer", baslik: "İmmobilizer / anahtar tanıma sorunu", a: "dikkat", t: [], lamba: ["moto_immobilizer"],
    k: ["immobilizer", "anahtar tanimiyor", "anahtar algilamiyor", "anahtar lambasi", "akilli anahtar", "smart key", "kontak anahtari", "chip", "anahtar sorun"],
    n: ["Anahtar çipi (transponder) arızası veya pilinin bitmesi (akıllı anahtarda)",
        "Anten halkası veya anahtar çevresi soket arızası",
        "Düşük akü voltajı, ECU eşleşme sorunu"],
    y: ["Yedek anahtarı deneyin; akıllı anahtarın pilini değiştirin",
        "Akü voltajını kontrol edin",
        "Anten/soket kontrolünü ve gerekirse anahtar yeniden eşleştirmeyi yetkili servise yaptırın"]
  },
  {
    id: "kaza_sonrasi", baslik: "Devrilme / düşme / kaza sonrası kontrol", a: "stop", t: [],
    re: [/(yere dustu|devrildi|devrilme|kaza yapt|kaza sonras|yere yatti|dustum|dusme sonras)/],
    k: ["devrildi", "devrilme", "dustum", "yere dustu", "kaza yap", "kaza sonras", "yere yatti"],
    n: ["Çatal, gidon, jant veya direksiyon yatağında görünmeyen eğrilik",
        "Fren/vites kolu, fren hidroliği hortumu veya kaliper hasarı",
        "Yakıt/yağ sızıntısı, kablo ve soket hasarı, şase çatlağı",
        "Ön/arka tekerlek hizasızlığı ve zincir/dişli hasarı"],
    y: ["Sürmeden önce gidon, çatal, fren/vites kolları, fren hidroliği ve lastik/jantı görsel kontrol edin",
        "Yağ/yakıt sızıntısı veya gidon eğikliği varsa kullanmayın",
        "Servise çekilip çatal, hizalama ve fren testinden geçirilmeden yüksek hızda sürmeyin",
        "Kendi sağlığınızı da kontrol edin; kask darbe aldıysa kaskı değiştirin"]
  },
  {
    id: "gaz_kolu", baslik: "Gaz kolu takılıyor / geri dönmüyor", a: "stop", t: ["ice"],
    re: [/gaz\w*\s*(kolu|teli|kelebegi|kablosu)[^.!?\n]{0,30}(takil|sikis|geri gelmiy|donmuy|kesmiy|yapis|agir)/, /kendi kendine (hizlan|gaz)/, /gaz (kesmiyor|kesilmiyor)/],
    n: ["Gaz teli paslanması, yağsızlık veya kıvrılması",
        "Gaz kelebeği gövdesinin kirlenmesi, geri dönüş yayının zayıflaması",
        "Gidon sağ grubunda (gaz kolu mekanizması) kirlilik veya hasar",
        "Elektronik gaz (ride-by-wire) modülü hatası"],
    y: ["Ani hızlanmada debriyajı çekin veya vitesi boşa alıp kill (stop) anahtarıyla motoru kapatın, sonra frenleyin",
        "Gaz teli/gaz kolu mekanizmasını yağlatın veya telini değiştirin",
        "Düzelmeden aracı kullanmayın"]
  },
  {
    id: "sivi_sizinti", baslik: "Yağ veya soğutma sıvısı sızıntısı", a: "dikkat", t: ["ice"],
    k: ["yag sizinti", "yag damliyor", "yag kacagi", "sizinti", "damliyor", "kacak", "antifriz kacak", "su kacagi", "conta kacagi", "karter", "yag akiyor"],
    n: ["Karter/kapak contası, yağ filtresi veya tahliye cıvatası contası",
        "Çatal keçesi veya amortisör sızıntısı",
        "Sıvı soğutmalıda hortum, radyatör, su pompası keçesi",
        "Zincir/dişli bölgesine yağ sıçraması (ön dişli keçesi)"],
    y: ["Altına karton koyarak sızıntının rengini ve yerini belirleyin (yağ kahve, soğutma sıvısı yeşil/kırmızı/mavi)",
        "Sızıntı kaynağını temizleyip tekrar kontrol ettirin",
        "Yağ ve soğutma sıvısı seviyelerini düzenli takip edin; fren diskine bulaşan yağ tehlikelidir"]
  },
  {
    id: "ev_yuksek_voltaj", baslik: "Elektrikli motosiklet: yüksek voltaj / batarya uyarısı", a: "stop", t: ["ev"], lamba: ["ev_yuksek_voltaj"],
    re: [/yuksek voltaj/, /batarya\w*[^.!?\n]{0,25}(isin|sisti|duman|koku|yandi|yanik|sizdir|dusuyor|hata|ariza)/, /(izolasyon|yalitim)\w*[^.!?\n]{0,15}(hata|ariza|dusuk|uyari)/],
    k: ["yuksek voltaj", "batarya", "bms", "hucre", "izolasyon"],
    n: ["Batarya yönetim sistemi (BMS) arızası veya hücre dengesizliği",
        "Yalıtım (izolasyon) hatası veya kablo/soket hasarı",
        "Aşırı ısınma, su/nem girişi, mekanik darbe sonrası hasar",
        "Şarj sistemi veya konnektör arızası"],
    y: ["Motosikleti güvenli yerde durdurup kapatın; turuncu kablolara ve batarya kapağına dokunmayın",
        "Duman, koku veya şişme varsa araçtan uzaklaşın, gerekirse 112'yi arayın",
        "Yalnızca yetkili elektrikli araç servisine çekici/nakliye ile taşıyın",
        "Yüksek voltaj parçalarına yetkisiz müdahale tehlikelidir"]
  },
  {
    id: "ev_sarj_menzil", baslik: "Elektrikli motosiklet: şarj olmuyor veya menzil düştü", a: "dikkat", t: ["ev"], lamba: ["ev_sarj", "ev_sogutma"],
    k: ["sarj olmuyor", "sarj", "menzil", "menzil dusuk", "batarya bitiyor", "hizli bitiyor", "sarj aleti", "sarj portu", "sarj hatasi", "sarj kablosu"],
    n: ["Şarj aleti, kablo veya soketin arızası/oksitlenmesi",
        "Düşük hava sıcaklığı (menzil belirgin düşer, şarj yavaşlar)",
        "Batarya sağlık kaybı (kapasite düşüşü) veya hücre dengesizliği",
        "Yüksek hız, ağır yük ve agresif kullanım menzili azaltır"],
    y: ["Şarj aletini ve prizi başka bir kaynakta deneyin, şarj portunu temizleyin (kuru)",
        "Soğukta bataryayı kapalı alanda şarj edin; aşırı sıcakta şarj etmeyin",
        "Menzil sürekli düşüyorsa batarya sağlık testi (SOH) için yetkili servise gidin",
        "Uzun süre kullanılmayacaksa bataryayı yaklaşık %40–60'ta saklayın"]
  },
  {
    id: "ev_guc_siniri", baslik: "Elektrikli motosiklet: güç kesiliyor veya sınırlı mod", a: "dikkat", t: ["ev"], lamba: ["ev_guc_sinir"],
    k: ["guc kesiliyor", "guc sinir", "eco mod", "yavaslama", "kaplumbaga", "motor kesiyor", "surucu", "kontrolor", "controller", "kesiliyor"],
    n: ["Batarya veya sürücü (kontrolör) aşırı ısınması, koruma moduna geçiş",
        "Düşük şarj seviyesi veya soğuk batarya nedeniyle güç sınırlaması",
        "Motor sensörü (hall) veya kablo hatası",
        "Gaz kolu sensörü ya da kontrolör arızası"],
    y: ["Durup soğumasını bekleyin; sıcaksa gölgede dinlendirin",
        "Şarj seviyesini kontrol edin; hata kodunu göstergeden not edin",
        "Tekrarlıyorsa yetkili elektrikli araç servisinde tanı yaptırın"]
  }
];

function motoTipiBul(girdi) {
  const yakit = girdi.yakit || "";
  if (yakit === "Elektrikli") return "ev";
  if (girdi.secim === "moto_cvt") return "skuter";
  if (girdi.secim && girdi.secim !== "") return "vites";
  const model = trKatla(girdi.model || "");
  if (MOTO_SKUTER_MODELLERI.some(m => anahtarGeciyor(model, trKatla(m)))) return "skuter";
  return "vites";
}

/* girdi: { metin, model, yakit, secim, lambalar, kodlar } */
function motoAnaliz(girdi) {
  const tip = motoTipiBul(girdi);
  const lambalar = girdi.lambalar || [];
  const metin = trKatla((girdi.metin || "") + " " + (girdi.model || "")).replace(/\s+/g, " ");
  const etiketler = tip === "ev" ? ["ev"] : tip === "skuter" ? ["ice", "skuter"] : ["ice", "vites"];
  const sorunlar = [];
  MOTO_SORUNLARI.forEach(s => {
    if (s.t.length && !s.t.some(x => etiketler.includes(x))) return;
    let skor = anahtarSkoru(metin, s.k || []).skor;
    if (s.re && s.re.some(r => r.test(metin))) skor += 2;
    if (s.lamba && s.lamba.some(l => lambalar.includes(l))) skor += 2;
    if (skor > 0) sorunlar.push({ id: s.id, baslik: s.baslik, a: s.a, n: s.n, y: s.y, skor });
  });
  const sira = { stop: 2, dikkat: 1, devam: 0 };
  sorunlar.sort((x, y) => (sira[y.a] - sira[x.a]) || (y.skor - x.skor));
  return { tip, sorunlar: sorunlar.slice(0, 6), kodlar: girdi.kodlar || [] };
}

function motoAnalizGerekli(sonuc) { return sonuc.sorunlar.length > 0; }

function motoAnalizHtml(sonuc) {
  const T = MOTO_TIPLERI[sonuc.tip] || MOTO_TIPLERI.vites;
  let h = '<div class="not-kutu"><b>' + htmlKacis(T.ad) + ':</b> ' + htmlKacis(T.ipucu) +
          (sonuc.tip !== "ev" ? " Motosikletlerde standart OBD-II soketi yoktur; hata kodları markaya özel tanı cihazı veya gösterge menüsüyle okunur." : "") + "</div>";
  const etiket = { stop: "Acil", dikkat: "Dikkat", devam: "Bilgi" };
  sonuc.sorunlar.forEach(s => {
    h += '<div class="bilgi-kart ' + s.a + '"><div class="bilgi-baslik">' + htmlKacis(s.baslik) +
         ' <span class="etiket ' + (s.a === "stop" ? "kirmizi" : s.a === "dikkat" ? "sari" : "yesil") + '">' + etiket[s.a] + '</span></div>' +
         '<div class="bilgi-alt">Olası nedenler</div><ul>' + s.n.map(x => "<li>" + htmlKacis(x) + "</li>").join("") + '</ul>' +
         '<div class="bilgi-alt">Yapılması gerekenler</div><ol>' + s.y.map(x => "<li>" + htmlKacis(x) + "</li>").join("") + '</ol></div>';
  });
  return h;
}

function motoAnalizMetni(sonuc) {
  const p = [];
  const T = MOTO_TIPLERI[sonuc.tip];
  if (T) p.push("- Motosiklet tipi: " + T.ad);
  sonuc.sorunlar.forEach(s => p.push("- " + s.baslik + " (olası nedenler: " + s.n.slice(0, 3).join("; ") + ")"));
  return p.join("\n");
}
