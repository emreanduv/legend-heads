/* Oyuncu bul, takip listesi, karşılaştırma */
import { dunyaUret } from '../src/core/dunya.js';
import * as TK from '../src/core/takip.js';
import * as MZ from '../src/core/muzakere.js';
import { DILK } from '../src/core/metin.js';
import { MEVKI } from '../src/data/ozellikler.js';
const VERI = (await import('../src/data/turetilmis.js')).default, iste = (k, m) => { if (!k) throw new Error(m); };
const D = dunyaUret(7, VERI), ben = D.ligler.tr.kulupler[5], kar = { kulup: ben, gun: '2026-09-07', sezon: { tur: 'serbest' } }, S = { D, kariyer: kar };
iste(!Object.values(D.kulupler).some(k => / of /.test(k.ad)), 'kulüp adında idari birim');
const T0 = Date.now(), hepsi = TK.pazarSuz(S, {}); iste(hepsi.length > 5000 && hepsi.every(o => o.kulup !== ben), 'havuz ' + hepsi.length);
const F = { mv: 'STP', yasB: '23', deger: '10', oz: [['mrk', '12'], ['', ''], ['hiz', '10']] }, L = TK.pazarSuz(S, F);
iste(L.length > 0 && L.every(o => o.mevki === 'STP' && o.yas <= 23 && o.deger <= 1e7 && TK.gorulen(S, o, 'mrk') >= 12 && TK.gorulen(S, o, 'hiz') >= 10), 'süzgeç');
iste(TK.pazarSuz(S, { mv: 'STP', ikinci: true }).length > TK.pazarSuz(S, { mv: 'STP' }).length, 'yan mevki');
iste(TK.pazarSuz(S, { butce: true }).every(o => !o.kulup || o.deger <= D.kulupler[ben].butce), 'bütçe');
for (const a of ['ad', 'mevki', 'yas', 'ca', 'pa', 'deger', 'maas', 'soz', 'bilgi', 'oz:hiz']) { const X = TK.sirala(S, [...L], a, 1), Y = TK.sirala(S, [...L], a, -1); iste(X.length === L.length && Y.length === L.length, 'sıralama ' + a); }
/* tahmin sızdırmaz: bilinmeyen oyuncuda süzgeç değeri aralığın ortası */
const giz = hepsi.filter(o => !MZ.bilinir(S, o)); iste(giz.length > 100 && giz.some(o => TK.gorulen(S, o, 'hiz') !== o.oz.hiz), 'tahmin gerçek değerle aynı');
{ const Y = TK.sirala(S, [...hepsi], 'pa', -1), i = Y.findIndex(o => !MZ.bilinir(S, o)); iste(Y.slice(i).every(o => !MZ.bilinir(S, o)), 'bilinmeyen potansiyel sıralamada sızıyor'); }
console.log('havuz', hepsi.length, '· süzülen', L.length, '·', Date.now() - T0, 'ms');
/* takip listesi */
const [a, b, c, d] = hepsi.filter(o => o.kulup && !o.kiralik && o.sozlesme.bitis > D.sezon + 2);
iste(TK.takipDegis(D, kar, a.id) === 'eklendi' && TK.takipte(kar, a.id) && TK.takipDegis(D, kar, a.id) === 'cikti' && !TK.takipte(kar, a.id), 'ekle çıkar');
iste(TK.takipDegis(D, kar, D.kulupler[ben].oyuncular[0]) === null, 'kendi oyuncum listeye girdi');
for (const o of [a, b, c, d]) TK.takipDegis(D, kar, o.id);
iste(TK.takipHaftalik(D, kar) === null, 'olay yokken mesaj');
const eski = a.kulup; a.kulup = D.ligler.tr.kulupler.find(x => x !== eski && x !== ben); b.sozlesme.bitis = D.sezon + 1; c.deger = Math.round(c.deger * 1.5); d.kulup = ben;
const m = TK.takipHaftalik(D, kar); iste(m && m.oyuncular.length === 3 && m.metin.split('•').length === 4 && !TK.takipte(kar, d.id), 'haftalık haber: ' + m?.metin);
iste(TK.takipHaftalik(D, kar) === null, 'aynı haber iki kez');
a.kulup = null; DILK.en = true; const e = TK.takipHaftalik(D, kar); DILK.en = false; iste(/free transfer/.test(e.metin) && /1 update from/.test(e.baslik), 'İngilizce haber');
{ b.kulup = null; b.durum = 'yurtdisi'; const y = TK.takipHaftalik(D, kar); iste(/yurt dışına gitti/.test(y.metin) && !/bonservis/.test(y.metin), 'yurt dışı: ' + y.metin); delete D.oyuncular[c.id]; const z = TK.takipHaftalik(D, kar); iste(/futbolu bıraktı/.test(z.metin) && !TK.takipte(kar, c.id), 'emekli sessizce düştü'); }
JSON.parse(JSON.stringify(kar.takip));
let n = 0; for (const o of hepsi) if (!TK.takipte(kar, o.id) && o.kulup !== ben) { const r = TK.takipDegis(D, kar, o.id); if (r === 'dolu') break; n++; }
iste(Object.keys(kar.takip).length === TK.TAKIP_EN, 'sınır ' + Object.keys(kar.takip).length);
/* karşılaştırma eşi */
for (const o of hepsi.slice(0, 300)) { const x = TK.enIyim(S, o); iste(x && x.kulup === ben && (MEVKI[x.mevki].grup === MEVKI[o.mevki].grup || x.ikinci.includes(o.mevki)), 'eş yok ' + o.mevki); }
console.log('takip tamam');
