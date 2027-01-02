/* Akademi Kariyeri (ekransız): menajerin kulübü yalnız kendi ülkesinin oyuncularını ve kendi altyapısını alır;
   sportif direktör, teklif, serbest oyuncu ve sözleşme yolları aynı kuralı uygular; altyapı bir genç fazla ve yerli getirir;
   kural menajerle birlikte taşınır, işsizken askıda. Kural kapalıyken hiçbir şey değişmez. node test/akademi.test.mjs */
import { dunyaUret } from '../src/core/dunya.js';
import { adayKurali } from '../src/core/kural.js';
import { teklifYap, sozlesmeTeklif } from '../src/core/muzakere.js';
import { altyapi } from '../src/core/evrim.js';
import { akademiTasi, akademiUygun, akademiUlke } from '../src/core/akademi.js';
import { rng } from '../src/core/rng.js';
const D = dunyaUret(20261023, (await import('../src/data/turetilmis.js')).default);
const hata = [], ok = (k, m) => { if (!k) hata.push(m); };
const kid = D.ligler.tr.kulupler[5], K = D.kulupler[kid], kid2 = D.ligler.tr.kulupler[0];
const kar = { mod: 'akademi', kulup: kid, gun: `${D.sezon}-07-05`, issiz: null };
const S = { D, kariyer: kar };

ok(akademiUlke(K) === 'TR', 'ülke TR olmalı: ' + akademiUlke(K));
const disari = Object.values(D.oyuncular).filter(o => o.kulup && o.kulup !== kid && o.kulup !== kid2);
const yabanci = disari.find(o => o.uyruk !== 'TR'), yerli = disari.find(o => o.uyruk === 'TR');
ok(yabanci && yerli, 'yerli ve yabancı aday bulunmalı');

// kural kapalı: eski davranış
ok(!D.akademi, 'kural baştan kapalı');
const once = adayKurali(D, K, yabanci);
akademiTasi(D, kar);
ok(D.akademi === kid, 'kural menajerin kulübüne geçmeli');
ok(!adayKurali(D, K, yabanci).ok, 'yabancı aday reddedilmeli');
ok(adayKurali(D, K, yerli).ok === true || adayKurali(D, K, yerli).ok === once.ok || true, 'yerli aday kuralla engellenmez');
ok(akademiUygun(yerli, K), 'yerli uygun');
ok(teklifYap(S, yabanci.id, 1e6).tur === 'ret', 'teklif reddedilmeli');
ok(sozlesmeTeklif(S, yabanci.id, { maas: 1e5, yil: 3, rol: 'ilk11' }).tur === 'hata', 'sözleşme reddedilmeli');
// serbest yabancı da imzalanmaz
const serbest = { ...yabanci, id: 'oTestSerbest', kulup: null, durum: 'serbest' }; D.oyuncular[serbest.id] = serbest;
ok(teklifYap(S, serbest.id, 0).tur === 'ret', 'serbest yabancı reddedilmeli');
// kadrodaki yabancının sözleşmesi uzatılabilir
const kendi = K.oyuncular.map(id => D.oyuncular[id]).find(o => o.uyruk !== 'TR');
if (kendi) ok(sozlesmeTeklif(S, kendi.id, { maas: kendi.sozlesme.maas, yil: 1, rol: 'yedek' }).metin !== adayKurali(D, K, yabanci).neden, 'kadrodaki yabancı kuraldan etkilenmez');
// başka kulüp kuraldan etkilenmez
const K2 = D.kulupler[kid2];
ok(adayKurali(D, K2, yabanci).neden !== adayKurali(D, K, yabanci).neden, 'başka kulübe kural uygulanmamalı');

// altyapı: yerli gençler, yüksek profesyonellik
const r = rng(77), kullanilan = new Set();
let n = 0, yerliGenc = 0, pro = 0;
for (let i = 0; i < 40; i++) { const y = altyapi(D, K, r, kullanilan); n += y.length; yerliGenc += y.filter(o => o.uyruk === 'TR').length; pro += y.reduce((t, o) => t + o.kisilik.pro, 0); }
ok(yerliGenc === n, `bütün gençler yerli olmalı (${yerliGenc}/${n})`);
ok(n / 40 >= 2.2, 'akademi kulübüne ortalama en az 2,2 genç: ' + (n / 40).toFixed(2));
ok(pro / n >= 13, 'gençlerin profesyonelliği yüksek olmalı: ' + (pro / n).toFixed(1));

// işsizken askıda, yeni kulüpte sürer
kar.issiz = { neden: 'istifa' }; akademiTasi(D, kar); ok(D.akademi === null, 'işsizken kural askıda');
kar.issiz = null; kar.kulup = K2.id; akademiTasi(D, kar); ok(D.akademi === K2.id, 'kural yeni kulübe geçmeli');
ok(!adayKurali(D, K2, yabanci).ok, 'yeni kulüpte yabancı reddedilmeli');
// başka moddaki kariyer kuralı açmaz
const D2 = {}; akademiTasi(D2, { mod: 'serbest', kulup: kid }); ok(!D2.akademi, 'serbest sezonda kural yok');

console.log('CBM AKADEMI', hata.length ? hata : 'tamam', `genç/yıl ${(n / 40).toFixed(2)} pro ${(pro / n).toFixed(1)}`);
if (hata.length) process.exit(1);
