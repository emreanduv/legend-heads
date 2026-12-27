/* 27 Ara denetiminin bulduğu açıklar: eski iOS'ta açılmayan düzenli ifade, sakatla hazırlık maçı, sonucun iki kez işlenmesi, rakip kondisyonu */
import assert from 'node:assert';
import fs from 'node:fs';
import path from 'node:path';
import { dunyaUret } from '../src/core/dunya.js';
import * as SZ from '../src/core/sezon.js';
import * as HZ from '../src/core/hazirlik.js';
import * as AG from '../src/core/agabey.js';
import { takvimHazirla, gunGec } from '../src/core/gunluk.js';
import { gunEkle } from '../src/core/takvim.js';
import { motorKur } from '../src/mac/motor.js';
import { rng } from '../src/core/rng.js';
/* 1) geriye bakışlı düzenli ifade hiçbir kaynakta yok (iOS 16.4 öncesi betiği hiç yüklemez) */
const gez = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? gez(path.join(d, e.name)) : e.name.endsWith('.js') ? [path.join(d, e.name)] : []);
for (const f of gez(new URL('../src', import.meta.url).pathname)) { const s = fs.readFileSync(f, 'utf8').replace(/\/\*[\s\S]*?\*\//g, ''); assert(!/\(\?<[=!]/.test(s), 'geriye bakış: ' + f); }
const yz = fs.readFileSync(new URL('../src/ui/ceviri.js', import.meta.url), 'utf8').match(/export const yuzdeEn = (.*);/)[1], yuzdeEn = eval(yz);
for (const [a, b] of [['%50', '50%'], ['top %50 %60', 'top 50% 60%'], ['%10-20 arası', '10-20% arası'], ['%12,5', '12,5%'], ['50%', '50%'], ['(%7)', '(7%)'], ['boş', 'boş'], ['5%10', '5%10'], ['%%5', '%%5']]) assert.equal(yuzdeEn(a), b, a);
/* 2) hazırlık maçı */
const D = dunyaUret(3, (await import('../src/data/turetilmis.js')).default), ben = D.ligler.tr.kulupler[4], kar = { kulup: ben, taktik: {} }, S = { D, kariyer: kar }, O = D.kulupler[ben].oyuncular.map(id => D.oyuncular[id]);
kar.sezon = SZ.serbestKur(D, 'tr', ben, 5); takvimHazirla(S, { yeniKariyer: true }); const ilk = SZ.siradaki(kar.sezon).zaman.slice(0, 10); kar.gun = gunEkle(ilk, -44); const H = HZ.hazirlikAl(S), m = H.L[0];
const sk = O.slice(0, 5); for (const o of sk) o.sakat = { tur: 'Kas', bas: kar.gun, bitis: '2030-01-01', gun: 999 }; HZ.hazYardimci(S, m); assert(sk.every(o => !H.n[o.id]), 'sakat oyuncu hazırlık maçında oynadı'); assert(m.s);
const n0 = JSON.stringify(H.n), s0 = JSON.stringify(m.s); HZ.hazIsle(S, m, [9, 0], O.map(o => o.id)); assert.equal(JSON.stringify(H.n), n0, 'sonuç iki kez işlendi'); assert.equal(JSON.stringify(m.s), s0);
const y = H.L[1]; for (const o of O.slice(0, O.length - 8)) o.sakat = { tur: 'Kas', bas: kar.gun, bitis: '2030-01-01', gun: 999 }; let P = [], d = 0; while (kar.gun <= y.gun && d++ < 40) P.push(...gunGec(S)); assert(P.some(p => p.anahtar === `haz-iptal-${y.id}`), 'iptal haberi yok'); assert(!H.L.includes(y)); for (const o of O) delete o.sakat;
/* 3) ağabeylik oyuncuyu tavanın üstüne çıkarmaz */
{ const k2 = { kulup: ben, taktik: {}, sezon: kar.sezon, gun: ilk, moral: {}, iliski: kar.iliski }, Y = AG.adaylar(k2, D), b = Y.buyuk[0].o, g = Y.genc[0]; b.uyruk = g.uyruk; b.kisilik = { pro: 20, hir: 20, sad: 15, bsk: 20, ozg: 20 }; for (const k in b.oz) b.oz[k] = 20; const kb = ['krr', 'poz', 'ons', 'sgk', 'cal']; for (const k of kb) if (k in g.oz) g.oz[k] = 20; g.pa = g.ca; AG.agabeyAl(k2).oto = false; const ca = g.ca; if (AG.eslestir(k2, D, b.id, g.id)) for (let i = 1; i <= AG.SURE; i++) AG.agabeyHaftalik(D, k2, gunEkle(ilk, i * 7)); assert(Object.values(g.oz).every(v => v <= 20)); assert(g.ca <= ca + 2, `tavan aşıldı ${ca} → ${g.ca}`); }
/* 4) rakip de yorulur */
const sz = { maclar: [{ ev: 'x', dep: 'y', s: [1, 0], zaman: '2026-10-01T19:00' }, { ev: 'z', dep: 'x', s: null, zaman: '2026-10-04T19:00' }] }, rk = z => SZ.rakipKond(sz, 'x', z);
assert.equal(SZ.rakipKond(sz, 'z', '2026-10-04T19:00'), 100); assert.deepEqual([rk('2026-10-03T19:00'), rk('2026-10-04T19:00'), rk('2026-10-08T19:00')], [72, 81, 100]);
const xi = [0, 1].map(i => { const L = D.kulupler[D.ligler.tr.kulupler[i]].oyuncular.map(id => D.oyuncular[id]); return [L.find(o => o.mevki === 'KL'), ...L.filter(o => o.mevki !== 'KL').slice(0, 10)]; }), M = motorKur({ xi, takimlar: xi.map((x, t) => ({ xi: x, dizilis: '4-4-2', yedek: [], gorev: {}, zihniyet: 'dengeli', pres: 'orta', ...(t ? { kond: Object.fromEntries(x.map(o => [o.id, 81])) } : {}) })), rnd: rng(1) });
assert(M.players.filter(p => p.team === 1).every(p => p.kond === 0.81) && M.players.filter(p => p.team === 0).every(p => p.kond === 1));
console.log('denetim-1 tamam');
