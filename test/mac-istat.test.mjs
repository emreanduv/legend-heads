/* Maç istatistikleri: oyuncu toplamları takım sayılarına eşit, pencere ve anlatım iki dilde boşluk/undefined üretmiyor, rapor biçimi geri açılıyor */
import { motorKur } from '../src/mac/motor.js';
import { anlatimKur } from '../src/mac/anlatim.js';
import { istatPencere, istSikistir, istAc } from '../src/mac/macIstat.js';
import { raporKur } from '../src/core/sezon.js';
import { dunyaUret } from '../src/core/dunya.js';
import { ilk11 } from '../src/core/kadro.js';
import { rng } from '../src/core/rng.js';
const h = (k, m) => { if (!k) { console.log('HATA', m); process.exitCode = 1; } };
const D = dunyaUret(7, (await import('../src/data/turetilmis.js')).default), L = D.ligler.tr.kulupler, esc = x => String(x);
const yd = (k, xi) => D.kulupler[k].oyuncular.map(x => D.oyuncular[x]).filter(o => !xi.includes(o)).slice(0, 9);
let kp = 0, su = 0, bozuk = 0, cumle = new Set();
for (let i = 0; i < 6; i++) for (const dil of i % 2 ? ['en'] : ['tr']) {
  const a = L[i], b = L[i + 9], A = ilk11(D, a), B = ilk11(D, b), r = rng(900 + i);
  let AN = null; const M = motorKur({ xi: [A, B], takimlar: [{ xi: A, yedek: yd(a, A) }, { xi: B, yedek: yd(b, B) }], rnd: r, uzatmaFark: i === 5 ? 0 : null, olay: (m, t, k) => { if (t) AN?.olay(t, k); if (/undefined|NaN|null/.test(m)) { bozuk++; console.log(m); } } });
  M.adlar('AAA', 'BBB'); AN = anlatimKur({ M, adlar: ['AAA', 'BBB'], dil }); M.baslat(0);
  let n = 0; while (!M.bitti && n++ < 2e6) { M.adim(1 / 60); const c = AN.tik(1 / 60); if (c) { cumle.add(c); if (/undefined|NaN|null|false/.test(c)) { bozuk++; console.log(c); } } }
  const s = M.sonuc(), T = (k, t) => s.oyist.filter(x => x.t === t).reduce((q, x) => q + (x.ist[k] || 0), 0);
  for (const t of [0, 1]) for (const [k, v] of [['sut', s.sut], ['isa', s.isabet], ['pas', s.pas], ['ipas', s.isabetliPas], ['faul', s.faul], ['kilit', s.kilit], ['top', s.topKapma], ['ara', s.araya]]) h(T(k, t) === v[t], `maç ${i} takım ${t} ${k}: ${T(k, t)} ≠ ${v[t]}`);
  h(new Set(s.oyist.map(x => x.id)).size === s.oyist.length, 'oyuncu iki kez sayıldı'); h(s.oyist.filter(x => !x.cikti).length <= 22, 'sahada fazla oyuncu');
  for (const t of [0, 1]) h(s.sutlar.filter(x => x[0] === t && x[4] === 2).length <= s.goller.filter(g => g.t === t && !g.kk).length, `maç ${i}: şut listesinde fazla gol`);
  kp += s.kilit[0] + s.kilit[1]; su += s.sut[0] + s.sut[1];
  for (const b of s.bolge) h(Math.abs(b[0] + b[1] + b[2] - 100) <= 1, 'bölge toplamı');
  for (const sekme of ['genel', 'sut', 'oyuncu']) for (const takim of [0, 1]) { const x = istatPencere({ s, adlar: ['AAA', 'BBB'], renk: ['#a00', '#00a'], dil, esc, sekme, takim }); h(!/undefined|NaN|>null/.test(x), `pencere ${sekme} ${dil}`); }
  const R = raporKur(s), o = istAc(R.o[0]); h(R.o.length === istSikistir(s.oyist).length && o.ist.pas === (s.oyist.find(x => x.id === o.id).ist.pas || 0), 'rapor biçimi'); h(JSON.stringify(R).length < 5200, 'rapor büyük: ' + JSON.stringify(R).length);
}
/* maç başlamadan açılan pencere de boş sayıyla çalışır */
{ const A = ilk11(D, L[0]), B = ilk11(D, L[1]), M = motorKur({ xi: [A, B], rnd: rng(1) }); M.baslat(0); for (const sekme of ['genel', 'sut', 'oyuncu']) h(!/undefined|NaN/.test(istatPencere({ s: M.sonuc(), adlar: ['A', 'B'], renk: ['#a00', '#00a'], dil: 'tr', esc, sekme })), 'boş maç ' + sekme); }
/* VAR'ın iptal ettiği gol şut listesinde gol görünmez: iptal çıkana kadar çabuk maçlar */
{ let iptal = 0; for (let i = 0; i < 60 && !iptal; i++) { const A = ilk11(D, L[i % 9]), B = ilk11(D, L[9 + i % 8]), M = motorKur({ xi: [A, B], rnd: rng(4000 + i), olay: m => { if (/gol iptal|disallowed/.test(m)) iptal++; } }); M.adlar('A', 'B'); M.baslat(0); let n = 0; while (!M.bitti && n++ < 2e6) M.adim(1 / 60);
    if (iptal) { const s = M.sonuc(); for (const t of [0, 1]) h(s.sutlar.filter(x => x[0] === t && x[4] === 2).length <= s.goller.filter(g => g.t === t && !g.kk).length, 'iptal edilen gol şut listesinde'); h(s.sutlar.some(x => x[4] === 3), 'iptal işareti yok'); h(/VAR/.test(istatPencere({ s, adlar: ['A', 'B'], renk: ['#a00', '#00a'], dil: 'tr', esc, sekme: 'sut' })), 'iptal yazısı yok'); } } h(iptal, 'VAR iptali denenemedi'); }
/* kendi kalesine gol: golcü adı yok, cümle iki dilde de doğru */
for (const dil of ['tr', 'en']) for (const skor of [[1, 1], [1, 0], [3, 1], [1, 3]]) { const g = { t: 0, dk: 30, ad: dil === 'en' ? 'Own goal' : 'Kendi kalesine', kk: true }, M = { goller: [g], skor, sagaMi: () => true, clock: 1800, players: [], ball: { x: 50, y: 30 } }, AN = anlatimKur({ M, adlar: ['AAA', 'BBB'], dil }); AN.olay('gol', 0);
  let c = null; for (let i = 0; i < 40 && !c; i++) c = AN.tik(0.1); h(c && /BBB/.test(c) && !/Kendi kalesine açtı|kilidini/.test(c) && (dil === 'tr' || !/[ğışİ]|kendi/i.test(c)), `kendi kalesine ${dil}: ${c}`); }
console.log('kilit pas / şut', (kp / su).toFixed(2)); h(kp / su < 0.85 && kp / su > 0.35, 'kilit pas oranı');
h(!bozuk, 'bozuk cümle'); h(cumle.size > 80, 'anlatım çeşidi az: ' + cumle.size);
if (!process.exitCode) console.log('maç istatistiği tamam · farklı cümle', cumle.size);
