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
