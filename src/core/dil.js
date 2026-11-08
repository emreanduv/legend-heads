/* Türkçe ek yardımcısı: türetilmiş kulüp ve oyuncu adlarına doğru hâl ekini getirir.
   ek('İstanbul Sarı-Kırmızı', 'i') → "İstanbul Sarı-Kırmızı'yı", ek('Lakaka', 'in') → "Lakaka'nın" */
const KALIN = 'aıou', INCE = 'eiöü', UNLU = KALIN + INCE + 'AIOUEİÖÜ';
const SERT = 'fstkçşhp';
function sonUnlu(s) {
  const t = s.toLocaleLowerCase('tr-TR');
  for (let i = t.length - 1; i >= 0; i--) if ('aıoueiöüâîû'.includes(t[i])) return t[i].replace('â', 'a').replace('î', 'i').replace('û', 'u');
  return 'e';
}
function dortlu(v) { return v === 'a' || v === 'ı' ? 'ı' : v === 'o' || v === 'u' ? 'u' : v === 'e' || v === 'i' ? 'i' : 'ü'; }
function ikili(v) { return KALIN.includes(v) ? 'a' : 'e'; }
export function ek(ad, tip) {
  ad = String(ad || '').trim(); if (!ad) return '';
  if (/(lar|ler)[ıi]$/i.test(ad.split(/[\s-]/).pop())) return tek(ad, tip);   // Londra Arıları → Arıları'nda (iyelik ekli ad)
  const son = ad.slice(-1).toLocaleLowerCase('tr-TR'), unluBiter = UNLU.toLocaleLowerCase('tr-TR').includes(son), v = sonUnlu(ad);
  const sert = SERT.includes(son);
  let e = '';
  if (tip === 'i') e = (unluBiter ? 'y' : '') + dortlu(v);                        // belirtme: -ı/-i/-u/-ü
  else if (tip === 'e') e = (unluBiter ? 'y' : '') + ikili(v);                    // yönelme: -a/-e
  else if (tip === 'de') e = (sert ? 't' : 'd') + ikili(v);                       // bulunma: -da/-de/-ta/-te
  else if (tip === 'den') e = (sert ? 't' : 'd') + ikili(v) + 'n';                // ayrılma
  else if (tip === 'in') e = (unluBiter ? 'n' : '') + dortlu(v) + 'n';            // tamlayan: -ın/-in
  else if (tip === 'le') e = (unluBiter ? 'y' : '') + 'l' + ikili(v);             // vasıta: -la/-le
  return `${ad}'${e}`;
}
export const sayiYazi = n => ['sıfır', 'bir', 'iki', 'üç', 'dört', 'beş', 'altı', 'yedi', 'sekiz', 'dokuz', 'on'][n] ?? String(n);
/* tamlama adları (Ada Ligi, Türkiye Kupası): ünlüyle biten iyelik ekinden sonra kaynaştırma "n" olur → Ligi'nde, Kupası'nın */
export function tek(ad, tip) {
  ad = String(ad || '').trim(); if (!ad) return '';
  const son = ad.slice(-1).toLocaleLowerCase('tr-TR');
  if (!'aıoueiöü'.includes(son)) return ek(ad, tip);
  const v = sonUnlu(ad), iki = ikili(v), dort = dortlu(v);
  const e = { de: 'nd' + iki, den: 'nd' + iki + 'n', e: 'n' + iki, in: 'n' + dort + 'n', i: 'n' + dort }[tip] || '';
  return `${ad}'${e}`;
}
