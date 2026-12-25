// G139: tesis yükseltmesinin ekranda yazan etkisi, evrim.js'in gerçekte uyguladığıyla aynı mı; hiçbir seviyede "+0" yok
import { tesisEtki } from '../src/core/tesis.js';
import { gelisim } from '../src/core/evrim.js';
import { oyuncuUret } from '../src/core/dunya.js';
import { rng as RNG } from '../src/core/rng.js';
let hata = 0; const ok = (k, m) => { if (!k) { hata++; console.log('KALDI', m); } else console.log('GEÇTİ', m); };
for (const s of [3, 10, 17]) {
  const K0 = { id: 'k', itibar: 60, ekip: { antrenor: 10 }, tesis: { antrenman: s } }, K1 = { ...K0, tesis: { antrenman: s + 1 } };
  let a = 0, b = 0;
  for (let i = 0; i < 300; i++) {
    const uret = () => { const o = oyuncuUret(RNG(1000 + i), { id: 'o' + i, kulup: 'k', lig: 'tr1', mevki: 'STP', hedefCA: 95, kullanilan: new Set(), numara: 8, yasZorla: 19 }); o.pa = Math.max(o.pa, 160); return o; };
    const o0 = uret(), o1 = uret(), c0 = o0.ca; gelisim(o0, K0, true, RNG(i + 7), 30); gelisim(o1, K1, true, RNG(i + 7), 30); a += o0.ca - c0; b += o1.ca - c0;
  }
  const gercek = b / a - 1, yazi = tesisEtki(K0, 'antrenman', s), yazan = +yazi.match(/%([\d,]+)/)[1].replace(',', '.') / 100;
  ok(Math.abs(gercek - yazan) < Math.max(0.002, yazan * 0.2), `antrenman ${s}→${s + 1}: ekranda +%${(yazan * 100).toFixed(1)}, motorda +%${(gercek * 100).toFixed(2)}`);
}
for (let s = 1; s < 20; s++) for (const tur of ['antrenman', 'altyapi']) { const y = tesisEtki({ id: 'k', itibar: 50 }, tur, s); if (/\+%?0(?![,.\d])/.test(y)) ok(false, `${tur} ${s}: "+0" yazıyor: ${y}`); }
ok(true, 'hiçbir seviyede "+0" yok');
if (hata) process.exit(1);
