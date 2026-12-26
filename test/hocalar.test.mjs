/* Rakip hocalar: hep aynı hoca, geçerli taktik, durumdan çıkan söz, tek cevap; bir sezonda makul sayıda değişiklik */
import { dunyaUret } from '../src/core/dunya.js';
import * as SZ from '../src/core/sezon.js';
import { rng } from '../src/core/rng.js';
import * as H from '../src/core/hocalar.js';
import { DILK } from '../src/core/metin.js';
const K = (await import('../src/data/turetilmis.js')).default, say = {}, sozler = new Set(); let degisim = 0, sezon = 0;
const iste = (k, m) => { if (!k) throw new Error(m); };
for (const [lig, sira] of [['tr', 8], ['tr', 3], ['en', 6], ['de', 5]]) {
  const D = dunyaUret(11 + sezon, K), ben = D.ligler[lig].kulupler[sira], kar = { kulup: ben, moral: {}, iliski: { taraftar: 50, guven: 50 } }, sz = kar.sezon = SZ.serbestKur(D, lig, ben, 99 + sezon); sezon++;
  for (const id of D.ligler[lig].kulupler) { const a = H.hocaAl(D, kar, id), b = H.hocaAl(D, kar, id); if (id === ben) { iste(a === null, 'kendi hocan sensin'); continue; }
    iste(JSON.stringify(a) === JSON.stringify(b) && a.ad.length > 4, 'hoca sabit değil'); say[a.anlayis] = (say[a.anlayis] || 0) + 1;
    const t = H.hocaTaktik(D, kar, id, { dizilis: '4-4-2', zihniyet: 'dengeli', pres: 'orta' }); iste(['savunma', 'dengeli', 'hucum'].includes(t.zihniyet) && ['dusuk', 'orta', 'yuksek'].includes(t.pres) && t.dizilis === '4-4-2', 'taktik bozuk'); }
  const L = sz.maclar.filter(m => !m.kupa).sort((a, b) => a.zaman.localeCompare(b.zaman)), r = rng(7); let hafta = L[0].zaman.slice(0, 10), haber = 0;
  for (const m of L) {
    while (Date.parse(m.zaman.slice(0, 10)) - Date.parse(hafta) >= 7 * 864e5) { hafta = new Date(Date.parse(hafta) + 7 * 864e5).toISOString().slice(0, 10); const x = H.hocalarHaftalik(D, kar, hafta); iste(x.length <= 1, 'haftada birden çok'); for (const h of x) { haber++; iste(!/undefined|NaN/.test(h.baslik + h.metin), h.metin); if (haber === 1) console.log(h.baslik, '|', h.metin); } }
    if (m.ev === ben || m.dep === ben) { const s = H.hocaSozu(D, kar, m); iste(s && s === H.hocaSozu(D, kar, m), 'söz sabit değil'); sozler.add(s); DILK.en = true; const e = H.hocaSozu(D, kar, m); DILK.en = false; iste(e && e !== s, 'İngilizcesi yok: ' + s);
      const id = m.ev === ben ? m.dep : m.ev, once = H.hocaAl(D, kar, id).ara, c = H.hocaCevap(D, kar, m, 'igne'); iste(c && c.soz === s, 'cevap sözü değiştirdi'); iste(H.hocaAl(D, kar, id).ara <= once && H.hocaCevap(D, kar, m, 'saygi') === null, 'iki kez cevap'); }
    m.s = SZ.hizliSkor(D, m.ev, m.dep, r);
  }
  degisim += haber; iste(haber <= Math.round(D.ligler[lig].kulupler.length * 0.25), 'sezon sınırı aşıldı: ' + haber); iste(haber <= L.length && haber <= 8, 'çok hoca değişti: ' + haber); JSON.stringify(kar.hocalar);
}
/* hoca ülkesinin yerlisi: ikinci küme ve küme değiştirme adı değiştirmez; hiçbir hoca yasaklı ada denk gelmez */
{ const { altLigKur } = await import('../src/core/altlig.js'), { HOCA_YASAK, DIL } = await import('../src/data/names/havuz.js'), { hash } = await import('../src/core/rng.js'), D = dunyaUret(5, K); altLigKur(D); let n = 0;
  for (const k of Object.values(D.kulupler)) for (const s of [0, 1, 2]) { const h = H.hocaAl(D, { hocalar: { [k.id]: { n: s } } }, k.id); n++; iste(!HOCA_YASAK.has(hash(h.ad)), 'tanınmış kişi adı: ' + k.id); if (!k.lig.startsWith('tr')) iste(!(DIL.tr.ad.includes(h.ad.split(' ')[0]) && DIL.tr.soyad.includes(h.soyad)), 'yabancı kulüpte Türk hoca: ' + k.id); }
  { const g = {}; for (const k of Object.values(D.kulupler)) { const x = k.lig + H.hocaAl(D, {}, k.id).ad; iste(!g[x], 'aynı ligde iki hoca aynı adı taşıyor: ' + k.id + ' ' + g[x]); g[x] = k.id; } }
  const id = D.ligler.en.kulupler[3], a = H.hocaAl(D, {}, id).ad; D.kulupler[id].lig = 'en2'; iste(H.hocaAl(D, {}, id).ad === a, 'küme düşünce hocanın adı değişti');
  D.kulupler.x = { id: 'x', lig: 'yd', ulke: 'HU', ad: 'X' }; iste(H.hocaAl(D, {}, 'x').ad, 'yabancı kupa kulübü'); console.log(n, 'hoca adı tarandı'); }
iste(sozler.size >= 8, 'sözler tekdüze'); console.log('hocalar tamam ·', sezon, 'sezonda', degisim, 'değişiklik ·', sozler.size, 'farklı söz ·', JSON.stringify(say));
{ /* cevap iki dilde saklanır: dil değişince ekrandaki yazı da değişir */
  const { DILK } = await import('../src/core/metin.js'), kar = { hocaCevap: { mac: 'x', tur: 'sus', metin: { tr: 'bir', en: 'one' }, soz: 'eski' } }, e = DILK.en;
  DILK.en = false; if (H.cevapVerildi(kar, { id: 'x' }).metin !== 'bir') throw new Error('hoca cevabı TR'); DILK.en = true; const c = H.cevapVerildi(kar, { id: 'x' }); if (c.metin !== 'one' || c.soz !== 'eski') throw new Error('hoca cevabı EN'); DILK.en = e;
}
