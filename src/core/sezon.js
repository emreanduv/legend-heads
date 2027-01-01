/* Sezon: 🏆 Challenge Modu (gerçek sezonun ortasından devral) ve 👔 Serbest Sezon (baştan, kendi hızında).
   Challenge: fikstür ve senin dışındaki bütün sonuçlar gerçek; senin maçlarını sen oynarsın.
   Serbest: çift devreli fikstür üretilir; senin dışındaki maçlar güç farkına göre simüle edilir. */
import { gercekci } from './zorluk.js';
import { oynayamaz, yarismaAyarla, yarismaGeri, UEFA_KUPA } from './kural.js';
import { uefaBildir, uefaAsama } from './uefa.js';
const gunOf = z => (z || '').slice(0, 10);
import { aradaMi } from './milli.js';
import { hash, rng, clamp } from './rng.js';
import { istSikistir } from '../mac/macIstat.js';
import { kulupGucu, golBeklenti, SEZON } from './dunya.js';
import { LIG_SIRASI } from '../data/ligler.js';
import { MEVKI } from '../data/ozellikler.js';
import { iyilestir, simMac } from './saglik.js';
import { macSay } from './sure.js';
import { kupaIlerle, avrupaOdulu, eslesmeSonuc } from './kupa.js';

/* ---------- ortak ---------- */
const puanlar = (s, ev) => s[0] === s[1] ? 1 : (s[0] > s[1]) === ev ? 3 : 0;
export function tablo(sz, gercek = false, lig = null) {
  const T = {};
  for (const id of (lig && sz.ligler?.[lig]) || sz.kulupler) T[id] = { id, o: 0, g: 0, b: 0, m: 0, a: 0, y: 0, p: 0, form: [] };
  const oynanan = sz.maclar.filter(m => !m.kupa && (gercek ? m.gs : m.s) && T[m.ev] && T[m.dep]).sort((a, b) => (a.zaman || '').localeCompare(b.zaman || ''));
  for (const m of oynanan) {
    const s = gercek ? m.gs : m.s;
    for (const [id, at, ye] of [[m.ev, s[0], s[1]], [m.dep, s[1], s[0]]]) {
      const r = T[id]; r.o++; r.a += at; r.y += ye;
      if (at > ye) { r.g++; r.p += 3; r.form.push('G'); } else if (at < ye) { r.m++; r.form.push('M'); } else { r.b++; r.p++; r.form.push('B'); }
    }
  }
  const out = Object.values(T).sort((a, b) => b.p - a.p || (b.a - b.y) - (a.a - a.y) || b.a - a.a || a.id.localeCompare(b.id));
  out.forEach((r, i) => { r.sira = i + 1; r.av = r.a - r.y; r.form = r.form.slice(-5).join(''); });
  return out;
}
export const benimMaclar = sz => sz.maclar.filter(m => m.ev === sz.kulup || m.dep === sz.kulup).sort((a, b) => sz.kupalar ? (a.zaman || '').localeCompare(b.zaman || '') : (a.hafta - b.hafta) || (a.zaman || '').localeCompare(b.zaman || ''));
export const siradaki = sz => benimMaclar(sz).filter(m => !m.s && m.benim).sort((a, b) => (a.zaman || '9').localeCompare(b.zaman || '9'))[0];   // ertelenen maç sırayı bozmasın: hep en erken tarihli
export function gercekSonHafta(sz) { let h = 0; for (const m of sz.maclar) if (m.gs && m.hafta > h) h = m.hafta; return h; }
export function oynanabilir(sz, m) { return !!m; }        // gerçeğin önüne geçmek serbest: oynanmamış maçlar simüle edilir
/* simüle maçın gol beklentisi: skorun çekildiği Poisson ortalaması ile atılan gollerin karışımı (gerçek maçlarda xG ile skor böyle ilişkilidir) */
export function hizliBeklenti(D, evId, depId) {
  const ge = kulupGucu(D, evId, true), gd = kulupGucu(D, depId, true);
  return golBeklenti(ge - gd);
}
function simXg(D, m) {
  const l = hizliBeklenti(D, m.ev, m.dep), r = rapRng('x' + m.id);
  return l.map((x, t) => Math.round(Math.max(0.1, x * 0.62 + m.s[t] * 0.3 + r.norm(0, 0.22)) * 10) / 10);
}
export function hizliSkor(D, evId, depId, r) {               // güç farkından Poisson skor
  const ge = kulupGucu(D, evId, true), gd = kulupGucu(D, depId, true);
  const [lh, la] = golBeklenti(ge - gd);
  const p = l => { let k = 0, t = Math.exp(-l), s = t, u = r(); while (u > s && k < 9) { k++; t *= l / k; s += t; } return k; };
  return [p(lh), p(la)];
}

/* ---------- Challenge ---------- */
export function eslestir(D, lig) {                           // gerçek takım adı özeti → kulüp
  const m = {};
  for (const id of D.ligler[lig].kulupler) { const k = D.kulupler[id]; if (k.tsdb) m[k.tsdb] = id; }
  return m;
}
export function challengeKur(D, lig, kid, gercek) {
  const es = eslestir(D, lig);
  const maclar = Object.values(gercek.maclar || {}).filter(m => m.hafta).map(m => ({
    id: String(m.id), hafta: m.hafta, zaman: m.zaman, ev: es[m.evk ?? hash(m.ev)], dep: es[m.depk ?? hash(m.dep)], gs: m.s || null, s: m.s || null, durum: m.durum,
  })).filter(m => m.ev && m.dep);
  const benim = maclar.filter(m => m.ev === kid || m.dep === kid).sort((a, b) => (a.zaman || '').localeCompare(b.zaman || ''));
  const ilk = benim.find(m => !m.gs);
  if (!ilk) return null;
  const devralma = ilk.hafta;
  for (const m of benim) if (!m.gs || (m.zaman || '') >= (ilk.zaman || '')) { m.benim = true; m.s = null; }   // devraldığın andan sonraki (ve ertelenmiş) maçlar senin
  const sz = { tur: 'challenge', lig, kulup: kid, sezon: gercek.sezon, devralma, devralmaZaman: ilk.zaman, maclar, kulupler: D.ligler[lig].kulupler.slice(), guncel: gercek.guncel || null };
  const t = tablo(sz).find(r => r.id === kid);
  sz.baslangic = { sira: t.sira, puan: t.p, o: t.o };
  return sz;
}
export function challengeGuncelle(sz, D, gercek) {           // yeni gerçek sonuçlar: başkalarının maçı işlenir, seninki "gerçekte" olarak saklanır
  const es = eslestir(D, sz.lig), varolan = Object.fromEntries(sz.maclar.map(m => [m.id, m]));
  let yeni = 0;
  for (const g of Object.values(gercek.maclar || {})) {
    if (!g.hafta) continue;
    const ev = es[g.evk ?? hash(g.ev)], dep = es[g.depk ?? hash(g.dep)]; if (!ev || !dep) continue;
    const m = varolan[String(g.id)];
    if (!m) { sz.maclar.push({ id: String(g.id), hafta: g.hafta, zaman: g.zaman, ev, dep, gs: g.s || null, s: g.s || null, durum: g.durum, benim: ev === sz.kulup || dep === sz.kulup }); continue; }
    if (g.s && !m.gs) yeni++;
    m.gs = g.s || null; m.zaman = g.zaman; m.hafta = g.hafta;
    if (!m.benim) m.s = g.s || null;
  }
  return yeni;
}
export function karne(sz) {
  const mac = benimMaclar(sz).filter(m => m.benim && m.s);
  const ben = mac.reduce((a, m) => a + puanlar(m.s, m.ev === sz.kulup), 0);
  const gMac = mac.filter(m => m.gs);
  const gercekPuan = gMac.reduce((a, m) => a + puanlar(m.gs, m.ev === sz.kulup), 0);
  const benAyni = gMac.reduce((a, m) => a + puanlar(m.s, m.ev === sz.kulup), 0);
  const simdi = tablo(sz).find(r => r.id === sz.kulup), gercek = tablo(sz, true).find(r => r.id === sz.kulup);
  return { mac: mac.length, puan: ben, ayniMac: gMac.length, benAyni, gercekPuan, sira: simdi.sira, gercekSira: gercek.sira, baslangic: sz.baslangic };
}

/* ---------- Serbest Sezon: oynanabilir 6 ligin hepsi aynı takvimde ---------- */
function fiksturUret(r, ids, lig, kid, yil, onek) {
  ids = r.shuffle(ids.slice());
  if (ids.length % 2) ids.push(null);
  const n = ids.length, turlar = [];
  let dizi = ids.slice();
  for (let t = 0; t < n - 1; t++) {                          // daire yöntemi
    const tur = [];
    for (let i = 0; i < n / 2; i++) { const a = dizi[i], b = dizi[n - 1 - i]; if (a && b) tur.push(t % 2 ? [b, a] : [a, b]); }
    turlar.push(tur);
    dizi = [dizi[0], dizi[n - 1], ...dizi.slice(1, n - 1)];
  }
  const ikinci = turlar.map(t => t.map(([a, b]) => [b, a])), hepsi = n > 22 ? turlar : [...turlar, ...ikinci];   // 22'den kalabalık lig (MLS, Arjantin): tek devre
  const bas = Date.UTC(yil, 7, 15, 14), son = Date.UTC(yil + 1, 4, 24, 14);   // 15 Ağustos – 24 Mayıs
  /* milli aralara denk gelen hafta sonları boş kalır; tur sayısı yetmezse kış ve bahar aylarına hafta içi turu eklenir */
  const ara = t => [0, 1, 2].some(d => aradaMi(yil, new Date(t + d * 864e5).toISOString().slice(0, 10)));
  let tarihler = []; for (let t = bas; t <= son; t += 7 * 864e5) if (!ara(t)) tarihler.push(t);
  if (tarihler.length > hepsi.length) { const k = tarihler.length - 1, n = hepsi.length - 1; tarihler = hepsi.map((_, h) => tarihler[Math.round(h * k / Math.max(1, n))]); }
  for (let t = Date.UTC(yil, 11, 2, 14) - 3 * 864e5; tarihler.length < hepsi.length && t < son; t += 7 * 864e5) if (!ara(t) && !tarihler.includes(t)) { tarihler.push(t); tarihler.sort((a, b) => a - b); }
  const maclar = [];
  hepsi.forEach((tur, h) => {
    const gun = tarihler[h] ?? (bas + h * 7 * 864e5);
    tur.forEach(([ev, dep], j) => maclar.push({ id: `${onek}${h + 1}-${j}`, lig, hafta: h + 1, zaman: new Date(gun + (j % 3) * 2.5 * 36e5 + Math.min(2, Math.floor(j / 3)) * 864e5).toISOString().slice(0, 19) + 'Z', ev, dep, s: null, gs: null, benim: ev === kid || dep === kid }));
  });
  return maclar;
}
/* gerçek fikstür (ilk sezon): eşleşmeler ve tarihler gerçek, sonuçlar serbest */
function gercekFikstur(D, lk, kid, g) {
  const es = eslestir(D, lk), n = D.ligler[lk].kulupler.length;
  const maclar = Object.values(g?.maclar || {}).filter(m => m.hafta && m.zaman).map(m => ({ id: `g${m.id}`, lig: lk, hafta: m.hafta, zaman: m.zaman, ev: es[m.evk ?? hash(m.ev)], dep: es[m.depk ?? hash(m.dep)], s: null, gs: null }))
    .filter(m => m.ev && m.dep);
  const cift = new Set(maclar.map(m => m.ev + '|' + m.dep));
  if (maclar.length !== n * (n - 1) || cift.size !== maclar.length) return null;
  for (const m of maclar) m.benim = m.ev === kid || m.dep === kid;
  return maclar;
}
/* Challenge: gerçek dünyada oynanmış maçların sonuçları sezona işlenir (fikstür gerçek olan liglerde); goller kadrodan dağıtılır */
export function gercekSonuclariUygula(sz, D, gercek) {
  let n = 0;
  for (const lk of LIG_SIRASI) {
    const g = gercek?.[lk]; if (!g?.maclar || !sz.gercekFikstur?.includes(lk)) continue;
    const byId = new Map(sz.maclar.filter(m => m.lig === lk && !m.kupa).map(m => [m.id, m]));
    for (const x of Object.values(g.maclar)) {
      if (!x.s || !x.hafta) continue;
      const m = byId.get('g' + x.id); if (!m || m.s) continue;
      const r = rng((sz.tohum ^ hash(m.id)) >>> 0);
      m.gs = x.s.slice(); m.s = x.s.slice(); m.gercek = true;
      m.goller = [...golleriDagit(D, m.ev, m.s[0], r, 0), ...golleriDagit(D, m.dep, m.s[1], r, 1)].sort((a, b) => a.dk - b.dk);
      istatIsle(sz, m.goller); n++;
    }
  }
  return n;
}
export function serbestKur(D, lig, kid, tohum, gercek = null) {
  const r = rng(tohum >>> 0), yil = D.sezon;
  const ligler = {}, maclar = [], gercekLig = [];
  for (const lk of LIG_SIRASI) {
    ligler[lk] = D.ligler[lk].kulupler.slice();
    const gf = gercek && yil === SEZON ? gercekFikstur(D, lk, kid, gercek[lk]) : null;
    if (gf) { maclar.push(...gf); gercekLig.push(lk); } else maclar.push(...fiksturUret(r, ligler[lk], lk, kid, yil, lk === lig ? 's' : lk));
  }
  if (!LIG_SIRASI.includes(lig) && D.ligler[lig]) {               // menajer 2. ligde: o ligin fikstürü de oynanır (diğer 2. ligler hızlı tablo)
    ligler[lig] = D.ligler[lig].kulupler.slice();
    maclar.push(...fiksturUret(r, ligler[lig], lig, kid, yil, 's'));
  }
  const beklenti = {};
  for (const lk of Object.keys(ligler)) ligler[lk].map(id => [id, kulupGucu(D, id)]).sort((a, b) => b[1] - a[1]).forEach(([id], i) => { beklenti[id] = i + 1; });
  return { tur: 'serbest', v: 2, lig, kulup: kid, yil, sezon: `${yil}-${yil + 1}`, maclar, ligler, kulupler: ligler[lig], tohum: tohum >>> 0, gol: {}, asist: {}, beklenti, kis: false, gercekFikstur: gercekLig };
}
/* simüle maç için golcü ve asistçi: mevki ve özelliklere göre ağırlıklı */
const GOL_AG = { SF: 6, SĞK: 3, SLK: 3, OOS: 2.6, SĞO: 1.4, SLO: 1.4, MOS: 1.3, DOS: .6, STP: .55, SĞB: .45, SLB: .45, KL: 0 };
const AS_AG = { OOS: 4, SĞK: 3.2, SLK: 3.2, SĞO: 2.6, SLO: 2.6, MOS: 2.4, SF: 2, SĞB: 1.6, SLB: 1.6, DOS: 1, STP: .4, KL: .05 };
function sec(r, liste, f) { const w = liste.map(f), t = w.reduce((a, b) => a + b, 0); let u = r() * t, i = 0; while (i < w.length - 1 && u > w[i]) { u -= w[i]; i++; } return liste[i]; }
export function golleriDagit(D, kid, n, r, t, oynayan = null) {
  const K = D.kulupler[kid]; if (!K || K.hafif || !n) return [];
  const yedek = new Set((oynayan || []).slice(11));
  const O = oynayan?.length ? oynayan : K.oyuncular.map(id => D.oyuncular[id]).filter(o => o && !o.sakat && !oynayamaz(o) && !(o.ceza > 0) && !o.milliTurnuva).sort((a, b) => b.ca - a.ca).slice(0, 15);
  const out = [];
  for (let i = 0; i < n; i++) {
    const sure = o => yedek.has(o) ? 0.35 : 1;                 // yedekler ~30 dakika oynar
    const g = sec(r, O, o => sure(o) * (GOL_AG[o.mevki] ?? 1) * (o.oz.bit + o.oz.tsz * 0.5 + 4));
    const a = r() < 0.72 ? sec(r, O.filter(o => o !== g), o => sure(o) * (AS_AG[o.mevki] ?? 1) * (o.oz.pas + o.oz.viz * 0.6 + o.oz.ort * 0.4 + 3)) : null;
    const ys = yedek.has(g) || yedek.has(a);                // oyuna sonradan girenin golü/asisti ikinci yarının sonlarında
    out.push({ t, dk: ys ? 62 + Math.floor(r() * 29) : 1 + Math.floor(r() * 90), id: g.id, aid: a?.id ?? null });
  }
  return out;
}
/* Rakibin maç başı kondisyonu, bizim kadroyla aynı kuralla: son maçtaki yorgunluk + günde 9 toparlanma ± kulübün kondisyoneri.
   Maç sonu değerleri motorda ölçüldü (40 maç): 90 dakika oynayan 67, sonradan giren 83; oyundan çıkana bizde de 72 yazılır (main.js kondIsle). */
const MAC_SONU = { tam: 67, giren: 83, cikan: 72 }, GUNLUK = 9;
const gunKala = (a, b) => Math.round((Date.parse(String(b).slice(0, 10)) - Date.parse(String(a).slice(0, 10))) / 864e5);
const toparla = (k, g, hiz) => Math.max(0, Math.min(100, Math.round(k + Math.max(0, g) * hiz)));
function sonMac(sz, kid, zaman) { let s = null; for (const m of sz?.maclar || []) if (m.s && (m.ev === kid || m.dep === kid) && gunKala(m.zaman, zaman) > 0 && (!s || m.zaman > s.zaman)) s = m; return s; }
export function rakipKond(sz, kid, zaman, hiz = GUNLUK) { const m = sonMac(sz, kid, zaman); return m ? toparla(MAC_SONU.tam, gunKala(m.zaman, zaman), hiz) : 100; }
/* Maç ve maç önü kurulurken, kadrosu seçilmeden önce çağrılır: rakibin her oyuncusu (yedekler dahil) son oynadığı kulüp maçına ve varsa milli
   maçına göre tek tek hesaplanır. Günlük toparlanma yalnız bizim kadroya işlediği için rakip aylar öncesinin milli maç yorgunluğuyla çıkıyordu. */
export function rakipKondYaz(D, kar, kid, zaman) {
  const K = D.kulupler[kid], sz = kar?.sezon, var_ = zaman && kar?.gun && sz?.tur === 'serbest', hiz = GUNLUK + ((K?.ekip?.kondisyoner ?? 10) - 10) * 0.12;
  const m = var_ ? sonMac(sz, kid, zaman) : null, g = m ? gunKala(m.zaman, zaman) : 0, t = m && m.dep === kid ? 1 : 0, R = m && raporAc(D, m);
  const oyn = {}; if (R) { for (const [x, id] of R.n || []) if (x === t) oyn[id] = MAC_SONU.tam; for (const [x, c, gir] of R.d || []) if (x === t) { oyn[c] = MAC_SONU.cikan; oyn[gir] = MAC_SONU.giren; } }
  for (const id of K?.oyuncular || []) {
    const o = D.oyuncular[id]; if (!o) continue;
    let k = m && (!R || oyn[id]) ? toparla(oyn[id] || MAC_SONU.tam, g, hiz) : 100;
    if (var_ && o.milliKond) k = Math.min(k, toparla(o.milliKond[1], gunKala(o.milliKond[0], zaman), hiz));   // [dönüş günü, o günkü kondisyon]
    o.kondisyon = k;
  }
}
/* Zorluk "Rahat": 4.37 öncesinin hesabı, olduğu gibi (54 + günde 9, en az 60; yalnız ilk 11). Yedekler o.kondisyon'daki değerle girer */
export function rakipKondEski(sz, kid, zaman) { const m = sonMac(sz, kid, zaman); return m ? Math.max(60, Math.min(100, 54 + 9 * gunKala(m.zaman, zaman))) : 100; }
/* maç ve maç önü buradan okur; seçim iki yerde de aynı işler. rakipHazirla kadro seçilmeden önce, rakipIlk11 ve rakipOrt seçildikten sonra çağrılır */
export const rakipHazirla = (D, kar, kid, zaman) => { if (gercekci(kar)) rakipKondYaz(D, kar, kid, zaman); };
const eskiHesap = (kar, zaman) => !gercekci(kar) && zaman && kar?.gun && kar.sezon?.tur === 'serbest';
export function rakipIlk11(kar, kid, ilk11, zaman) { if (!eskiHesap(kar, zaman)) return null; const k = rakipKondEski(kar.sezon, kid, zaman); return k < 100 ? Object.fromEntries(ilk11.map(id => [id, k])) : null; }
export const rakipOrt = (D, kar, kid, ilk11, zaman) => gercekci(kar) ? Math.round(ilk11.reduce((t, id) => t + (D.oyuncular[id]?.kondisyon ?? 100), 0) / Math.max(1, ilk11.length)) : eskiHesap(kar, zaman) ? rakipKondEski(kar.sezon, kid, zaman) : 100;
export function istatIsle(sz, goller) {
  for (const g of goller || []) { if (g.id) sz.gol[g.id] = (sz.gol[g.id] || 0) + 1; if (g.aid) sz.asist[g.aid] = (sz.asist[g.aid] || 0) + 1; }
}
/* simüle maçın raporu (kendi maçlarındaki raporla aynı biçim, istatistiksiz). Kayıtta yalnız oynayanlar ve kartlar
   sıkıştırılmış tutulur (maç başı ~150 bayt); notlar ve oyuncu değişiklikleri açılırken maçın kimliğinden aynı şekilde yeniden üretilir.
   Kendi rastgele üretecini kullanır; maç sonuçlarını ve dünyanın gidişini değiştirmez. */
const rapRng = t => { const r = rng(hash('rapor|' + t)); for (let i = 0; i < 4; i++) r(); return r; };
const idSik = id => /^o\d+$/.test(id) ? +id.slice(1) : id, idAc = x => typeof x === 'number' ? 'o' + x : x;
function simRaporSik(m, oyn, kart) {
  const r = rapRng('k' + m.id);
  return { s: 1, a: oyn[0].map(o => idSik(o.id)), b: oyn[1].map(o => idSik(o.id)), k: kart.map(([t, id, tur]) => [t, idSik(id), tur, 5 + Math.floor(r() * 85)]).sort((x, y) => x[3] - y[3]) };
}
export function raporAc(D, m) {
  const R = m?.rap; if (!R || !R.s) return R;
  const r = rapRng('n' + m.id), n = [], d = [], k = R.k.map(([t, id, tur, dk]) => [t, idAc(id), tur, dk]);
  const gol = {}, asist = {}; for (const g of m.goller || []) { if (g.id) gol[g.id] = (gol[g.id] || 0) + 1; if (g.aid) asist[g.aid] = (asist[g.aid] || 0) + 1; }
  for (const t of [0, 1]) {
    const L = (t ? R.b : R.a).map(idAc), fark = m.s[t] - m.s[1 - t], yedi = m.s[1 - t];
    const ilk = L.slice(0, 11);
    const ilkOlay = id => Math.min(99, ...(m.goller || []).filter(g => g.id === id || g.aid === id).map(g => g.dk), ...k.filter(x => x[1] === id).map(x => x[3]));
    const sonOlay = id => Math.max(0, ...(m.goller || []).filter(g => g.id === id || g.aid === id).map(g => g.dk), ...k.filter(x => x[1] === id).map(x => x[3]));
    for (const id of L.slice(11)) {                              // yedek, ilk olayından önce; çıkan, son olayından sonra oyundan alınır
      const uygun = ilk.slice(1).filter(x => !d.some(y => y[1] === x) && !k.some(y => y[1] === x && y[2] === 'K'));
      const gr = mv => ['STP', 'SĞB', 'SLB'].includes(mv) ? 0 : ['SĞK', 'SLK', 'SF'].includes(mv) ? 2 : 1, g = gr(D?.oyuncular?.[id]?.mevki);
      const ayni = uygun.filter(x => gr(D?.oyuncular?.[x]?.mevki) === g), havuz = ayni.length ? ayni : uygun;   // yedek, kendi mevki grubundan birinin yerine
      const c = havuz[Math.floor(r() * havuz.length)]; if (!c) continue;
      const enGec = Math.min(88, ilkOlay(id) - 1), enErken = Math.max(46, sonOlay(c) + 1);
      if (enErken <= enGec) d.push([t, c, id, enErken + Math.floor(r() * (enGec - enErken + 1))]);
    }
    for (const id of L) {
      const mv = D?.oyuncular?.[id]?.mevki;
      let v = 6.4 + (fark > 0 ? 0.4 : fark < 0 ? -0.3 : 0) + (gol[id] || 0) * 0.9 + (asist[id] || 0) * 0.5 - k.reduce((a, x) => a + (x[1] === id ? (x[2] === 'K' ? 1.2 : 0.3) : 0), 0) + r.norm(0, 0.45);
      if (mv === 'KL' || ['STP', 'SĞB', 'SLB'].includes(mv)) v += yedi === 0 ? 0.5 : -0.15 * yedi;
      n.push([t, id, Math.round(Math.max(4, Math.min(9.9, v)) * 10) / 10]);
    }
  }
  return { n, k, d };
}
/* belirli bir zamana kadar senin dışındaki bütün maçları oynat */
function ilerleBir(sz, D, zaman) {
  const sira = sz.maclar.filter(m => !m.benim && !m.s && (m.zaman || '') <= zaman).sort((a, b) => (a.zaman || '').localeCompare(b.zaman || ''));
  for (const m of sira) {
    if (m.benim || m.s || (m.zaman || '') > zaman) continue;
    if (UEFA_KUPA.has(m.kupa)) for (const kid of [m.ev, m.dep]) uefaBildir(D, D.kulupler[kid], { asama: uefaAsama(D, gunOf(m.zaman)) });   // UEFA maçı: listeler bildirilmiş olmalı
    const yo = yarismaAyarla(D, m.kupa); try {
    const r = rng((sz.tohum ^ hash(m.id)) >>> 0);
    if (sz.v >= 2) iyilestir(D, m.zaman);
    m.s = hizliSkor(D, m.ev, m.dep, r);
    if (sz.v >= 2) m.xg = simXg(D, m);
    if (sz.v >= 2) {
      if (m.kupa) avrupaOdulu(D, m);
      const cezali = [m.ev, m.dep].flatMap(kid => (D.kulupler[kid]?.oyuncular || []).map(id => D.oyuncular[id]).filter(o => o?.ceza > 0));
      const oyn = [], kart = [];
      for (const [t, kid] of [[0, m.ev], [1, m.dep]]) { const x = simMac(D, kid, m.zaman, r); oyn.push(x.oynayan);
        for (const o of x.oynayan) {                              // kartlar: maç başı takım başına ~1,7 sarı, nadiren kırmızı
          const q = r();
          if (q < 0.004) { o.ceza = (o.ceza || 0) + 1 + (q < 0.002 ? 1 : 0); kart.push([t, o.id, 'K']); }
          else if (q < 0.16) { kart.push([t, o.id, 'S']); if (!m.kupa) { o.sariSay = (o.sariSay || 0) + 1; if (o.sariSay % (D.kulupler[kid].lig.startsWith('tr') ? 4 : 5) === 0) o.ceza = (o.ceza || 0) + 1; } }
        } macSay(sz, D, kid, x.oynayan.map(o => o.id)); if (x.sakat.length) (sz.sakatlar ||= []).push(...x.sakat.map(o => [o.id, m.zaman])); }
      m.goller = [...golleriDagit(D, m.ev, m.s[0], r, 0, oyn[0]), ...golleriDagit(D, m.dep, m.s[1], r, 1, oyn[1])].sort((a, b) => a.dk - b.dk);   // golleri sahadakiler atar
      if (!m.kupa) istatIsle(sz, m.goller);
      m.rap = simRaporSik(m, oyn, kart);
      for (const o of cezali) { o.ceza--; if (!o.ceza) delete o.ceza; }   // cezalılar bu maçı çekti
    }
    } finally { yarismaGeri(yo); }
  }
}
export function ilerle(sz, D, zaman = '9999') {
  ilerleBir(sz, D, zaman);
  for (let i = 0; i < 12 && sz.kupalar && kupaIlerle(sz, D); i++) ilerleBir(sz, D, zaman);   // biten turların ardından yeni turlar
}
export function haftaTamamla(sz, D, hafta) {                 // eski (v1) serbest kayıtları için
  const r = rng((sz.tohum ^ (hafta * 2654435761)) >>> 0);
  for (const m of sz.maclar) if (m.hafta === hafta && !m.benim && !m.s) m.s = hizliSkor(D, m.ev, m.dep, r);
}
/* krallık listeleri */
export function krallik(sz, D, tur = 'gol', lig = null, n = 15) {
  const kayit = sz[tur] || {};
  const ligK = lig && sz.ligler?.[lig] ? new Set(sz.ligler[lig]) : null;
  return Object.entries(kayit).map(([id, x]) => ({ o: D.oyuncular[id], id, x })).filter(r => r.o && (!ligK || ligK.has(r.o.kulup)))
    .sort((a, b) => b.x - a.x).slice(0, n);
}

/* ---------- maç raporu (fikstürden açılır): notlar, kartlar, değişiklikler, istatistik — kayıt dostu, küçük ---------- */
export function raporKur(x) {
  const n = new Map();
  for (const [t, id, , , not] of x.degisimler || []) if (id) n.set(id, [t, id, not]);          // oyundan çıkanların notu (değişiklikte kaybolmasın)
  for (const [t, id, not] of x.notlar || []) n.set(id, [t, id, not]);
  const r2 = v => Array.isArray(v) ? v.map(y => Math.round(y * 100) / 100) : v;
  return { n: [...n.values()], k: (x.kartlar || []).filter(k => k[1]).map(k => k.slice(0, 4)), d: (x.degisimler || []).map(d => d.slice(0, 4)),
    i: { topla: x.topla, sut: x.sut, isabet: x.isabet, xg: r2(x.xg), korner: x.korner, faul: x.faul, ofsayt: x.ofsayt, pas: x.pas, ipas: x.isabetliPas, kilit: x.kilit, net: x.net, topk: x.topKapma, ara: x.araya, ...(x.bolge ? { bol: x.bolge } : {}), ...(x.onlem?.some(Boolean) ? { onl: x.onlem } : {}), ...(x.arka?.some(Boolean) ? { ark: x.arka } : {}), ...(x.ev ? { ev: x.ev } : {}) }, ...(x.sutlar?.length ? { sh: x.sutlar.filter(z => z[6] <= 120).slice(0, 60) } : {}), ...(x.oyist?.length ? { o: istSikistir(x.oyist) } : {}), ...(x.uz ? { uz: x.uz } : {}) };
}

/* ---------- senin maçının sonucu ---------- */
export function sonucIsle(sz, D, macId, skor, goller) {
  const m = sz.maclar.find(x => x.id === macId); if (!m) return;
  m.s = skor; m.goller = goller;
  if (m.kupa) { avrupaOdulu(D, m); if (m.asama !== 'lig') eslesmeSonuc(sz, D, m.kupa, m.esle, rng((sz.tohum ^ hash(m.id)) >>> 0)); }
  if (sz.tur === 'serbest') { if (sz.v >= 2) { if (!m.kupa) istatIsle(sz, goller); ilerle(sz, D, m.zaman); } else haftaTamamla(sz, D, m.hafta); }
  else if (sz.gol) istatIsle(sz, goller);
}
export const bitti = sz => !siradaki(sz);
