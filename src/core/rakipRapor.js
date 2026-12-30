/* Maç önü rakip raporu: yardımcı antrenörün iki ilk 11'i yan yana koyup çıkardıkları. Yalnız oyunun bildiği şeylerden: oyuncu gücü, özellikler,
   bu sezonun golleri, son maç notları ve rakip hocanın anlayışı. Rastgelelik yoktur; aynı maçta hep aynı rapor çıkar.
   Önerilen karşılık yalnız o maç içindir: maçtan sonra (ya da Geri al ile) menajerin kendi taktiği döner. */
import { DIZILIS, etkinlik, oyunOner, formOrt } from './taktik.js';
import { T } from './metin.js';

const ORAN = { D: { KL: .5, STP: 1, SĞB: 1, SLB: 1, DOS: .7, MOS: .35, SĞO: .4, SLO: .4 }, H: { SF: 1, SĞK: 1, SLK: 1, OOS: .9, SĞO: .7, SLO: .7, MOS: .4, SĞB: .3, SLB: .3 } };
/* bölge kendi takımının gözünden: 0 sol, 1 orta, 2 sağ (ry küçük: sağ çizgi) */
const bolge = ry => ry <= 22 ? 2 : ry >= 46 ? 0 : 1;
const kadro = (D, t) => t.ilk11.map((id, i) => { const [yer, , ry] = DIZILIS[t.dizilis][i], o = D.oyuncular[id]; return o && { o, yer, b: bolge(ry), g: etkinlik(o, yer) }; }).filter(Boolean);
/* bir bölgedeki savunma ya da hücum gücü: oradaki oyuncuların görev ağırlıklı ortalaması */
function guc(L, tur, b) { let a = 0, n = 0; for (const x of L) if (x.b === b && ORAN[tur][x.yer]) { a += x.g * ORAN[tur][x.yer]; n += ORAN[tur][x.yer]; } return n ? a / n : null; }
const ort = (L, k) => L.length ? L.reduce((a, x) => a + (x.o.oz?.[k] ?? 10), 0) / L.length : null;
export const YAN = [['sol', 'left'], ['orta', 'centre'], ['sağ', 'right']];

/* kond: rakibin maça çıkış kondisyonu (SZ.rakipKond; motor da bunu kullanır). rapor: { zayif, guclu, not[], tehlike[], oneri: { alan: değer …, neden[] } } — bölgeler rakibin kendi yönüyle yazılır */
export function rakipRapor(D, kar, benT, rakT, fark = 0, kond = 100) {
  const B = kadro(D, benT), R = kadro(D, rakT), sz = kar?.sezon; if (B.length < 7 || R.length < 7) return null;
  // rakibin sol savunması bizim sağ hücumumuzla karşılaşır (2 - b)
  const zay = [0, 1, 2].map(b => { const h = guc(B, 'H', 2 - b), s = guc(R, 'D', b); return { b, f: s == null ? 12 : h == null ? -99 : h - s }; }).sort((x, y) => y.f - x.f)[0];
  const gl = [0, 1, 2].map(b => { const h = guc(R, 'H', b), s = guc(B, 'D', 2 - b); return { b, f: h == null ? -99 : s == null ? 12 : h - s }; }).sort((x, y) => y.f - x.f)[0];
  const stp = R.filter(x => x.yer === 'STP'), bizF = B.filter(x => ['SF', 'SĞK', 'SLK'].includes(x.yer)), bizS = B.filter(x => x.yer === 'STP'), rakF = R.filter(x => ['SF', 'SĞK', 'SLK'].includes(x.yer));
  const agir = stp.length && bizF.length ? ort(bizF, 'hiz') - ort(stp, 'hiz') : 0, hizli = rakF.length && bizS.length ? ort(rakF, 'hiz') - ort(bizS, 'hiz') : 0;
  const hava = rakF.length && bizS.length ? Math.max(...rakF.map(x => x.o.oz?.kaf ?? 10)) - ort(bizS, 'kaf') : 0;
  const not = [];
  if (agir >= 2) not.push(['+', T('Stoperleri hücumcularımızdan yavaş. Arkalarına atılan toplar işe yarar.', 'Their centre-backs are slower than our forwards. Balls in behind can hurt them.')]);
  if (hizli >= 2) not.push(['-', T('Hücumcuları stoperlerimizden hızlı. Kalemize yakın topla buluşurlarsa zorlanırız.', 'Their forwards are quicker than our centre-backs. We will struggle if they get the ball near our goal.')]);
  if (hava >= 3) not.push(['-', T('Havadan güçlüler. Kornerlere ve ortalara dikkat.', 'They are strong in the air. Watch corners and crosses.')]);
  if (kond < 85) not.push(['+', T(`Maça yorgun çıkıyorlar (kondisyon %${kond}). Son yarım saatte açılabilirler.`, `They start this match tired (condition ${kond}%). They may fade in the last half hour.`)]);

  /* tehlikeli oyuncular: güç + bu sezonki gol ve asist + form; gerekçesi olmayan yazılmaz */
  const orta = R.reduce((a, x) => a + x.g, 0) / R.length;
  const tehlike = R.filter(x => x.yer !== 'KL').map(x => { const gol = sz?.gol?.[x.o.id] || 0, as = sz?.asist?.[x.o.id] || 0, f = formOrt(x.o), on = ORAN.H[x.yer] || 0;
    const neden = []; if (gol >= 2) neden.push(T(`bu sezon ${gol} gol`, `${gol} goals this season`)); if (as >= 2) neden.push(T(`${as} asist`, `${as} assists`)); if (f != null && f >= 7.2) neden.push(T(`son maçlarda ${f.toFixed(1).replace('.', ',')} not ortalaması`, `averaging ${f.toFixed(1)} in recent matches`));
    if (on >= .7 && x.g - orta >= 6) neden.push(T('takımın en güçlülerinden', 'one of their strongest players'));
    if (on >= .7 && (x.o.oz?.hiz ?? 0) >= 16) neden.push(T('çok hızlı', 'very quick')); if (on >= .7 && (x.o.oz?.bit ?? 0) >= 16) neden.push(T('iyi bitirici', 'a clinical finisher'));
    return { id: x.o.id, yer: x.yer, neden: neden.slice(0, 3), p: (x.g - orta) * (.3 + on) + gol * 2.2 + as * 1.4 + (f != null ? (f - 6.8) * 4 : 0) + on * 3 }; }).filter(x => x.neden.length).sort((a, b) => b.p - a.p).slice(0, 3);

  /* önerilen karşılık: yalnız motorda ölçülüp işe yaradığı görülenler. 4.31 ölçümü, 198 maç, aynı tohumla karşılaştırma: hattı öne almak maç başına gol beklentisi
     farkını +0,44 (±0,12), en tehlikeli oyuncuyu tutmak +0,23 (±0,09) iyileştirdi; sahayı genişletmek etkisiz, hattı geriye almak zararlıydı, o yüzden önerilmez.
     Öneri bütün olarak 540 yeni maçta doğrulandı: +0,22 (±0,07) gol beklentisi (test/rakip-rapor.test.mjs 60 100 gibi sayılarla yeniden ölçülür). */
  const ny = [], oyun = { ...oyunOner(fark), hat: 1 };
  if (fark >= 6) ny.push(T('Kâğıt üstünde bizden güçlüler: topu çabuk ileri oynayıp gücümüzü saklayalım.', 'They are stronger on paper: let us play forward early and save our legs.'));
  else if (fark <= -6) ny.push(T('Kâğıt üstünde biz güçlüyüz: topu tutup sahayı açalım.', 'We are stronger on paper: let us keep the ball and stretch the pitch.'));
  ny.push(hizli >= 2 ? T('Hızlı hücumcularını kalemizden uzak tutalım: savunma hattını öne alalım.', 'Keep their quick forwards away from our goal: let us push the line up.')
    : fark >= 6 ? T('Kendi sahamıza gömülmeyelim: savunma hattını öne alalım.', 'Let us not get pinned back: push the defensive line up.') : T('Topu rakip sahada geri kazanalım: savunma hattını öne alalım.', 'Let us win the ball back in their half: push the defensive line up.'));
  const bas = tehlike[0], onde = bas && ['SF', 'SĞK', 'SLK'].includes(bas.yer); if (bas) ny.push(onde ? T(`${D.oyuncular[bas.id].soyad} yakından tutulsun.`, `Tight marking on ${D.oyuncular[bas.id].soyad}.`) : T(`${D.oyuncular[bas.id].soyad} topla rahat bırakılmasın, üstüne basalım.`, `Give ${D.oyuncular[bas.id].soyad} no time on the ball: close him down.`));
  return { zayif: zay.f > -99 ? zay : null, guclu: gl.f > -99 ? gl : null, not, tehlike, oneri: { oyun, ozel: bas ? { [bas.id]: onde ? { mark: 1 } : { bas: 1 } } : {}, neden: ny } };
}

/* ---------- önerilen karşılığı uygula / geri al ---------- */
const ALAN = ['oyun', 'ozel'], ayni = (a, b) => JSON.stringify(a ?? null) === JSON.stringify(b ?? null);
export const karsilikVar = (kar, macId) => kar?.karsilik?.mac === macId;
export function karsilikUygula(kar, T0, macId, oneri) {
  if (karsilikVar(kar, macId)) return T0;
  const once = Object.fromEntries(ALAN.map(k => [k, T0[k] ?? null])), yeni = { ...T0, oyun: { ...oneri.oyun }, ozel: { ...(T0.ozel || {}), ...oneri.ozel } };
  kar.karsilik = { mac: macId, once, sonra: Object.fromEntries(ALAN.map(k => [k, yeni[k]])) }; return yeni;
}
/* menajer öneriden sonra bir alanı eliyle değiştirdiyse o alan onun seçtiği gibi kalır */
const kendi = (K, T0) => { const y = { ...T0 }; for (const k of ALAN) if (ayni(T0?.[k], K.sonra[k])) y[k] = K.once[k]; return y; };
export function karsilikGeri(kar, T0) {
  const K = kar?.karsilik; if (!K) return T0;
  delete kar.karsilik; return kendi(K, T0);
}
/* sahaya çıkan taktik: karşılık yalnız kendi maçında geçerlidir. Aradaki hazırlık maçı menajerin talimatıyla oynanır, karşılık asıl maç için durur */
export const macTaktigi = (kar, T0, macId) => { const K = kar?.karsilik; return K && K.mac !== macId ? kendi(K, T0) : T0; };
