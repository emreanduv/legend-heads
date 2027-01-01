/* 🔋 Diri Kadro (4.38): kadroyu kim kurar (yardımcı / kondisyoner), hangi kulvara hangi kadro çıkar. Yalnız oyuncu seçer: dizilişe, rollere ve
   maç motoruna dokunmaz. Kayıt: kar.diri = { kim, kulvar: {…}, cf, guclu, mac: { id, v } }; yoksa her şey eskisi gibi ("As kadro", yardımcı). */
import { asistanKur, gunlukCarpan, formOrt, formMoral } from './taktik.js';
import { kulupGucu } from './dunya.js';
import { macRiski } from './saglik.js';
import { bizimMac } from './sure.js';
import { KAK } from './kupa.js';
import { hash } from './rng.js';
import { T } from './metin.js';

export const KULVAR = { lig: ['🏆', 'Lig', 'League'], milli: ['🏅', 'Ülke kupası', 'National cup'], avrupa: ['🌍', 'Kıta kupası', 'Continental cup'], super: ['✨', 'Kıtalar Arası Kupa', 'Intercontinental cup'], hazirlik: ['🏕️', 'Hazırlık maçları', 'Friendlies'] };
export const TUR = { as: ['As kadro', 'Strongest team'], dengeli: ['Dengeli', 'Balanced'], yedek: ['Yedek ağırlıklı', 'Mostly reserves'] };
export const TUR_ACIK = { as: ['En güçlü 11; yalnız belirgin yorgun olan dinlenir.', 'The strongest XI; only clearly tired players rest.'], dengeli: ['Yorulan ya da sık oynayan en çok 4 oyuncu dinlenir.', 'Up to 4 tired or overused players are rested.'], yedek: ['7-8 değişiklik, kaleci dahil; genç ve az oynayan önce.', '7-8 changes including the goalkeeper; young and little-used players first.'] };
const VARSAYILAN = { lig: 'as', milli: 'as', avrupa: 'as', super: 'as', hazirlik: 'yedek' };   // hazırlık: yardımcı zaten en az oynayana öncelik veriyordu
export const diriAl = kar => { const x = kar?.diri || {}; return { kim: x.kim === 'kond' ? 'kond' : 'yrd', kulvar: { ...VARSAYILAN, ...(x.kulvar || {}) }, cf: x.cf !== 0, guclu: x.guclu !== 0, mac: x.mac || null }; };
export function diriYaz(kar, k, v) {
  const x = kar.diri = { ...(kar.diri || {}) };
  if (KULVAR[k] && TUR[v]) x.kulvar = { ...(x.kulvar || {}), [k]: v }; else if (k === 'kim') x.kim = v === 'kond' ? 'kond' : 'yrd'; else if (k === 'cf' || k === 'guclu') x[k] = v ? 1 : 0; else return false;
  return true;
}
export const kulvar = m => !m ? 'hazirlik' : !m.kupa ? 'lig' : m.kupa === KAK.kod ? 'super' : UEFA_MI(m.kupa) ? 'avrupa' : 'milli';
const UEFA_MI = k => !/-k$/.test(k);                              // ülke kupalarının kodu "tr-k" biçimindedir
/* bu maça hangi kadro: { v, neden } — neden: mac (tek maçlık seçim) · cf · guclu · kulvar */
export function karar(D, kar, m) {
  const d = diriAl(kar), k = kulvar(m), sec = d.kulvar[k];
  if (m && d.mac?.id === m.id && TUR[d.mac.v]) return { v: d.mac.v, neden: 'mac' };
  if (sec === 'as' || !m) return { v: sec, neden: 'kulvar' };
  if (d.cf && m.kupa && (m.asama === 'final' || k !== 'super' && ['ceyrek', 'yari'].includes(m.asama))) return { v: 'as', neden: 'cf' };
  const rak = D.kulupler[m.ev === kar.kulup ? m.dep : m.ev];
  if (sec === 'yedek' && d.guclu && rak && kulupGucu(D, rak.id, true) > kulupGucu(D, kar.kulup, true) + 2) return { v: 'dengeli', neden: 'guclu' };
  return { v: sec, neden: 'kulvar' };
}
const gunFark = (a, b) => Math.round((Date.parse(String(b).slice(0, 10)) - Date.parse(String(a).slice(0, 10))) / 864e5);
/* son 10 günde oynadığımız maçlar: { oyuncu: [maç sayısı, ilk maçtan bu yana gün] } */
export function yukler(kar, zaman) {
  const Y = {}; if (!zaman) return Y;
  for (const m of kar.sezon?.maclar || []) { if (!m.s || !m.rap || m.ev !== kar.kulup && m.dep !== kar.kulup) continue; const g = gunFark(m.zaman, zaman); if (g <= 0 || g > 10) continue;
    const t = m.dep === kar.kulup ? 1 : 0; for (const id of m.rap.s ? (t ? m.rap.b : m.rap.a).map(x => typeof x === 'number' ? 'o' + x : x) : (m.rap.n || []).filter(x => x[0] === t).map(x => x[1])) { const y = Y[id] ||= [0, 0]; y[0]++; y[1] = Math.max(y[1], g); } }
  return Y;
}
/* kondisyonerin gözü: puanı düştükçe yanılır (20: hiç · 10: ±6 · 1: ±11). Aynı gün aynı oyuncuya hep aynı şeyi söyler */
export const tahmin = (o, puan, gun) => Math.max(0, Math.min(100, (o.kondisyon ?? 100) + ((hash(o.id + '|' + gun) >>> 0) % 2001 / 1000 - 1) * (20 - puan) * 0.6));
function carpanKur(D, kar, zaman, kim, Y) {
  const E = D.kulupler[kar.kulup].ekip || {};
  if (kim !== 'kond') return null;                                // yardımcı: asistanKur'un kendi tartısı
  const p = E.kondisyoner ?? 10, gun = String(zaman || kar.gun || '').slice(0, 10);
  return o => { const k = tahmin(o, p, gun), n = o.mevki === 'KL' ? 0 : Y[o.id]?.[0] || 0;
    const kc = k >= 95 ? 1 : k >= 90 ? 0.95 : k >= 84 ? 0.86 : k >= 76 ? 0.72 : 0.52;
    return kc * (n >= 3 ? 0.93 : 1) * (1 - Math.min(0.08, Math.max(0, macRiski(o, k / 100) - 0.022) * 2)) * formMoral(o); };
}
/* Kadroyu kurar. m: sıradaki maç (yoksa hazırlık). Dönen: asistanKur sonucu + { tur, kararNeden, notlar: [{ o, yerine, metin }] } */
export function kadroKur(D, kar, dizilis, m = null, { tur = null, musait } = {}) {
  const d = diriAl(kar), K = D.kulupler[kar.kulup], O = K.oyuncular.map(id => D.oyuncular[id]).filter(Boolean), zaman = m?.zaman, Y = yukler(kar, zaman || kar.gun);
  const kr = tur ? { v: tur, neden: 'mac' } : karar(D, kar, m), c = carpanKur(D, kar, zaman, d.kim, Y), sec = { gunluk: true, yardimci: K.ekip?.yardimci, ...(c ? { carpan: c } : {}) };
  const as = asistanKur(O, dizilis, musait, { ...sec, gunluk: false, carpan: undefined });   // herkes dinç olsa en güçlü 11
  let R = asistanKur(O, dizilis, musait, sec);
  if (kr.v !== 'as') {
    const taban = R.ilk11.map(id => D.oyuncular[id]).filter(Boolean), yorgun = o => (100 - (o.kondisyon ?? 100)) + (o.mevki === 'KL' ? 0 : (Y[o.id]?.[0] || 0) * 6) + (o.yas >= 32 ? 3 : 0);
    const sirali = taban.filter(o => o.mevki !== 'KL').sort((a, b) => yorgun(b) - yorgun(a) || (a.id < b.id ? -1 : 1)), kl = taban.find(o => o.mevki === 'KL');
    const listeKur = n => new Set((kr.v === 'yedek' ? [kl, ...sirali.slice(0, n)] : sirali.filter(o => (o.kondisyon ?? 100) < 92 || (Y[o.id]?.[0] || 0) >= 3).slice(0, 4)).filter(Boolean).map(o => o.id));
    const yedek = kr.v === 'yedek', az = o => yedek ? (o.yas <= 21 ? 1.08 : 1) * (kar.sezon && bizimMac(kar.sezon, D, o.id) <= 3 ? 1.04 : 1) : 1, kat = yedek ? 0.55 : 0.8;
    const yw = Math.max(0.35, Math.min(1.2, (K.ekip?.yardimci ?? 12) / 14)), g = c || (o => 1 + (gunlukCarpan(o) - 1) * yw);
    const kur = n => { const dinlen = listeKur(n); return asistanKur(O, dizilis, musait, { ...sec, carpan: o => g(o) * (dinlen.has(o.id) ? kat : az(o)) }); };   // yerine oynayacak uygun adam yoksa as oyuncu kalır
    const say = x => x.ilk11.filter(id => !taban.some(o => o.id === id)).length, hedef = yedek ? 7 : 0;
    let en = kur(7); for (let n = 8; n <= 10 && say(en) < hedef; n++) { const x = kur(n); if (say(x) > say(en) && say(x) <= 8) en = x; }
    R = en;
  }
  const giren = R.ilk11.filter(id => id && !as.ilk11.includes(id)), notlar = [];
  for (const id of as.ilk11) { const o = D.oyuncular[id]; if (!o || R.ilk11.includes(id)) continue; notlar.push({ o: id, metin: neden(D, o, Y[id], kr.v, d.kim) }); }
  return { ...R, tur: kr.v, kararNeden: kr.neden, notlar, giren };
}
const ad = o => o.soyad || o.ad;
const genelNot = L => { const s = L.length > 1 ? L.slice(0, -1).join(', ') + T(' ve ', ' and ') + L.at(-1) : L[0]; return T(`${s} dinleniyor: bu maçta yedekler ağırlıkta.`, `${s} ${L.length > 1 ? 'are' : 'is'} resting: mostly reserves play in this match.`); };
/* ekrandaki gerekçeler: kendine özgü nedeni olmayanlar tek satırda toplanır */
export function notSatirlari(D, notlar) {
  const g = [], L = []; for (const n of notlar) { const A = ad(D.oyuncular[n.o]); if (n.metin === genelNot([A])) g.push(A); else L.push(n.metin); }
  return g.length ? [...L, genelNot(g)] : L;
}
function neden(D, o, y, tur, kim) {
  const k = Math.round(o.kondisyon ?? 100), f = formOrt(o), A = ad(o);
  const yuk = y && y[0] >= 2 ? T(`son ${y[1]} günde ${y[0]} maç`, `${y[0]} matches in the last ${y[1]} days`) : '';
  if (k < 92) return T(`${A} dinleniyor: kondisyonu %${k}${yuk ? `, ${yuk}` : ''}.`, `${A} is resting: condition ${k}%${yuk ? `, ${yuk}` : ''}.`);
  if (yuk && (tur !== 'as' || y[0] >= 3)) return T(`${A} dinleniyor: ${yuk}.`, `${A} is resting: ${yuk}.`);
  if (tur === 'yedek') return genelNot([A]);
  if (f != null && f < 6.6) return T(`${A} kulübede: son maçlarda not ortalaması ${f.toFixed(1).replace('.', ',')}.`, `${A} is on the bench: average rating ${f.toFixed(1)} in recent matches.`);
  if (kim === 'kond') return T(`${A} kulübede: kondisyoner onu bu maç için riskli buldu.`, `${A} is on the bench: the fitness coach sees him as a risk for this match.`);
  return T(`${A} kulübede: takım arkadaşı bugün daha formda.`, `${A} is on the bench: a team-mate is in better form today.`);
}
export const kararYazi = (kr, m) => ({ mac: T('bu maç için sen seçtin', 'you chose this for the match'), cf: T('çeyrek finalden sonra as kadro', 'strongest team from the quarter-finals'), guclu: T('rakip bizden güçlü', 'the opponent is stronger than us'), kulvar: T(KULVAR[kulvar(m)][1], KULVAR[kulvar(m)][2]) })[kr];
/* hazırlık maçını yardımcı yönetirken oyuncu sırası (ilk 16 oynar) */
export const hazSira = (kar, H) => { const v = diriAl(kar).kulvar.hazirlik, n = o => H.n[o.id] || 0; return v === 'as' ? (a, b) => b.ca - a.ca : v === 'dengeli' ? (a, b) => (b.ca - n(b) * 6) - (a.ca - n(a) * 6) : (a, b) => n(a) - n(b) || b.ca - a.ca; };
