/* 1923 Yolu (G151; Kaptan Mecit 1.8.0 km3/motor/yol.gd ile aynı tarif, Emre 19 Aralık 2026: bütün oyunlar 1923 bölüm).
   Kulübünü seç, 1923 maçlık yolda dört kıtanın kulüplerini sırayla yen. Rakipler bütün liglerin kulüpleri (alt ligler hariç),
   güç sırasıyla: yol zayıftan güçlüye yavaşça tırmanır (tohumlu, her oyuncuda aynı formül), zorluk 38. maçtan sonra Orta,
   760. maçtan sonra Zor (Kolay: hep ev sahibi; Orta: bir ev bir deplasman; Zor: hep deplasman). 1923. maç final, en güçlü
   kulübe karşı. Kazanan sonraki maça geçer; berabere biterse uzatma ve penaltılar (kupadaki gibi); yenilen aynı maçı yeniden
   oynar (yolda elenme yok). Kariyer gelişimi girmez (ayrı mod). 38 kuralı (G146): ilk 38 maç ücretsiz, sınır bir kez yazılır.
   Kayıt localStorage 'cbm.yol1923' ("Verilerimi sil" cbm* anahtarlarını siler; iCloud eşitlemesine girer). */
import { kulupGucu } from './dunya.js';
import { altMi } from './altlig.js';
import { gomuluTsdb } from './gomulu.js';
import { hash, rng } from './rng.js';

export const TOPLAM = 1923;
export const ORTA = 38;      // bu maçtan sonra zorluk Orta
export const ZOR = 760;      // bu maçtan sonra Zor
export const ADIM38 = 38;
export const ANAHTAR = 'cbm.yol1923';

const _onbellek = new WeakMap();
/* bütün kulüp kimlikleri zayıftan güçlüye (alt ligler yok; eşitlikte sabit sıra) */
export function havuz(D) {
  const c = _onbellek.get(D); if (c) return c;
  const out = [];
  for (const [lk, L] of Object.entries(D.ligler)) {
    if (altMi(lk)) continue;
    for (const id of L.kulupler) if (D.kulupler[id]) out.push([id, kulupGucu(D, id) + (hash(id) % 97) / 1000]);
  }
  out.sort((a, b) => a[1] - b[1] || (a[0] < b[0] ? -1 : 1));
  const ids = out.map(x => x[0]);
  _onbellek.set(D, ids);
  return ids;
}
/* i. maçın (0 tabanlı) rakibi: f = 0.04 + 0.9·√(i/1922), ±%6 tohumlu sapma; kendi kulübün atlanır; 1923. maç en güçlüsü */
export function rakip(D, ben, i) {
  const H = havuz(D), n = H.length;
  if (i >= TOPLAM - 1) { for (let k = n - 1; k >= 0; k--) if (H[k] !== ben) return H[k]; }
  const f = 0.04 + 0.9 * Math.sqrt(Math.min(1, Math.max(0, i / (TOPLAM - 1))));
  const r = rng((1923 * 7919 + i * 104729) >>> 0);
  let k = Math.min(n - 1, Math.max(0, Math.round(f * (n - 1) + (r() * 2 - 1) * 0.06 * n)));
  if (H[k] === ben) k = k < n - 1 ? k + 1 : k - 1;
  return H[k];
}
export const zorluk = i => i < ORTA ? 0 : i < ZOR ? 1 : 2;
export const zorlukAdi = (i, en = false) => [en ? 'Easy' : 'Kolay', en ? 'Medium' : 'Orta', en ? 'Hard' : 'Zor'][zorluk(i)];
/* ev sahibi mi: Kolay hep, Orta tek/çift, Zor hiç (final tarafsız sayılmaz: deplasman) */
export const evSahibi = i => zorluk(i) === 0 || (zorluk(i) === 1 && i % 2 === 0);
export const macAdi = (i, en = false) => i >= TOPLAM - 1 ? 'Final · 1923/1923' : `${en ? 'Match' : 'Maç'} ${i + 1}/${TOPLAM}`;

/* durum */
export const yeni = (ben, tsdb = null) => ({ ben, ...(tsdb != null ? { t: tsdb } : {}), i: 0, son: [], oyn: 0, gal: 0 });
/* kulüp numarası kadro verisi yenilenince kayar: yolun kulübü tsdb ile bulunur. Eski kayıtta tsdb yoksa
   numara önce oyunun kendi verisinde aranır (gomulu.js); orada da yoksa bugünkü numara geçerlidir.
   Dönen: kulüp bu dünyada var mı */
export function esle(y, D) {
  if (!y || !D) return false;
  if (y.t == null) { const g = gomuluTsdb(y.ben); if (g != null) { y.t = g; yaz(y); } }
  if (y.t == null) { const K = D.kulupler[y.ben]; if (K?.tsdb != null) { y.t = K.tsdb; yaz(y); } return !!K; }
  if (D.kulupler[y.ben]?.tsdb === y.t) return true;
  const e = Object.values(D.kulupler).find(K => K.tsdb === y.t); if (!e) return false;
  y.ben = e.id; yaz(y); return true;
}
export const bitti = y => !!y && y.i >= TOPLAM;
export function sinir(y) {                               // 38 kuralı: bir kez hesaplanır, sonra büyümez
  if (y.sinir38 == null) y.sinir38 = ADIM38 * Math.max(1, Math.ceil(y.i / ADIM38));
  return y.sinir38;
}
export const kilit = (y, tam) => !tam && !!y && !bitti(y) && y.i + 1 > sinir(y);

/* sonuç: skor (biz-rakip, 90 dk) + uz ({uzatma:[biz,rakip], pen:[biz,rakip]} ya da null) → geçti mi */
export function gectiMi(skor, uz) {
  const a = skor[0] + (uz?.uzatma?.[0] || 0), b = skor[1] + (uz?.uzatma?.[1] || 0);
  if (a !== b) return a > b;
  return !!uz?.pen && uz.pen[0] > uz.pen[1];
}
/* maçı işle: rakip, skor (biz-rakip), uz (biz-rakip) → y güncellenir; dönen { gecti, bitti } */
export function isle(y, rk, skor, uz) {
  const gecti = gectiMi(skor, uz);
  y.son.unshift([y.i, rk, skor[0], skor[1], uz?.pen?.[0] ?? null, uz?.pen?.[1] ?? null, gecti, uz?.uzatma ? [uz.uzatma[0], uz.uzatma[1]] : null]);
  if (y.son.length > 12) y.son.length = 12;
  y.oyn++;
  if (gecti) { y.gal++; y.i++; }
  return { gecti, bitti: bitti(y) };
}
/* ekransız simülasyon: hizliSkor + (eşitlikte) uzatmaPenalti; ev/deplasman zorluğa göre */
export function simSonuc(D, y, SZ, uzatmaPenalti, tohum = Date.now()) {
  const rk = rakip(D, y.ben, y.i), ev = evSahibi(y.i), r = rng((hash(String(tohum)) ^ (y.i * 2654435761)) >>> 0);
  const [eid, did] = ev ? [y.ben, rk] : [rk, y.ben];
  const s = SZ.hizliSkor(D, eid, did, r);
  const u = s[0] === s[1] ? uzatmaPenalti(D, eid, did, r) : null;
  const ters = a => a && [a[1], a[0]];
  const skor = ev ? s : ters(s), uz = u ? (ev ? u : { uzatma: ters(u.uzatma), ...(u.pen ? { pen: ters(u.pen) } : {}) }) : null;
  return { rk, ev, skor, uz };
}
export function simule(D, y, SZ, uzatmaPenalti, tohum = Date.now()) { const x = simSonuc(D, y, SZ, uzatmaPenalti, tohum); return { ...x, ...isle(y, x.rk, x.skor, x.uz) }; }

export function oku() { try { const y = JSON.parse(localStorage.getItem(ANAHTAR) || 'null'); return y && typeof y.ben === 'string' && Number.isFinite(y.i) ? y : null; } catch { return null; } }
export function yaz(y) { try { if (y) localStorage.setItem(ANAHTAR, JSON.stringify(y)); else localStorage.removeItem(ANAHTAR); } catch { /* depolama yok */ } }
