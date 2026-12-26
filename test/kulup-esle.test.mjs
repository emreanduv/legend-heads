/* Kadro verisi yenilenince kulüp numaraları kayar: seçilen kulüp numarayla değil kimliğiyle (tsdb) bulunmalı.
   Kullanım: node test/kulup-esle.test.mjs [indirilmiş dunya.json]; dosya yoksa gömülü verinin numaraları kaydırılmış kopyasıyla denenir. */
import fs from 'node:fs';
import { dunyaUret, kulupEsle } from '../src/core/dunya.js';
import { altLigKur } from '../src/core/altlig.js';
import T from '../src/data/turetilmis.js';
const kur = (t, k) => { const D = dunyaUret(t, k); altLigKur(D); return D; };
const kaydir = () => { const K = structuredClone(T); for (const l of Object.values(K.ligler)) { const id = l.kulupler.map(k => k.id); l.kulupler.forEach((k, i) => { k.id = id[(i + 1) % id.length]; }); } return K; };
function karsilastir(ad, yeni) {
  const A = kur(5, T), B = kur(5, yeni), ts = new Set(Object.values(B.kulupler).map(k => k.tsdb));
  let n = 0, kayan = 0, yok = 0, alt = 0;
  for (const K of Object.values(A.kulupler)) {
    const id = kulupEsle(A, K.id, B), Y = B.kulupler[id];
    if (K.tsdb == null) { alt++; if (Y && (Y.ad !== K.ad || Y.lig !== K.lig)) throw new Error(`${ad}: ${K.id} başka 2. lig kulübüne gitti`); continue; }
    n++;
    if (!Y) { yok++; if (ts.has(K.tsdb)) throw new Error(`${ad}: ${K.id} yeni veride var, bulunamadı`); continue; }
    if (Y.tsdb !== K.tsdb) throw new Error(`${ad}: ${K.id} başka kulübe gitti`);
    if (B.kulupler[K.id]?.tsdb !== K.tsdb) kayan++;
  }
  const u = new Set(Object.values(A.kulupler).filter(k => k.tsdb != null).map(k => k.tsdb)).size;
  if (u !== n) throw new Error(`${ad}: tsdb tekil değil (${u}/${n})`);
  console.log(`${ad}: ${n} kulüp doğru; numarası kayan ${kayan}, yeni veride olmayan ${yok}, 2. lig ${alt}`);
  return { n, kayan };
}
const s = karsilastir('kaydırılmış', kaydir());
if (!s.kayan) throw new Error('deneme numaraları kaydırmadı');
if (process.argv[2]) karsilastir('indirilen', JSON.parse(fs.readFileSync(process.argv[2], 'utf8')));
console.log('kulüp eşleme ✓');
