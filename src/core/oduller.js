/* Sezon ödülleri: her ligde yılın oyuncusu, en iyi genç, yılın menajeri ve sezonun 11'i (4-3-3).
   Puan oyunun kendi verisinden: oynanan maç, gol, asist, mevki, yetenek ve takımın ligdeki sırası. Gol kralı sezonSonu'nda zaten var.
   Kalıcı kayıt: D.tarihce[].ligler[lk].odul (küçük: id + ad + kulüp adı), menajerin kişisel ödülleri kar.oduller. */
import { MEVKI } from '../data/ozellikler.js';

const GOL_W = { F: 3, O: 4.5, D: 7, K: 0 };
const ad = o => `${o.ad} ${o.soyad}`.trim();

export function oyuncuPuani(o, sz, sira, n) {
  const g = MEVKI[o.mevki]?.grup || 'O', m = sz.mac?.[o.id] || 0, gol = sz.gol?.[o.id] || 0, as = sz.asist?.[o.id] || 0;
  const takim = sira > 0 ? (n - sira) / n : 0;
  return o.ca * 0.35 + gol * GOL_W[g] + as * 2.5 + m * 0.4 + takim * 12 + ((g === 'D' || g === 'K') ? takim * 10 : 0);
}

/* lk ligi için ödüller. sira: kulüp id'leri (1. → son), beklenti: { kid: sıra } */
export function ligOdulleri(sz, D, lk, sira, beklenti = {}) {
  const n = sira.length; if (!n) return null;
  const S = new Map(sira.map((id, i) => [id, i + 1]));
  const enCokMac = Math.max(1, ...sira.flatMap(id => (D.kulupler[id]?.oyuncular || []).map(p => sz.mac?.[p] || 0)));
  const A = [];
  for (const kid of sira) for (const pid of D.kulupler[kid]?.oyuncular || []) {
    const o = D.oyuncular[pid]; if (!o) continue;
    if ((sz.mac?.[pid] || 0) < Math.max(6, enCokMac * 0.45)) continue;
    A.push({ o, p: oyuncuPuani(o, sz, S.get(kid), n) });
  }
  if (!A.length) return null;
  A.sort((a, b) => b.p - a.p);
  const kayit = x => x && { id: x.o.id, ad: ad(x.o), kulup: x.o.kulup, mevki: x.o.mevki, gol: sz.gol?.[x.o.id] || 0, asist: sz.asist?.[x.o.id] || 0, mac: sz.mac?.[x.o.id] || 0 };
  const oyuncu = kayit(A[0]), genc = kayit(A.find(x => x.o.yas <= 21));
  // sezonun 11'i: 1 kaleci, 4 defans, 3 orta saha, 3 forvet
  const onbir = [], al = (grup, k) => { for (const x of A) { if (k <= 0) break; if ((MEVKI[x.o.mevki]?.grup || 'O') === grup && !onbir.some(y => y.id === x.o.id)) { onbir.push(kayit(x)); k--; } } };
  al('K', 1); al('D', 4); al('O', 3); al('F', 3);
  // yılın menajeri: beklentiyi en çok aşan (şampiyona ek pay)
  let menajer = null, mp = -1e9;
  for (const kid of sira) { const s = S.get(kid), b = beklenti[kid] ?? Math.ceil(n / 2), p = (b - s) + (s === 1 ? 4 : 0) + (s <= 3 ? 1 : 0); if (p > mp) { mp = p; menajer = { kulup: kid, sira: s, beklenti: b }; } }
  return { oyuncu, genc, menajer, onbir };
}

/* menajerin sezon karnesi: galibiyet / beraberlik / mağlubiyet (resmî maçlar) */
export function menajerKarnesi(sz, kid) {
  let g = 0, b = 0, m = 0;
  for (const x of sz.maclar || []) {
    if (!x.s || (x.ev !== kid && x.dep !== kid)) continue;
    const [a, y] = x.ev === kid ? x.s : [x.s[1], x.s[0]];
    if (a > y) g++; else if (a < y) m++; else b++;          // penaltıyla biten eşitlik beraberlik sayılır (FM gibi)
  }
  return { g, b, m };
}
