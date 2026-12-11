/* ============================================================
   ORTAK YARDIMCILAR (diğer modüllerden önce yüklenir)
   ============================================================ */

/* Türkçe karakterleri sadeleştirip küçük harfe çevirir: "Şarj" -> "sarj" */
function trKatla(s) {
  return String(s == null ? "" : s)
    .toLocaleLowerCase("tr")
    .replace(/ç/g, "c").replace(/ğ/g, "g").replace(/ı/g, "i")
    .replace(/ö/g, "o").replace(/ş/g, "s").replace(/ü/g, "u")
    .replace(/â/g, "a").replace(/î/g, "i").replace(/û/g, "u");
}

/* Anahtar eşleştirme (metin ve anahtar trKatla'dan geçmiş olmalı):
   - 4+ harfli anahtar: metnin herhangi bir yerinde geçmesi yeterli
   - 1-3 harfli anahtar (hv, soh, ota...): ayrı bir kelime olarak geçmeli
   - sonu "*" ile biten: kelimenin başı eşleşir, ek alabilir ("aku*" -> "akunun") */
function anahtarGeciyor(metin, anahtar) {
  if (!anahtar) return false;
  let onek = false;
  if (anahtar.endsWith("*")) { onek = true; anahtar = anahtar.slice(0, -1); }
  if (!onek && anahtar.length > 3) return metin.includes(anahtar);
  const k = anahtar.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return new RegExp("(^|[^a-z0-9])" + k + (onek ? "" : "($|[^a-z0-9])")).test(metin);
}

/* Bir kayıttaki anahtar listesinden kaç tanesi metinde geçiyor? Eşleşenleri de döndürür. */
function anahtarSkoru(metin, anahtarlar) {
  const eslesen = [];
  (anahtarlar || []).forEach(a => { if (anahtarGeciyor(metin, trKatla(a))) eslesen.push(a); });
  return { skor: eslesen.length, eslesen };
}

/* HTML kaçışı (index.html'deki kacis ile aynı işi yapar; modüller bağımsız kalsın diye) */
function htmlKacis(s) {
  return String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

/* ============================================================
   Serbest metindeki güvenlik açısından kritik ifadeler (yerel yedek tespit).
   Metin trKatla'dan geçirilir; böylece "yere gidiyor", "yere gidiyor." gibi çekimler yakalanır.
   Bu liste yalnızca aciliyeti yükseltir; yapay zekâ ya da kullanıcı seçimi seviyeyi düşüremez.
   ============================================================ */
const KRITIK_IFADELER = [
  { ad: "FREN", mesaj: "FREN UYARISI! Fren sistemi güvenilir olmayabilir (hidrolik/balata/hava basıncı). Aracı kullanmayın, çekici çağırın.",
    re: [/fren\w*[^.!?\n]{0,40}(tutmuy|tutmaz|kacir|kacid|yere gid|yere kadar|bosa|bosal|bosta|bitti|gitmi|yok\b|basinc\w* dus|basinc\w* azal|sert\w* gitti|boslugu)/,
         /(pedal|pedali)[^.!?\n]{0,30}(yere|bosa|bosta|gom|batiyor|batti)/, /fren (suyu|hidrolig\w*|yagi)[^.!?\n]{0,30}(yok|bitti|bitmis|bitik|bitiyor|kalmamis|kalmadi|bosal|akit|kacak|sizdir|azald|azalmis)/, /duramiyorum|durmuyor arac|araci durdur\w* (miyor|amiyor)/] },
  { ad: "HAVA", mesaj: "HAVA/FREN BASINCI UYARISI! Basınç düşüşü ani fren kaybına yol açabilir. Aracı güvenli yerde durdurun.",
    re: [/hava\w* (fren\w* )?basinc\w*[^.!?\n]{0,30}(dus|yetersiz|azal|kacak|dolmuyor|toplanmiy|bitiyor|sifir)/, /hava (kacag|kacirma|sizdir|bosal)/, /(basinc|hava) (dus|dolmuyor|toplanmiyor)\w*[^.!?\n]{0,20}fren/, /(parking|park fren\w*)[^.!?\n]{0,20}(kalkmiyor|acilmiyor|kapanmiyor|bastirdi)/] },
  { ad: "HARARET", mesaj: "HARARET UYARISI! Aracı güvenli yerde durdurun, motor soğumadan radyatör kapağını açmayın.",
    re: [/hararet|kaynad|kaynam|kayniy|kaynayan|su kayn/, /buhar\w* (cik|var|geliyor)/, /(isi|sicakl|su|motor)\w* (sicakl\w* )?(gostergesi|ibresi)[^.!?\n]{0,25}(kirmizi|sonuna|tepe|yukari|cikti)/, /motor\w* asiri isin|asiri isindi|su kaybed\w* (surekli|cok)/] },
  { ad: "YAG", mesaj: "YAĞ BASINCI UYARISI! Motoru derhal durdurun, yağ seviyesini kontrol edin. Devam etmek motoru hurdaya çevirebilir.",
    re: [/yag\w* (basinc|lambasi|ikazi|uyarisi)[^.!?\n]{0,30}(yan|yaniyor|yandi|yanip|sonmuyor|var|cikti|uyari)/, /yag basinc\w* (dus|yok|sifir|uyar)/, /yag lamba\w* (yan|yaniyor|yandi|yanip)/, /yag\w* (bitti|kalmadi|sifir|yok)[^.!?\n]{0,20}(motor|stop|durdu)/] },
  { ad: "YANGIN", mesaj: "YANGIN/DUMAN RİSKİ! Aracı hemen güvenli yerde durdurun, motoru kapatın, araçtan uzaklaşın; gerekirse 112'yi arayın.",
    re: [/yangin|alev\b|alevlen|tutustu|tutusuyor|kor\b/, /yanik (kokusu|plastik|kablo|lastik|koku)|yaniyor (kablo|arac|motor|elektrik)|kablo\w* yan/, /kaput\w*[^.!?\n]{0,25}duman|duman\w*[^.!?\n]{0,25}(kaput|motor bolum|kabin|ic mekan)/, /(batarya|aku)\w*[^.!?\n]{0,30}(duman|yan(iyor|di|ik)|alev|sisti|siskin|eridi|erim)/] },
  { ad: "GAZ", mesaj: "GAZ/YAKIT KAÇAĞI RİSKİ! Motoru kapatın, ateş ve kıvılcımdan uzak durun, aracı kullanmayın; LPG ise tüp vanasını kapatın.",
    re: [/gaz kokusu|lpg\w* koku|lpg\w* (kacak|kacagi|sizdir)|dogalgaz|cng\w* (kacak|koku)/, /(benzin|mazot|yakit)\w* (kokusu|kacag\w*|sizdir\w*|akiyor|damliyor|fiskir)/, /(benzin|mazot|yakit) kokus/] },
  { ad: "DIREKSIYON", mesaj: "DİREKSİYON UYARISI! Direksiyon hakimiyeti kaybolabilir. Kontrolsüz sürmeyin, güvenli yerde durdurun.",
    re: [/direksiyon\w*[^.!?\n]{0,35}(kilitlen|kilitlendi|donmuyor|donmuyo|cok agir|asiri agir|sertlesti|sertles|bosa dondu|tutmuyor|hakimiyet|kopt|cikti|kirildi)/, /(hakimiyet|kontrol)\w* (kaybet|kayb|edemiyorum)/, /rot (basi|kolu|mili)\w*[^.!?\n]{0,15}(kopt|cikti|kirildi)/] },
  { ad: "TEKER", mesaj: "TEKER/SÜSPANSİYON UYARISI! Tekerlek, jant veya aks kaynaklı ani kontrol kaybı riski var. Aracı kullanmayın.",
    re: [/(teker|tekerlek|jant|aks)\w*[^.!?\n]{0,25}(kopt|cikti|gevsedi|kirildi|catladi|firladi|sallaniyor cok)/, /bijon\w*[^.!?\n]{0,15}(kopt|gevse|eksik|cikti)/, /lastik\w*[^.!?\n]{0,15}(patlad|patlak|yarildi|balon|sisti)/] },
  { ad: "GAZPEDAL", mesaj: "GAZ PEDALI/HIZ KONTROLÜ UYARISI! Araç hızlanmayı kesmiyor olabilir; vitesi boşa alıp frenle, güvenli yerde durun.",
    re: [/gaz\w* (pedal\w*|kolu)[^.!?\n]{0,25}(takil|sikis|kesmiyor|basili kal|geri gelmiyor)|kendi kendine hizlan|hizlanmayi (durdur|kesemi)/] },
  { ad: "EV", mesaj: "YÜKSEK VOLTAJ / BATARYA UYARISI! Aracı güvenli yerde durdurup kapatın, turuncu kablolara dokunmayın; yetkili servise çekici ile taşıyın.",
    re: [/yuksek voltaj[^.!?\n]{0,30}(hata|ariza|uyari|sistem|izolasyon|kacak)|izolasyon\w*[^.!?\n]{0,15}(hata|ariza|dusuk|kacak|uyari)|turuncu kablo\w*[^.!?\n]{0,20}(hasar|ezil|acik|kopuk|yan)|elektrik carp/] },
];

/* Hafif/orta belirti ifadeleri: yazılan arıza, "normal kullanabilirsiniz" denmeyecek kadar anlamlıysa en az DİKKAT verir. */
const DIKKAT_IFADELERI = [/guc kayb|guc dusuk|gucsuz|cekmiyor|cekis\w* (yok|dus|zay)|tekli|titre|titri|sars|vuruy|vurma|tak tak|tikirti|gicirt|gurult|inleme|ulum|havlama|ses (geliyor|var|yapiyor)|duman|koku|sizdir|kacak|akiyor|damliyor|calismiyor|calisma\w* zor|zor (calis|ates)|stop ediyor|stop etti|durdu\b|gitmiyor|vites\w* (atmiyor|gecmiyor|vuruyor|kaciriyor|takil)|sallan|savrul|cekiyor|sag(a|dan) sol|uyari|lamba\w* (yan|yaniyor|yandi)|hata (veriyor|kodu|mesaj)|akusu bit|aku bit|sarj olmuyor|adblue|dpf|turbo|siyah|beyaz duman|mavi duman|yakit (tuket|yak)\w* art|asiri|anormal|garip|tuhaf|sorun|ariza|problem/];

function kritikIfadeBul(ham) {
  const m = trKatla(ham).replace(/\s+/g, " ");
  const stoplar = [];
  KRITIK_IFADELER.forEach(k => { if (k.re.some(r => r.test(m))) stoplar.push({ ad: k.ad, mesaj: k.mesaj }); });
  const dikkat = DIKKAT_IFADELERI.some(r => r.test(m));
  return { stoplar, dikkat };
}
