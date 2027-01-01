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
assert.equal(SZ.rakipKond(sz, 'z', '2026-10-04T19:00'), 100); assert.deepEqual([rk('2026-10-02T19:00'), rk('2026-10-04T19:00'), rk('2026-10-08T19:00')], [76, 94, 100]);
{ /* iki tarafta aynı kural, oyuncu oyuncu: eski kayıttaki 60'lık değer silinir; oynayan, giren, çıkan, oynamayan ve milli maçtan dönen ayrı */
  const o = Object.fromEntries(Array.from({ length: 23 }, (_, i) => ['o' + i, { kondisyon: 60 }])), W = { kulupler: { x: { oyuncular: Object.keys(o) } }, oyuncular: { ...o, biz: { kondisyon: 77 } } };
  const m = { ...sz.maclar[0], id: 'm1', rap: { n: Array.from({ length: 12 }, (_, i) => [0, 'o' + i, 6.5]).concat([[1, 'o20', 6.5]]), k: [], d: [[0, 'o5', 'o11', 60]] } }, kr = { gun: '2026-10-02', sezon: { maclar: [m, sz.maclar[1]], tur: 'serbest' } }, k = (...L) => L.map(i => W.oyuncular['o' + i].kondisyon), yaz = z => SZ.rakipKondYaz(W, kr, 'x', z);
  yaz('2026-10-02T19:00'); assert.deepEqual(k(0, 5, 11, 20), [76, 81, 92, 100]); yaz('2026-10-02T19:00'); assert.deepEqual(k(0, 5, 11, 20), [76, 81, 92, 100], 'iki kez çağrılınca değişmez');
  yaz('2026-10-08T19:00'); assert(Object.values(o).every(p => p.kondisyon === 100), 'bir hafta sonra ilk 11 de yedekler de tam'); o.o20.milliKond = ['2026-10-06', 60]; yaz('2026-10-08T19:00'); assert.deepEqual(k(0, 20), [100, 78], 'milli dönüşü'); yaz('2026-10-13T19:00'); assert.deepEqual(k(20), [100]);
  W.kulupler.x.ekip = { kondisyoner: 20 }; yaz('2026-10-03T19:00'); assert.equal(k(0)[0], 87, 'kondisyoner bizdeki kadar etkili'); yaz(undefined); assert.equal(k(0)[0], 100, 'hazırlık maçı'); delete m.rap; delete o.o20.milliKond; yaz('2026-10-02T19:00'); assert.deepEqual(k(0, 20), [77, 77], 'raporsuz eski maç'); assert.equal(W.oyuncular.biz.kondisyon, 77, 'bizim kadroya dokunmaz'); }
const xi = [0, 1].map(i => { const L = D.kulupler[D.ligler.tr.kulupler[i]].oyuncular.map(id => D.oyuncular[id]); return [L.find(o => o.mevki === 'KL'), ...L.filter(o => o.mevki !== 'KL').slice(0, 10)]; }), M = motorKur({ xi, takimlar: xi.map((x, t) => ({ xi: x, dizilis: '4-4-2', yedek: [], gorev: {}, zihniyet: 'dengeli', pres: 'orta', ...(t ? { kond: Object.fromEntries(x.map(o => [o.id, 81])) } : {}) })), rnd: rng(1) });
assert(M.players.filter(p => p.team === 1).every(p => p.kond === 0.81) && M.players.filter(p => p.team === 0).every(p => p.kond === 1));
/* 5) her ayar motora ulaşıyor: aynı tohumla maç nötrden farklı olmalı */
{ const oz = (ek, th = 9) => { const L = xi.map(x => x.map(o => ({ ...o }))); const m = motorKur({ xi: L, takimlar: L.map((x, t) => ({ xi: x, dizilis: '4-4-2', yedek: [], gorev: {}, zihniyet: 'dengeli', pres: 'orta', ...(t ? {} : ek) })), rnd: rng(th) }); m.adlar('A', 'B'); m.baslat(0); m.sonucaGit(); const s = m.sonuc(); return JSON.stringify([s.skor, s.sut, s.notlar, s.kond]); }, n0 = oz({}); assert.equal(oz({}), n0, 'aynı tohum aynı maç');
  const hep = k => ({ ozel: Object.fromEntries(xi[1].map(o => [o.id, { [k]: 1 }])) });
  for (const [ad, ek] of Object.entries({ hucum: { zihniyet: 'hucum' }, savunma: { zihniyet: 'savunma' }, yuksekPres: { pres: 'yuksek' }, hatOnde: { oyun: { hat: 1 } }, hatDerin: { oyun: { hat: -1 } }, genis: { oyun: { genis: 1 } }, dar: { oyun: { genis: -1 } }, mark: hep('mark'), bas: hep('bas'), sert: hep('sert') })) assert(oz(ek) !== n0 || [10, 11].some(t => oz(ek, t) !== oz({}, t)), 'ayar maça ulaşmıyor: ' + ad); }
/* 6) ekran bağları (tarayıcı istediği için kaynaktan) */
{ const M = fs.readFileSync(new URL('../src/main.js', import.meta.url), 'utf8'), C = fs.readFileSync(new URL('../src/ui/ceviri.js', import.meta.url), 'utf8'), E = fs.readFileSync(new URL('../src/mac/motor.js', import.meta.url), 'utf8');
  for (const [s, L] of [[M, ['zihniyet: t.zihniyet', 'pres: t.pres', 'oyun: oyunAl(t,', 'ozel: t.ozel || {}', 'SZ.rakipHazirla(D, S.kariyer, rakip.id, fikstur?.zaman)', 'HZ.hazKadro(D, S.kariyer).length < 11']], [C, ['const r = yuzdeEn(metinCevir(n.nodeValue']], [E, ['(alis(p.o).sut || 0) * 0.07']]]) for (const x of L) assert(s.includes(x), 'bağ koptu: ' + x);
  assert(M.trimStart().split('\n').find(l => l.startsWith('import')).includes('./ui/eski.js'), 'eski iOS karşılıkları ilk sırada yüklenmeli'); }
/* 7) eski iOS karşılıkları aslıyla aynı */
{ const A = Array.prototype, as = [A.at, A.findLastIndex, globalThis.structuredClone, String.prototype.at]; delete A.at; delete A.findLastIndex; delete globalThis.structuredClone; delete String.prototype.at; await import('../src/ui/eski.js'); const d = [3, 5, 5, 8];
  assert.deepEqual([d.at(-1), d.at(0), d.at(9), 'abc'.at(-1), d.findLastIndex(x => x === 5), d.findLastIndex(x => x === 1)], [8, 3, undefined, 'c', 2, -1]); const t = { a: [1, { b: null }] }, k = structuredClone(t); assert.deepEqual(k, t); assert(k.a !== t.a); assert(!Object.keys(A).length);
  [['at', A, 0], ['findLastIndex', A, 1], ['structuredClone', globalThis, 2], ['at', String.prototype, 3]].forEach(([n, o, i]) => Object.defineProperty(o, n, { value: as[i], writable: true, configurable: true })); }
console.log('denetim-1 tamam');
