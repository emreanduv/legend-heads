/* Yabancı / yerli kuralları: kim listeye girer (oynayabilir), kim kadro dışı kalır. Sonuç oyuncuda o.kadroDisi olarak durur. */
import { KURAL, AB } from '../data/kurallar.js';
import { yetisme } from './gecmis.js';
import { akademiEngeli } from './akademi.js';
import { T } from './metin.js';

/* federasyon genel kurulunun değiştirdiği sınırlar (duzen.js): ülke → yabancı sınırı farkı */
let KANUN = {};
export const kanunAyarla = o => { KANUN = o || {}; };
export const kuralOf = K => {
  const u = (K?.lig || '').slice(0, 2), b = KURAL[u]; if (!b) return null;
  const ek = KANUN[u]; if (!ek) return b;
  const d = b.tip === 'yabanci' ? ek : Math.round(ek / 2);
  return { ...b, max: Math.max(1, b.max + d), ...(b.serbest != null ? { serbest: Math.max(1, b.serbest + d) } : {}), aciklama: `${b.aciklama} (Genel kurul kararıyla sınır ${b.max + d}.)` };
};
const yerliMi = (o, k, K) => o.muaf || (o.altyapi && o.kulup === K.id) || o.yerliYetisme === K.id || (k.tip === 'yerliYetismis' ? (yetisme(o, K)?.fed ?? k.yerli?.includes(o.uyruk)) : k.yerli?.includes(o.uyruk));   // İngiltere/İtalya: yerli yetişmiş gerçek kariyer verisinden (21 yaşından önce 3 sezon), veri yoksa uyruk
const yabanciMi = (o, k) => !o.muaf && !k.yerli.includes(o.uyruk);
const abDisi = o => !o.muaf && !AB.has(o.uyruk);

/* listeye kim girer: yalnız bugünkü güç değil; gençlerde gelişme payı ve son maç notları (form) da sayılır.
   Böylece yetenekli genç ya da formdaki oyuncu kural yüzünden dışarıda kalmaz; dışarıda kalan, en az değerli olandır. */
export function listeDegeri(o) {
  const f = (o.form || []).slice(-4), fo = f.length ? f.reduce((a, b) => a + b, 0) / f.length : null, acik = Math.max(0, (o.pa || o.ca) - o.ca);
  return o.ca + (o.yas <= 23 ? Math.min(25, acik) * 0.5 : o.yas <= 26 ? Math.min(15, acik) * 0.2 : 0) + (fo != null ? (fo - 6.6) * 4 : 0) - Math.max(0, o.yas - 30) * 1.5;
}
/* kurala göre listeye girmeyenleri bul */
export function kadroDisilari(D, K) {
  const k = kuralOf(K); const O = K.oyuncular.map(id => D.oyuncular[id]).filter(Boolean);
  const disarida = new Set();
  if (!k) return disarida;
  const ca = (a, b) => listeDegeri(b) - listeDegeri(a);
  if (k.tip === 'yabanci') {                                     // 10 serbest + 4 genç (2003 ve sonrası) = en fazla 14
    const Y = O.filter(o => yabanciMi(o, k)).sort(ca);
    let n = 0, yasli = 0;
    for (const o of Y) {
      const genc = (o.dogum || '') >= k.genc;
      if (n < k.max && (genc || yasli < k.serbest)) { n++; if (!genc) yasli++; } else disarida.add(o.id);
    }
  } else if (k.tip === 'abDisi') {
    const Y = O.filter(abDisi).sort(ca);
    for (const o of Y.slice(k.max)) disarida.add(o.id);
  } else if (k.tip === 'yerliYetismis') {
    const Y = O.filter(o => !yerliMi(o, k, K) && o.yas >= k.muafYas).sort(ca);
    for (const o of Y.slice(k.max)) disarida.add(o.id);
  }
  return disarida;
}
export function kurallariUygula(D, K) {
  if (!K || K.hafif) return;
  const d = kadroDisilari(D, K);
  for (const id of K.oyuncular) { const o = D.oyuncular[id]; if (!o) continue; if (d.has(id)) o.kadroDisi = true; else delete o.kadroDisi; }
}
export function tumKurallar(D) { for (const K of Object.values(D.kulupler)) if (!K.hafif) kurallariUygula(D, K); }
/* kulübün kural durumu (ekranda) */
export function kuralDurumu(D, K) {
  const k = kuralOf(K); if (!k) return null;
  const O = K.oyuncular.map(id => D.oyuncular[id]).filter(Boolean);
  if (k.tip === 'yabanci') { const Y = O.filter(o => yabanciMi(o, k)); return { k, sayi: Y.length, sinir: k.max, genc: Y.filter(o => (o.dogum || '') >= k.genc).length, disarida: O.filter(o => o.kadroDisi).length }; }
  if (k.tip === 'abDisi') return { k, sayi: O.filter(abDisi).length, sinir: k.max, disarida: O.filter(o => o.kadroDisi).length };
  if (k.tip === 'yerliYetismis') return { k, sayi: O.filter(o => !yerliMi(o, k, K) && o.yas >= k.muafYas).length, sinir: k.max, disarida: O.filter(o => o.kadroDisi).length };
  if (k.tip === 'yerliSayi') return { k, sayi: O.filter(o => k.yerli.includes(o.uyruk)).length, sinir: k.min, alt: true, disarida: 0 };
  return null;
}
/* kuralın kapsadığı oyuncu (yabancı / AB dışı / yerli yetişmemiş) ve kontenjandaki boş yer */
export function kapsamOf(D, K) {
  const k = kuralOf(K); if (!k) return null;
  if (k.tip === 'yabanci') return o => yabanciMi(o, k);
  if (k.tip === 'abDisi') return abDisi;
  if (k.tip === 'yerliYetismis') return o => !yerliMi(o, k, K) && o.yas >= k.muafYas;
  return null;
}
export function kontenjanBos(D, K) { const d = kuralDurumu(D, K); return d && !d.alt ? Math.max(0, d.sinir - d.sayi) : 0; }
/* SD için: aday kurala takılır mı? (kontenjan dolu ve aday mevcut listedekilerin en zayıfından iyi değilse) */
export function adayKurali(D, K, o) {
  const ak = akademiEngeli(D, o, K, T); if (ak) return { ok: false, neden: ak };   // Akademi modu: kulübün kendi kuralı (core/akademi.js)
  const k = kuralOf(K); if (!k) return { ok: true };
  const O = K.oyuncular.map(id => D.oyuncular[id]).filter(Boolean);
  const kapsamda = k.tip === 'yabanci' ? (x => yabanciMi(x, k)) : k.tip === 'abDisi' ? abDisi : k.tip === 'yerliYetismis' ? (x => !yerliMi(x, k, K) && x.yas >= k.muafYas) : null;
  if (k.tip === 'yerliSayi') { const n = O.filter(x => k.yerli.includes(x.uyruk)).length; return { ok: true, bonus: n < k.min && k.yerli.includes(o.uyruk) ? 8 : 0, neden: n < k.min ? `kadroda ${n} Alman var, en az ${k.min} gerekli` : null }; }
  if (!kapsamda(o)) return { ok: true, bonus: 0 };
  const L = O.filter(x => kapsamda(x) && !x.kadroDisi).sort((a, b) => b.ca - a.ca);
  if (L.length < k.max) return { ok: true, bonus: 0 };
  const zayif = L[L.length - 1];
  return o.ca > zayif.ca + 4 ? { ok: true, bonus: -3, neden: `${k.ad} dolu; gelirse ${zayif.soyad} listeden çıkar` } : { ok: false, neden: `${k.ad} dolu (${L.length}/${k.max}); kaydetmek için listeden birini çıkar` };
}

/* gerçekten türeyen başlangıç kadroları gerçekte kurala uygundur: fazlalık çifte vatandaşlık, Cotonou anlaşması
   ya da yerli yetişme gibi verimizde görünmeyen durumlardan gelir. Bu oyuncular muaf sayılır; kural yeni gelenlere işler. */
export function baslangicMuafiyeti(D) {
  if (D.kuralSurum >= 1) return;
  for (const K of Object.values(D.kulupler)) {
    if (K.hafif) continue;
    for (const id of kadroDisilari(D, K)) D.oyuncular[id].muaf = true;
  }
  D.kuralSurum = 1;
  tumKurallar(D);
}

/* ---------- hangi yarışmanın kuralı geçerli: lig/kupa → federasyon (kadro dışı), UEFA → A/B listeleri (core/uefa.js) ---------- */
export const UEFA_KUPA = new Set(['ucl', 'uel', 'uecl']);
export const kulupteYetismis = (o, K) => (o.altyapi && o.kulup === K.id) || o.yerliYetisme === K.id || !!yetisme(o, K)?.kulup;   // gerçek kariyer verisi (gecmis.js)
export const bUygun = (D, K, o) => (o.dogum || '') >= `${D.sezon - 21}-01-01` && kulupteYetismis(o, K) && !o.kiralik;
let AKTIF = null;
export function yarismaAyarla(D, kod) { const o = AKTIF; AKTIF = UEFA_KUPA.has(kod) ? { D } : null; return o; }
export function yarismaGeri(o) { AKTIF = o; }
export function oynayamaz(o) {
  if (!AKTIF) return !!o.kadroDisi;
  const K = AKTIF.D.kulupler[o.kulup], L = K?.uefa; if (!L || L.sezon !== AKTIF.D.sezon) return false;
  return !(L.A.includes(o.id) || bUygun(AKTIF.D, K, o));
}
