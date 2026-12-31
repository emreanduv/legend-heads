/* Rakip hoca bizi okur: son resmî maçlarımızda hep aynı düzenle ya da hep aynı kanattan oynadıysak iyi okuyan hoca önlem alır.
   Yalnız oynanmış maçlarımızı görür (kar.iz = { kulup, L: [{ dz, z, p, g, b }] }, en yeni sonda); bugünkü taktiğimizi bilmez, o yüzden küçük bir değişiklik önlemi boşa çıkarır.
   Eski kayıtta liste boş başlar: güncelleme kimseyi cezalandırmaz. Etkisi motorda T.onlem ile işler ve maç içinde de takip edilir (mac/motor.js onlemBak). */
import { hash } from './rng.js';
import { hocaAl } from './hocalar.js';
import { oyunAl } from './taktik.js';
import { ekolPay } from './oturma.js';
import { T } from './metin.js';

const SAKLA = 8;
/* 4.33 ölçümü, hep aynı taktikle çıkan menajer, aynı tohumla eşli maçlar: bütün maçlarda ortalama −0,10 puan (±0,04; 1270 maç), yalnız okunan maçlarda −0,18 (±0,06; 735).
   Güç bunun yarısıyken fark ölçülemedi (+0,04 ±0,04; 908 maç). */
/* hocanın okuma gücü kimliğinden çıkar: [ad, bakılan son maç, aynı düzen sayısı, önlemin gücü (motor birimi: 1 = 10 özellik puanı, bütün rakip oyunculara)] */
export const OKUR = [
  { ad: ['Zayıf', 'Poor'], bak: 0 },
  { ad: ['Orta', 'Average'], bak: 7, gerek: 6, guc: 0.06 },
  { ad: ['İyi', 'Good'], bak: 5, gerek: 4, guc: 0.09 },
];
export const okurluk = h => { const x = (hash(`okur:${h.kulup}:${h.n}`) >>> 0) % 100; return x < 35 ? 0 : x < 75 ? 1 : 2; };
export const okurYazi = h => T(...OKUR[okurluk(h)].ad);

/* maç bitince: sahaya çıktığımız düzen ve hücumlarımızın bölge payları (sol, orta, sağ) */
export function izYaz(kar, tak, fark, bolge) {
  if (kar.iz?.kulup !== kar.kulup || !Array.isArray(kar.iz.L)) kar.iz = { kulup: kar.kulup, L: [] };
  kar.iz.L = [...kar.iz.L, { dz: tak.dizilis, z: tak.zihniyet || 'dengeli', p: tak.pres || 'orta', g: oyunAl(tak, fark)?.genis || 0, b: Array.isArray(bolge) && bolge.some(x => x > 0) ? bolge.slice(0, 3) : null }].slice(-SAKLA);
}

/* rakip hocanın çıkardığı: { hoca, guc, duzen: { dz, z, p, n, m } | null, kanat: { yan: 0 | 2, pay, g, m } | null }; okuyamıyorsa null */
export function hocaOkur(D, kar, kid) {
  const L = kar?.iz?.kulup === kar?.kulup && kar?.iz?.L; if (!L?.length) return null;
  const h = hocaAl(D, kar, kid); if (!h) return null; const O = OKUR[okurluk(h)]; if (!O.bak || L.length < O.gerek) return null;
  const S = L.slice(-O.bak), m = S.length, say = {}; for (const x of S) { const k = [x.dz, x.z, x.p].join('|'); say[k] = (say[k] || 0) + 1; }
  const [k, n] = Object.entries(say).sort((a, b) => b[1] - a[1])[0], [dz, z, p] = k.split('|');
  // kanat: maçların ortalaması belirgin ve çoğunda aynı yan olmalı (tek maçın payı çok oynar); genişliğimiz de hep aynı kalmış olmalı
  const B = S.filter(x => x.b), ort = i => B.reduce((a, x) => a + x.b[i], 0) / B.length; let kanat = null;
  if (B.length >= O.gerek) { const yan = ort(0) >= ort(2) ? 0 : 2, pay = Math.round(ort(yan)), g = B.at(-1).g; if (pay >= 45 && B.filter(x => x.b[yan] >= 40).length >= O.gerek - 1 && B.every(x => x.g === g)) kanat = { yan, pay, g, m: B.length }; }
  const duzen = n >= O.gerek ? { dz, z, p, n, m } : null;
  return duzen || kanat ? { hoca: h.ad, soyad: h.soyad, guc: O.guc, duzen, kanat } : null;
}
/* ekol ve kadro üstünlüğü önlemi söndürür (0–1): oturmuş, güçlü takım okunsa da oyununu oynar; yeni ya da zayıf takımı ısırır. fark: rakibin gücü − bizimki.
   Çarpan 5: önlem 24 oturmuş haftada söner. Hiç değişmeyen 4-3-3, önlem ve ekol açık − ikisi de kapalı, eşli maç, %95 aralık: ilk sezon −0,01 (−0,11…+0,09; 1009), 2-3. sezon +0,04 (−0,04…+0,11; 2012);
   ev avantajı kapalıyken +0,08 (−0,03…+0,19) ve +0,08 (−0,00…+0,16) puan (diziliş kilitli ölçüm). */
export const direnc = (kar, tak, fark) => Math.min(1, ekolPay(kar, tak) * 5 + Math.max(0, Math.min(1, -fark / 12)) * 0.5);
export const onlemAl = (D, kar, kid, tak, fark) => { if (kar?.oturma?.kapali) return null; const o = hocaOkur(D, kar, kid); if (!o) return null; const k = 1 - direnc(kar, tak, fark); return { ...o, guc: o.guc * k, etkisiz: k < 0.25, kadro: ekolPay(kar, tak) * 5 < 0.75 }; };   // kadro: önlemi tek başına ekol değil, kadro üstünlüğüyle birlikte söndürüyor
/* motora giden önlem (rakibin paketine konur) */
export const onlemMotor = o => o ? { ...(o.etkisiz ? { etkisiz: 1 } : {}), guc: o.guc, ...(o.duzen ? { dz: o.duzen.dz, z: o.duzen.z, p: o.duzen.p } : {}), ...(o.kanat ? { yan: o.kanat.yan, g: o.kanat.g } : {}) } : null;

const ZH = { savunma: ['savunma ağırlıklı', 'defensive'], dengeli: ['dengeli', 'balanced'], hucum: ['hücum ağırlıklı', 'attacking'] }, PR = { dusuk: ['düşük pres', 'a low press'], orta: ['orta pres', 'a medium press'], yuksek: ['yüksek pres', 'a high press'] };
/* rakip raporu satırları: [işaret, yazı]. tak: bu maçta sahaya çıkacak taktiğimiz */
export function okumaSatir(o, tak, fark) {
  if (!o) return []; const L = [], d = o.duzen, k = o.kanat;
  if (o.etkisiz && o.kadro) return [['+', T(`${o.hoca} bizi izlemiş ve önlem almış ama oyunumuzu bozamıyorlar: kadromuz onlardan güçlü, takım da bu düzene alışıyor. Aynen devam.`, `${o.hoca} has been watching us and has a plan, but they cannot break our game: our squad is stronger than theirs and the team is settling into this system. Carry on.`)]];
  if (o.etkisiz) return [['+', T(`${o.hoca} bizi izlemiş ve önlem almış ama oyunumuzu bozamıyorlar: takım bu düzeni ezbere oynuyor. Aynen devam.`, `${o.hoca} has been watching us and has a plan, but they cannot break our game: the team know this system by heart. Carry on.`)]];
  if (d) { const ayni = tak.dizilis === d.dz && (tak.zihniyet || 'dengeli') === d.z && (tak.pres || 'orta') === d.p;
    const bas = T(`${o.hoca} bizi izlemiş: son ${d.m} maçın ${d.n === d.m ? 'hepsinde' : d.n + ' tanesinde'} ${d.dz}, ${ZH[d.z]?.[0] || d.z} ve ${PR[d.p]?.[0] || d.p} ile çıktık.`, `${o.hoca} has been watching us: in ${d.n === d.m ? 'all' : d.n} of our last ${d.m} matches we played ${d.dz}, ${ZH[d.z]?.[1] || d.z}, with ${PR[d.p]?.[1] || d.p}.`);
    L.push(ayni ? ['-', bas + ' ' + T('Oyuncuları nereye koşacağımızı biliyor. Zihniyeti, presi ya da dizilişi değiştirmek hazırlığını boşa çıkarır; ya da ısrar et: ekolün büyüdükçe bu hazırlık işlemez.', 'His players know where we will run. Changing the mentality, the press or the formation will waste that work. Or stick with it: as your identity grows, this plan stops working.')] : ['+', bas + ' ' + T('Bu maça farklı çıkıyoruz, hazırlığı boşa gider.', 'We are lining up differently this time, so that work is wasted.')]); }
  if (k) { const y = k.yan ? ['sağ', 'right', 'sol', 'left'] : ['sol', 'left', 'sağ', 'right'], ayni = (oyunAl(tak, fark)?.genis || 0) === k.g;
    const bas = T(`Son ${k.m} maçta hücumlarımızın %${k.pay} kadarı ${y[0]} kanattan geldi.`, `Over the last ${k.m} matches ${k.pay}% of our attacks came down the ${y[1]}.`);
    L.push(ayni ? ['-', bas + ' ' + T(`O yanı kapatacaklar, ${y[2]} kanat boşalır. Genişliği değiştirirsek önlemleri tutmaz.`, `They will close that side, which leaves room on the ${y[3]}. If we change our width, their plan will not hold.`)] : ['+', bas + ' ' + T('Genişliğimiz bu maçta farklı, önlemleri tutmaz.', 'Our width is different this time, so their plan will not hold.')]); }
  return L;
}
