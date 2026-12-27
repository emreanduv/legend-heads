/* Kiralıkta oynanan maç bizim sayılmaz; geri çağrılan aynı sezon yeniden gitmez; kaleci, kadro kuralı, para, çıkış listesi, forma no */
import assert from 'node:assert';
import { dunyaUret } from '../src/core/dunya.js';
import * as SZ from '../src/core/sezon.js';
import * as KR from '../src/core/kiralik.js';
import * as SU from '../src/core/sure.js';
import { camiaHazirla, vizyonDurum, camiaKar } from '../src/core/camia.js';
const D = dunyaUret(5, (await import('../src/data/turetilmis.js')).default), ben = D.ligler.tr.kulupler[2], ev = D.ligler.tr.kulupler[9], kar = { kulup: ben, taktik: {}, gun: '2026-08-10', cikis: [] }; const sz = kar.sezon = SZ.serbestKur(D, 'tr', ben, 5);
const K = D.kulupler[ben], E = D.kulupler[ev], git = o => { K.oyuncular = K.oyuncular.filter(x => x !== o.id); E.oyuncular.push(o.id); o.kulup = ev; o.kiralik = { sahip: ben, numara: o.no, donus: D.sezon + 1, t: kar.gun, b: sz.mac?.[o.id] || 0, g: 0 }; };
const O = K.oyuncular.map(id => D.oyuncular[id]), g = O.filter(o => o.mevki !== 'KL').slice(-6); for (const o of g) o.yas = 19;
const [a, b, c] = g, bizim = SZ.benimMaclar(sz).filter(m => !m.kupa).slice(0, 14);
/* iki maç bizde, sonra kiraya: orada 12 maç */ for (const m of bizim.slice(0, 2)) { m.s = [1, 0]; SU.macSay(sz, D, ben, [a.id, b.id]); } kar.gun = bizim[1].zaman.slice(0, 10) < bizim[2].zaman.slice(0, 10) ? bizim[2].zaman.slice(0, 10) : kar.gun;
const g0 = SU.gencMac(sz, D); assert.equal(g0, 4); git(a); for (const m of bizim.slice(2)) { m.s = [0, 0]; SU.macSay(sz, D, ev, [a.id]); SU.macSay(sz, D, ben, [b.id]); }
assert.equal(SU.gencMac(sz, D), 14, 'kiradaki sayıldı'); assert.equal(sz.mac[a.id], 14, 'sezon toplamı bozuldu');
D.pencere = { pencere: 'kis', rezerve: [] }; const para = [K.butce, E.butce], once = SU.gencMac(sz, D), nolar = new Set(K.oyuncular.map(id => D.oyuncular[id].no)); kar.cikis = [{ pid: a.id }, { pid: c.id }]; a.no = [...nolar][0];
assert(KR.geriCagir(D, kar, a.id)); assert.equal(SU.gencMac(sz, D), once + 2, 'kiradaki 12 maç yönetim hedefine yazıldı'); assert.deepEqual(SU.sure(sz, D, a.id), { n: 2, top: 2 }, 'kirada geçen maçlarımız süreden düşülmeli');
assert.deepEqual([K.butce, E.butce], para, 'para oynadı'); assert.deepEqual(kar.cikis, [{ pid: c.id }], 'çıkış listesi'); assert.equal(K.oyuncular.filter(id => D.oyuncular[id].no === a.no).length, 1, 'forma no'); assert.equal(a.geriCag, D.sezon);
/* yönetimin gördüğü sayı da aynı */ { const S = { D, kariyer: { ...kar, iliski: { guven: 55 } } }; camiaHazirla(D, K); const V = camiaKar(S) ? JSON.stringify(vizyonDurum(S)) : ''; sz.mac[a.id] += 500; assert.equal(camiaKar(S) ? JSON.stringify(vizyonDurum(S)) : '', V, 'vizyon toplam sayaca bakıyor'); sz.mac[a.id] -= 500; }
/* sonradan gelen: o yokken oynananlar süresini bozmaz */ const y = D.oyuncular[D.kulupler[D.ligler.tr.kulupler[12]].oyuncular[5]]; sz.mac[y.id] = 15; y.yas = 20; K.oyuncular.push(y.id); const n0 = SU.gencMac(sz, D); assert.equal(n0, once + 2, 'satın alınan gencin eski maçları sayıldı'); SU.gelenleriYaz(sz, D); assert.deepEqual(SU.sure(sz, D, y.id), { n: 0, top: 0 }); K.oyuncular.pop();
/* eski kayıt: defter bugünkü kadrodan kurulur */ delete sz.biz; assert.equal(SU.bizimMac(sz, D, b.id), 14); assert.equal(SU.bizimMac(sz, D, D.kulupler[ev].oyuncular[0]), 0);
/* kulübün tek kalecisi geri çağrılamaz */ const kl = O.find(o => o.mevki === 'KL'), kap = E.oyuncular.filter(id => D.oyuncular[id].mevki === 'KL'); git(kl); E.oyuncular = E.oyuncular.filter(id => !kap.includes(id)); assert(KR.geriDurumu(D, kar, kl.id).uyari && !KR.geriCagir(D, kar, kl.id)); E.oyuncular.push(...kap); assert(KR.geriDurumu(D, kar, kl.id).ok);
/* uyarı: kadro maliyeti ve kadro kuralı */ git(c); K.ffp = { ...(K.ffp || {}), limit: 1 }; let d = KR.geriDurumu(D, kar, c.id); assert(d.ok && /maliyet/.test(d.uyari)); delete K.ffp.limit; assert(!/maliyet/.test(KR.geriDurumu(D, kar, c.id).uyari));
{ const uy = c.uyruk, eski = K.oyuncular.map(id => [D.oyuncular[id], D.oyuncular[id].uyruk]); c.uyruk = 'BR'; const mf = c.muaf; c.muaf = false; for (const [o] of eski) o.uyruk = 'BR'; d = KR.geriDurumu(D, kar, c.id); assert(/kural/i.test(d.uyari), 'kadro kuralı uyarısı'); for (const [o, u] of eski) o.uyruk = u; c.uyruk = uy; c.muaf = mf; }
console.log('kiralık 2 tamam');
