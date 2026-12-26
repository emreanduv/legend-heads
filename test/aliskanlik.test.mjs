/* Alışkanlıklar: kararlı, dağılımı makul, öğretme ve bıraktırma, çelişki yok, motora geçiyor */
import assert from 'node:assert';
import { dunyaUret } from '../src/core/dunya.js';
import * as AL from '../src/core/aliskanlik.js';
import { motorKur } from '../src/mac/motor.js';
import { ilk11 } from '../src/core/kadro.js';
import { rng } from '../src/core/rng.js';
const D = dunyaUret(3, (await import('../src/data/turetilmis.js')).default), O = Object.values(D.oyuncular), say = {}; let var_ = 0, saha = 0;
for (const o of O) { const L = AL.alisAl(o); assert.deepEqual(L, AL.alisAl(o)); assert(L.length <= 2 && (o.mevki !== 'KL' || !L.length)); assert(!(L.includes('arapas') && L.includes('basit')) && !(L.includes('kosar') && L.includes('geride')) && !(L.includes('uzaksut') && L.includes('pasci'))); if (o.mevki !== 'KL') { saha++; if (L.length) var_++; } for (const k of L) say[k] = (say[k] || 0) + 1; }
assert(var_ / saha > 0.3 && var_ / saha < 0.9, 'oran ' + var_ / saha); for (const k in AL.ALIS) assert(say[k] > 20, 'görülmeyen alışkanlık: ' + k);
const o = O.find(o => o.mevki !== 'KL' && o.yas <= 21 && AL.alisAl(o).length === 1 && AL.ogretilebilir(o).length), k = AL.ogretilebilir(o)[0], ilk = AL.alisAl(o)[0];
assert.equal(AL.alisOgret(o, 'yok'), false); assert(AL.alisOgret(o, k)); let h = 0, r; while (!(r = AL.alisHaftalik(o)) && h < 40) h++;
assert(r?.k === k && h >= 6 && h <= 20, 'öğrenme süresi ' + h); assert(AL.alisAl(o).includes(k) && AL.alisAl(o).includes(ilk) && !o.alo);
assert(AL.alisOgret(o, '-' + ilk)); while (!(r = AL.alisHaftalik(o))); assert(r.sil && !AL.alisAl(o).includes(ilk)); AL.alisOgret(o, null); assert(!o.alo);
const y = JSON.parse(JSON.stringify(o)); assert.deepEqual(AL.alisAl(y), AL.alisAl(o), 'kayıttan sonra aynı');
/* motor: herkes uzaktan şut denerse daha çok şut çekilir */
const L = D.ligler.tr.kulupler, sut = al => { let n = 0; for (let i = 0; i < 8; i++) { const xi = [ilk11(D, L[i]), ilk11(D, L[i + 8])].map(x => x.map(id => { const p = typeof id === 'string' ? D.oyuncular[id] : id; return { ...p, al: p.mevki === 'KL' ? [] : al }; })); const M = motorKur({ xi, takimlar: [0, 1].map(t => ({ xi: xi[t], dizilis: '4-4-2', yedek: [], gorev: {}, zihniyet: 'dengeli', pres: 'orta' })), rnd: rng(40 + i) }); M.adlar('A', 'B'); M.baslat(0); M.sonucaGit(); n += M.istat.sut[0] + M.istat.sut[1]; } return n; };
const a = sut(['uzaksut']), b = sut(['pasci']); assert(a > b * 1.1, `şut ${a} / ${b}`);
console.log('alışkanlıklar tamam ·', Math.round(var_ / saha * 100) + '%', JSON.stringify(say), `· şut ${a}/${b}`);
