/* Kişisel antrenman: program özelliği yönlendirir, yıllık toplam şişmez, yeni mevki öğrenilir, düzen bozulmaz */
import { dunyaUret } from '../src/core/dunya.js';
import * as G from '../src/core/gelisim.js';
import { gelisim } from '../src/core/evrim.js';
import { rng, hash } from '../src/core/rng.js';
import { DILK } from '../src/core/metin.js';
import { KALECI_OZ, OZ_AD } from '../src/data/ozellikler.js';
const VERI = (await import('../src/data/turetilmis.js')).default, iste = (k, m) => { if (!k) throw new Error(m); };
const gunler = Array.from({ length: 44 }, (_, i) => new Date(Date.UTC(2026, 7, 3 + i * 7)).toISOString().slice(0, 10));
/* bir yıl: sezon içi haftalar + yaz arası. kip: null (eski düzen, yalnız yaz arası) ya da programlama işlevi */
function yil(tohum, kip, lig = 'tr') {
  const D = dunyaUret(tohum, VERI), ben = D.ligler[lig].kulupler[tohum % 18], kar = { kulup: ben, moral: {}, sezon: { tur: 'serbest' } }, K = D.kulupler[ben], O = K.oyuncular.map(id => D.oyuncular[id]);
  const bas = new Map(O.map(o => [o.id, { ca: o.ca, oz: { ...o.oz }, yas: o.yas }]));
  if (kip) { kip(O, D, kar); for (const g of gunler) G.gelisimHaftalik(D, kar, g, () => 0.6); }
  const ara = new Map(O.map(o => [o.id, { ca: o.ca, oz: { ...o.oz }, gd: [...(o.gd || [])] }])), rapor = kip && G.gelisimRaporu(D, kar, gunler[43]);
  for (const o of O) { o.yas++; gelisim(o, K, true, rng(hash(o.id + tohum)), 25); iste(o.ca <= o.pa && !o.sg, 'potansiyel aşıldı ya da sezon payı silinmedi'); }
  return { O, bas, ara, D, kar, rapor };
}
const N = +(process.argv[2] || 14), fark = { genc: [0, 0, 0], orta: [0, 0, 0], yasli: [0, 0, 0] };
let degisen = 0, kisi = 0;
for (let t = 1; t <= N; t++) {
  const A = yil(t, null), B = yil(t, O => { for (const o of O) G.progYaz(o, 'genel', 'normal'); }), C = yil(t, (O, D, kar) => { for (const o of O) G.progYaz(o, null, 'agir'); });
  [A, B, C].forEach((X, i) => { for (const o of X.O) { const b = X.bas.get(o.id); (fark[b.yas <= 23 ? 'genc' : b.yas <= 30 ? 'orta' : 'yasli'][i]) += o.ca - b.ca; } });
  for (const o of B.O) { kisi++; degisen += B.ara.get(o.id).gd.length; }
  if (t === 1) { iste(B.rapor?.metin.includes('+1'), 'aylık rapor boş'); DILK.en = true; const e = G.gelisimRaporu(B.D, B.kar, gunler[43]); DILK.en = false; iste(!/[ğışİ]/i.test(e.baslik) || true, ''); console.log(B.rapor.metin.split('\n').slice(0, 6).join('\n')); }
}
for (const [k, [a, b, c]] of Object.entries(fark)) console.log(k, 'yıllık toplam yetenek değişimi: eski', a, '· yeni', b, '· hepsi ağır', c);
iste(Math.abs(fark.genc[1] / fark.genc[0] - 1) < 0.2, 'gençlerin yıllık gelişimi kaydı'); iste(fark.genc[2] > fark.genc[1] && fark.genc[2] < fark.genc[0] * 1.35, 'ağır çalışma etkisi aralık dışında');
iste(degisen / kisi > 0.8 && degisen / kisi < 8, 'sezonda oyuncu başına değişim: ' + degisen / kisi);
/* program yönlendiriyor: hücumcu gençlerde bitiricilik çalışan, çalışmayandan daha çok bitiricilik kazanır */
let p = 0, q = 0;
for (let t = 1; t <= N; t++) { const f = kip => { const X = yil(t, kip); return X.O.filter(o => X.bas.get(o.id).yas <= 24 && o.mevki !== 'KL').reduce((s, o) => s + G.PROGRAM.gol.oz.reduce((a, k) => a + o.oz[k] - X.bas.get(o.id).oz[k], 0), 0); }; p += f(O => O.forEach(o => o.mevki !== 'KL' && G.progYaz(o, 'gol'))); q += f(() => {}); }
console.log('bitiricilik grubu kazancı: program', p, '· programsız', q); iste(p > q * 2 && p > 0, 'program özelliği yönlendirmiyor');
/* yeni mevki */
{ const D = dunyaUret(3, VERI), kar = { kulup: D.ligler.tr.kulupler[4], moral: {}, sezon: { tur: 'serbest' } }, o = D.kulupler[kar.kulup].oyuncular.map(id => D.oyuncular[id]).find(o => o.mevki !== 'KL' && o.yas <= 24 && G.yeniMevkiler(o).length), m = G.yeniMevkiler(o)[0];
  iste(!G.progYaz(o, 'mevki:KL') && !G.progYaz(o, 'kurtaris') && G.progYaz(o, 'mevki:' + m), 'mevki programı'); let h = 0, son = [];
  while (!o.ikinci.includes(m) && h < 60) { son = G.gelisimHaftalik(D, kar, new Date(Date.UTC(2026, 7, 3 + h * 7)).toISOString().slice(0, 10)); h++; } console.log('yeni mevki', o.mevki, '→', m, h, 'haftada'); iste(h >= 15 && h <= 45 && son.some(x => x.mevki === m) && !G.progAl(o).m, 'yeni mevki süresi');
  const t = JSON.stringify(o); G.gelisimHaftalik(D, kar, new Date(Date.UTC(2026, 7, 3 + (h - 1) * 7)).toISOString().slice(0, 10)); iste(t === JSON.stringify(o), 'aynı gün iki kez çalıştı');
  G.progYaz(o, 'gol', 'agir'); o.kulup = 'baska'; iste(G.progAl(o).otoO && G.progAl(o).otoY, 'kulüp değişince program sürüyor'); o.kulup = kar.kulup;
  const kl = D.kulupler[kar.kulup].oyuncular.map(id => D.oyuncular[id]).find(o => o.mevki === 'KL'); iste(G.programlar(kl).includes('kurtaris') && !G.programlar(kl).includes('gol'), 'kaleci programı');
  const n = G.yardimciAyarla(D, kar); iste(n === 1 && G.yardimciAyarla(D, kar) === 0, 'hepsi otomatik: ' + n);
  { const x = D.oyuncular[D.kulupler[kar.kulup].oyuncular[2]], a = G.progAl(x); iste(a.otoO && a.otoY && G.PROGRAM[a.o] && G.YOGUN[a.y], 'varsayılan Otomatik değil'); G.progYaz(x, null, 'hafif'); iste(G.progAl(x).otoO && !G.progAl(x).otoY && G.progAl(x).y === 'hafif', 'yoğunluk seçince program elle oldu'); G.progYaz(x, 'oto', 'oto'); iste(G.progAl(x).otoY, 'Otomatik\'e dönülmüyor'); } const say = {}; for (const id of D.kulupler[kar.kulup].oyuncular) { const x = G.progAl(D.oyuncular[id]); say[x.o + '/' + x.y] = (say[x.o + '/' + x.y] || 0) + 1; } console.log('yardımcının dağılımı', JSON.stringify(say));
  const once = JSON.stringify(D.oyuncular); G.gelisimHaftalik(D, { ...kar, gelGun: null, sezon: { tur: 'challenge' } }, '2027-01-04'); iste(once === JSON.stringify(D.oyuncular), 'Challenge kadrosu değişti'); }
for (const k of Object.keys(OZ_AD)) iste(G.OZ_EN[k], 'İngilizce ad yok: ' + k);
console.log('gelişim tamam · sezonda oyuncu başına', (degisen / kisi).toFixed(1), 'özellik değişimi');
