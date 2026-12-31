/* Sabit yazı boylarını "Yazı boyutu" çarpanına bağlar: font-size:13px → calc(13px*var(--yazi)).
   - Hiçbir yazı 11 px altına inmez (12 px ve altındakiler max(11px, …) alır).
   - 24 px ve üstündeki başlıklar yarı oranda büyür (--yazi-b): zaten okunur, taşma yapmasın.
   Kullanım: node araclar/yazi-boyutu.mjs (çevirir) · --kontrol (çevrilmemiş boy varsa listeler, çıkış 1). İkinci kez koşmak bir şey değiştirmez. */
import fs from 'node:fs'; import path from 'node:path';
const KOK = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')), '..'), KLASOR = ['src/ui', 'src/mac'];
export const boy = n => { const c = `calc(${n}px*var(--yazi${n >= 24 ? '-b' : ''}))`; return n <= 12 ? `max(11px,${c})` : c; };
const SAYI = /(?<![\w.(*-])(\d*\.?\d+)px(?![\w*])/;
/* bir değerin içindeki ilk yazı boyu çevrilir; clamp() bütün olarak çarpılır */
export function deger(v) {
  if (/var\(--yazi/.test(v)) return v;
  const k = v.match(/clamp\((\d+)px,([^,)]+),(\d+)px\)/); if (k) return v.replace(k[0], `calc(${k[0]}*var(--yazi${+k[3] >= 24 ? '-b' : ''}))`);
  return v.replace(SAYI, (t, n) => +n ? boy(+n) : t);
}
export function cevir(s) {
  return s.replace(/((?<![-\w])font-size:\s*)([^;}"'`]+)/g, (t, a, v) => a + deger(v)).replace(/((?<![-\w])font:\s*)([^;}`]+)/g, (t, a, v) => a + deger(v));
}
export function dosyalar() { return KLASOR.flatMap(k => fs.readdirSync(path.join(KOK, k)).filter(f => /\.(css|js)$/.test(f) && f !== 'tribunKlip.js' && !f.startsWith('sozluk')).map(f => path.join(KOK, k, f))); }
export function kalan() { return dosyalar().flatMap(f => { const s = fs.readFileSync(f, 'utf8').split('\n'); return s.flatMap((x, i) => cevir(x) === x ? [] : [`${path.relative(KOK, f)}:${i + 1}`]); }); }
if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1'))) {
  if (process.argv.includes('--kontrol')) { const K = kalan(); if (K.length) { console.log(K.join('\n')); process.exit(1); } console.log('bütün yazı boyları çarpana bağlı'); }
  else for (const f of dosyalar()) { const s = fs.readFileSync(f, 'utf8'), y = cevir(s); if (y !== s) { fs.writeFileSync(f, y); console.log(path.relative(KOK, f)); } }
}
