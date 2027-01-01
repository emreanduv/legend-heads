/* Sportif Direktör: her kulübün transfer ve sözleşme beyni.
   İhtiyaç (mevki, kalite, yaş) + bütçe + takım dengesi → aday → pazarlık (kulüp ve oyuncu) → transfer.
   Gerçek dünyadan gelen transferler ilgili kulübün SD'sine "öncelikli hedef" olarak düşer; sonuç garanti değildir. */
import { T, A, C, DILK } from './metin.js';
import { clamp, rng, hash } from './rng.js';
import { oyuncuUret, isimUret, degerHesapla, maasHesapla, kulupGucu, yuvarla, yasHesapla , EKO } from './dunya.js';
import { KADRO_DUZENI, MEVKI } from '../data/ozellikler.js';
import { LIG_SIRASI } from '../data/ligler.js';
import { uyum, asistanKur, etkinlik, DIZILIS, DIZILIS_SIRA, yayginlik, formOrt } from './taktik.js';
import { altMi, ustKod } from './altlig.js';
import { defterKalan, defterYaz, ffpIzin, amortisman } from './ffp.js';
import { kadroluKulupler, kullanilanIsimler, haber, numaraVer, altyapi } from './evrim.js';
import { egilim, sakatMi } from './saglik.js';
import { adayKurali, kurallariUygula, tumKurallar, kadroDisilari, kuralDurumu, kapsamOf, kontenjanBos, listeDegeri } from './kural.js';

export const YONERGE_VARSAYILAN = { oncelik: 'oto', politika: 'dengeli', onay: false };   // transfer kararı tamamen SD'de
export const ONCELIK = [['oto', 'Otomatik'], ['K', 'Kaleci'], ['D', 'Savunma'], ['O', 'Orta saha'], ['F', 'Hücum']];
export const POLITIKA = [['dengeli', 'Dengeli'], ['genc', 'Gençlere yatırım'], ['hemen', 'Hemen sonuç']];
const GENEL = { D: 'STP', B: 'SĞB', K: 'SĞK', MOS: 'MOS', SF: 'SF', KL: 'KL' };
const DIS_UYRUK = { BR: 8, AR: 5, PT: 4, NL: 3, BE: 3, UY: 3, CO: 3, SN: 3, CI: 3, NG: 3, GH: 2, MA: 3, HR: 3, RS: 3, DK: 2, SE: 2, NO: 2, PL: 2, CZ: 2, JP: 2, KR: 2, US: 2, CH: 2, AT: 2, ML: 2, CM: 2, GE: 1, AL: 1, BA: 1, DZ: 1, TN: 1 };
const MAX_KADRO = 30, MIN_KADRO = 22;

/* ---------- yardımcılar ---------- */
const kadro = (D, K) => K.oyuncular.map(id => D.oyuncular[id]).filter(Boolean);
/* ilk 11 (en yüksek CA'lı 11): transfer döneminde binlerce kez sorulur; kadro dizisi ve boyu değişmedikçe önbellekten */
const ILK11 = new WeakMap();
export const ilk11 = (D, K) => {
  const c = ILK11.get(K.oyuncular);
  if (c && c.n === K.oyuncular.length) return c.s;
  const s = new Set(kadro(D, K).sort((a, b) => b.ca - a.ca).slice(0, 11).map(o => o.id));
  ILK11.set(K.oyuncular, { n: K.oyuncular.length, s });
  return s;
};
const enIyiUyum = (o, m) => o.mevki === m ? 1 : uyum(o, m);
function maasToplam(D, K) { return kadro(D, K).reduce((s, o) => s + o.sozlesme.maas, 0); }
export function istenenUcret(D, o) {
  if (!o.kulup) return o.durum === 'serbest' ? 0 : yuvarla(o.deger * 0.9);
  const K = D.kulupler[o.kulup], yil = o.sozlesme.bitis - D.sezon;
  let prim = ilk11(D, K).has(o.id) ? (EKO === 2 ? 1.25 : 1.55) : (EKO === 2 ? 1.0 : 1.15);   // ekonomi 2: değerler piyasa değeri ölçeğinde, prim daha küçük
  if (yil <= 0) prim *= 0.5; else if (yil === 1) prim *= 0.8;
  if (o.altyapi && o.yas <= 21) prim *= 1.2;
  let u = o.deger * prim;
  if (EKO === 2 && u > 120e6) u = 120e6 + (u - 120e6) * 0.45;   // gerçek tavan: rekor bonservis ~222 milyon €; 100+ milyonluk transferler nadir
  return Math.max(0, yuvarla(u));
}
const gorunur = (K, o) => {                                         // scout ağı: zayıf ağ her yeri görmez
  if (!o.kulup) return (hash(o.id + K.id) % 20) < 8 + (K.ekip?.scout ?? 8);
  const ayniUlke = ustKod(o.kulup.split('-')[0]) === ustKod(K.lig);
  return ayniUlke || (hash(o.id + K.id) % 20) < 4 + (K.ekip?.scout ?? 8);
};

/* ---------- ihtiyaç analizi: kulübün dizilişindeki her yer + kadro derinliği ---------- */
const DERINLIK = { K: 2, D: 7, O: 7, F: 4 };
export function kulupDizilisi(D, K, kullanici) {
  if (kullanici?.kulup === K.id && kullanici.dizilis) return kullanici.dizilis;
  if (K._dz && K._dzS === D.sezon) return K._dz;
  const ilk = [...ilk11(D, K)];
  if (K._dz && K._dzI && ilk.filter(id => K._dzI.includes(id)).length >= 8) { K._dzS = D.sezon; return K._dz; }   // ilk 11 pek değişmediyse diziliş aynı kalır
  const O = kadro(D, K); let en = '4-4-2', es = -1;
  const adaylar = altMi(K.lig) ? DIZILIS_SIRA.filter(dz => yayginlik(dz) >= 1) : DIZILIS_SIRA;   // alt ligde yalnız yaygın dizilişler (hız)
  for (const dz of adaylar) { const t = asistanKur(O, dz); const sk = t.ilk11.reduce((a, id, i) => a + (id ? etkinlik(D.oyuncular[id], DIZILIS[dz][i][0]) : 0), 0) * yayginlik(dz); if (sk > es) { es = sk; en = dz; } }
  K._dz = en; K._dzS = D.sezon; K._dzI = ilk;
  return en;
}
export function ihtiyaclar(D, K, yon = YONERGE_VARSAYILAN, dz = null) {
  const O = kadro(D, K), hedef = kulupGucu(D, K.id), out = [];
  dz ||= kulupDizilisi(D, K);
  const t = asistanKur(O, dz), yerler = DIZILIS[dz];
  const gorulen = new Set();
  t.ilk11.forEach((id, i) => {
    const m = yerler[i][0], p = D.oyuncular[id];
    const etk = p ? p.ca * uyum(p, m) : 0, neden = [];
    let puan = 0;
    if (etk < hedef * 0.9) { puan += (hedef * 0.9 - etk) / 7; neden.push(p && uyum(p, m) < 0.85 ? T('doğal oyuncu yok', 'no natural player') : T('kalite düşük', 'low quality')); }
    if (p && p.yas >= (m === 'KL' ? 34 : 32)) { puan += 0.6; neden.push(T('yaşlanıyor', 'ageing')); }
    if (yon?.oncelik && yon.oncelik !== 'oto' && MEVKI[m].grup === yon.oncelik) puan += 1.2;
    const anahtar = m + (gorulen.has(m) ? '2' : ''); gorulen.add(m);
    if (puan > 0.7 && !out.some(x => x.m === m)) out.push({ m, tip: 'kalite', puan: Math.round(puan * 10) / 10, en: p?.id ?? null, enCa: Math.round(etk), min: Math.round(Math.max(etk + 4, hedef * 0.86)), max: hedef + 32, neden, anahtar });
  });
  for (const [g, n] of Object.entries(DERINLIK)) {                   // derinlik: grupta yeterli seviyede oyuncu var mı
    const yeterli = O.filter(o => MEVKI[o.mevki].grup === g && o.ca >= hedef * 0.72).length;
    if (yeterli >= n) continue;
    const roller = yerler.filter(y => MEVKI[y[0]].grup === g).map(y => y[0]);
    const m = roller.map(r => [r, O.filter(o => uyum(o, r) >= 0.85).length]).sort((a, b) => a[1] - b[1])[0]?.[0] || (g === 'K' ? 'KL' : g === 'D' ? 'STP' : g === 'O' ? 'MOS' : 'SF');
    if (out.some(x => x.m === m)) continue;
    const ilkte = t.ilk11.map(id => D.oyuncular[id]).filter(p => p && uyum(p, m) >= 0.85).sort((a, b) => b.ca - a.ca)[0];
    out.push({ m, tip: 'derinlik', puan: Math.round((n - yeterli) * 7) / 10 + (yon?.oncelik === g ? 1.2 : 0), en: null, enCa: 0, min: Math.round(hedef * 0.72), max: ilkte?.ca ?? hedef, neden: [n - yeterli > 1 ? `${n - yeterli} yedek eksik` : 'derinlik yok'] });
  }
  return out.filter(x => x.puan > 0.6).sort((a, b) => b.puan - a.puan);
}

/* ---------- aday ve pazarlık ---------- */
function yasUygun(o, yon) {
  if (yon?.politika === 'genc') return o.yas <= 24;
  if (yon?.politika === 'hemen') return o.yas <= 31;
  return o.yas <= 30;
}
/* havuz dizini (tur başına bir kez): her mevki için o mevkiye uyumu ≥ 0.85 olan oyuncular, CA'ya göre sıralı.
   Bir kulübün aradığı aralık ikili aramayla bulunur; uyum ve istenen ücret oyuncu başına bir kez hesaplanır. */
const HAVUZ_DIZIN = new WeakMap();
function mevkiListesi(havuz, m) {
  let x = HAVUZ_DIZIN.get(havuz);
  if (!x) { x = { m: new Map(), u: new Map() }; HAVUZ_DIZIN.set(havuz, x); }
  let L = x.m.get(m);
  if (!L) {
    L = [];
    for (const o of havuz) { const u = enIyiUyum(o, m); if (u >= 0.85) L.push({ o, u }); }
    L.sort((a, b) => a.o.ca - b.o.ca); x.m.set(m, L);
  }
  return { L, x };
}
function adaylar(D, K, ih, havuz, r, yon, rezerve) {
  const hedef = kulupGucu(D, K.id), sapma = (21 - (K.ekip?.scout ?? 8)) * 0.7;
  const out = [], min = ih.min ?? -Infinity, max = ih.max ?? hedef + 32;
  const { L, x } = mevkiListesi(havuz, ih.m);
  let lo = 0, hi = L.length;
  while (lo < hi) { const q = (lo + hi) >> 1; if (L[q].o.ca < min) lo = q + 1; else hi = q; }
  for (let i = lo; i < L.length && L[i].o.ca <= max; i++) {
    const { o, u } = L[i];
    if (o.kulup === K.id || o.kiralik || rezerve.has(o.id) || !yasUygun(o, yon)) continue;
    if (!gorunur(K, o)) continue;
    let ucret = x.u.get(o); if (ucret === undefined) { ucret = istenenUcret(D, o); x.u.set(o, ucret); }   // tur içinde oyuncu başına bir kez
    if (ucret > K.butce * (EKO === 2 ? 1.8 : 1.05) || ilkTaksit(ucret, taksitSecAI(D, K, ucret)) > K.butce * 1.05) continue;   // taksitle bütçeyi aşmadan
    const kr = adayKurali(D, K, o); if (!kr.ok) continue;
    const algi = o.ca * u + r.norm(0, sapma);
    let puan = ih.tip === 'derinlik' ? algi - hedef * 0.7 - ucret / Math.max(K.butce, 2e5) * 20 : algi - ih.enCa;
    if (o.yas <= 23) puan += (o.pa - o.ca) * (yon?.politika === 'genc' ? 0.45 : 0.18);
    if (o.yas >= 30) puan -= (o.yas - 29) * (yon?.politika === 'hemen' ? 1 : 2.5);
    puan -= ucret / Math.max(K.butce, 2e5) * 7;
    puan += kr.bonus || 0;
    if (puan > 2) out.push({ o, puan, ucret });
  }
  return out.sort((a, b) => b.puan - a.puan).slice(0, 6);
}
export function gelmeIhtimali(D, o, alici, bonus = 0) {
  const satan = o.kulup ? D.kulupler[o.kulup] : null;
  const si = satan ? satan.itibar : 30;
  const oynar = kadro(D, alici).filter(x => enIyiUyum(x, o.mevki) >= 0.85 && x.ca > o.ca).length < 1;
  let p = 0.5 + ((alici.ekip?.sd ?? 10) - 10) * 0.012 + (alici.itibar - si) / 40 + (satan && ilk11(D, satan).has(o.id) ? 0 : 0.15) + (oynar ? 0.15 : -0.12) + bonus;
  p -= ((o.kisilik?.sad ?? 11) - 11) / 60;
  return clamp(p, 0.05, 0.97);
}
function oyuncuIster(D, o, alici, r, oncelik, tavsiye) {
  return r() < gelmeIhtimali(D, o, alici, (oncelik ? 0.3 : 0) + (tavsiye ? 0.12 : 0));
}
function kulupSatar(D, o, alici, oncelik) {
  if (!o.kulup) return true;
  const satan = D.kulupler[o.kulup];
  if (satan.oyuncular.length <= 18) return false;
  const yildiz = ilk11(D, satan).has(o.id);
  if (yildiz && !oncelik && ustKod(satan.lig) === ustKod(alici.lig) && satan.itibar > alici.itibar * 1.1) return false;   // rakibe yıldız satılmaz
  return true;
}
/* ---------- taksitli bonservis (günümüz futbolunda olağan): peşinat + sonraki sezon başlarında taksitler.
   Vade farkı gerçek piyasa faiziyle: 12 aylık Euribor (aylık ortalama, global-rates.com) + kredi marjı. Marj: elit kulüplerde
   %1,5 (Off The Pitch, Ekim 2025: kulüpler arası taksit alacaklarına verilen kredilerde marj "%2'nin üstünden %1,5'e" indi);
   diğer kulüplerde %2,5 (tahmin: "%2'nin üstü" ortalamasından). Her taksit, ödendiği yıl kadar bu oranla büyür; peşinat faizsizdir.
   Yapay zekâ kulüpleri büyük transferi bütçeyi aşmadan taksitle yapar. */
export const TAKSIT = { 1: [1], 2: [0.5, 0.5], 3: [0.4, 0.3, 0.3], 4: [0.25, 0.25, 0.25, 0.25] };
export const EURIBOR12 = { '2025-11': 2.217, '2026-01': 2.245, '2026-02': 2.221, '2026-03': 2.565, '2026-04': 2.747, '2026-05': 2.804, '2026-06': 2.798, '2026-07': 2.855, '2026-08': 2.954, '2026-09': 3.247, '2026-10': 3.239, '2026-11': 3.279 };   // veri bitince son değer kalır
export function euribor(gun) { const ay = String(gun || '').slice(0, 7), K = Object.keys(EURIBOR12).sort(); let v = EURIBOR12[K[0]]; for (const k of K) if (k <= ay) v = EURIBOR12[k]; return v / 100; }
export const vadeMarji = K => (K?.itibar ?? 50) >= 75 ? 0.015 : 0.025;
export const vadeOrani = (D, K) => euribor(D?.bugun) + vadeMarji(K);
export const taksitPrim = (n, r = 0.05) => (TAKSIT[n || 1] || TAKSIT[1]).reduce((s, p, i) => s + p * Math.pow(1 + r, i), 0);
export const ilkTaksit = (ucret, n = 1) => Math.round(ucret * (TAKSIT[n || 1] || TAKSIT[1])[0]);
export const taksitBorcu = (D, kid) => (D.taksitler || []).filter(t => t.alici === kid).reduce((s, t) => s + t.tutar, 0);
export function taksitSecAI(D, K, ucret) {
  if (EKO !== 2 || ucret <= K.butce * 0.55 || taksitBorcu(D, K.id) > Math.max(0, K.butce) * 1.5) return 1;
  for (const n of [2, 3, 4]) if (ilkTaksit(ucret, n) <= K.butce * 0.6) return n;
  return 4;
}
/* menajer kulüp değiştirdi: yeni kulübünün o güne kadarki alımlarından kalan taksitler onun borcu değildir (miras) */
export const taksitMiras = (D, kid) => { for (const t of D.taksitler || []) if (t.alici === kid && !t.ben) t.miras = 1; };
/* menajer kulüpten ayrılıyor: kendi yaptığı alımların taksitleri işaretlenir; bir gün aynı kulübe dönerse borç yine onundur */
export const taksitBenim = (D, kid) => { for (const t of D.taksitler || []) if (t.alici === kid && !t.miras) t.ben = 1; };
/* kiralık oyuncuyla görüşmede anlaşılan maaş yalnız kiralık süresince geçer; dönünce ya da satın alınırken eski sözleşmesi geri gelir (arada yenilendiyse yenisi kalır) */
export const kiraMaasi = (o, maas) => { const m = o.sozlesme?.maas; if (m != null && maas > m) { o.kiralik.maas = [m, maas]; o.sozlesme.maas = maas; } };
export const kiraMaasiGeri = o => { const m = o.kiralik?.maas; if (m && o.sozlesme?.maas === m[1]) o.sozlesme.maas = m[0]; };
/* sezon başı: vadesi gelen taksitler → ödenen listesi */
export function taksitOde(D) {
  const ode = [], kal = [];
  for (const t of D.taksitler || []) {
    if (t.sezon > D.sezon) { kal.push(t); continue; }
    const A = D.kulupler[t.alici], B = D.kulupler[t.satan];
    if (A) { A.butce -= t.tutar; A.alimSezon = (A.alimSezon || 0) + t.tutar; }
    if (B) { B.butce += t.tutar; B.satisSezon = (B.satisSezon || 0) + t.tutar; }
    ode.push(t);
  }
  D.taksitler = kal;
  return ode;
}

/* yeni sözleşme kaç yıllık olur (yaşa göre); bonservis bu yıllara bölünür */
export const sozlesmeYil = yas => yas <= 24 ? 5 : yas <= 28 ? 4 : yas <= 31 ? 3 : 2;
export function transferEt(D, o, alici, ucret, maas, bilgi = {}) {
  const satan = o.kulup ? D.kulupler[o.kulup] : null, kaynak = satan ? satan.id : o.durum || 'yurtdisi';
  /* sonraki satıştan pay: eski kulübü bedelin payını alır; genç oyuncu satılınca satan kulüp yeni bir pay koyar */
  const P = o.satisPay; delete o.satisPay;
  if (P && satan && ucret > 0 && D.kulupler[P.kulup] && P.kulup !== alici.id) {
    const pay = Math.round(ucret * P.oran); D.kulupler[P.kulup].butce += pay; satan.butce -= pay;
    D.kulupler[P.kulup].satisSezon = (D.kulupler[P.kulup].satisSezon || 0) + pay;
    (D.payOdeme ||= []).push({ kulup: P.kulup, pid: o.id, tutar: pay, oran: P.oran, alici: alici.id });
    if (D.payOdeme.length > 40) D.payOdeme = D.payOdeme.slice(-40);
  }
  if (satan && ucret > 0 && o.yas <= 23) o.satisPay = { kulup: satan.id, oran: 0.15 };
  const n = satan && ucret > 0 ? (bilgi.taksit || taksitSecAI(D, alici, ucret)) : 1, plan = TAKSIT[n] || TAKSIT[1];
  const r = vadeOrani(D, alici), pesin = n > 1 ? Math.round(ucret * plan[0]) : ucret;
  for (let i = 1; i < plan.length; i++) (D.taksitler ||= []).push({ alici: alici.id, satan: satan.id, pid: o.id, ad: `${o.ad} ${o.soyad}`.trim(), tutar: Math.round(ucret * plan[i] * Math.pow(1 + r, i)), sezon: D.sezon + i, kalan: plan.length - i, oran: Math.round(r * 1e4) / 1e4 });
  if (satan) { satan.oyuncular = satan.oyuncular.filter(x => x !== o.id); satan.butce += pesin; satan.satisSezon = (satan.satisSezon || 0) + pesin; satan.satisKarSezon = (satan.satisKarSezon || 0) + ucret - defterKalan(o, D.sezon); }   // UEFA: satış kârı = bedel − kalan defter değeri
  // FIFA RSTP 2027 (1 Ocak 2027'den itibaren): yıllık 150 bin €'nun altında kazanan oyuncu, ülkeler arası kalıcı transferde
  // bonservisin en az %5'ini satan kulüpten alır
  if (satan && ucret > 0 && (D.bugun || '') >= '2027-01-01' && (satan.lig || '').slice(0, 2) !== (alici.lig || '').slice(0, 2) && (o.sozlesme?.maas || 0) * 52 < 150000) {
    const pay = Math.round(ucret * 0.05); satan.butce -= pay; satan.satisSezon = (satan.satisSezon || 0) - pay; bilgi.oyuncuPayi = pay;
  }
  alici.alimSezon = (alici.alimSezon || 0) + pesin;
  D.serbestler = (D.serbestler || []).filter(x => x !== o.id);
  D.yurtdisi = (D.yurtdisi || []).filter(x => x !== o.id);
  alici.butce -= pesin; alici.oyuncular.push(o.id);
  o.onceki = { kulup: satan?.id || null, durum: satan ? null : (o.durum || 'serbest'), sezon: D.sezon };   // nereden geldi (posta ve kariyer geçmişi için)
  o.kulup = alici.id; delete o.durum; o.altyapi = false;
  o.sozlesme = { bitis: D.sezon + sozlesmeYil(o.yas), maas };
  if (bilgi.hediye) { alici.butce += pesin; alici.alimSezon -= pesin; delete o.defter; }   // başkanın hediyesi: bonservis kulübün kasasına, giderine ve defterine yazılmaz
  else defterYaz(o, ucret, D.sezon, o.sozlesme.bitis);
  o.geldi = D.sezon;   // bonservis sözleşme süresine bölünerek amortize edilir
  o.deger = degerHesapla(o, alici.lig);
  numaraVer(D, alici, o);
  kurallariUygula(D, alici); if (satan) kurallariUygula(D, satan);
  haber(D, { tur: 'transfer', d: bilgi.pencere, o: { id: o.id, ad: o.ad, soyad: o.soyad, mevki: o.mevki, uyruk: o.uyruk, yas: o.yas }, from: kaynak, to: alici.id, ucret, g: !!bilgi.gercek });
}
/* tek bir transfer denemesi; kullanıcının kulübünde büyük transfer onaya düşer */
function dene(D, K, o, r, ctx, secenek = {}) {
  if (!o || o.kulup === K.id || ctx.rezerve.has(o.id)) return false;
  if (o.kiralik) return sonuc(ctx, K, o, false, T('oyuncu başka kulüpten kiralık', 'player is on loan from another club'), secenek);
  const oncelik = !!secenek.oncelik;
  const ucret = istenenUcret(D, o);
  const butceSinir = K.butce * (oncelik ? 1.2 : 1);
  if (ilkTaksit(ucret, taksitSecAI(D, K, ucret)) > butceSinir || ucret > butceSinir * (EKO === 2 ? 1.8 : 1)) return sonuc(ctx, K, o, false, T('bütçe yetmedi', 'budget too small'), secenek);
  const maas = Math.max(maasHesapla(o, K), Math.round(o.sozlesme.maas * 1.1));
  if (maasToplam(D, K) + maas > K.maasButcesi * (oncelik ? 1.25 : 1.08)) return sonuc(ctx, K, o, false, T('maaş bütçesi yetmedi', 'wage budget too small'), secenek);
  if (!oncelik && !ffpIzin(D, K, maas, ucret)) return sonuc(ctx, K, o, false, T('Kıta Federasyonu kadro maliyeti sınırı (uzlaşma şartı)', 'Continental Federation squad cost limit (settlement terms)'), secenek);
  if (!kulupSatar(D, o, K, oncelik)) return sonuc(ctx, K, o, false, T('kulübü satmadı', 'his club would not sell'), secenek);
  const kr = adayKurali(D, K, o); if (!kr.ok) return sonuc(ctx, K, o, false, kr.neden, secenek);
  if (!oyuncuIster(D, o, K, r, oncelik, secenek.tavsiye)) return sonuc(ctx, K, o, false, 'oyuncu gelmek istemedi', secenek);
  if (oncelik && r() < 0.12) return sonuc(ctx, K, o, false, 'son anda bozuldu', secenek);
  const kul = ctx.kullanici;
  const satanKullanici = kul && o.kulup === kul.kulup;
  if (satanKullanici && !secenek.gercek) {                              // bizim oyuncumuz: SD doğrudan satmaz, menajere resmî teklif gelir (teklif.js)
    ctx.bekleyen.push({ tur: 'teklif', pid: o.id, alici: K.id, ucret, maas }); ctx.rezerve.add(o.id); return true;
  }
  if (kul?.yon?.alim === 'sor' && K.id === kul.kulup) {                 // Yönetim tarzı → alım: Bana sor
    ctx.bekleyen.push({ tur: 'alis', pid: o.id, alici: K.id, satan: o.kulup || null, ucret, maas, gercek: !!secenek.gercek, neden: secenek.ihtiyac || '', sezon: D.sezon, pencere: ctx.pencere }); ctx.rezerve.add(o.id); return true;
  }
  if (kul && kul.yon?.onay && (K.id === kul.kulup || satanKullanici)) {
    const buyuk = satanKullanici ? ilk11(D, D.kulupler[o.kulup]).has(o.id) : ucret > Math.max(kul.butceBas * 0.2, 2e6);
    if (buyuk) { ctx.bekleyen.push({ tur: satanKullanici ? 'satis' : 'alis', pid: o.id, alici: K.id, satan: o.kulup, ucret, maas, gercek: !!secenek.gercek, sezon: D.sezon, pencere: ctx.pencere }); ctx.rezerve.add(o.id); return true; }
  }
  transferEt(D, o, K, ucret, maas, { pencere: ctx.pencere, gercek: secenek.gercek });
  ctx.rezerve.add(o.id);                                               // aynı dönemde bir daha satılmaz
  return sonuc(ctx, K, o, true, null, secenek, ucret);
}
function sonuc(ctx, K, o, ok, neden, secenek, ucret = 0) {
  if (ctx.kullanici && (K.id === ctx.kullanici.kulup) && (secenek.oncelik || secenek.tavsiye || ok)) ctx.rapor.push({ tur: ok ? 'gelen' : 'olmadi', pid: o.id, ad: `${o.ad} ${o.soyad}`, mevki: o.mevki, ucret, neden, ...(ok ? { from: o.onceki?.kulup || o.onceki?.durum || null } : {}), gercek: !!secenek.gercek, tavsiye: !!secenek.tavsiye, ihtiyac: secenek.ihtiyac });
  return ok;
}

/* ---------- sözleşmeler (yaz) ---------- */
export function sozlesmeler(D, r, ctx) {
  for (const K of kadroluKulupler(D)) {
    const O = kadro(D, K).sort((a, b) => listeDegeri(b) - listeDegeri(a)), hedef = kulupGucu(D, K.id);
    O.forEach((o, i) => {
      if (o.sozlesme.bitis > D.sezon || o.kiralik) return;
      if (ctx.kullanici?.kulup === K.id && ctx.kullanici.yon?.sozlesme === 'menajer') return serbestBirak(D, K, o, ctx, T('sözleşmesi yenilenmedi, bedelsiz ayrıldı', 'contract not renewed, left on a free'));
      if (ctx.kullanici?.kulup === K.id && o.uzatma?.sezon === D.sezon - 1 && !['tamam', 'sor'].includes(o.uzatma.karar)) return serbestBirak(D, K, o, ctx, o.uzatma.karar === 'red' ? T('sözleşmesini uzatmadı, bedelsiz ayrıldı', 'refused a new deal and left on a free') : T('sözleşmesi yenilenmedi', 'contract not renewed'));
      // iyi ve yetenekli oyuncu (takım seviyesinde ya da üstü, ya da büyük potansiyelli genç) her durumda tutulmak istenir;
      // kontenjana takılırsa kural uyumu (kuralaUy) daha az değerli oyuncuyu gönderir
      const iyi = o.ca >= hedef * 0.97 || (o.yas <= 23 && o.pa >= hedef * 0.95);
      const sikis = K.ffp?.tavan != null && maasToplam(D, K) > K.ffp.tavan;   // UEFA uzlaşması/ihlali: maaş yükü düşürülmeli
      const ister = iyi || (!sikis && ((i < 18 && o.yas <= 32) || (o.mevki === 'KL' && i < 22 && o.yas <= 35))) || (sikis && o.mevki === 'KL' && i < 20 && o.yas <= 35);
      const kacmak = o.ca > hedef * 1.12 && K.itibar < 70;              // sözleşmesi biten yıldız daha büyük kulübe gitmek ister
      const ikna = kacmak && ister;                                     // kulüp ikna etmeye çalışır: daha iyi maaş, rol sözü
      const yildizGider = kacmak && r() < (ikna ? 0.15 : 0.4);
      if (ister && !yildizGider) {
        const zam = ikna ? 1.35 : 1;
        o.sozlesme = { bitis: D.sezon + (o.yas <= 24 ? 4 : o.yas <= 29 ? 3 : o.yas <= 31 ? 2 : 1), maas: Math.round((sikis && !ikna ? o.sozlesme.maas : Math.max(o.sozlesme.maas, maasHesapla(o, K))) * zam) };
        if (ctx.kullanici?.kulup === K.id) ctx.rapor.push({ tur: 'yeniledi', pid: o.id, ad: `${o.ad} ${o.soyad}`, mevki: o.mevki, ...(ikna ? { neden: T('daha büyük kulüplere gitmek istiyordu; maaşını %35 artırıp ikna ettik', 'he wanted a bigger club; we persuaded him with a 35% raise') } : {}) });
      } else {
        const neden = yildizGider ? T(`sözleşmesi bitti; daha büyük bir kulüpte oynamak istedi, %35 zamla bile ikna edemedik, bedelsiz ayrıldı`, `contract expired; he wanted a bigger club and even a 35% raise could not keep him, left on a free`)
          : sikis ? T(`sözleşmesi bitti; Kıta Federasyonu finansal kuralları gereği maaş yükünü düşürmek zorunda olduğumuz için SD yenilemedi, bedelsiz ayrıldı`, `contract expired; we must cut the wage bill under the Continental Federation's financial rules, so the DoF did not renew it; left on a free`)
          : o.yas > 32 && i < 18 ? T(`sözleşmesi bitti; ${o.yas} yaşında olduğu için SD yenilemedi, bedelsiz ayrıldı`, `contract expired; at ${o.yas} the DoF did not renew it, left on a free`)
          : T(`sözleşmesi bitti; kadronun ilk 18'inde yer bulamadığı için SD yenilemedi, bedelsiz ayrıldı (kadrodaki sırası ${i + 1}.)`, `contract expired; not in the top 18 of the squad (ranked ${i + 1}), so the DoF did not renew it; left on a free`);
        serbestBirak(D, K, o, ctx, neden);
      }
    });
  }
}
export function serbestBirak(D, K, o, ctx, neden) {
  K.oyuncular = K.oyuncular.filter(x => x !== o.id);
  o.kulup = null; o.durum = 'serbest'; o.sonKulup = K.ad;
  (D.serbestler ||= []).push(o.id);
  haber(D, { tur: 'serbest', d: ctx?.pencere, o: { id: o.id, ad: o.ad, soyad: o.soyad, mevki: o.mevki, uyruk: o.uyruk, yas: o.yas }, from: K.id, neden });
  if (ctx?.kullanici?.kulup === K.id) ctx.rapor.push({ tur: 'giden', pid: o.id, ad: `${o.ad} ${o.soyad}`, mevki: o.mevki, neden });
}

/* ---------- yurt dışı pazarı: bizim liglerin dışındaki oyuncular (Brezilya, Hollanda...) ---------- */
export function yurtDisiPazar(D, r, hedefBoyut = 140) {
  D.yurtdisi = (D.yurtdisi || []).filter(id => D.oyuncular[id] && D.oyuncular[id].yas <= 31);
  const kullanilan = kullanilanIsimler(D);
  while (D.yurtdisi.length < hedefBoyut) {
    const uyruk = r.weighted(DIS_UYRUK), mevki = r.weighted({ KL: 1, STP: 2, SĞB: 1, SLB: 1, DOS: 1.2, MOS: 1.6, OOS: 1.2, SĞK: 1.1, SLK: 1.1, SĞO: .5, SLO: .5, SF: 2 });
    const o = oyuncuUret(r, { id: `o${D.sonId++}`, kulup: null, lig: 'en', mevki, hedefCA: clamp(r.norm(112, 20), 65, 165), kullanilan, numara: 0, yasZorla: r.int(18, 28), sezon: D.sezon });
    o.uyruk = uyruk; Object.assign(o, isimUret(r, uyruk, kullanilan));
    o.kulup = null; o.durum = 'yurtdisi'; o.deger = degerHesapla(o, 'yd'); o.sozlesme.maas = maasHesapla(o, { guc: 4 });
    D.oyuncular[o.id] = o; D.yurtdisi.push(o.id);
  }
}

/* ---------- gerçek dünya tetikleyicisi ---------- */
const MEVKI_COZ = m => GENEL[m] || (MEVKI[m] ? m : 'MOS');
export function disaridanOyuncu(D, t, K, r) {
  const hedef = K ? kulupGucu(D, K.id) : 110;
  const kullanilan = new Set();
  const yas = yasHesapla(t.o?.dogum, D.sezon);
  const o = oyuncuUret(rng(hash(t.k) >>> 0), { id: `o${D.sonId++}`, kulup: null, lig: K?.lig || 'en', mevki: MEVKI_COZ(t.o?.mevki), hedefCA: hedef * 0.98 + ((t.o?.un ?? 0.45) - 0.45) * 34, kullanilan, numara: 0, sezon: D.sezon,
    sabit: { k: t.k, ad: t.o?.ad || '', soyad: t.o?.soyad || 'Oyuncu', uyruk: t.o?.uyruk || 'BR', yas: yas ?? undefined, boy: t.o?.boy || undefined, dogum: t.o?.dogum || undefined } });
  o.kulup = null; o.durum = 'yurtdisi'; o.deger = degerHesapla(o, 'yd'); o.sozlesme.maas = maasHesapla(o, { guc: 5 });
  D.oyuncular[o.id] = o; (D.yurtdisi ||= []).push(o.id); D.anahtar[t.k] = o.id;
  return o;
}
function tetikIsle(D, t, r, ctx, oncelikli, cikis) {
  if (t.tip === 'donus') return;                                       // kiralıktan dönüş: oyunda sezon sonunda kendiliğinden olur
  let o = D.oyuncular[D.anahtar?.[t.k]];
  const alici = t.yeni ? D.kulupler[t.yeni] : null;
  const kul = ctx.kullanici;
  if (t.tip === 'kira') {                                              // gerçekte kiraya verildi: kulübünün SD'si de kiralık gönderir
    if (!o?.kulup || o.kiralik || (t.eski && o.kulup !== t.eski)) return;
    (cikis[o.kulup] ||= []).push({ pid: o.id, tur: 'kirala', hedef: alici && !alici.hafif ? alici.id : null, gercek: true });
    return;
  }
  if (alici?.hafif) return;
  if (!o) { if (!alici) return; o = disaridanOyuncu(D, t, alici, r); }
  if (o.kiralik) return;
  if (alici) {
    if (o.kulup !== alici.id) { (oncelikli[alici.id] ||= []).push(o.id); if (o.kulup) (cikis[o.kulup] ||= []).push({ pid: o.id, tur: 'sat', gercek: true }); }   // alıcıyla olmazsa satıcı başka yere gönderir
    return;
  }
  if (!o.kulup) return;                                                // zaten yurt dışında
  const satan = D.kulupler[o.kulup], ucret = Math.max(istenenUcret(D, o), o.deger);
  const rap = (tur, neden, x = {}) => { if (kul?.kulup === satan.id) ctx.rapor.push({ tur, pid: o.id, ad: `${o.ad} ${o.soyad}`, mevki: o.mevki, neden, gercek: true, ...x }); };
  if (kul?.kulup === satan.id) {                                       // bizim kulübümüz gerçekte yollarını ayırdı: oyunda mantıklıysa SD de gönderir
    const O = kadro(D, satan), ayni = O.filter(x => x.id !== o.id && enIyiUyum(x, o.mevki) >= 0.85).length;
    if (ilk11(D, satan).has(o.id) && ayni < 1) { rap('kaldi', T(`gerçekte kulüpten ayrıldı; ama oyundaki kadromuzda ${o.mevki} mevkiinde yerini dolduracak kimse yok, tuttum`, `left the club in reality, but nobody in our in-game squad can replace him at ${C(o.mevki)}, so I kept him`)); return; }
    if (kul.yon?.onay) { ctx.bekleyen.push({ tur: 'satis', pid: o.id, alici: null, satan: satan.id, ucret, maas: 0, gercek: true, sezon: D.sezon, pencere: ctx.pencere }); return; }
  }
  if (r() < 0.75) {
    satan.oyuncular = satan.oyuncular.filter(x => x !== o.id); satan.butce += ucret;
    o.kulup = null; o.durum = 'yurtdisi'; o.sonKulup = satan.ad; (D.yurtdisi ||= []).push(o.id);
    haber(D, { tur: 'transfer', d: ctx.pencere, o: { id: o.id, ad: o.ad, soyad: o.soyad, mevki: o.mevki, uyruk: o.uyruk, yas: o.yas }, from: satan.id, to: 'yurtdisi', ucret, g: true });
    rap('giden', T('gerçekte kulüpten ayrıldı · yurt dışına satıldı', 'left the club in reality · sold abroad'), { ucret });
  } else (cikis[satan.id] ||= []).push({ pid: o.id, tur: 'sat', gercek: true });   // yurt dışı teklifi düştü: SD içeride alıcı arar
}

/* ---------- kadro dengesi ---------- */
function kadroTemizle(D, K, ctx) {
  const sinir = ctx.pencere === 'yaz' ? MAX_KADRO : MAX_KADRO + 2;
  while (K.oyuncular.length > sinir) {
    const O = kadro(D, K).sort((a, b) => b.ca - a.ca), ust = new Set(O.slice(0, 18).map(o => o.id));
    const aday = O.filter(o => !o.kiralik && (o.kadroDisi || !ust.has(o.id)) && !(o.yas <= 20 && o.pa > o.ca + 15)).sort((a, b) => (b.kadroDisi ? 1 : 0) - (a.kadroDisi ? 1 : 0) || (a.ca - a.yas * 0.5) - (b.ca - b.yas * 0.5))[0];
    if (!aday) break;
    serbestBirak(D, K, aday, ctx, T('kadro fazlası', 'surplus to requirements'));
  }
}
function kadroTamamla(D, K, r, ctx) {
  let guard = 0;
  while (K.oyuncular.length < MIN_KADRO && guard++ < 12) {
    const O = kadro(D, K);
    const say = m => O.filter(o => enIyiUyum(o, m) >= 0.85).length;
    const m = KADRO_DUZENI.map(([m, n]) => [m, n - say(m)]).sort((a, b) => b[1] - a[1])[0][0];
    const seviye = kulupGucu(D, K.id);
    const aday = (D.serbestler || []).map(id => D.oyuncular[id]).filter(o => o && enIyiUyum(o, m) >= 0.85 && o.ca <= seviye * 1.08 && adayKurali(D, K, o).ok && maasHesapla(o, K) * 0.9 <= Math.max(K.maasButcesi - maasToplam(D, K), maasHesapla(o, K)))
      .sort((a, b) => b.ca - a.ca)[0];
    if (aday) transferEt(D, aday, K, 0, maasHesapla(aday, K), { pencere: ctx.pencere });
    else altyapi(D, K, r, kullanilanIsimler(D));
  }
}

/* ---------- teknik direktörün elden çıkarma önerisi: satış ya da kiralık ---------- */
export const satisFiyati = (D, o) => Math.round(istenenUcret(D, o) * (0.79 + ((o.kulup && D.kulupler[o.kulup]?.ekip?.sd) ?? 10) * 0.006) / 1e4) * 1e4;   // iyi SD daha iyi pazarlık eder
/* SD'nin öneriye ilk tepkisi (oyuncu kartında ve listede gösterilir) */
export function cikisDegerlendir(D, K, o, tur) {
  const g = [], ekle = (t, m) => g.push({ t, m });
  const O = kadro(D, K), ilk = ilk11(D, K).has(o.id), ayniYer = O.filter(x => x.id !== o.id && enIyiUyum(x, o.mevki) >= 0.85).length;
  if (ilk) ekle('!', T('İlk 11 oyuncularımızdan biri; giderse yerini doldurmamız gerekir.', 'One of our starting XI; if he goes we will need to replace him.'));
  if (ayniYer < 2) ekle('-', T(`${o.mevki} mevkiinde onun dışında ${ayniYer ? 'tek bir' : 'hiç'} oyuncumuz kalmıyor.`, `Without him we would have ${ayniYer ? 'only one player' : 'no players'} left at ${C(o.mevki)}.`));
  if (O.length - 1 < MIN_KADRO) ekle('-', T(`Kadro ${O.length - 1} kişiye düşer; dönem sonunda altyapıdan ya da serbestlerden tamamlarım.`, `The squad drops to ${O.length - 1}; I will top it up from the academy or free agents at the end of the window.`));
  if (tur === 'sat') {
    const f = satisFiyati(D, o);
    ekle('·', T(`Piyasa değeri ${para_(o.deger)}. ${para_(f)} altındaki teklifleri kabul etmem.`, `Market value ${para_(o.deger)}. I will not accept offers below ${para_(f)}.`));
    if (o.sozlesme.bitis <= D.sezon) ekle('!', T('Sözleşmesi bu sezon bitiyor; alıcılar bunu bilir, fiyat düşebilir.', 'His contract expires this season; buyers know that, so the price may drop.'));
    if (o.yas >= 31) ekle('!', T('Yaşı nedeniyle alıcı bulmak zor olabilir.', 'His age may make it hard to find a buyer.'));
  } else {
    if (o.yas > 23) ekle('!', T('Kiralık genelde genç oyuncular için düşünülür; yine de forma bulacağı bir kulüp ararım.', 'Loans are usually for young players, but I will look for a club where he will play.'));
    else ekle('+', T('Düzenli forma giyeceği bir kulübe gönderirsek gelişimi hızlanır.', 'If we send him somewhere he plays regularly, his development will speed up.'));
    const enZayif = Math.min(...kadroluKulupler(D).filter(x => !x.hafif).map(x => kulupGucu(D, x.id)));
    if (o.ca < enZayif * 0.5) ekle('-', T('Henüz çok ham: liglerimizde forma verecek kulüp bulmak zor, altyapıda gelişmesi daha iyi olabilir.', 'Still very raw: hard to find a club in our leagues that would play him; he may be better developing in the academy.'));
    ekle('·', T('Maaşının çoğunu kiralayan kulüp öder; sezon sonunda geri döner.', 'The loan club pays most of his wages; he returns at the end of the season.'));
  }
  const ozet = tur === 'sat' ? T(`Tamam hocam, ${o.soyad} için alıcı ararım. Transfer döneminde uygun teklif gelirse satarım.`, `OK boss, I will look for a buyer for ${o.soyad}. If a suitable offer comes in during the window, I will sell.`) : T(`Tamam hocam, ${o.soyad} için forma bulacağı bir kulüp ararım. Transfer döneminde kiralık gönderirim.`, `OK boss, I will find a club where ${o.soyad} will play and loan him out during the window.`);
  return { pid: o.id, tur, ozet, gerekce: g, fiyat: tur === 'sat' ? satisFiyati(D, o) : 0, tarih: D.sezon };
}
function eldenCikar(D, sahip, liste, r, ctx) {
  const kulupler = kadroluKulupler(D).filter(K => K.id !== sahip.id && !K.hafif);
  const bizim = ctx.kullanici?.kulup === sahip.id;
  for (const { pid, tur, hedef = null, gercek = false, kural = null, yeni = false } of liste) {
    const o = D.oyuncular[pid];
    const rap = (ok, neden, x = {}) => { if (bizim) ctx.rapor.push({ tur: ok ? (tur === 'sat' ? 'giden' : 'kiralik') : 'olmadi', cikis: tur, pid, ad: o ? `${o.ad} ${o.soyad}` : '', mevki: o?.mevki, neden: gercek ? T(`gerçekte de ${tur === 'sat' ? 'ayrıldı' : 'kiralandı'} · ${neden}`, `${tur === 'sat' ? 'left' : 'loaned out'} in reality too · ${neden}`) : neden, ...(gercek ? { gercek: true } : {}), ...x }); if (bizim && kural) { const z = ctx.rapor[ctx.rapor.length - 1]; z.neden = `${kural} · ${z.neden}`; z.kural = true; } };
    if (!o || o.kulup !== sahip.id) { rap(false, T('oyuncu artık kadroda değil', 'player is no longer in the squad')); continue; }
    if (o.geriCag === D.sezon && tur === 'kiralik') { rap(false, T('kiradan bu sezon geri çağrıldı, yeniden gönderilmez', 'recalled from loan this season, he cannot go out again')); continue; }
    if (ctx.rezerve.has(o.id) && !(yeni && tur === 'kiralik')) continue;   // bu dönem gelen yeniden satılmaz; kural için kiralanabilir
    if (tur === 'sat') {
      const fiyat = satisFiyati(D, o);
      const al = kulupler.map(K => {
        if (K.butce < fiyat || !adayKurali(D, K, o).ok) return null;
        const maas = Math.max(maasHesapla(o, K), Math.round(o.sozlesme.maas * 1.05));
        if (maasToplam(D, K) + maas > K.maasButcesi * 1.1 || !ffpIzin(D, K, maas, fiyat)) return null;
        const hedef = kulupGucu(D, K.id); if (o.ca < hedef * 0.82 || o.ca > hedef * 1.3) return null;
        return { K, maas, p: K.itibar + r() * 30 - Math.abs(o.ca - hedef) };
      }).filter(Boolean).sort((a, b) => b.p - a.p).slice(0, 5);
      const x = al.find(a => oyuncuIster(D, o, a.K, r, true, false));
      if (!x) { rap(false, al.length ? T('ilgilenen kulüpler oyuncuyu ikna edemedi', 'interested clubs could not persuade the player') : T('bu fiyata alıcı çıkmadı', 'no buyer at this price')); continue; }
      transferEt(D, o, x.K, fiyat, x.maas, { pencere: ctx.pencere }); ctx.rezerve.add(o.id);
      rap(true, T(`${kural || gercek ? '' : 'satış listemizdeydi; '}${x.K.ad} istediğimiz ${para_(fiyat)} bedeli ödedi, oyuncu da gitmek istedi`, `${kural || gercek ? '' : 'he was on our transfer list; '}${A(x.K.ad)} paid our asking price of ${para_(fiyat)} and he wanted the move`), { ucret: fiyat, alici: x.K.id });
    } else {
      const al = kulupler.map(K => {
        const hedef = kulupGucu(D, K.id); if (o.ca < hedef * (o.yas <= 21 ? 0.5 : 0.7) || o.ca > hedef * 1.25 || !adayKurali(D, K, o).ok) return null;
        const oynar = kadro(D, K).filter(y => enIyiUyum(y, o.mevki) >= 0.85 && y.ca > o.ca).length <= 2;
        if (!oynar || K.oyuncular.length >= MAX_KADRO) return null;
        return { K, p: K.itibar * 0.5 + r() * 25 + (o.ca - hedef) };
      }).filter(Boolean).sort((a, b) => (b.K.id === hedef) - (a.K.id === hedef) || b.p - a.p);
      const hk = hedef ? D.kulupler[hedef] : null;
      const x = al[0] || (hk && hk.oyuncular.length < MAX_KADRO + 2 ? { K: hk } : null);   // gerçekteki kulüp seviye tutmasa da kabul eder
      if (!x && gercek && !hedef) {                                    // gerçekte yurt dışına kiralandı
        sahip.oyuncular = sahip.oyuncular.filter(y => y !== o.id); kurallariUygula(D, sahip);
        o.kulup = null; o.durum = 'yurtdisi'; (D.yurtdisi ||= []).push(o.id); o.kiralik = { sahip: sahip.id, donus: D.sezon + 1 }; ctx.rezerve.add(o.id);
        haber(D, { tur: 'transfer', d: ctx.pencere, kiralik: true, o: { id: o.id, ad: o.ad, soyad: o.soyad, mevki: o.mevki, uyruk: o.uyruk, yas: o.yas }, from: sahip.id, to: 'yurtdisi', ucret: 0, g: true });
        rap(true, T('yurt dışına sezon sonuna kadar kiralandı', 'loaned abroad until the end of the season')); continue;
      }
      if (!x) { rap(false, T('seviyesine uygun, forma verecek bir kulüp bulunamadı', 'no club at his level that would play him')); continue; }
      sahip.oyuncular = sahip.oyuncular.filter(y => y !== o.id); kurallariUygula(D, sahip);
      x.K.oyuncular.push(o.id); o.kulup = x.K.id; o.kiralik = { sahip: sahip.id, numara: o.numara, donus: D.sezon + 1 };
      numaraVer(D, x.K, o); kurallariUygula(D, x.K); ctx.rezerve.add(o.id);
      haber(D, { tur: 'transfer', d: ctx.pencere, kiralik: true, o: { id: o.id, ad: o.ad, soyad: o.soyad, mevki: o.mevki, uyruk: o.uyruk, yas: o.yas }, from: sahip.id, to: x.K.id, ucret: 0 });
      rap(true, T(`${kural || gercek ? '' : 'kiralık listemizdeydi; '}${x.K.ad} düzenli forma verecek, sezon sonunda döner`, `${kural || gercek ? '' : 'he was on our loan list; '}${A(x.K.ad)} will play him regularly, he returns at the end of the season`), { alici: x.K.id });
    }
  }
}
/* federasyon kuralı (yabancı kontenjanı vb.) aşılırsa SD kadroyu kurala uydurur: listeye giremeyen fazlalığı önce satmaya,
   alıcı çıkmazsa sezon sonuna kadar kiralamaya çalışır. Başka kulüpten kiralık gelenler sahibine dokunulmadan kalır. */
/* SD'nin "kim kalmalı" ölçüsü: bugünkü güç + gelişme payı (gençlerde) + son maç notları (form) + ilk 11'deki yeri − yaş */
export function kalmaDegeri(D, K, o, ilk = ilk11(D, K)) { return listeDegeri(o) + (ilk.has(o.id) ? 3 : 0); }
/* kontenjan aşılırsa: kapsamdaki oyuncular "kalma değeri"ne göre sıralanır, en düşüklerden kuralı gerçekten düzelten
   (genç/yaşlı ayrımı dahil) ve mevkisini boş bırakmayan oyuncular seçilir; önce satılır, alıcı yoksa kiralanır. */
/* Kıta Federasyonu kadro maliyeti: Avrupa'da oynayan kulübün haftalık maaş + amortismanı kuralın izin verdiği sınırı aşıyorsa SD yükü
   kendisi indirir (yönetimin işi, teknik direktörün değil). İlk 14 ve iyi/yetenekli oyuncular dokunulmaz; ilk 14 dışından en
   yüksek maaşlılar satılır, alıcı çıkmazsa kiralanır (kiralık oyuncunun maaşını alan kulüp öder). Bir günde en çok 2 oyuncu. */
function maliUy(D, K, ctx, r) {
  const F = K.ffp; if (!F?.limit) return;
  const yuk = () => kadro(D, K).filter(o => !(o.kiralik && o.kulup !== K.id)).reduce((s, o) => s + o.sozlesme.maas, 0) + amortisman(D, K) / 52;
  if (yuk() <= F.limit) return;
  const ilk = ilk11(D, K), hedef = kulupGucu(D, K.id), O = kadro(D, K);
  const sira = O.slice().sort((a, b) => kalmaDegeri(D, K, b, ilk) - kalmaDegeri(D, K, a, ilk)), ust = new Set(sira.slice(0, 14).map(o => o.id));
  const aday = O.filter(o => !ust.has(o.id) && !o.kiralik && o.geriCag !== D.sezon && !o.muaf && !(o.ca >= hedef * 0.97 || (o.yas <= 23 && o.pa >= hedef * 0.95)))
    .sort((a, b) => b.sozlesme.maas - a.sozlesme.maas);
  const kural = T(`Kıta Federasyonu kadro maliyeti kuralı (maaş + amortisman sınırı aşılıyordu): yükü düşürmek için`, `Continental Federation squad cost rule (wages + amortisation over the limit): to cut the wage bill`);
  let n = 0;
  for (const o of aday) {
    if (n >= 2 || yuk() <= F.limit) break;
    if (O.filter(x => x.id !== o.id && x.kulup === K.id && enIyiUyum(x, o.mevki) >= 0.85).length < 2) continue;   // mevkii boş kalmasın
    const yeni = ctx.rezerve.has(o.id);
    eldenCikar(D, K, [{ pid: o.id, tur: yeni ? 'kiralik' : 'sat', kural, yeni }], r, ctx);
    if (o.kulup === K.id && !yeni) eldenCikar(D, K, [{ pid: o.id, tur: 'kiralik', kural }], r, ctx);
    if (o.kulup !== K.id) n++;
  }
}

function kuralaUy(D, K, ctx, r) {
  const dis = kadroDisilari(D, K); if (!dis.size) return;
  const kd = kuralDurumu(D, K), k = kd?.k, kap = kapsamOf(D, K); if (!k || !kap) return;
  const kural = T(`${k.ad || 'Kadro kuralı'} ${kd.sayi}/${kd.sinir}: kurala uymak için`, `${k.ad || 'Squad rule'} ${kd.sayi}/${kd.sinir}: to comply with the rule`);
  const ilk = ilk11(D, K), O = kadro(D, K);
  const aday = O.filter(o => kap(o) && !o.muaf && !o.kiralik && o.geriCag !== D.sezon).sort((a, b) => kalmaDegeri(D, K, a, ilk) - kalmaDegeri(D, K, b, ilk));
  const L = [], asil = K.oyuncular.slice();
  for (const o of aday) {
    if (L.length >= dis.size) break;
    if (O.filter(x => x.id !== o.id && !L.includes(x) && enIyiUyum(x, o.mevki) >= 0.85).length < 2) continue;   // mevkii boş kalmasın
    const cik = new Set(L.map(x => x.id));
    K.oyuncular = asil.filter(y => !cik.has(y)); const once = kadroDisilari(D, K).size;
    K.oyuncular = K.oyuncular.filter(y => y !== o.id); const sonra = kadroDisilari(D, K).size;   // gerçekten düzeltiyor mu? (genç/yaşlı ayrımı)
    if (sonra < once) L.push(o);
  }
  K.oyuncular = asil;
  if (!L.length) return;
  const once = ctx.rapor.length;
  const yeniler = L.filter(o => ctx.rezerve.has(o.id)), eskiler = L.filter(o => !ctx.rezerve.has(o.id));   // bu dönem gelen: satılmaz, kiralanır
  eldenCikar(D, K, eskiler.map(o => ({ pid: o.id, tur: 'sat', kural })), r, ctx);
  if (yeniler.length) eldenCikar(D, K, yeniler.map(o => ({ pid: o.id, tur: 'kiralik', kural, yeni: true })), r, ctx);
  const kalan = eskiler.filter(o => o.kulup === K.id);
  if (kalan.length) {
    if (ctx.kullanici?.kulup === K.id) ctx.rapor.splice(once).filter(z => z.cikis !== 'sat' || z.tur !== 'olmadi').forEach(z => ctx.rapor.push(z));
    eldenCikar(D, K, kalan.map(o => ({ pid: o.id, tur: 'kiralik', kural })), r, ctx);
  }
  kurallariUygula(D, K);
}
/* kontenjan boşsa: SD ihtiyaç duyulan mevkide kadrodaki oyuncudan belirgin şekilde iyi bir kapsam oyuncusu (yabancı) arar.
   Yalnız sayı doldurmak için değil, takımı güçlendirecek oyuncu alır; gelenin yerine kadro fazlası dönem sonunda gider. */
function kontenjanDoldur(D, K, ctx, r, H) {
  const bos = kontenjanBos(D, K), kap = kapsamOf(D, K); if (!bos || !kap || K.oyuncular.length >= MAX_KADRO + 2) return;
  if (r() > 0.25) return;                                      // her gün değil: dönem boyunca birkaç kez bakar
  const ilk = ilk11(D, K), O = kadro(D, K);
  const yon = ctx.kullanici?.kulup === K.id ? ctx.kullanici.yon : YONERGE_VARSAYILAN;
  const ih = ihtiyaclar(D, K, yon).map(x => ({ ...x }));
  for (const m of [...new Set(O.map(o => o.mevki))]) if (!ih.some(x => x.m === m)) {
    const ayni = O.filter(o => o.mevki === m).sort((a, b) => kalmaDegeri(D, K, b, ilk) - kalmaDegeri(D, K, a, ilk));
    const zayif = ayni[Math.min(ayni.length - 1, 1)]; if (zayif) ih.push({ m, tip: 'derinlik', enCa: zayif.ca + 3, min: zayif.ca + 3 });
  }
  for (const x of ih) {
    const A = adaylar(D, K, x, H, r, yon, ctx.rezerve).filter(a => kap(a.o) && a.o.ca >= (x.enCa ?? 0) - 1);
    for (const a of A.slice(0, 3)) if (dene(D, K, a.o, r, ctx, { kural: true })) { kurallariUygula(D, K); return; }
  }
}
/* kiralıktaki oyuncular yaz döneminde kulübüne döner */
function kiraliklarDoner(D, ctx) {
  for (const o of Object.values(D.oyuncular)) {
    if (!o.kiralik || o.kiralik.donus > D.sezon) continue;
    const sahip = D.kulupler[o.kiralik.sahip], K = o.kulup ? D.kulupler[o.kulup] : null;
    if (K) { K.oyuncular = K.oyuncular.filter(y => y !== o.id); kurallariUygula(D, K); }
    else { D.yurtdisi = (D.yurtdisi || []).filter(y => y !== o.id); delete o.durum; }
    kiraMaasiGeri(o); delete o.kiralik;
    if (!sahip) { o.kulup = null; o.durum = 'serbest'; (D.serbestler ||= []).push(o.id); continue; }
    sahip.oyuncular.push(o.id); o.kulup = sahip.id; numaraVer(D, sahip, o); kurallariUygula(D, sahip);
    if (ctx.kullanici?.kulup === sahip.id) ctx.rapor.push({ tur: 'dondu', pid: o.id, ad: `${o.ad} ${o.soyad}`, mevki: o.mevki, neden: T(`kiralık döneminden döndü (${K?.ad || 'yurt dışı'})`, `returned from loan (${A(K?.ad) || 'abroad'})`) });
  }
}

/* ---------- transfer dönemi ---------- */
/* ---------- transfer dönemi: aç → gün gün kulüpler iş yapar → kapat ----------
   Canlı dönemde (bas/son verilirse) kulüplerin "turları" pencerenin günlerine dağıtılır: büyük işler dönemin ortasına ve son güne yığılır.
   Durum D.pencere'de (kayda girer). Anlık dönem (testler, eski kayıtlar) aynı adımları tek seferde yapar. */
const havuzAl = D => Object.values(D.oyuncular).filter(o => o.kulup ? !D.kulupler[o.kulup].hafif : true);
function kulupTuru(D, K, p, ctx, oncelikli, H, r) {
  const kullanici = ctx.kullanici;
  const yon = kullanici?.kulup === K.id ? kullanici.yon : YONERGE_VARSAYILAN, elle = kullanici?.kulup === K.id && yon?.alim === 'ben';   // elle: SD kendiliğinden almaz, yalnız menajerin önerdiği oyuncuya bakar
  if (p === 0 && oncelikli[K.id] && !elle) for (const pid of oncelikli[K.id]) dene(D, K, D.oyuncular[pid], r, ctx, { oncelik: true, gercek: true, ihtiyac: T('gerçek dünyadaki transfer', 'real-world transfer') });
  if (p === 0 && kullanici?.kulup === K.id) for (const pid of kullanici.tavsiye || []) {               // teknik direktörün (senin) tavsiye listesi
    const o = D.oyuncular[pid];
    if (!o) { ctx.rapor.push({ tur: 'olmadi', pid, ad: '', neden: T('oyuncu artık futbol oynamıyor', 'player no longer plays football'), tavsiye: true }); continue; }
    if (o.kulup === K.id) continue;
    dene(D, K, o, r, ctx, { tavsiye: true, ihtiyac: T('teknik direktörün tavsiyesi', "manager's recommendation") });
  }
  if (elle || altMi(K.lig) && p > 0) return;
  const ih = ihtiyaclar(D, K, yon, kulupDizilisi(D, K, kullanici));
  if (!ih.length || K.butce < 0) return;
  for (const a of adaylar(D, K, ih[0], H, r, yon, ctx.rezerve)) if (dene(D, K, a.o, r, ctx, { ihtiyac: `${ih[0].m}: ${ih[0].neden.join(', ')}` })) break;
}
function kapanis(D, ctx, gercekCikis, r) {
  /* gerçek dünyada ayrılan / kiralanan ama oyunda hâlâ kulübünde olanlar: SD ilk bunları gönderir */
  for (const [kid, L] of Object.entries(gercekCikis)) {
    const K = D.kulupler[kid]; if (!K || K.hafif) continue;
    const kalan = L.filter((x, i) => D.oyuncular[x.pid]?.kulup === kid && !ctx.rezerve.has(x.pid) && L.findIndex(y => y.pid === x.pid) === i);
    if (kalan.length) eldenCikar(D, K, kalan, r, ctx);
  }
  const kullanici = ctx.kullanici;
  const gercekBekleyen = kullanici ? (gercekCikis[kullanici.kulup] || []).filter(x => D.oyuncular[x.pid]?.kulup === kullanici.kulup) : [];
  tumKurallar(D);
  const kulupler = kadroluKulupler(D);
  // dönem kapanırken hâlâ kontenjan dışında kalan: önce en az değerli olan satılır/kiralanır (kuralaUy); iyi oyuncu bedavaya salınmaz,
  // ancak takım seviyesinin çok altında kalan ve listeye giremeyen yaşlı oyuncuyla yollar ayrılır
  if (ctx.pencere === 'yaz') for (const K of kulupler) {
    kuralaUy(D, K, ctx, r);
    const hedef = kulupGucu(D, K.id);
    for (const o of kadro(D, K).filter(x => x.kadroDisi && x.yas >= 22 && !x.kiralik && listeDegeri(x) < hedef * 0.85)) serbestBirak(D, K, o, ctx, T('lig kuralı nedeniyle listeye giremedi; takım seviyesinin altında kaldığı için yollar ayrıldı', 'could not be registered under league rules and was below the team level; released'));
  }
  for (const K of kulupler) { kadroTemizle(D, K, ctx); kadroTamamla(D, K, r, ctx); }
  D.serbestler = (D.serbestler || []).filter(id => D.oyuncular[id]).sort((a, b) => D.oyuncular[b].ca - D.oyuncular[a].ca).slice(0, 400);
  sahipsizleriSil(D, ctx.rezerve);
  tumKurallar(D);
  return gercekBekleyen;
}
function pencereHazirla(D, { pencere, r, tetikler, kullanici }) {
  const ctx = { pencere, kullanici, rapor: [], bekleyen: [], rezerve: new Set() };
  if (kullanici) kullanici.butceBas = D.kulupler[kullanici.kulup]?.butce ?? 0;
  if (pencere === 'yaz') { kiraliklarDoner(D, ctx); sozlesmeler(D, r, ctx); yurtDisiPazar(D, r); }
  if (kullanici?.cikis?.length) eldenCikar(D, D.kulupler[kullanici.kulup], kullanici.cikis, r, ctx);
  const oncelikli = {}, gercekCikis = {};
  for (const t of tetikler) tetikIsle(D, t, r, ctx, oncelikli, gercekCikis);
  const tur = pencere === 'yaz' ? 3 : 1, plan = [];
  for (let p = 0; p < tur; p++) plan.push(...kadroluKulupler(D).map(K => [K, K.itibar + r() * 35]).sort((a, b) => b[1] - a[1]).map(x => [x[0].id, p]));
  return { ctx, oncelikli, gercekCikis, plan };
}
/* anlık dönem (eski davranış) */
export function transferDonemi(D, { pencere = 'yaz', r, tetikler = [], kullanici = null }) {
  const { ctx, oncelikli, gercekCikis, plan } = pencereHazirla(D, { pencere, r, tetikler, kullanici });
  let H = havuzAl(D), p0 = 0;
  for (const [kid, p] of plan) { if (p !== p0) { H = havuzAl(D); p0 = p; } const K = D.kulupler[kid]; if (K) kulupTuru(D, K, p, ctx, oncelikli, H, r); }
  const gercekBekleyen = kapanis(D, ctx, gercekCikis, r);
  return { rapor: ctx.rapor, bekleyen: ctx.bekleyen.filter(x => x.tur !== 'teklif'), gercekCikis: gercekBekleyen };
}
const gunEkleSD = (g, n) => new Date(Date.parse(g + 'T12:00:00Z') + n * 864e5).toISOString().slice(0, 10);
const gunFarkSD = (a, b) => Math.round((Date.parse(b + 'T12:00:00Z') - Date.parse(a + 'T12:00:00Z')) / 864e5);
/* canlı dönem: aç. Dönen: açılıştaki rapor/bekleyen (sözleşmeler, elden çıkarılanlar) */
export function pencereAc(D, { pencere = 'yaz', r, tetikler = [], kullanici = null, bas, son }) {
  const { ctx, oncelikli, gercekCikis, plan } = pencereHazirla(D, { pencere, r, tetikler, kullanici });
  const uz = Math.max(1, gunFarkSD(bas, son));
  const gun = (a, b) => gunEkleSD(bas, Math.min(uz, Math.round(uz * (a + (b - a) * r()))));
  const slot = plan.map(([kid, p]) => [kid, p, pencere === 'kis' ? (r() < 0.22 ? son : gun(0, 1)) : p === 0 ? gun(0, 0.6) : p === 1 ? gun(0.25, 0.9) : r() < 0.3 ? son : gun(0.5, 1)]);
  D.pencere = { pencere, bas, son, kullanici, rezerve: [...ctx.rezerve], oncelikli, gercekCikis, slot };
  return { rapor: ctx.rapor, bekleyen: ctx.bekleyen };
}
/* canlı dönem: bir gün (o güne kadarki bütün işler). Dönen: { rapor, bekleyen, kapandi, gercekCikis } */
export function pencereGunu(D, gun) {
  const P = D.pencere; if (!P) return null;
  const r = rng(hash('pencere' + gun + D.sezon) >>> 0);
  const ctx = { pencere: P.pencere, kullanici: P.kullanici, rapor: [], bekleyen: [], rezerve: new Set(P.rezerve) };
  const bugun = P.slot.filter(x => x[2] <= gun);
  if (bugun.length) {
    const H = havuzAl(D);
    for (const [kid, p] of bugun) { const K = D.kulupler[kid]; if (K) kulupTuru(D, K, p, ctx, P.oncelikli, H, r); }
    P.slot = P.slot.filter(x => x[2] > gun);
  }
  let H0 = null;
  for (const K of Object.values(D.kulupler)) if (!K.hafif && K.oyuncular?.length) {
    kuralaUy(D, K, ctx, r); maliUy(D, K, ctx, r);
    if (gun < P.son && K.id === ctx.kullanici?.kulup && ctx.kullanici.yon?.alim !== 'ben' && kontenjanBos(D, K)) kontenjanDoldur(D, K, ctx, r, H0 ||= havuzAl(D));
  }
  let kapandi = false, gercekCikis = [];
  if (gun >= P.son || !P.slot.length && gun >= P.son) {
    gercekCikis = kapanis(D, ctx, P.gercekCikis, r);
    kapandi = true; delete D.pencere;
  } else P.rezerve = [...ctx.rezerve];
  return { rapor: ctx.rapor, bekleyen: ctx.bekleyen, kapandi, gercekCikis, pencere: P.pencere };
}
/* açık dönemi hemen kapat (sezon sonu, eski kayıt) */
export function pencereBitir(D) { if (!D.pencere) return null; return pencereGunu(D, D.pencere.son); }

/* kulüpsüz ve hiçbir havuzda olmayan oyuncular futbolu bırakmış sayılır */
export function sahipsizleriSil(D, koru = new Set()) {
  const havuz = new Set([...(D.serbestler || []), ...(D.yurtdisi || [])]);
  for (const o of Object.values(D.oyuncular)) {
    if (o.kulup || havuz.has(o.id) || koru.has(o.id)) continue;
    if (o.anahtar && D.anahtar[o.anahtar] === o.id) delete D.anahtar[o.anahtar];
    delete D.oyuncular[o.id];
  }
}

/* kullanıcı onayı: bekleyen transfer hâlâ geçerliyse yap */
export function onayla(D, b) {
  const o = D.oyuncular[b.pid]; if (!o) return T('Oyuncu artık yok.', 'The player no longer exists.');
  if (b.tur === 'satis' && !b.alici) {                                 // yurt dışına satış
    const satan = D.kulupler[b.satan]; if (o.kulup !== satan.id) return T('Oyuncu artık kadroda değil.', 'The player is no longer in the squad.');
    satan.oyuncular = satan.oyuncular.filter(x => x !== o.id); satan.butce += b.ucret;
    o.kulup = null; o.durum = 'yurtdisi'; o.sonKulup = satan.ad; (D.yurtdisi ||= []).push(o.id);
    haber(D, { tur: 'transfer', d: b.pencere, o: { id: o.id, ad: o.ad, soyad: o.soyad, mevki: o.mevki, uyruk: o.uyruk, yas: o.yas }, from: satan.id, to: 'yurtdisi', ucret: b.ucret, g: b.gercek });
    return null;
  }
  const K = D.kulupler[b.alici];
  if ((o.kulup || null) !== (b.satan || null)) return T('Oyuncu bu arada başka bir kulübe gitti.', 'The player has moved to another club in the meantime.');
  if (K.butce < ilkTaksit(b.ucret, taksitSecAI(D, K, b.ucret))) return T('Bütçe artık yetmiyor.', 'The budget is no longer enough.');
  transferEt(D, o, K, b.ucret, b.maas, { pencere: b.pencere, gercek: b.gercek });
  return null;
}

/* Challenge: gerçek transferler birebir (SD yok, olasılık yok) */
export function gercegiUygula(D, olaylar) {
  for (const t of olaylar) {
    const yeni = t.yeni;
    let o = D.oyuncular[D.anahtar?.[t.k]];
    const K = yeni ? D.kulupler[yeni] : null;
    if (!o) { if (!K || K.hafif) continue; o = disaridanOyuncu(D, t, K, null); }
    if (o.kulup === (K?.id ?? null)) continue;
    if (o.kulup) { const S = D.kulupler[o.kulup]; S.oyuncular = S.oyuncular.filter(x => x !== o.id); }
    D.yurtdisi = (D.yurtdisi || []).filter(x => x !== o.id);
    if (K) { K.oyuncular.push(o.id); o.kulup = K.id; delete o.durum; numaraVer(D, K, o); o.deger = degerHesapla(o, K.lig); o.yeniTransfer = true; o.muaf = true; }   // gerçekte kurala uygun kayıt
    else { o.kulup = null; o.durum = 'yurtdisi'; D.yurtdisi.push(o.id); }
  }
}

/* ---------- teknik direktörün tavsiyesi: SD scout raporuna bakıp takip listesine alır ya da gerekçesiyle reddeder ---------- */
const h01 = (s) => (hash(s) % 10000) / 10000;
export const sakatlikEgilimi = egilim;
export function tavsiyeDegerlendir(D, K, o, yon = YONERGE_VARSAYILAN, dz = null) {
  const g = [], ekle = (t, m) => g.push({ t, m });
  const satan = o.kulup ? D.kulupler[o.kulup] : null;
  const hedef = kulupGucu(D, K.id), sc = K.ekip?.scout ?? 8;
  const izliyor = gorunur(K, o);
  const sapma = Math.round((21 - sc) * (izliyor ? 0.5 : 1.1));
  const algi = clamp(Math.round(o.ca + (h01(o.id + K.id + 'a') * 2 - 1) * sapma), 1, 200);      // scoutun gördüğü (her zaman aynı rapor)
  const ucret = istenenUcret(D, o), maas = Math.max(maasHesapla(o, K), Math.round(o.sozlesme.maas * 1.1));
  const bosMaas = K.maasButcesi - maasToplam(D, K);
  let puan = 0, engel = null;
  if (!izliyor) ekle('!', T('Scout ağımız bu oyuncuyu yakından izlemiyor; rapor tahmine dayalı.', 'Our scouts are not watching him closely; the report is an estimate.'));
  // fiyat ve maaş
  if (ucret > K.butce * 1.15) { engel ||= T(`Çok pahalı: kulübü ${para_(ucret)} istiyor, transfer bütçemiz ${para_(K.butce)}.`, `Too expensive: his club wants ${para_(ucret)}, our budget is ${para_(K.butce)}.`); }
  else if (ucret > K.butce * 0.6) { puan -= 1; ekle('-', T(`Pahalı: bütçenin büyük kısmını (${para_(ucret)}) tek oyuncuya harcarız.`, `Expensive: we would spend most of the budget (${para_(ucret)}) on one player.`)); }
  else if (ucret === 0) { puan += 1; ekle('+', T('Bonservis ödemeden alınabilir.', 'Available without a transfer fee.')); }
  else ekle('+', T(`Bonservis bütçemize uygun (${para_(ucret)}).`, `Fee fits our budget (${para_(ucret)}).`));
  if (maas > Math.max(bosMaas, 0) * 1.25 && maas > 0) { puan -= 1.5; ekle('-', T(`Maaş beklentisi (${para_(maas)}/hf) maaş bütçemizi zorlar.`, `His wage demands (${para_(maas)}/wk) would stretch our wage budget.`)); }
  // kalite ve ihtiyaç
  const yer = o.mevki, ust = kadro(D, K).filter(x => enIyiUyum(x, yer) >= 0.85).sort((a, b) => b.ca - a.ca);
  const enIyi = ust[0], fark = algi - (enIyi?.ca ?? 0);
  const ihtiyac = ihtiyaclar(D, K, yon, dz).find(x => x.m === yer || enIyiUyum(o, x.m) >= 0.85);
  if (fark >= 6) { puan += 2; ekle('+', T(`Scout raporu: ${yer} mevkiinde şu anki en iyimizden (${enIyi ? enIyi.soyad : 'yok'}) daha iyi.`, `Scout report: better at ${C(yer)} than our current best (${enIyi ? enIyi.soyad : 'none'}).`)); }
  else if (fark >= -3) { puan += 0.5; ekle('·', `Scout raporu: ${enIyi ? enIyi.soyad + ' ile benzer seviyede' : 'kadroya uygun seviyede'}.`); }
  else if (o.yas <= 21 && o.pa >= hedef) { puan += 1; ekle('+', T('Bugün ilk 11 oyuncusu değil ama potansiyeli yüksek: geleceğe yatırım.', 'Not a starter today, but high potential: an investment for the future.')); }
  else { puan -= 2; ekle('-', T(`Scout raporu: ${yer} mevkiinde elimizdekilerden iyi değil.`, `Scout report: no better at ${C(yer)} than what we have.`)); }
  if (ihtiyac) { puan += 1; ekle('+', T(`Kadroda ${ihtiyac.m} mevkiinde ihtiyaç var (${ihtiyac.neden.join(', ')}).`, `We have a need at ${C(ihtiyac.m)} (${ihtiyac.neden.map(C).join(', ')}).`)); }
  else if (fark < 6) { puan -= 1; ekle('-', T('Bu mevkide şu an acil ihtiyacımız yok.', 'No urgent need in this position right now.')); }
  // yaş ve politika
  if (o.yas >= 31) { puan -= yon.politika === 'hemen' ? 0.5 : 1.5; ekle('-', T(`${o.yas} yaşında; değeri hızla düşer, uzun vadeli değil.`, `Aged ${o.yas}; his value will drop fast, not a long-term option.`)); }
  if (yon.politika === 'genc' && o.yas > 24) { puan -= 1; ekle('-', T('Yönergen gençlere yatırım; bu profil ona uymuyor.', 'Your directive is to invest in youth; this profile does not fit.')); }
  // sakatlık
  const sk = sakatlikEgilimi(o), son = (o.kariyer || []).at(-1);
  if (son && son.sg >= 45) { puan -= 1.5; ekle('-', T(`Geçen sezon ${son.sg} gün sakat kaldı${son.m != null ? `, ${son.m} maç oynayabildi` : ''}.`, `He was injured for ${son.sg} days last season${son.m != null ? ` and managed ${son.m} games` : ''}.`)); }
  else if (o.sakat) { puan -= 1; ekle('-', T(`Şu an sakat: ${o.sakat.tur} (dönüşü ${o.sakat.bitis}).`, `Currently injured: ${C(o.sakat.tur)} (back ${o.sakat.bitis}).`)); }
  if (sk >= 15) { puan -= 2; ekle('-', T(`Sık sakatlanıyor: scout tahminine göre sezonda ${8 + Math.round((sk - 15) * 1.5)}–${11 + Math.round((sk - 15) * 2)} maç kaçırabilir.`, `Injury-prone: scouts expect him to miss ${8 + Math.round((sk - 15) * 1.5)}–${11 + Math.round((sk - 15) * 2)} games a season.`)); }
  else if (sk >= 11) { puan -= 0.5; ekle('·', T('Sakatlık geçmişi var ama ciddi değil.', 'Some injury history, nothing serious.')); }
  else ekle('+', T('Sağlam: ciddi sakatlık geçmişi yok.', 'Durable: no serious injury history.'));
  // karakter ve kulübüyle ilişkisi
  const ks = o.kisilik || {};
  if ((ks.pro ?? 11) <= 6) { puan -= 1.5; ekle('-', T('Disiplin ve profesyonellik sorunları var; soyunma odasında güven vermiyor.', 'Discipline and professionalism issues; not a reassuring presence in the dressing room.')); }
  else if ((ks.pro ?? 11) >= 16) { puan += 0.5; ekle('+', T('Örnek profesyonel; antrenmanda çok çalışıyor.', 'Model professional; works very hard in training.')); }
  if (satan) {
    const yedek = !kadro(D, satan).sort((a, b) => b.ca - a.ca).slice(0, 14).some(x => x.id === o.id);
    if (yedek && (ks.hir ?? 11) >= 12) { puan += 1; ekle('+', T('Kulübünde forma bulamıyor ve ayrılmaya sıcak bakıyor.', 'Not playing at his club and open to a move.')); }
    if ((ks.sad ?? 11) >= 16 && ilk11(D, satan).has(o.id)) { puan -= 1; ekle('-', T('Kulübüne çok bağlı; ikna etmek zor.', 'Very loyal to his club; hard to persuade.')); }
    if (!kulupSatar(D, o, K, false)) engel ||= satan.oyuncular.length <= 18 ? T(`${satan.ad} kadrosu dar, oyuncu satmıyor.`, `${A(satan.ad)} have a thin squad and are not selling.`) : T(`${satan.ad} yıldızını bir rakibine satmaz.`, `${A(satan.ad)} will not sell their star to a rival.`);
  }
  const kr = adayKurali(D, K, o);
  if (!kr.ok) engel ||= T(`Kural engeli: ${kr.neden}. Gelse bile listeye yazılamaz.`, `Rules block: ${C(kr.neden)}. Even if he came, he could not be registered.`);
  else if (kr.neden) { puan += (kr.bonus || 0) / 4; ekle(kr.bonus > 0 ? '+' : '-', kr.neden[0].toLocaleUpperCase('tr') + kr.neden.slice(1) + '.'); }
  const ihtimal = gelmeIhtimali(D, o, K, 0.12);
  if (ihtimal < 0.3) { puan -= 1.5; ekle('-', T(`Kulübümüzün itibarı onu ikna etmeye yetmeyebilir (gelme ihtimali düşük).`, `Our reputation may not be enough to persuade him (low chance he comes).`)); }
  else if (ihtimal > 0.7) ekle('+', T('Bize gelmeye sıcak bakar.', 'He would be keen to join us.'));
  const karar = engel ? 'red' : puan >= 0.5 ? 'liste' : 'red';
  const ozet = engel || (karar === 'liste' ? T('Takip listesine aldım. Transfer döneminde ilk iş onunla ilgileneceğim.', 'Added to the shortlist. He will be my first priority in the window.') : T('Listeye almıyorum: ', 'Not adding him: ') + (g.filter(x => x.t === '-').map(x => { const m = x.m.replace(/\.$/, ''); return T(m[0].toLocaleLowerCase('tr'), m[0].toLowerCase()) + m.slice(1); }).slice(0, 2).join('; ') || T('kadromuza katkısı yeterli görünmüyor', 'he would not add enough to our squad')) + '.');
  return { pid: o.id, karar, ozet, gerekce: g, ucret, maas, algi, ihtimal: Math.round(ihtimal * 100), tarih: D.sezon };
}
const para_ = v => v < 0 ? '−' + para_(-v) : DILK.en ? (v >= 1e6 ? `€${(v / 1e6).toLocaleString('en-GB', { maximumFractionDigits: 1 })}m` : v >= 1e4 ? `€${Math.round(v / 1e3)}k` : `€${Math.round(v).toLocaleString('en-GB')}`) : v >= 1e6 ? '€' + (v / 1e6).toLocaleString('tr-TR', { maximumFractionDigits: 1 }) + ' M' : v >= 1e4 ? '€' + Math.round(v / 1e3) + ' B' : '€' + Math.round(v).toLocaleString('tr-TR');
