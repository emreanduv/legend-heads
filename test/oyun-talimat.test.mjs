/* Takım talimatları ve rakibe özel talimat: sıfırken motor değişmez, seçilince ölçülen etki beklenen yöndedir */
import assert from 'node:assert';
import { dunyaUret } from '../src/core/dunya.js';
import { ilk11 } from '../src/core/kadro.js';
import { motorKur } from '../src/mac/motor.js';
import { rng } from '../src/core/rng.js';
import { OYUN, OZEL, oyunAyarla, ozelAyarla, oyunOner, oyunAl } from '../src/core/taktik.js';
import { ANLAYIS } from '../src/core/hocalar.js';
import { talimatHtml, talimatVer } from '../src/mac/talimatPencere.js';
const D = dunyaUret(7, (await import('../src/data/turetilmis.js')).default), L = D.ligler.tr.kulupler;
const kur = (i, ben = {}, rak = {}) => { const xi = [ilk11(D, L[i % 9]), ilk11(D, L[9 + i % 8])], tk = xi.map((x, t) => ({ xi: x, dizilis: '4-4-2', yedek: [], gorev: {}, zihniyet: 'dengeli', pres: 'orta', ...(t ? rak : typeof ben === 'function' ? ben(xi[1]) : ben) }));
  const M = motorKur({ xi, takimlar: tk, rnd: rng(500 + i) }); M.adlar('A', 'B'); M.baslat(0); return M; };
const n = +(process.argv[2] || 14);
const olc = ben => { const q = { top: 0, pas: 0, kond: 0, ofs: 0, faul: 0, hat: 0 }; for (let i = 0; i < n; i++) { const M = kur(i, ben); let k = 0; M.sonucaGit(); const I = M.istat; q.top += I.top[0] / (I.top[0] + I.top[1]); q.pas += I.pas[0]; q.ofs += I.ofsayt[1]; q.faul += I.faul[0]; q.kond += M.players.filter(p => p.team === 0).reduce((a, p) => a + p.kond, 0) / 11; } for (const k in q) q[k] /= n; return q; };
// sıfır talimat = talimatsız
{ const oz = M => { M.sonucaGit(); const s = M.sonuc(); return JSON.stringify([s.skor, s.sut, s.pas, s.kond, s.notlar]); }; assert.equal(oz(kur(1)), oz(kur(1, { oyun: { tempo: 0, genis: 0, hat: 0, pas: 0 }, ozel: {} })), 'sıfır talimat maçı değiştirdi'); }
const kisa = olc({ oyun: { pas: -1 } }), dogru = olc({ oyun: { pas: 1 } }), sakin = olc({ oyun: { tempo: -1 } }), hizli = olc({ oyun: { tempo: 1 } });
console.log({ kisa: kisa.pas.toFixed(1), dogru: dogru.pas.toFixed(1), sakin: sakin.kond.toFixed(3), hizli: hizli.kond.toFixed(3) });
assert.ok(kisa.pas > dogru.pas, 'kısa pas daha çok pas getirmeli');
assert.ok(sakin.kond > hizli.kond + 0.02, 'yüksek tempo daha çok yormalı');
// ayar işlevleri
let T = oyunAyarla({ zihniyet: 'dengeli' }, 'tempo', 1); assert.equal(T.oyun.tempo, 1); T = oyunAyarla(T, 'tempo', 0); assert.deepEqual(T.oyun, {});
{ assert.deepEqual([oyunOner(0), oyunAl({}, 9), oyunAl({ oyun: {} }, 9)], [{}, { pas: 1, tempo: -1 }, {}], 'Otomatik'); const a = oyunAyarla({ oyun: null }, 'hat', 1, oyunOner(-9)); assert.deepEqual(a.oyun, { pas: -1, genis: 1, hat: 1 }, 'elle ayara geçiş'); assert.equal(oyunAyarla(a, 'oto', 0).oyun, null); }
T = ozelAyarla(T, 'x', 'mark'); assert.deepEqual(T.ozel, { x: { mark: 1 } }); T = ozelAyarla(T, 'x', 'mark'); assert.deepEqual(T.ozel, {});
for (const [k, , , s, se, a, ae] of OYUN) assert.ok(s.length === 3 && se.length === 3 && a.length === 3 && ae.length === 3, k);
for (const a of Object.values(ANLAYIS)) for (const [k, v] of Object.entries(a.oyun || {})) assert.ok(OYUN.some(o => o[0] === k) && Math.abs(v) === 1, 'hoca talimatı ' + k);
// maç içi pencere: her düğme geçerli bir değişiklik yapar, kendi oyuncumuz listede yok
{ const M = kur(2); for (const en of [false, true]) { const h = talimatHtml({ M, t: 0, en, esc: x => x }), V = [...h.matchAll(/data-v="([^"]+)"/g)].map(m => m[1]); assert.equal(V.length, 6 + OYUN.length * 3 + 10 * OZEL.length); assert.ok(!/undefined|null/.test(h)); }
  const r = M.players.find(p => p.team === 1 && !p.gk).o.id; talimatVer(M.T[0], 'oyun:hat:1'); talimatVer(M.T[0], `ozel:${r}:bas`); talimatVer(M.T[0], 'pres:yuksek'); assert.deepEqual([M.T[0].oyun, M.T[0].ozel, M.T[0].pres], [{ hat: 1 }, { [r]: { bas: 1 } }, 'yuksek']); assert.equal(talimatVer(M.T[0], 'pres:yuksek'), false); M.sonucaGit(); assert.ok(M.bitti); }
console.log('takım talimatı testi tamam');
