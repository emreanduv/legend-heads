/* Milli takım menajerliği (FM'deki gibi): kulüple birlikte ya da işsizken bir milli takımı yönet.
   - Federasyonlar menajerin itibarına göre teklif yapar; kendi liginin ülkesi yerli hocayı biraz daha kolay alır.
   - Takvim gerçek FIFA aralarıdır (milli.js). Bir sonraki yıl ülkenin konfederasyonunda turnuva varsa bu yılın araları
     eleme grubudur (4 ya da 6 takım, çift devre); yoksa hazırlık maçı oynanır. Turnuvaya katılırsan gerçek tarihlerde
     grup (3 maç) ve eleme turları (tek maç, uzatma ve penaltı) oynanır.
   - Kadroyu (en çok 26) o ülkenin dünyadaki bütün oyuncularından sen seçersin ya da yardımcın seçer (varsayılan).
   - Maçlar aynı motorla oynanır, izlenir ya da hızlı sonuçlanır. Diğer gruplar ve rakipler güce göre simüle edilir.
   - Federasyonun güveni her maçta ve her eleme/turnuva sonunda beklentiye göre değişir; çok düşerse görevden alınırsın.
   Bütün durum kar.milli'dedir (kariyer kaydıyla birlikte saklanır). */
import { evUygula } from './evsahibi.js';
import { rng, hash, clamp } from './rng.js';
import { T, DILK } from './metin.js';
import { uyrukBilgi } from '../data/names/havuz.js';
import { pencereler, turnuvalar, konf } from './milli.js';
import { asistanKur, gorevSec, DIZILIS, DIZILIS_SIRA, yayginlik, etkinlik } from './taktik.js';
import { MEVKI } from '../data/ozellikler.js';
import { motorKur } from '../mac/motor.js';
import { otoTaktikTercihi } from '../mac/tercih.js';
import { sakatla, sakatlikUret } from './saglik.js';

const gunEkle = (g, n) => new Date(Date.parse(g + 'T12:00:00Z') + n * 864e5).toISOString().slice(0, 10);
const gunFark = (a, b) => Math.round((Date.parse(b + 'T12:00:00Z') - Date.parse(a + 'T12:00:00Z')) / 864e5);
const OT = o => `${o.ad} ${o.soyad}`.trim();

/* ---------- ülke adı ve forma ---------- */
const EN_AD = { EN: 'England', SC: 'Scotland', WL: 'Wales', NI: 'Northern Ireland' };
export function ulkeAd(uy, en = DILK.en) {
  if (!en) return uyrukBilgi(uy).ad;
  if (EN_AD[uy]) return EN_AD[uy];
  try { return new Intl.DisplayNames(['en'], { type: 'region' }).of(uy) || uy; } catch { return uy; }
}
export const ulkeBayrak = uy => uyrukBilgi(uy).b;
const FORMA = {
  TR: ['#e30a17', '#ffffff'], EN: ['#ffffff', '#1d2d5c'], DE: ['#ffffff', '#111111'], FR: ['#1f3b8c', '#ffffff'], ES: ['#c60b1e', '#1d2d5c'], IT: ['#1f5fbf', '#ffffff'],
  PT: ['#a5001e', '#0b6b3a'], NL: ['#f36c21', '#ffffff'], BE: ['#c8102e', '#111111'], BR: ['#ffdf00', '#1f5fbf'], AR: ['#75aadb', '#ffffff'], UY: ['#5ba3dc', '#111111'],
  HR: ['#e8e8e8', '#d0021b'], JP: ['#1c2c6b', '#ffffff'], KR: ['#d0021b', '#111111'], US: ['#ffffff', '#1d2d5c'], MX: ['#0b6b3a', '#ffffff'], MA: ['#c1272d', '#0b6b3a'],
  SN: ['#ffffff', '#0b8a3e'], NG: ['#0b8a3e', '#ffffff'], CO: ['#fcd116', '#1d2d5c'], SC: ['#1d2d5c', '#ffffff'], WL: ['#d0021b', '#ffffff'], CH: ['#d52b1e', '#ffffff'],
  AT: ['#ed2939', '#ffffff'], DK: ['#c8102e', '#ffffff'], SE: ['#fecc00', '#1f5fbf'], NO: ['#ba0c2f', '#ffffff'], PL: ['#ffffff', '#dc143c'], RS: ['#c6363c', '#1d2d5c'],
  GR: ['#0d5eaf', '#ffffff'], CI: ['#f77f00', '#ffffff'], DZ: ['#ffffff', '#006233'], EG: ['#ce1126', '#ffffff'], SA: ['#006c35', '#ffffff'], AU: ['#ffcd00', '#0b6b3a'],
  CM: ['#007a5e', '#ce1126'], GH: ['#ffffff', '#111111'], TN: ['#e70013', '#ffffff'], UA: ['#ffd500', '#005bbb'], CZ: ['#d7141a', '#ffffff'], IE: ['#169b62', '#ffffff'],
};
export function forma(uy) {
  if (FORMA[uy]) return FORMA[uy];
  const h = hash('forma' + uy), P = ['#c0392b', '#1f5fbf', '#0b6b3a', '#f1c40f', '#ffffff', '#111111', '#8e44ad', '#e67e22', '#16a085', '#2c3e50'];
  const a = P[h % P.length]; let b = P[(h >> 4) % P.length]; if (b === a) b = a === '#ffffff' ? '#111111' : '#ffffff';
  return [a, b];
}
const kisaAd = uy => (ulkeAd(uy).normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^A-Za-zİıĞğŞşÇçÖöÜü]/g, '').slice(0, 3) || uy).toLocaleUpperCase('tr');
export const takimKimligi = uy => { const [r1, r2] = forma(uy); return { id: 'U-' + uy, ad: ulkeAd(uy), kisa: kisaAd(uy), renk1: r1, renk2: r2 }; };

/* ---------- ülke havuzları ve güç ---------- */
const HAVUZ = new WeakMap();
export function havuzlar(D) {
  const n = Object.keys(D.oyuncular).length, c = HAVUZ.get(D);
  if (c && c.n === n) return c.U;
  const U = {};
  for (const o of Object.values(D.oyuncular)) if (o.uyruk && o.kulup && !o.emekli) (U[o.uyruk] ||= []).push(o);
  for (const k in U) U[k].sort((a, b) => b.ca - a.ca);
  HAVUZ.set(D, { n, U });
  return U;
}
const uygun = L => L && L.length >= 16 && L.some(o => o.mevki === 'KL');
export const ulkeGucu = (D, uy) => { const L = (havuzlar(D)[uy] || []).filter(o => !o.sakat).slice(0, 11); return L.length ? L.reduce((s, o) => s + o.ca, 0) / 11 : 60; };
/* bütün uygun ülkeler, güçlüden zayıfa: [[uy, güç]] */
export function ulkeSirasi(D) {
  const U = havuzlar(D);
  return Object.keys(U).filter(k => uygun(U[k])).map(k => [k, ulkeGucu(D, k)]).sort((a, b) => b[1] - a[1]);
}
/* OFC tek ülke: elemelerde Asya ile oynar */
const konfE = uy => { const k = konf(uy); return k === 'OKY' ? 'ASY' : k; };

/* ---------- iş teklifleri ---------- */
/* gereken itibar: güç sırasına göre (en iyi ≈ 88, ortalar ≈ 55, zayıflar ≈ 25); menajerin çalıştığı ligin ülkesi −10 */
export function teklifler(D, kar, itibar, evUlke = null) {
  const L = ulkeSirasi(D), N = L.length;
  return L.map(([uy, g], i) => {
    const gerek = Math.round(22 + 66 * Math.pow(1 - i / N, 1.6) - (uy === evUlke ? 10 : 0));
    return { uy, guc: Math.round(g), sira: i + 1, gerek, acik: itibar >= gerek };
  });
}
export function teklifListesi(D, kar, itibar, evUlke) {
  const T0 = teklifler(D, kar, itibar, evUlke);
  const acik = T0.filter(x => x.acik), ulasilmaz = T0.filter(x => !x.acik).slice(-3);
  const ev = T0.find(x => x.uy === evUlke);
  const sec = [...acik.slice(0, 8)];
  if (ev && !sec.includes(ev)) sec.push(ev);
  return { acik: sec, sonraki: T0.filter(x => !x.acik).slice(-4).reverse(), ulasilmaz };
}

/* ---------- işe başla / bırak ---------- */
export function goreveBasla(S, uy, gun) {
  const kar = S.kariyer, D = S.D;
  kar.milli = { uy, bas: gun, guven: 60, oto: true, kadro: [], taktik: { dizilis: null, zihniyet: 'dengeli', pres: 'orta' }, maclar: [], plan: {}, katilim: {}, gecmis: [], oyn: {}, sira: ulkeSirasi(D).findIndex(x => x[0] === uy) + 1 };
  planla(S, gun);
  kadroKur(S);
  return kar.milli;
}
export function gorevBirak(kar, gun, neden = 'istifa') {
  const m = kar.milli; if (!m) return;
  (kar.milliGecmis ||= []).push({ uy: m.uy, bas: m.bas, son: gun, neden, mac: m.maclar.filter(x => x.s).length, ozet: m.gecmis.slice() });
  kar.milli = null;
  if (kar.issiz?.neden === 'milli') kar.issiz = { gun, neden: neden === 'kovuldu' ? 'kovuldu' : 'istifa', eski: null, milliden: m.uy };   // kulüpsüzdü: artık tamamen işsiz
}

/* ---------- takvim ---------- */
/* ülkenin konfederasyonunu ilgilendiren turnuvalar (o takvim yılında) */
const ilgili = (uy, y) => turnuvalar(y).filter(t => t.konf === 'hepsi' || t.konf === konfE(uy) || (t.konf === 'ASY' && konf(uy) === 'OKY')).sort((a, b) => (b.konf === 'hepsi') - (a.konf === 'hepsi'));
const tKey = t => t.ad + '|' + t.bas;
/* aranın maç günleri (2 maç: 3. ve 6. gün; 4 maç: 3, 6, 10, 13) */
function aramGunleri(p) {
  const uz = gunFark(p.bas, p.son);
  return Array.from({ length: p.mac }, (_, i) => gunEkle(p.bas, p.mac > 1 ? Math.round(2 + i * (uz - 2) / (p.mac - 1)) : 2));
}
/* yıl yıl planla (takvim yılı başında): o yılın aralarına hazırlık ya da eleme maçlarını yazar; turnuva gunluk()'te kurulur */
export function planla(S, gun) {
  const kar = S.kariyer, m = kar.milli, D = S.D; if (!m) return;
  const y0 = +gun.slice(0, 4);
  for (const y of [y0]) {
    if (m.plan[y]) continue;
    m.plan[y] = true;
    const Tbu = ilgili(m.uy, y), Tson = ilgili(m.uy, y + 1)[0];
    const bitisBu = Tbu.reduce((s, t) => t.son > s ? t.son : s, `${y}-01-01`);
    const slotlar = pencereler(y).flatMap(p => aramGunleri(p).filter(g => g > m.bas).map(g => ({ gun: g, ara: p.bas })));
    const elemeSlot = Tson ? slotlar.filter(s => s.gun > bitisBu) : [];
    const n = elemeSlot.length >= 10 ? 6 : elemeSlot.length >= 6 ? 4 : 0;
    const kullan = new Set();
    if (Tson && n) {
      const E = elemeKur(S, Tson, n, elemeSlot.slice(0, 2 * (n - 1)));
      E.slotlar.forEach(s => kullan.add(s.gun));
    } else if (Tson && m.katilim[tKey(Tson)] === undefined) {
      // eleme dönemi kaçtı (göreve geç gelindi): katılım güce göre belirlenir
      m.katilim[tKey(Tson)] = katilirMi(D, m.uy, Tson) ? 'guc' : 'yok';
    }
    for (const s of slotlar) if (!kullan.has(s.gun)) hazirlikEkle(S, s);
    for (const t of Tbu) if (t.bas > m.bas && m.katilim[tKey(t)] === undefined && m.eleme?.key !== tKey(t)) m.katilim[tKey(t)] = katilirMi(D, m.uy, t) ? 'guc' : 'yok';
  }
  m.maclar.sort((a, b) => a.gun.localeCompare(b.gun));
}
const sid = (m, gun, ek = '') => `mt-${m.uy}-${gun}${ek}`;
function hazirlikEkle(S, s) {
  const D = S.D, m = S.kariyer.milli, r = rng(hash('haz' + m.uy + s.gun));
  if (m.maclar.some(x => x.gun === s.gun)) return;
  const L = ulkeSirasi(D), i = L.findIndex(x => x[0] === m.uy);
  const aday = L.filter(([uy], j) => uy !== m.uy && Math.abs(j - i) <= 14 && !m.maclar.some(x => x.rak === uy && x.tur === 'hazirlik' && gunFark(x.gun, s.gun) < 400));
  const rak = (aday.length ? r.pick(aday) : r.pick(L.filter(x => x[0] !== m.uy)))[0];
  m.maclar.push({ id: sid(m, s.gun), gun: s.gun, ara: s.ara, rak, ev: r() < 0.5, tur: 'hazirlik', ad: T('Hazırlık maçı', 'Friendly'), s: null });
}
/* eleme grubu: kendi konfederasyonundan n−1 rakip (torbalardan), çift devre */
function elemeKur(S, t, n, slotlar) {
  const D = S.D, m = S.kariyer.milli, r = rng(hash('eleme' + m.uy + t.bas));
  const L = ulkeSirasi(D).filter(([uy]) => konfE(uy) === konfE(m.uy) && uy !== m.uy);
  const torba = Array.from({ length: n - 1 }, (_, k) => L.filter((_, j) => Math.floor(j * (n - 1) / Math.max(1, L.length)) === k));
  const rakip = torba.map(tb => tb.length ? r.pick(tb)[0] : null).filter(Boolean);
  while (rakip.length < n - 1 && L.length > rakip.length) { const x = r.pick(L)[0]; if (!rakip.includes(x)) rakip.push(x); }
  const takim = [m.uy, ...rakip];
  // çember yöntemi: n takım, n−1 hafta × 2 devre
  const hafta = [], a = takim.slice();
  for (let h = 0; h < n - 1; h++) {
    const H = []; for (let i = 0; i < n / 2; i++) { const x = a[i], y = a[n - 1 - i]; H.push(h % 2 ? [y, x] : [x, y]); }
    hafta.push(H); a.splice(1, 0, a.pop());
  }
  const tum = [...hafta, ...hafta.map(H => H.map(([x, y]) => [y, x]))];
  const key = tKey(t);
  m.eleme = { key, ad: T(`${t.ad} elemeleri`, `${t.ad} qualifiers`), turnuva: t.ad, tbas: t.bas, takim, hafta: tum.map((H, k) => ({ gun: slotlar[k].gun, maclar: H.map(([x, y]) => ({ ev: x, dep: y, s: null })) })), cikan: n >= 6 ? 2 : n >= 4 ? 2 : 1, bitti: false };
  tum.forEach((H, k) => {
    const [x, y] = H.find(p => p.includes(m.uy));
    m.maclar.push({ id: sid(m, slotlar[k].gun, 'e'), gun: slotlar[k].gun, ara: slotlar[k].ara, rak: x === m.uy ? y : x, ev: x === m.uy, tur: 'eleme', hafta: k, ad: m.eleme.ad, s: null });
  });
  m.hedefE = beklenenSira(D, takim, m.uy) <= m.eleme.cikan ? 'cik' : 'zor';
  return { slotlar: slotlar.slice(0, tum.length) };
}
const beklenenSira = (D, takim, uy) => takim.map(x => [x, ulkeGucu(D, x)]).sort((a, b) => b[1] - a[1]).findIndex(x => x[0] === uy) + 1;
/* elemesi oynanmadan bilinen katılım: konfederasyon kotası içinde mi */
const KOTA = { hepsi: { AVR: 16, AFR: 9, ASY: 8, GAM: 6, KOA: 6 } };
export function katilirMi(D, uy, t) {
  const L = ulkeSirasi(D).filter(([k]) => t.konf === 'hepsi' || konfE(k) === konfE(uy));
  const sira = L.filter(([k]) => konfE(k) === konfE(uy)).findIndex(x => x[0] === uy);
  const kota = t.konf === 'hepsi' ? (KOTA.hepsi[konfE(uy)] || 4) : t.takim;
  return sira >= 0 && sira < kota;
}
/* turnuva katılımcıları (bizim ülke, kararımıza göre) */
export function katilimcilar(D, m, t) {
  const L = ulkeSirasi(D), say = {};
  const kat = [];
  for (const [k] of L) {
    if (k === m.uy) continue;
    if (t.konf !== 'hepsi' && konfE(k) !== t.konf && !(t.konf === 'ASY' && konf(k) === 'OKY')) continue;
    const c = konfE(k); say[c] = (say[c] || 0) + 1;
    if (t.konf === 'hepsi' ? say[c] <= (KOTA.hepsi[c] || 2) : kat.length < t.takim - 1) kat.push(k);
  }
  return kat.slice(0, t.takim - 1);
}

/* ---------- turnuva ---------- */
const TURLAR = { 48: [['Son 32', 'Round of 32'], ['Son 16', 'Round of 16'], ['Çeyrek final', 'Quarter-final'], ['Yarı final', 'Semi-final'], ['Final', 'Final']],
  24: [['Son 16', 'Round of 16'], ['Çeyrek final', 'Quarter-final'], ['Yarı final', 'Semi-final'], ['Final', 'Final']],
  16: [['Çeyrek final', 'Quarter-final'], ['Yarı final', 'Semi-final'], ['Final', 'Final']] };
const turlar = t => TURLAR[t.takim] || TURLAR[t.takim >= 40 ? 48 : t.takim >= 20 ? 24 : 16];
export const turAdi = (t, i) => { const x = turlar(t)[i]; return x ? T(x[0], x[1]) : ''; };
function turnuvaKur(S, t) {
  const D = S.D, m = S.kariyer.milli, r = rng(hash('tur' + m.uy + t.bas));
  const kat = katilimcilar(D, m, t);
  // grup: güç torbalarından birer rakip
  // dört torba (güce göre çeyrekler); her torbadan bir takım, bizim torbamızdan başka kimse yok
  const hep = [m.uy, ...kat].map(k => [k, ulkeGucu(D, k)]).sort((a, b) => b[1] - a[1]).map(x => x[0]);
  const torbaNo = k => Math.min(3, Math.floor(hep.indexOf(k) * 4 / hep.length)), biz = torbaNo(m.uy);
  const torba = [0, 1, 2, 3].filter(t => t !== biz).map(t => kat.filter(k => torbaNo(k) === t));
  const grup = [m.uy];
  for (const tb of torba) { const x = tb.filter(k => !grup.includes(k)); if (x.length) grup.push(r.pick(x)); }
  for (const k of kat) { if (grup.length >= 4) break; if (!grup.includes(k)) grup.push(k); }
  const G = [gunEkle(t.bas, 1), gunEkle(t.bas, 5), gunEkle(t.bas, 9)];
  const esle = [[[0, 1], [2, 3]], [[0, 2], [1, 3]], [[0, 3], [1, 2]]];
  m.turnuva = { key: tKey(t), ad: t.ad, bas: t.bas, son: t.son, takim: t.takim, yer: t.yer, grup, kat, hafta: esle.map((H, k) => ({ gun: G[k], maclar: H.map(([a, b]) => ({ ev: grup[a], dep: grup[b], s: null })) })), asama: 'grup', ko: -1, bitti: false };
  esle.forEach((H, k) => { const [a, b] = H[0]; m.maclar.push({ id: sid(m, G[k], 't'), gun: G[k], rak: grup[b], ev: true, tarafsiz: true, tur: 'grup', hafta: k, ad: t.ad, asama: T('Grup', 'Group'), s: null }); });
  const bek = beklenenSira(D, [m.uy, ...kat], m.uy);
  const N = kat.length + 1;
  m.hedefT = bek <= 2 ? 'final' : bek <= 4 ? 'yari' : bek <= 8 ? 'ceyrek' : bek <= N * 0.5 ? 'grup' : 'katil';
  m.maclar.sort((a, b) => a.gun.localeCompare(b.gun));
}
/* skor simülasyonu: güç farkına göre Poisson */
function poisson(l, r) { let k = 0, p = Math.exp(-l), s = p; const u = r(); while (u > s && k < 9) { k++; p *= l / k; s += p; } return k; }
export function simSkor(D, a, b, r, ev = true) {
  const d = (ulkeGucu(D, a) - ulkeGucu(D, b)) / 22;
  return [poisson(1.25 * Math.exp(d * 0.55) + (ev ? 0.12 : 0), r), poisson(1.25 * Math.exp(-d * 0.55), r)];
}
/* tablo: [{uy,o,g,b,m,a,y,p}] */
export function tablo(hafta, takim) {
  const R = Object.fromEntries(takim.map(u => [u, { uy: u, o: 0, g: 0, b: 0, m: 0, a: 0, y: 0, p: 0 }]));
  for (const H of hafta) for (const x of H.maclar) {
    if (!x.s) continue;
    for (const [u, at, ye] of [[x.ev, x.s[0], x.s[1]], [x.dep, x.s[1], x.s[0]]]) { const t = R[u]; if (!t) continue; t.o++; t.a += at; t.y += ye; if (at > ye) { t.g++; t.p += 3; } else if (at === ye) { t.b++; t.p++; } else t.m++; }
  }
  return Object.values(R).sort((a, b) => b.p - a.p || (b.a - b.y) - (a.a - a.y) || b.a - a.a || a.uy.localeCompare(b.uy));
}

/* ---------- kadro ---------- */
/* yardımcının kadrosu: 3 kaleci, 9 defans, 8 orta saha, 6 forvet (yetenek, form ve kondisyon) */
export function kadroKur(S) {
  const D = S.D, m = S.kariyer.milli; if (!m) return [];
  const L = (havuzlar(D)[m.uy] || []).filter(o => !(o.sakat && o.sakat.bitis > (S.kariyer.gun || '')));
  const puan = o => o.ca * (0.9 + 0.1 * (o.kondisyon ?? 100) / 100) + ((o.form || []).slice(-4).reduce((s, x) => s + x, 0) / Math.max(1, (o.form || []).slice(-4).length) - 6.5) * 2;
  const g = o => o.mevki === 'KL' ? 'K' : MEVKI[o.mevki]?.grup || 'O';
  const sec = [], al = (grup, n) => { for (const o of [...L].sort((a, b) => puan(b) - puan(a))) { if (n <= 0) break; if (g(o) === grup && !sec.includes(o.id)) { sec.push(o.id); n--; } } };
  al('K', 3); al('D', 9); al('O', 8); al('F', 6);
  for (const o of [...L].sort((a, b) => puan(b) - puan(a))) { if (sec.length >= 26) break; if (!sec.includes(o.id)) sec.push(o.id); }
  m.kadro = sec.slice(0, 26);
  return m.kadro;
}
export function kadroGecerli(S) {
  const D = S.D, m = S.kariyer.milli; if (!m) return;
  m.kadro = (m.kadro || []).filter(id => D.oyuncular[id]?.uyruk === m.uy && D.oyuncular[id]?.kulup);
}
export function kadroDegis(S, id) {
  const m = S.kariyer.milli, o = S.D.oyuncular[id]; if (!m || !o || o.uyruk !== m.uy) return false;
  const i = m.kadro.indexOf(id);
  if (i >= 0) m.kadro.splice(i, 1); else { if (m.kadro.length >= 26) return false; m.kadro.push(id); }
  m.oto = false;
  return true;
}
const musait = gun => o => o && !(o.sakat && o.sakat.bitis > gun);
/* motor için takım paketi */
function paketKur(D, O, dz, zihniyet = 'dengeli', pres = 'orta') {
  let t;
  if (dz && DIZILIS[dz]) t = asistanKur(O, dz, o => !!o);
  else { let es = -1; for (const d of DIZILIS_SIRA) { const x = asistanKur(O, d, o => !!o); const s = x.ilk11.reduce((a, id, i) => { const o = O.find(p => p.id === id); return a + (o ? etkinlik(o, DIZILIS[d][i][0]) : 0); }, 0) * yayginlik(d); if (s > es) { es = s; t = x; } } }
  const byId = Object.fromEntries(O.map(o => [o.id, o])), xi = t.ilk11.map(id => byId[id]).filter(Boolean);
  const g = gorevSec(xi);
  return { xi: t.ilk11.map(id => byId[id]), dizilis: t.dizilis, yedek: t.yedek.map(id => byId[id]).filter(Boolean), gorev: g, zihniyet, pres, talimat: {}, rol: {} };   // milli takımda roller yok: kısa kamp, temel görevler
}
export function rakipKadro(D, uy, gun) {
  return (havuzlar(D)[uy] || []).filter(musait(gun)).slice(0, 26);
}
export function bizimKadro(S) {
  const D = S.D, m = S.kariyer.milli, gun = S.kariyer.gun || '';
  kadroGecerli(S);
  if (m.oto || m.kadro.length < 16) kadroKur(S);
  return m.kadro.map(id => D.oyuncular[id]).filter(musait(gun));
}

/* ---------- sıradaki maç ---------- */
export const siradaki = kar => kar?.milli?.maclar.find(x => !x.s) || null;
/* oynanabilir mi: günü geldi; ya da kulüp sezonu bitti ve yaz maçı */
export function bekleyen(S, sezonBitti = false) {
  const kar = S.kariyer, x = siradaki(kar); if (!x || !kar.gun) return null;
  if (x.gun <= kar.gun) return x;
  if (sezonBitti && kar.sezon && x.gun < `${kar.sezon.yil + 1}-08-01`) return x;
  return null;
}

/* ---------- maç hazırla / sonuç işle ---------- */
export function macHazirla(S, x) {
  const D = S.D, m = S.kariyer.milli, gun = x.gun;
  const ben = { ...paketKur(D, bizimKadro(S), m.taktik?.dizilis, m.taktik?.zihniyet, m.taktik?.pres), yardimci: 12 };
  const rak = { ...paketKur(D, rakipKadro(D, x.rak, gun)), yardimci: 12 };
  const biz = takimKimligi(m.uy), onlar = takimKimligi(x.rak);
  const benEv = x.ev;
  return { takimlar: evUygula(benEv ? [ben, rak] : [rak, ben], x.tarafsiz ? null : { k: 1 }), ev: benEv ? biz : onlar, dep: benEv ? onlar : biz, benIdx: benEv ? 0 : 1, uzatmaFark: x.tur === 'ko' ? 0 : null };
}
export function hizliOyna(S, x) {
  const H = macHazirla(S, x), r = rng(hash('mtsim' + x.id));
  const M = motorKur({ takimlar: H.takimlar, uzatmaFark: H.uzatmaFark, rnd: r });
  M.menajer = H.benIdx; M.asistanTaktik[H.benIdx] = otoTaktikTercihi(); M.adlar?.(H.ev.kisa, H.dep.kisa); M.baslat(0); M.sonucaGit();
  return { sonuc: M.sonuc(), benIdx: H.benIdx };
}
/* maç bitti: kayıt, oyuncular, grup/turnuva ilerlemesi, federasyon güveni. Dönen: kısa bildirim metni */
export function sonucIsle(S, x, sonuc, benIdx, posta = () => {}) {
  const D = S.D, kar = S.kariyer, m = kar.milli; if (!m || x.s) return '';
  const sk = benIdx === 0 ? sonuc.skor : [sonuc.skor[1], sonuc.skor[0]];
  x.s = sk;
  if (sonuc.uz) { const tp = sonuc.toplamSkor || sonuc.skor; x.uz = { toplam: benIdx === 0 ? tp : [tp[1], tp[0]], ...(sonuc.uz.pen ? { pen: benIdx === 0 ? sonuc.uz.pen : [sonuc.uz.pen[1], sonuc.uz.pen[0]] } : {}) }; }
  x.goller = (sonuc.goller || []).filter(g => g.t === benIdx && g.id).map(g => ({ id: g.id, dk: g.dk, ad: D.oyuncular[g.id]?.soyad || g.ad }));
  x.rakGol = (sonuc.goller || []).filter(g => g.t !== benIdx).map(g => ({ dk: g.dk, ad: g.ad }));
  x.xg = sonuc.xg ? (benIdx === 0 ? sonuc.xg : [sonuc.xg[1], sonuc.xg[0]]) : null;
  // oyuncular: milli maç, gol, kondisyon, sakatlık
  const r = rng(hash('mtsak' + x.id));
  const oynayan = new Set((sonuc.kond || []).filter(k => k[0] === benIdx).map(k => k[1]));
  x.oynayan = [...oynayan];
  for (const id of oynayan) {
    const o = D.oyuncular[id]; if (!o) continue;
    o.milliMac = (o.milliMac || 0) + 1;
    (m.oyn ||= {})[id] = (m.oyn[id] || 0) + 1;
    const kd = (sonuc.kond || []).find(k => k[1] === id && k[0] === benIdx)?.[2];
    o.kondisyon = Math.max(55, Math.min(o.kondisyon ?? 100, kd ?? 100) - 4);
    if (kar.kond && D.kulupler[kar.kulup]?.oyuncular.includes(id)) kar.kond[id] = o.kondisyon; else if (kar.gun) o.milliKond = [kar.gun, o.kondisyon];
  }
  for (const g of x.goller) { const o = D.oyuncular[g.id]; if (o) o.milliGol = (o.milliGol || 0) + 1; }
  for (const [t, id] of sonuc.sakatlar || []) if (t === benIdx) { const o = D.oyuncular[id]; if (o) sakatla(D, o, sakatlikUret(o, r, D.kulupler[o.kulup], x.gun)); }
  for (const [t, id, n] of sonuc.notlar || []) if (t === benIdx && n) (x.notlar ||= []).push([id, n]);
  // kazanan (eleme turunda penaltılar dahil)
  const kazandi = x.uz?.pen ? x.uz.pen[0] > x.uz.pen[1] : x.uz ? x.uz.toplam[0] > x.uz.toplam[1] : sk[0] > sk[1];
  const berabere = !x.uz && sk[0] === sk[1];
  // federasyon güveni: beklentiye göre
  const fark = (ulkeGucu(D, m.uy) - ulkeGucu(D, x.rak)) / 22, bekP = 3 / (1 + Math.exp(-fark * 1.4)) * 0.85 + 0.25;
  const p = kazandi ? 3 : berabere ? 1 : 0, agirlik = x.tur === 'hazirlik' ? 1.2 : x.tur === 'eleme' ? 3 : 4;
  m.guven = clamp(Math.round(m.guven + (p - bekP) * agirlik), 0, 100);
  let not = '';
  if (x.tur === 'eleme') not = elemeIlerle(S, x, posta);
  else if (x.tur === 'grup' || x.tur === 'ko') not = turnuvaIlerle(S, x, kazandi, posta);
  if (m.guven < 12 && kar.milli) { kovul(S, x.gun, posta); not += ' ' + T('Federasyon görevine son verdi.', 'The federation has relieved you of your duties.'); }
  return not.trim();
}
function elemeIlerle(S, x, posta) {
  const D = S.D, m = S.kariyer.milli, E = m.eleme; if (!E) return '';
  const H = E.hafta[x.hafta], r = rng(hash('elsim' + E.key + x.hafta));
  for (const y of H.maclar) {
    if (y.s) continue;
    if (y.ev === m.uy) y.s = x.s.slice(); else if (y.dep === m.uy) y.s = [x.s[1], x.s[0]];
    else y.s = simSkor(D, y.ev, y.dep, r);
  }
  if (E.hafta.some(h => h.maclar.some(y => !y.s))) return '';
  E.bitti = true;
  const tb = tablo(E.hafta, E.takim), sira = tb.findIndex(t => t.uy === m.uy) + 1, cikti = sira <= E.cikan;
  m.katilim[E.key] = cikti ? 'eleme' : 'yok';
  const once = m.guven;
  m.guven = clamp(m.guven + (cikti ? (m.hedefE === 'cik' ? 6 : 16) : (m.hedefE === 'cik' ? -28 : -8)), 0, 100);
  if (cikti) S.kariyer.itibar = clamp((S.kariyer.itibar ?? 50) + 2, 0, 99);
  m.gecmis.push({ ad: E.ad, sonuc: cikti ? T(`Grubu ${sira}. bitirdi, turnuvaya katıldı`, `Finished ${sira}${['st', 'nd', 'rd'][sira - 1] || 'th'}, qualified`) : T(`Grubu ${sira}. bitirdi, elendi`, `Finished ${sira}${['st', 'nd', 'rd'][sira - 1] || 'th'}, eliminated`) });
  const ad = ulkeAd(m.uy);
  posta({ kat: 'milli', onem: 2, baslik: cikti ? T(`🎉 ${ad}, ${E.turnuva} biletini aldı!`, `🎉 ${ad} have qualified for the ${E.turnuva}!`) : T(`${ad} ${E.turnuva} elemelerinde elendi`, `${ad} fail to qualify for the ${E.turnuva}`),
    metin: cikti ? T(`Grubu ${sira}. sırada bitirdik ve turnuvaya katılma hakkı kazandık. Federasyon: "Hedefimize ulaştık; turnuvada da milletimizi gururlandırmanızı bekliyoruz."`, `We finished ${sira}${['st', 'nd', 'rd'][sira - 1] || 'th'} in the group and have qualified. The federation: "We have reached our target; we expect you to make the nation proud at the tournament."`)
      : T(`Grubu ${sira}. sırada bitirdik; turnuvaya gidemiyoruz. ${m.hedefE === 'cik' ? 'Federasyon bu sonuçtan çok rahatsız.' : 'Federasyon zor bir grupta olduğumuzun farkında.'}`, `We finished ${sira}${['st', 'nd', 'rd'][sira - 1] || 'th'} and will not be at the tournament. ${m.hedefE === 'cik' ? 'The federation is very unhappy with this.' : 'The federation knows it was a tough group.'}`),
    eylem: { act: 'nav', v: 'millitakim', etiket: T('🌍 Milli takım', '🌍 National team') } });
  m.eleme = { ...E, son: { sira, cikti } };
  if (once !== m.guven && m.guven < 15) kovul(S, x.gun, posta);
  return cikti ? T('Turnuvaya katılma hakkı kazandık!', 'We have qualified!') : T('Elemelerde elendik.', 'We failed to qualify.');
}
function turnuvaIlerle(S, x, kazandi, posta) {
  const D = S.D, m = S.kariyer.milli, U = m.turnuva; if (!U) return '';
  const ad = ulkeAd(m.uy), r = rng(hash('tsim' + U.key + x.id));
  if (x.tur === 'grup') {
    const H = U.hafta[x.hafta];
    for (const y of H.maclar) { if (y.s) continue; if (y.ev === m.uy) y.s = x.s.slice(); else y.s = simSkor(D, y.ev, y.dep, r, false); }
    if (U.hafta.some(h => h.maclar.some(y => !y.s))) return '';
    const tb = tablo(U.hafta, U.grup), sira = tb.findIndex(t => t.uy === m.uy) + 1, puan = tb[sira - 1].p;
    const gecti = sira <= 2 || (sira === 3 && U.takim >= 24 && puan >= 4);
    U.grupSira = sira;
    if (!gecti) return turnuvaBitti(S, x.gun, T(`Grupta ${sira}. olduk, elendik`, `Finished ${sira}${['st', 'nd', 'rd'][sira - 1] || 'th'} in the group, out`), 'grup', posta);
    // eleme turları: yaşayan takımlar (gruplarından çıkmış sayılan güçlüler)
    const n = Math.pow(2, turlar(U).length);
    U.canli = [...U.kat].map(k => [k, ulkeGucu(D, k) + r.norm(0, 6)]).sort((a, b) => b[1] - a[1]).slice(0, n - 1).map(x => x[0]);
    U.asama = 'ko'; U.ko = 0;
    koEkle(S, x.gun, r);
    return T(`Grubu ${sira}. bitirdik, ${turAdi(U, 0)} turundayız!`, `We finished ${sira}${['st', 'nd', 'rd'][sira - 1] || 'th'} in the group and are into the ${turAdi(U, 0)}!`);
  }
  // eleme turu
  const turAd = turAdi(U, U.ko);
  if (!kazandi) return turnuvaBitti(S, x.gun, T(`${turAd} turunda elendik`, `Knocked out in the ${turAd}`), U.ko, posta);
  if (U.ko >= turlar(U).length - 1) return turnuvaBitti(S, x.gun, T('ŞAMPİYON OLDUK!', 'CHAMPIONS!'), 'sampiyon', posta);
  // diğer eşleşmeler: güçlü olanın ihtimali yüksek
  const kalan = U.canli.filter(k => k !== x.rak), yeni = [];
  for (let i = 0; i + 1 < kalan.length; i += 2) { const a = kalan[i], b = kalan[i + 1], pa = 1 / (1 + Math.exp(-(ulkeGucu(D, a) - ulkeGucu(D, b)) / 9)); yeni.push(r() < pa ? a : b); }
  if (kalan.length % 2) yeni.push(kalan[kalan.length - 1]);
  U.canli = yeni; U.ko++;
  koEkle(S, x.gun, r);
  return T(`${turAd} turunu geçtik! Sıradaki: ${turAdi(U, U.ko)}`, `Through the ${turAd}! Next: ${turAdi(U, U.ko)}`);
}
function koEkle(S, son, r) {
  const m = S.kariyer.milli, U = m.turnuva;
  const rak = r.pick(U.canli.slice(0, Math.max(1, Math.ceil(U.canli.length / (U.ko === turlar(U).length - 1 ? 1 : 1.5)))));
  U.canli = U.canli.filter(k => k !== rak);
  const kalanTur = turlar(U).length - U.ko, gun = U.ko === turlar(U).length - 1 ? U.son : [gunEkle(son, 4), gunEkle(U.son, -4 * (kalanTur - 1))].sort()[0];
  m.maclar.push({ id: sid(m, gun, 'k' + U.ko), gun: gun <= son ? gunEkle(son, 1) : gun, rak, ev: true, tarafsiz: true, tur: 'ko', ko: U.ko, ad: U.ad, asama: turAdi(U, U.ko), s: null });
  m.maclar.sort((a, b) => a.gun.localeCompare(b.gun));
}
const HEDEF_SIRA = { katil: -1, grup: 0, ceyrek: 2, yari: 3, final: 4 };
function turnuvaBitti(S, gun, yazi, vardigi, posta) {
  const D = S.D, kar = S.kariyer, m = kar.milli, U = m.turnuva;
  U.bitti = true; U.sonuc = yazi;
  const T0 = turlar(U).length;
  const vardi = vardigi === 'sampiyon' ? T0 + 1 : vardigi === 'grup' ? 0 : vardigi + 1;   // 0 grup, 1.. eleme turu
  const hedefK = { katil: 0, grup: 1, ceyrek: T0 - 2, yari: T0 - 1, final: T0 }[m.hedefT] ?? 1;
  m.guven = clamp(m.guven + clamp((vardi - hedefK) * 5, -20, 20) + (vardigi === 'sampiyon' ? 15 : 0), 0, 100);
  kar.itibar = clamp((kar.itibar ?? 50) + (vardigi === 'sampiyon' ? 10 : Math.max(0, vardi - 1) * 2), 0, 99);
  m.gecmis.push({ ad: U.ad, sonuc: yazi });
  if (vardigi === 'sampiyon') (kar.kupalar ||= []).push({ ad: U.ad, sezon: U.bas.slice(0, 4), milli: m.uy });
  const ad = ulkeAd(m.uy);
  posta({ kat: 'milli', onem: 2, baslik: vardigi === 'sampiyon' ? T(`🏆 ${ad} ${U.ad} şampiyonu!`, `🏆 ${ad} win the ${U.ad}!`) : T(`${U.ad}: ${yazi}`, `${U.ad}: ${yazi}`),
    metin: vardigi === 'sampiyon' ? T(`Tarihî bir başarı! ${ad}, ${U.ad} kupasını kaldırdı. Federasyon ve bütün ülke sizi konuşuyor.`, `A historic achievement! ${ad} have lifted the ${U.ad} trophy. The federation and the whole country are talking about you.`)
      : T(`Turnuva bizim için bitti: ${yazi}. ${vardi >= hedefK ? 'Federasyon beklentiyi karşıladığımızı düşünüyor.' : 'Federasyon daha fazlasını bekliyordu.'}`, `The tournament is over for us: ${yazi}. ${vardi >= hedefK ? 'The federation feels we met expectations.' : 'The federation expected more.'}`),
    eylem: { act: 'nav', v: 'millitakim', etiket: T('🌍 Milli takım', '🌍 National team') } });
  m.maclar = m.maclar.filter(y => y.s || y.tur !== 'ko');
  if (m.guven < 15) kovul(S, gun, posta);
  return yazi;
}
function kovul(S, gun, posta) {
  const kar = S.kariyer, m = kar.milli; if (!m) return;
  const ad = ulkeAd(m.uy);
  posta({ kat: 'yonetim', onem: 2, baslik: T(`${ad} federasyonu görevine son verdi`, `The ${ad} federation have sacked you`), metin: T('Federasyon, sonuçların beklentinin altında kaldığını açıkladı ve milli takımdaki görevine son verdi. Kulüp görevin (varsa) sürüyor.', 'The federation said results fell short of expectations and have ended your time as national team manager. Your club job (if any) continues.') });
  kar.itibar = clamp((kar.itibar ?? 50) - 4, 0, 99);
  gorevBirak(kar, gun, 'kovuldu');
}

/* ---------- gün geçerken (gunluk.js'ten): planla, turnuvaları kur, kaçan maçları oyna, kadro hatırlatması ---------- */
export function gunluk(S, bugun, posta = () => {}) {
  const kar = S.kariyer, m = kar?.milli; if (!m) return;
  planla(S, bugun);
  const D = S.D;
  // turnuva: katılım belliyse ve başlamak üzereyse kur
  for (const t of ilgili(m.uy, +bugun.slice(0, 4))) {
    const k = tKey(t);
    if (m.turnuva?.key === k || bugun < gunEkle(t.bas, -20) || bugun > t.son) continue;
    if (m.katilim[k] === undefined) m.katilim[k] = katilirMi(D, m.uy, t) ? 'guc' : 'yok';
    if (m.katilim[k] !== 'yok') { turnuvaKur(S, t); posta({ kat: 'milli', onem: 2, baslik: T(`🏆 ${t.ad}: grubumuz belli oldu`, `🏆 ${t.ad}: our group is set`), metin: T(`Rakiplerimiz: ${m.turnuva.grup.slice(1).map(ulkeAd).join(', ')}. İlk maç ${m.turnuva.hafta[0].gun}. Federasyonun hedefi: ${hedefYazi(m.hedefT)}.\n\nTurnuva kadronu milli takım ekranından belirle.`, `Our opponents: ${m.turnuva.grup.slice(1).map(ulkeAd).join(', ')}. First match on ${m.turnuva.hafta[0].gun}. The federation's target: ${hedefYazi(m.hedefT)}.\n\nPick your tournament squad on the national team screen.`), eylem: { act: 'nav', v: 'millitakim', etiket: T('🌍 Kadroyu seç', '🌍 Pick the squad') } }); }
  }
  // kaçan (günü geçmiş, oynanmamış) maçlar: yardımcı yönetir
  for (const x of m.maclar.filter(y => !y.s && y.gun < bugun)) {
    if (!kar.milli) break;
    const { sonuc, benIdx } = hizliOyna(S, x);
    const not = sonucIsle(S, x, sonuc, benIdx, posta);
    posta({ kat: 'milli', onem: 1, baslik: T(`Milli maç (yardımcı yönetti): ${ulkeAd(m.uy)} ${x.s[0]}-${x.s[1]} ${ulkeAd(x.rak)}`, `International (assistant in charge): ${ulkeAd(m.uy)} ${x.s[0]}-${x.s[1]} ${ulkeAd(x.rak)}`), metin: (not || '') });
  }
  if (!kar.milli) return;
  // ara/turnuva öncesi kadro hatırlatması (7 gün önce)
  const sonra = siradaki(kar);
  if (sonra && gunFark(bugun, sonra.gun) === 7 && m.hatir !== sonra.gun) {
    m.hatir = sonra.gun;
    if (m.oto) kadroKur(S);
    posta({ kat: 'milli', onem: 1, baslik: T(`🌍 ${ulkeAd(m.uy)}: kadro açıklama zamanı`, `🌍 ${ulkeAd(m.uy)}: time to name your squad`),
      metin: T(`${sonra.gun} tarihinde ${ulkeAd(sonra.rak)} ile ${sonra.asama || sonra.ad} maçımız var.${m.oto ? ' Yardımcın kadroyu açıkladı; istersen değiştirebilirsin.' : ' Kadronu milli takım ekranından kontrol et.'}`, `We face ${ulkeAd(sonra.rak)} on ${sonra.gun} (${sonra.asama || sonra.ad}).${m.oto ? ' Your assistant has named the squad; you can change it.' : ' Check your squad on the national team screen.'}`),
      eylem: { act: 'nav', v: 'millitakim', etiket: T('🌍 Milli takım', '🌍 National team') } });
  }
}
/* görevi olmayan menajere ayda bir, ara sıra federasyon teklifi (itibarına uyan en güçlü ülkelerden biri) */
export function teklifPostasi(S, gun, evUlke, posta = () => {}) {
  const kar = S.kariyer; if (kar.milli || kar.emekli || gun.slice(8) !== '01') return;
  if (!kar.milliTeklif) { kar.milliTeklif = gunEkle(gun, -105); return; }   // ilk teklif en erken 45 gün sonra
  if (gunFark(kar.milliTeklif, gun) < 150) return;
  const r = rng(hash('mtteklif' + gun + (kar.menajer || '')));
  if (r() > 0.3) return;
  const L = teklifListesi(S.D, kar, kar.itibar ?? 50, evUlke).acik; if (!L.length) return;
  const x = L.find(y => y.uy === evUlke && r() < 0.6) || L[Math.floor(r() * Math.min(3, L.length))];
  kar.milliTeklif = gun;
  posta({ kat: 'yonetim', onem: 1, baslik: T(`🌍 ${ulkeAd(x.uy)} federasyonundan teklif`, `🌍 An offer from the ${ulkeAd(x.uy)} federation`),
    metin: T(`${ulkeAd(x.uy)} futbol federasyonu milli takım için seninle görüşmek istiyor. Kulüp görevini bırakman gerekmiyor: milli aralarda ve turnuvalarda takımın başına geçersin.\n\nTeklifi ve diğer federasyonları milli takım ekranında görebilirsin.`, `The ${ulkeAd(x.uy)} football federation would like to talk to you about the national team job. You would not have to leave your club: you take charge during international breaks and tournaments.\n\nSee this offer and other federations on the national team screen.`),
    eylem: { act: 'nav', v: 'millitakim', etiket: T('🌍 Milli takım', '🌍 National team') } });
}
/* yeni sezona geçmeden: yaz maçlarının hepsi (yardımcı oynar) */
export function yazBitir(S, sinir, posta = () => {}) {
  const m = S.kariyer?.milli; if (!m) return;
  for (let i = 0; i < 20; i++) {
    const x = siradaki(S.kariyer); if (!x || x.gun >= sinir || !S.kariyer.milli) break;
    const { sonuc, benIdx } = hizliOyna(S, x); sonucIsle(S, x, sonuc, benIdx, posta);
  }
}
export const hedefYazi = h => ({ katil: T('turnuvada olmak', 'taking part'), grup: T('gruptan çıkmak', 'getting out of the group'), ceyrek: T('çeyrek final', 'the quarter-finals'), yari: T('yarı final', 'the semi-finals'), final: T('final', 'the final') })[h] || T('iyi bir izlenim', 'a good showing');
/* turnuva ve eleme durumu (ekran için) */
export const turnuvaTablo = U => U ? tablo(U.hafta, U.grup) : null;
export const elemeTablo = E => E ? tablo(E.hafta, E.takim) : null;
/* kalan ilgili turnuvalar (ekranda) */
export const yaklasan = (uy, gun) => [0, 1, 2].flatMap(k => ilgili(uy, +gun.slice(0, 4) + k)).filter(t => t.son >= gun);
