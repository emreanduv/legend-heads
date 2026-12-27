/* Kiralık takibi: sayaç gittiği günden başlar, durum, rapor sıklığı, kışın geri çağırma, eski kayıt */
import assert from 'node:assert';
import { dunyaUret } from '../src/core/dunya.js';
import * as SZ from '../src/core/sezon.js';
import * as KR from '../src/core/kiralik.js';
import { rng } from '../src/core/rng.js';
const D = dunyaUret(5, (await import('../src/data/turetilmis.js')).default), ben = D.ligler.tr.kulupler[2], ev = D.ligler.tr.kulupler[9], kar = { kulup: ben, taktik: {}, gun: '2026-08-10', cikis: [] }; kar.sezon = SZ.serbestKur(D, 'tr', ben, 5);
const K = D.kulupler[ben], E = D.kulupler[ev], git = o => { K.oyuncular = K.oyuncular.filter(x => x !== o.id); E.oyuncular.push(o.id); o.kulup = ev; o.kiralik = { sahip: ben, numara: o.no, donus: D.sezon + 1 }; };
assert.deepEqual(KR.kiraliklar(D, kar), []); assert.equal(KR.kiralikPosta(D, kar, '2026-08-10'), null);
const [a, b, c] = K.oyuncular.map(id => D.oyuncular[id]).filter(o => o.mevki !== 'KL').slice(-3); [a, b].forEach(git); kar.sezon.mac = { [a.id]: 4 }; kar.sezon.gol[a.id] = 2;
let L = KR.kiraliklar(D, kar); assert.equal(L.length, 2); assert(L.every(x => x.m === 0 && x.g === 0 && x.durum === 'yeni'), 'gitmeden önceki maçlar sayıldı');
/* ev sahibi 10 maç oynar: a hepsinde, b birinde */ const M = kar.sezon.maclar.filter(m => m.ev === ev || m.dep === ev).slice(0, 10); assert.equal(M.length, 10); for (const m of M) m.s = [1, 0]; kar.sezon.mac[a.id] += 10; kar.sezon.mac[b.id] = 1; kar.sezon.gol[a.id] += 3;
L = KR.kiraliklar(D, kar); const A = L.find(x => x.o === a), B = L.find(x => x.o === b); assert.deepEqual([A.m, A.g, A.top, A.durum], [10, 3, 10, 'duzenli']); assert.deepEqual([B.m, B.durum], [1, 'yedek']);
/* rapor: ilk hafta sayaç kurulur, dört haftada bir gelir */ const gun = i => new Date(Date.UTC(2026, 9, 5) + i * 6048e5).toISOString().slice(0, 10), P = []; for (let i = 0; i < 13; i++) { const p = KR.kiralikPosta(D, kar, gun(i)); if (p) P.push([i, p]); } assert.deepEqual(P.map(x => x[0]), [4, 8, 12]); assert(P[0][1].metin.includes('10 maçın 10') && P[0][1].onem === 0);
/* geri çağırma yalnız kışın */ assert.equal(KR.geriCagir(D, kar, b.id), false); D.pencere = { pencere: 'yaz', rezerve: [] }; assert.equal(KR.geriCagir(D, kar, b.id), false); D.pencere = { pencere: 'kis', rezerve: [] };
const u = KR.kiralikPosta(D, kar, gun(13)); assert(u && u.onem === 2, 'kış uyarısı'); assert.equal(KR.kiralikPosta(D, kar, gun(14)), null, 'uyarı bir kez');
assert.equal(KR.geriCagir(D, kar, c.id), false, 'kirada olmayan'); assert(KR.geriCagir(D, kar, b.id)); assert(!b.kiralik && b.kulup === ben && K.oyuncular.filter(x => x === b.id).length === 1 && !E.oyuncular.includes(b.id) && D.pencere.rezerve.includes(b.id)); assert.equal(K.oyuncular.filter(id => D.oyuncular[id].no === b.no).length, 1, 'forma numarası'); assert.equal(KR.geriCagir(D, kar, b.id), false);
/* yurt dışı ve dolu kadro */ E.oyuncular = E.oyuncular.filter(x => x !== a.id); a.kulup = null; assert.equal(KR.kiraliklar(D, kar)[0].durum, 'yurtdisi'); assert(KR.geriDurumu(D, kar, a.id).neden && !KR.geriCagir(D, kar, a.id)); a.kulup = ev; E.oyuncular.push(a.id); const yed = [...K.oyuncular]; while (K.oyuncular.length < 30) K.oyuncular.push(D.kulupler[D.ligler.tr.kulupler[12]].oyuncular[K.oyuncular.length % 20]); assert(!KR.geriCagir(D, kar, a.id)); K.oyuncular = yed; assert(KR.geriCagir(D, kar, a.id));
kar.sezon.tur = 'challenge'; assert.deepEqual(KR.kiraliklar(D, kar), []); console.log('kiralık takibi tamam ·', P[0][1].metin.split('\n')[0], '|', u.baslik);
