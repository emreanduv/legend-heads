/* Soyunma odası: hiyerarşi (3 lider), gruplar, uyum, lider ayrılınca sarsılma, toplantı tepkisi */
import { dunyaUret } from '../src/core/dunya.js';
import { iliskiHazirla, moralAl } from '../src/core/iliski.js';
import * as DN from '../src/core/dinamik.js';
const K = (await import('../src/data/turetilmis.js')).default;
const D = dunyaUret(5, K), kulup = D.ligler.tr.kulupler[0];
const kar = { kulup, gun: '2026-09-01' }; iliskiHazirla(kar, D);
const d = DN.dinamik(kar, D);
if (d.H.filter(x => x.seviye === 'lider').length !== 3 || !d.G.length || !(d.uyum > 5 && d.uyum < 98)) throw new Error('dinamik eksik');
console.log('uyum', d.uyum, DN.uyumYazi(d.uyum), 'liderler', d.H.slice(0, 3).map(x => `${x.o.soyad}(${x.kd}y,${x.o.yas})`).join(' '), 'gruplar', d.G.map(g => g.ad + ':' + g.L.length).join(' '));
DN.dinamikHaftalik(kar, D);
const lider = d.H[0].o, once = moralAl(kar, d.H[5].o.id);
D.kulupler[kulup].oyuncular = D.kulupler[kulup].oyuncular.filter(id => id !== lider.id); lider.kulup = D.ligler.tr.kulupler[1];
const p = DN.dinamikHaftalik(kar, D); if (!p || !(moralAl(kar, d.H[5].o.id) < once)) throw new Error('lider ayrılığı etkisiz');
const r = DN.toplanti(kar, D, 'sakin', '2026-09-08', 0.2); if (!r?.metin || DN.toplanti(kar, D, 'ovgu', '2026-09-10', 0.2)) throw new Error('toplantı yanlış');
console.log('dinamik testi tamam ·', p.baslik, '·', r.metin);
