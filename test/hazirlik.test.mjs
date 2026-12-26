/* Sezon öncesi hazırlık: program, elle değişiklik, yardımcının yönettiği maç, tempo, resmî kayıtlara karışmaması */
import assert from 'node:assert';
import { dunyaUret, kulupGucu } from '../src/core/dunya.js';
import * as SZ from '../src/core/sezon.js';
import * as HZ from '../src/core/hazirlik.js';
import { takvimHazirla, gunGec } from '../src/core/gunluk.js';
import { motorBonus } from '../src/core/iliski.js';
import { gunEkle, gunFark } from '../src/core/takvim.js';
import { DILK } from '../src/core/metin.js';
const D = dunyaUret(3, (await import('../src/data/turetilmis.js')).default), ben = D.ligler.tr.kulupler[4], kar = { kulup: ben, taktik: {} }, S = { D, kariyer: kar };
kar.sezon = SZ.serbestKur(D, 'tr', ben, 5); takvimHazirla(S, { yeniKariyer: true }); const sm = SZ.siradaki(kar.sezon), ilk = sm.zaman.slice(0, 10);
assert.equal(HZ.hazirlikAl(S), null, 'ilk maça az kalmışken kamp kurulmaz'); kar.gun = gunEkle(ilk, -44);
let H = HZ.hazirlikAl(S); assert(H.oto && H.L.length >= 4 && H.L.length <= HZ.HAZ_EN_COK, 'maç sayısı ' + H.L.length); assert.equal(HZ.hazirlikAl(S), H);
const denetle = () => { assert.equal(new Set(H.L.map(m => m.rak)).size, H.L.length, 'aynı rakip iki kez'); H.L.forEach((m, i) => { assert(m.gun > kar.gun && gunFark(m.gun, ilk) >= 5 && D.kulupler[m.rak].lig !== D.kulupler[ben].lig && m.rak !== ben); if (i) assert(gunFark(H.L[i - 1].gun, m.gun) >= 3); }); }; denetle();
const g = id => kulupGucu(D, id) - kulupGucu(D, ben), m0 = H.L[0]; assert(HZ.hazTurSec(S, m0.id, 'guclu')); assert.equal(H.oto, false); const gu = g(m0.rak); assert(HZ.hazTurSec(S, m0.id, 'kolay')); assert(g(m0.rak) < 0 && g(m0.rak) < gu, 'güç sırası'); assert.equal(HZ.hazTurSec(S, m0.id, 'yok'), false);
const ev = m0.ev; HZ.hazSaha(S, m0.id); assert.equal(m0.ev, !ev); const n = H.L.length; assert(HZ.hazSil(S, H.L[1].id)); assert.equal(H.L.length, n - 1); assert(HZ.hazEkle(S)); assert.equal(H.L.length, n); denetle(); assert(HZ.hazOto(S) && H.oto); denetle();
/* bütün kamp: yardımcı yönetir */
let P = [], dn = 0; const lig0 = JSON.stringify(SZ.tablo(kar.sezon, false, 'tr')); while (kar.gun < ilk && dn++ < 60) P.push(...gunGec(S));
const say = a => P.filter(p => p.anahtar?.startsWith(a)).length; assert.equal(say('haz-son-'), H.L.length); assert.equal(say('haz-gun-'), H.L.length); assert(H.L.every(m => m.s));
assert.equal(JSON.stringify(SZ.tablo(kar.sezon, false, 'tr')), lig0, 'puan durumu değişti'); assert(!Object.keys(kar.sezon.gol || {}).some(id => D.oyuncular[id]?.kulup === ben), 'gol krallığına yazıldı');
const K = D.kulupler[ben].oyuncular, hz = K.filter(id => HZ.hazSeviye(H, id) >= 2).length; assert(hz >= 14, 'hazır oyuncu ' + hz);
for (const m of H.L) for (const id of m.gol) assert(D.oyuncular[id]);
/* etki: küçük, tempoyla artar, beş haftada söner */
const [a, b] = K; H.n[a] = 5; delete H.n[b]; kar.gun = ilk; assert(HZ.hazBonus(kar, a) > 0 && HZ.hazBonus(kar, a) <= 0.015 && HZ.hazBonus(kar, b) < 0); const x = motorBonus(kar, D).oBonus[a], y = HZ.hazBonus(kar, a); kar.hazirlik = null; assert(Math.abs(x - motorBonus(kar, D).oBonus[a] - y) < 1e-9, 'maça geçmiyor'); kar.hazirlik = H;
kar.gun = gunEkle(ilk, 17); assert(HZ.hazBonus(kar, a) < y); kar.gun = gunEkle(ilk, HZ.HAZ_SURE); assert.equal(HZ.hazBonus(kar, a), 0); assert.equal(HZ.hazBonus({ gun: ilk, sezon: kar.sezon }, a), 0, 'eski kayıt'); assert(!HZ.hazAcik(kar, H));
kar.sezon.tur = 'challenge'; assert.equal(HZ.hazirlikAl(S), null); kar.sezon.tur = 'serbest';
DILK.en = true; for (const s of [0, 1, 2, 3]) assert(!/[ğışİ]/.test(HZ.hazSeviyeYazi(s))); DILK.en = false;
console.log('hazırlık kampı tamam ·', H.L.map(m => m.tur + ' ' + m.s.join('-')).join(', '), '· hazır', hz + '/' + K.length);
{ const { kulupEn } = await import('../src/ui/sozluk-en.js'); assert.equal(kulupEn('Sittard Yıldızları'), 'Sittard Stars'); assert.equal(kulupEn('Konya Yeşil-Beyaz'), 'Konya Green-White'); assert.equal(kulupEn('Yıldızları seyret'), null); }
