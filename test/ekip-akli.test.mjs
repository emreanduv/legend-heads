/* Akıllı Ekip temeli (4.38): ekip ekranda görünenden fazlasını bilmez; gerekçedeki her sayı oyundan yeniden hesaplanınca tutar. */
import assert from 'node:assert';
import { readFileSync } from 'node:fs';
import { dunyaUret, yildiz } from '../src/core/dunya.js';
import * as EA from '../src/core/ekipAkli.js';
import { bilinir, bilgiYuzde } from '../src/core/muzakere.js';
import { raporYaz, raporlar } from '../src/core/scout.js';
import * as YT from '../src/core/yonetimTarzi.js';
import { DILK } from '../src/core/metin.js';
import V from '../src/data/turetilmis.js';
const oku = f => readFileSync(new URL('../' + f, import.meta.url), 'utf8');
const D = dunyaUret(7, V), LIG = D.ligler.tr.kulupler, GUN = '2026-11-20', hepsi = Object.values(D.oyuncular);
const yeni = kid => ({ D, kariyer: { kulup: kid, gun: GUN, sezon: { kulup: kid, mac: {}, maclar: [] } } });

/* 1. kaynak metni: gizli alanlar kapının dışında okunmaz */
{ const s = oku('src/core/ekipAkli.js').replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, ''), i = s.indexOf('export function gorunen'), j = s.indexOf('\n}\n', i), kapi = s.slice(i, j), dis = s.slice(0, i) + s.slice(j);
  assert(i > 0 && j > i); assert(!/\bo\.(pa|ca|oz|sakatlik|kisilik|cevher|zirve)\b/.test(dis), 'kapı dışında ham oyuncu verisi'); assert(!/egilim|macRiski|sakatlik|kisilik|cevher|sakatGun/.test(s), 'gizli sakatlık ve kişilik hiç okunmaz');
  assert.equal(kapi.match(/\bo\.pa\b/g).length, 1); assert(/bilir \? yildiz\(o\.pa/.test(kapi)); assert.equal(+oku('src/ui/ekranlar.js').match(/export const YREF = (\d+)/)[1], EA.YILDIZ_REF, 'ekrandaki yıldızla aynı ölçü'); }

/* 2. kapı ekranla aynı şeyi söyler; gizli alan değişince değişmez */
let yabanci = 0, yanilan = 0;
{ const S = yeni(LIG[4]), K = D.kulupler[LIG[4]]; K.ekip = { ...(K.ekip || {}), scout: 8 };
  for (const o of hepsi) { const g = EA.gorunen(S, o); assert.equal(g.yildiz, yildiz(o.ca, 170)); assert.equal(g.bilgi, bilgiYuzde(S, o)); assert.equal(g.paTahmin, !bilinir(S, o)); assert(Number.isInteger(g.pa * 2) && g.pa >= 0.5 && g.pa <= 5);
    for (const k of Object.keys(g)) assert(!['ca', 'sakatlik', 'kisilik'].includes(k)); const [lo, hi] = g.oz('hiz') || g.oz(Object.keys(o.oz)[0]); assert(lo <= hi);
    if (g.benim) assert(g.kond != null && !g.paTahmin && g.pa === yildiz(o.pa, 170)); else assert(g.kond === null && g.form === null && g.moral === null, 'rakibin kondisyonu bilinmez');
    if (g.paTahmin) { yabanci++; assert(g.pa >= g.yildiz); if (g.pa !== yildiz(o.pa, 170)) yanilan++; } else assert.equal(g.pa, yildiz(o.pa, 170)); }
  assert(yabanci > 500 && yanilan > yabanci * 0.2, `zayıf scout yanılır ${yanilan}/${yabanci}`);
  const hata = sc => { K.ekip.scout = sc; const L = hepsi.filter(o => !bilinir(S, o)); return L.reduce((t, o) => t + Math.abs(EA.gorunen(S, o).pa - yildiz(o.pa, 170)), 0) / L.length; }, h5 = hata(5), h12 = hata(12), h20 = hata(20); assert(h5 > h12 && h12 > h20, `scout iyileştikçe tahmin yaklaşır ${h5} ${h12} ${h20}`);
  const o = K.oyuncular.map(i => D.oyuncular[i])[2], kopya = structuredClone(o), a = JSON.stringify(EA.gorunen(S, kopya)); kopya.sakatlik = 20; kopya.cevher = 1; kopya.kisilik = { pro: 1 }; assert.equal(JSON.stringify(EA.gorunen(S, kopya)), a); assert.throws(() => { 'use strict'; EA.gorunen(S, o).yas = 1; }); assert.equal(EA.gorunen(S, null), null);
  const y = hepsi.find(x => x.kulup && !bilinir(S, x)), once = EA.gorunen(S, y).pa; assert.equal(EA.gorunen(S, y).pa, once, 'aynı tahmin'); S.kariyer.gozlem = { [y.id]: 1 }; assert.equal(EA.gorunen(S, y).pa, yildiz(y.pa, 170), 'rapor gelince ekrandaki değer');
  raporYaz(S, y); const r = raporlar(S.kariyer)[0]; assert(r.ys >= 0.5 && r.ps >= r.ys, 'scout raporu çalışır'); }

/* 3. öneri kalıbı */
let adet = 0, sayi = 0, enBuyuk = 0;
for (const en of [false, true]) { DILK.en = en;
  for (const kid of [LIG[0], LIG[9], LIG[17]]) { const S = yeni(kid), kar = S.kariyer, K = D.kulupler[kid], ids = K.oyuncular.slice(0, 11);
    kar.sezon.maclar = [['a', '11-12', 1], ['b', '11-15', 1], ['c', '11-18', 1], ['d', '11-20', 0], ['e', '11-24', 0], ['f', '11-30', 0], ['g', '12-05', 0]].map(([id, g, s]) => ({ id, ev: kid, dep: LIG[5] === kid ? LIG[6] : LIG[5], zaman: `2026-${g}T19:00`, ...(s ? { s: [1, 0], rap: { n: ids.map(i => [0, i, 7]), k: [], d: [] } } : {}) }));
    K.oyuncular.forEach((id, i) => { const o = D.oyuncular[id]; o.kondisyon = 100 - i % 30 - 0.4; o.form = i % 4 ? [6.4, 7.1, 6.8 + i % 3 / 10] : []; if (i === 5) o.sakat = { tur: 'kas', bitis: '2026-12-10' }; else delete o.sakat; });
    const dis = hepsi.filter(o => o.kulup && o.kulup !== kid).filter((o, i) => i % 211 === 0).slice(0, 12).map(o => o.id);
    for (const id of [...K.oyuncular, ...dis]) for (const L of [['yuk', 'kond', 'form'], ['yas', 'yildiz', 'pa'], ['paTahmin', 'deger', 'butce'], ['soz', 'sakat', 'yaklasan']]) {
      const n = EA.oneriKur(S, { kim: 'kond', konu: 'kadro', pid: [id, ids[0]], ne: ['{0} dinlensin, {1} oynasın.', 'Rest {0} and play {1}.'], neden: L.map(k => [k, 0]), risk: ['{1} maç temposundan uzak olabilir.', '{1} may lack match sharpness.'], son: '2026-11-22' });
      if (!n) { assert(dis.includes(id)); continue; } adet++; sayi += n.neden.length; assert(n.neden.length <= 3); assert.deepEqual(EA.denetle(S, n), [], 'sayılar oyunla tutar'); const k = JSON.parse(JSON.stringify(n)); assert.deepEqual(k, n, 'kayda girer çıkar'); enBuyuk = Math.max(enBuyuk, JSON.stringify(n).length);
      const y = EA.oneriYazi(S, k), hep = JSON.stringify(y); assert(!/undefined|NaN|null|\{\d/.test(hep), hep); assert(y.ne.includes(D.oyuncular[id].soyad || D.oyuncular[id].ad)); assert(y.baska); if (en) assert(!/[ğışĞİŞ]/.test(y.neden.map(x => x.split(': ').pop()).join('') + y.risk.replace(D.oyuncular[ids[0]].soyad || '', '') + y.guven + y.kim), hep); }
    /* elle hesap: kaynaklar gerçekten doğru şeyi sayıyor */
    const o = D.oyuncular[ids[1]], n = EA.oneriKur(S, { kim: 'yrd', konu: 'kadro', pid: [o.id], ne: ['{0} dinlensin.', 'Rest {0}.'], neden: [['yuk'], ['kond'], ['yaklasan'], ['yas']], risk: ['Ritmi bozulabilir.', 'He may lose rhythm.'] });
    assert.deepEqual(n.neden.map(x => x.v), [[3, 8], Math.round(o.kondisyon), 3]); const m = EA.oneriKur(S, { kim: 'yrd', konu: 'kadro', pid: [o.id], ne: n.ne, neden: [['yuk'], ['kond'], ['yaklasan']], risk: n.risk }); assert(EA.ayniOneri(n, m));
    o.kondisyon = 41; assert.deepEqual(EA.denetle(S, n).map(x => [x.k, x.simdi]), [['kond', 41]], 'değişen sayı yakalanır'); const z = EA.oneriKur(S, { kim: 'yrd', konu: 'kadro', pid: [o.id], ne: n.ne, neden: [['yuk'], ['kond'], ['yaklasan']], risk: n.risk }); assert(!EA.ayniOneri(n, z));
  } }
DILK.en = false; assert(enBuyuk < 700, 'öneri küçük kalır ' + enBuyuk);

/* 4. kalıbın kuralları */
{ const S = yeni(LIG[2]), id = D.kulupler[LIG[2]].oyuncular[0], t = { kim: 'sd', konu: 'sozlesme', pid: [id], ne: ['{0} ile masaya oturalım.', 'Let us open talks with {0}.'], neden: [['soz'], ['yas']], risk: ['Maaş isteği artabilir.', 'His demands may rise.'] }, k = x => () => EA.oneriKur(S, { ...t, ...x });
  assert.throws(k({ ne: ['{0} 3 maç dinlensin', 'x'] }), /rakam/); assert.throws(k({ risk: null }), /risk/); assert.throws(k({ ne: ['{1} gelsin', '{1} in'] }), /yeri/); assert.throws(k({ ne: 'tek dil' }), /tr, en/); assert.throws(k({ neden: [['gizli']] }), /kaynak/); assert.throws(k({ konu: 'yok' })); assert.throws(k({ kim: 'yok' }));
  assert.equal(k({ neden: [['sakat']] })(), null, 'gerekçesiz öneri yok'); assert.equal(k({ pid: ['yok'] })(), null); assert.match(EA.oneriYazi(S, k({})()).baska, /Başka uygun seçenek yok/); S.kariyer.issiz = true; assert.equal(k({})(), null); delete S.kariyer.issiz;
  assert.equal(EA.guvenBul(18, 100), 'emin'); assert.equal(EA.guvenBul(10, 100), 'sanirim'); assert.equal(EA.guvenBul(10, 30), 'degil'); const sira = { degil: 0, sanirim: 1, emin: 2 }; for (let b = 5; b <= 100; b += 5) for (let p = 2; p <= 20; p++) { assert(sira[EA.guvenBul(p, b)] >= sira[EA.guvenBul(p - 1, b)]); assert(sira[EA.guvenBul(p, b)] >= sira[EA.guvenBul(p, b - 5)]); }
  for (const x of Object.values(EA.KONU)) assert(YT.ISLER[x], x); const n = k({ konu: 'kadro', kim: 'kond' })(); for (const [v, b] of [['yrd', 'yrd'], ['kond', 'yrd'], ['sor', 'sor'], ['ben', 'ben']]) { YT.isYaz(S, 'kadro', v); assert.equal(EA.yetki(S, n), b, v); } }
console.log(`ekip aklı testi tamam · ${adet} öneri · ${sayi} sayı · yabancı oyuncuda ${yanilan}/${yabanci} tahmin gerçekten farklı · en büyük ${enBuyuk} bayt`);
