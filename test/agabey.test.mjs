/* Ağabeylik: çift kurma kuralları, iyi ve kötü örnek, süre, anlaşamama, Otomatik, kulüp değişince sıfırlanma */
import assert from 'node:assert';
import { dunyaUret } from '../src/core/dunya.js';
import * as SZ from '../src/core/sezon.js';
import * as AG from '../src/core/agabey.js';
import { iliskiHazirla } from '../src/core/iliski.js';
import { DILK } from '../src/core/metin.js';
const D = dunyaUret(3, (await import('../src/data/turetilmis.js')).default), ben = D.ligler.tr.kulupler[4], kar = { kulup: ben, taktik: {} };
kar.sezon = SZ.serbestKur(D, 'tr', ben, 5); kar.sezon.tur = 'serbest'; iliskiHazirla(kar, D);
const gun = n => new Date(Date.UTC(2026, 7, 3) + n * 7 * 864e5).toISOString().slice(0, 10), O = id => D.oyuncular[id];
let A = AG.agabeyAl(kar); assert.equal(A.oto, true, 'varsayılan Otomatik'); A.oto = false;
let Y = AG.adaylar(kar, D); assert(Y.buyuk.length && Y.genc.length, 'aday yok');
assert(Y.buyuk.every(x => x.o.yas >= 27) && Y.genc.every(o => o.yas <= 21), 'yaş sınırı');
const b = Y.buyuk[0].o, g = Y.genc[0]; b.uyruk = g.uyruk; g.mevki = b.mevki = 'MOS';
b.kisilik = { pro: 19, hir: 15, sad: 12, bsk: 16, ozg: 12 }; g.kisilik = { pro: 9, hir: 13, sad: 11, bsk: 10, ozg: 11 }; g.pa = 190; b.oz.krr = 18; g.oz.krr = 8;
assert.equal(AG.eslestir(kar, D, g.id, b.id), false, 'genç ağabey olamaz'); assert(AG.eslestir(kar, D, b.id, g.id)); assert.equal(AG.eslestir(kar, D, b.id, g.id), false, 'aynı çift iki kez');
let P = [], top = Object.values(g.oz).reduce((x, y) => x + y, 0); for (let i = 1; i <= AG.SURE; i++) { P.push(...AG.agabeyHaftalik(D, kar, gun(i))); assert.equal(AG.agabeyHaftalik(D, kar, gun(i)).length, 0, 'aynı hafta iki kez'); }
assert.equal(kar.agabey.L.length, 0, 'süre bitince ayrılır'); assert.equal(P.length, 1); assert(g.kisilik.pro > 9 && g.kisilik.pro <= 13, 'iyi örnek: ' + g.kisilik.pro); assert.equal(Object.values(g.oz).reduce((x, y) => x + y, 0), top + 1, 'zihinsel özellik +1');
b.kisilik.pro = 2; b.kisilik.bsk = 3; const pro = g.kisilik.pro; assert.equal(AG.gorusu(D, { o: b, seviye: 'lider' }, g)[0], 'kotu'); assert(AG.eslestir(kar, D, b.id, g.id)); for (let i = 20; i < 36; i++) AG.agabeyHaftalik(D, kar, gun(i)); assert(g.kisilik.pro < pro, 'kötü örnek bozar');
kar.agabey.oto = true; AG.otomatikEsle(kar, D); assert(kar.agabey.L.length <= AG.EN_COK); for (const c of kar.agabey.L) assert(AG.katki(O(c.b), O(c.g)) >= 1, 'Otomatik kötü örnek seçti');
const kul = kar.agabey.L.flatMap(c => [c.b, c.g]); assert.equal(new Set(kul).size, kul.length, 'bir oyuncu iki çiftte');
if (kar.agabey.L[0]) { const c = kar.agabey.L[0]; kar.agabey.oto = false; O(c.b).kulup = 'baska'; AG.agabeyHaftalik(D, kar, gun(40)); assert(!kar.agabey.L.some(x => x.g === c.g), 'ayrılan oyuncunun çifti kaldı'); O(c.b).kulup = ben; }
let kop = 0, dnm = 0; for (let i = 0; i < 60; i++) { kar.agabey = null; Y = AG.adaylar(kar, D); const x = Y.buyuk[i % Y.buyuk.length], y = Y.genc[i % Y.genc.length]; kar.agabey.oto = false; if (!AG.eslestir(kar, D, x.o.id, y.id)) continue; dnm++; for (let h = 1; h <= 3; h++) AG.agabeyHaftalik(D, kar, gun(50 + i * 4 + h)); if (!kar.agabey.L.length) kop++; }
assert(kop > 0 && kop < dnm * 0.45, `anlaşamama oranı ${kop}/${dnm}`);
DILK.en = true; assert(!/[ğışİ]/.test(P.length ? AG.gorusu(D, Y.buyuk[0], Y.genc[0])[1] : ''), 'İngilizce'); DILK.en = false;
kar.agabey.oto = false; kar.kulup = D.ligler.tr.kulupler[5]; assert.equal(AG.agabeyAl(kar).L.length, 0); assert.equal(kar.agabey.oto, false, 'tercih yeni kulüpte sürer');
console.log(`ağabeylik tamam · anlaşamayan ${kop}/${dnm}`);
