/* Zorluk (4.37): Rahat, 4.37 öncesinin rakip kondisyonunu birebir verir; Gerçekçi, ölçülen kuralın kendisidir; cevapsız kariyer sessizce zorlaşmaz. */
import assert from 'node:assert';
import { readFileSync } from 'node:fs';
import { dunyaUret } from '../src/core/dunya.js';
import * as SZ from '../src/core/sezon.js';
import * as ZR from '../src/core/zorluk.js';
import { milliIlerle } from '../src/core/milli.js';
import { rakipTaktik } from '../src/core/taktik.js';
import V from '../src/data/turetilmis.js';
/* 81d54d1'deki hesap, satır satır kopya: değiştirme */
function eskiRakipKond(sz, kid, zaman) {
  const g = Date.parse(String(zaman).slice(0, 10)); let son = 0;
  for (const m of sz?.maclar || []) if (m.s && (m.ev === kid || m.dep === kid)) { const t = Date.parse(String(m.zaman).slice(0, 10)); if (t < g && t > son) son = t; }
  return son ? Math.max(60, Math.min(100, 54 + 9 * Math.round((g - son) / 864e5))) : 100;
}
const gunEkle = (g, n) => new Date(Date.parse(g) + n * 864e5).toISOString().slice(0, 10);
function kos(zorluk) {
  const D = dunyaUret(41, V), ben = D.ligler.tr.kulupler[7], kar = { kulup: ben, gun: '2026-08-10', kond: {}, ...(zorluk ? { zorluk } : {}) }, S = { D, kariyer: kar }, iz = [], eski = [], gun = [];
  kar.sezon = SZ.serbestKur(D, 'tr', ben, 41); const M = [...kar.sezon.maclar].sort((a, b) => a.zaman < b.zaman ? -1 : 1), yab = Object.values(D.oyuncular).filter(o => o.kulup && o.kulup !== ben);
  for (let n = 0, i = 0; n < 130; n++) { kar.gun = gunEkle('2026-08-10', n); milliIlerle(S, kar.gun);
    for (; i < M.length && M[i].zaman.slice(0, 10) <= kar.gun; i++) { const m = M[i]; if (m.ev === ben || m.dep === ben) { const rak = m.ev === ben ? m.dep : m.ev;
      SZ.rakipHazirla(D, kar, rak, m.zaman); const T = rakipTaktik(D, rak), K = SZ.rakipIlk11(kar, rak, T.ilk11, m.zaman), bas = id => K?.[id] ?? D.oyuncular[id].kondisyon ?? 100;
      const e = eskiRakipKond(kar.sezon, rak, m.zaman); iz.push([...T.ilk11, ...T.yedek].map(bas)); eski.push([...T.ilk11.map(id => e < 100 ? e : D.oyuncular[id].kondisyon ?? 100), ...T.yedek.map(id => D.oyuncular[id].kondisyon ?? 100)]);
      const ort = SZ.rakipOrt(D, kar, rak, T.ilk11, m.zaman); assert.equal(ort, zorluk === 'gercekci' ? Math.round(iz.at(-1).slice(0, 11).reduce((a, b) => a + b, 0) / 11) : e, 'rapor maçla aynı şeyi söyler'); }
      m.s = [1, 0]; } gun.push(yab.reduce((t, o) => t + (o.kondisyon ?? 100), 0)); }
  return { iz, eski, gun, D, kar, ben };
}
const R = kos('rahat'), Y = kos(null), G = kos('gercekci'), ort = L => L.flat().reduce((a, b) => a + b, 0) / L.flat().length;
assert(R.iz.length >= 12); assert.deepEqual(R.iz, R.eski, 'Rahat: bütün maçlarda eski hesap, yedekler dahil'); assert.deepEqual([Y.iz, Y.gun], [R.iz, R.gun], 'cevapsız kariyer eski hesapla sürer');
assert(R.gun.at(-1) < G.gun.at(-1), 'Rahat: milli maç yorgunluğu eskisi gibi birikir'); assert(ort(G.iz) > ort(R.iz) + 1, `Gerçekçi'de rakip daha dinç ${ort(G.iz)} ${ort(R.iz)}`);
/* Gerçekçi = rakipKondYaz'ın kendisi: araya başka hesap girmez */
{ const { D, kar, ben } = G, rak = D.ligler.tr.kulupler[3], al = () => D.kulupler[rak].oyuncular.map(id => D.oyuncular[id].kondisyon), z = gunEkle(kar.gun, 1) + 'T19:00'; SZ.rakipKondYaz(D, kar, rak, z); const a = al(); for (const id of D.kulupler[rak].oyuncular) D.oyuncular[id].kondisyon = 1; SZ.rakipHazirla(D, kar, rak, z); assert.deepEqual(al(), a); assert.equal(SZ.rakipIlk11(kar, rak, D.kulupler[rak].oyuncular.slice(0, 11), z), null);
  /* seçim değişince: Gerçekçi'nin yazdığı değer Rahat'ta takılı kalmaz, bizim oyuncumuza dokunulmaz */
  const b = D.oyuncular[D.kulupler[ben].oyuncular[0]]; b.kondisyon = 71; D.oyuncular[D.kulupler[rak].oyuncular[0]].kondisyon = 67; assert(ZR.zorlukYaz(D, kar, 'rahat')); assert.equal(b.kondisyon, 71); assert(al().every(k => k === 100)); assert(!ZR.zorlukYaz(D, kar, 'rahat') && !ZR.zorlukYaz(D, kar, 'yok')); assert(ZR.zorlukYaz(D, kar, 'gercekci')); }
/* ilk cevap "Rahat" ise eski kaydın değerleri olduğu gibi kalır */
{ const { D, kar } = Y, k = Object.values(D.oyuncular).map(o => o.kondisyon); assert(ZR.zorlukSorulur(kar) && !ZR.zorlukSorulur(null)); ZR.zorlukYaz(D, kar, 'rahat'); assert.deepEqual(Object.values(D.oyuncular).map(o => o.kondisyon), k); assert(!ZR.zorlukSorulur(kar)); assert(!ZR.zorlukSorulur(JSON.parse(JSON.stringify(kar)))); }
/* seçim yalnız rakibin dinlenmesinde okunur: başka gizli katsayı yok */
{ const oku = f => readFileSync(new URL('../src/' + f, import.meta.url), 'utf8'); for (const f of ['mac/motor.js', 'core/dunya.js', 'core/kariyer.js', 'core/gunluk.js', 'core/ekonomi.js', 'core/finans.js', 'core/is.js', 'core/sd.js']) { let s; try { s = oku(f); } catch { continue; } assert(!/zorluk|gercekci\(/i.test(s), f); }
  const s = oku('main.js'); for (const x of ['SZ.rakipHazirla(D, S.kariyer, rakip.id, fikstur?.zaman)', 'SZ.rakipIlk11(S.kariyer, rakip.id, rakT.ilk11, fikstur?.zaman)', "zorluk: ZR.ZORLUK[UI.yeniZorluk] ? UI.yeniZorluk : 'gercekci'"]) assert(s.includes(x), x); assert(oku('ui/ekranlar.js').includes('SZ.rakipOrt(D, kar, rakip.id, rakT.ilk11, sm.zaman)')); }
console.log(`zorluk testi tamam · ${R.iz.length} maç · rakibin ortalama kondisyonu: Gerçekçi ${ort(G.iz).toFixed(1)}, Rahat ${ort(R.iz).toFixed(1)}`);
