/* Goller nereden geliyor? 4.37.0 bu ölçü olmadığı için kaçtı: yalnız puan, sıra ve toplam gole bakılmıştı. Kafa golü, korner golü ve stoper golü burada sınırlı.
   Sınırlar docs/olcu-4.38.1.md bantlarından geniştir: az maçta şansa pay bırakır. 4.37.0 bu testten kalır (kafa golü %65, korner başına gol %18) */
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { readFileSync } from 'node:fs';
const kos = promisify(execFile), yol = new URL('../araclar/olcum/motor-gol.mjs', import.meta.url).pathname, n = +(process.argv[2] || 40), src = process.argv[3] || '../../src';
const R = (await Promise.all([11, 12, 13, 14].map(t => kos(process.execPath, [yol, n, t, src], { maxBuffer: 1e7 })))).map(x => JSON.parse(x.stdout));
const t = f => R.reduce((a, r) => a + f(r), 0), mac = t(r => r.mac), gol = t(r => r.golS.reduce((a, b) => a + b)), sut = t(r => r.sut.reduce((a, b) => a + b)), mv = t(r => Object.values(r.mevki).reduce((a, b) => a + b));
const O = { golMac: t(r => r.gol) / mac, kafaGol: t(r => r.golK) / gol, kafaSut: t(r => r.sutK) / sut, kafaDonme: t(r => r.golK) / t(r => r.sutK), ayakDonme: (gol - t(r => r.golK)) / (sut - t(r => r.sutK)), kornerGol: t(r => r.golS[1] + r.golS[2]) / t(r => r.kor), stoper: t(r => r.mevki.STP || 0) / mv, bekAsist: t(r => r.asMevki.BEK || 0) / t(r => r.asist), sutMac: sut / mac };
const B = { golMac: [2.1, 3.3], kafaGol: [0.08, 0.3], kafaSut: [0.1, 0.25], kafaDonme: [0.06, 0.19], ayakDonme: [0.07, 0.13], kornerGol: [0.015, 0.075], stoper: [0.005, 0.15], bekAsist: [0, 0.42], sutMac: [18, 27] };
let hata = 0; for (const k in B) { const iyi = O[k] >= B[k][0] && O[k] <= B[k][1]; if (!iyi) hata++; console.log(iyi ? 'tamam ' : 'HATA  ', k, O[k].toFixed(3), B[k].join('–')); }
/* ekrandaki maç da aynı motor ayarıyla oynanır: kendi saat hızını vermez */
if (/motorKur\([^\n]*\bhiz\b/.test(readFileSync(new URL('../src/mac/egik.js', import.meta.url), 'utf8'))) { hata++; console.log('HATA   ekrandaki maç ayrı saat hızıyla kuruluyor'); }
console.log(`${mac} maç`); if (hata) { console.error('gol dağılımı testi kaldı'); process.exit(1); }
console.log('gol dağılımı testi tamam');
