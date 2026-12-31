/* Türk futbolu (4.35): ülke puanı hesabı, beş sezonluk toplam, kayıt; yurt dışındaki oyuncular; ekran iki dilde. */
import assert from 'node:assert';
import { dunyaUret } from '../src/core/dunya.js';
import T from '../src/data/turetilmis.js';
import { DILK } from '../src/core/metin.js';
import { GECMIS, kulupPuanlari, sezonPuani, ulkePuaniYaz, ulkeSirala, yurtDisindakiler } from '../src/core/ulkePuani.js';
import { turkFutboluEkran } from '../src/ui/turkFutbolu.js';
const D = dunyaUret(5, T), [a, b, c] = D.ligler.tr.kulupler, e = D.ligler.en.kulupler[0];
const sz = { yil: 2026, mac: {}, gol: {}, asist: {}, kulup: a, kupalar: { ucl: { katilim: [a, e] }, uel: { katilim: [b] }, uecl: { katilim: [] } }, maclar: [
  { kupa: 'ucl', asama: 'lig', ev: a, dep: e, s: [2, 0] }, { kupa: 'ucl', asama: 'son16', ev: e, dep: a, s: [1, 1] }, { kupa: 'ucl', asama: 'son16', ev: a, dep: e, s: null },
  { kupa: 'uel', asama: 'lig', ev: b, dep: e, s: [0, 3] }, { kupa: null, ev: a, dep: c, s: [5, 0] }] };
const P = Object.fromEntries(kulupPuanlari(sz, D).map(x => [x.id, x]));
assert.equal(P[a].puan, 6 + 2 + 1.5 + 1, 'katılım + galibiyet + tur (bir kez) + beraberlik; lig maçı sayılmaz'); assert.equal(P[b].puan, 3); assert.ok(!P[c]);
assert.deepEqual(sezonPuani(sz, D).tr, (10.5 + 3) / 2, 'katılan kulüp sayısına bölünür');
const R = ulkeSirala(D, sz), tr = R.L.find(x => x.lig === 'tr'); assert.deepEqual(R.yillar, [2022, 2023, 2024, 2025, 2026]);
assert.equal(tr.top, Math.round((11.8 + 12 + 10.3 + 11.075 + 6.75) * 1000) / 1000); assert.equal(tr.y[3], GECMIS[2025].tr); assert.ok(R.L.every((x, i) => !i || R.L[i - 1].top >= x.top));
ulkePuaniYaz(D, sz); const R2 = ulkeSirala(D, { ...sz, yil: 2027, maclar: [] }); assert.equal(R2.L.find(x => x.lig === 'tr').y[3], 6.75, 'biten sezon kayıttan okunur');
{ const x = R2.L.find(x => x.lig === 'tr'); assert.deepEqual(R2.yillar, [2023, 2024, 2025, 2026, 2027]); assert.equal(x.top, Math.round((12 + 10.3 + 11.075 + 6.75 + x.y[4]) * 1000) / 1000, 'en eski sezon düşer, yenisi eklenir');
  for (const r of R2.L) assert.equal(r.top, Math.round(r.y.reduce((s, v) => s + (v || 0), 0) * 1000) / 1000, r.lig); assert.deepEqual(R2.L.map(r => r.sira), R2.L.map((_, i) => i + 1)); }
// ülke toplamları elle toplanmış sabitlerle: beş gerçek sezon (2021-2025)
{ const D0 = { ...D, ulkePuan: {} }, B = { en: 119.519, it: 99.946, es: 97.046, de: 92.902, fr: 83.498, pt: 73.166, nl: 67.929, be: 62.25, tr: 51.875, gr: 48.412, at: 33.85, sc: 32.05 }, L = Object.keys(B).filter(k => D.ligler[k]);
  const yil = 2026, R0 = ulkeSirala(D0, { yil, kupalar: {}, maclar: [] }).L; for (const r of R0) assert.equal(r.top, Math.round((B[r.lig] - GECMIS[2021][r.lig]) * 1000) / 1000, r.lig); assert.equal(R0.length, L.length); }
const Y = yurtDisindakiler(D); assert.ok(Y.length >= 20, `yurt dışında ${Y.length}`); assert.ok(Y.every(o => o.uyruk === 'TR' && !D.kulupler[o.kulup].lig.startsWith('tr')));
const S = { D, kariyer: { kulup: a, gun: '2026-10-01', sezon: sz } };
const h = turkFutboluEkran(S, {}); assert.ok(h.includes('Yurt dışındaki Türkler') && !/undefined|NaN/.test(h));
DILK.en = true; const en = turkFutboluEkran(S, { tfYas: '21' }); DILK.en = false;
assert.ok(en.includes('Turkish players abroad') && !/undefined|NaN/.test(en)); assert.ok(!/Ülke|Yurt|Oyuncu|Kupası|Şampiyon/.test(en.replace(/data-kl="[^"]*"/g, '')), 'İngilizcede Türkçe kalmaz');
console.log('Türk futbolu testi tamam ·', tr.sira + '. sıra', tr.top, '· yurt dışında', Y.length);
