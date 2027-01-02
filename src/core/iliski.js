/* Menajerlik ilişkileri: yönetim güveni, taraftar nabzı, oyuncu morali, haftalık antrenman odağı,
   oyuncuyla görüşme ve taraftar köşesi. Hepsi kariyer kaydında durur (Challenge dünyası tohumdan kurulsa da kaybolmaz).
   Etkiler küçüktür ve görünürdür: moral ve antrenman maç motorunda özelliklere birkaç onda bir puan ekler/çıkarır. */
import { hazBonus } from './hazirlik.js';
import { uyumBonus } from './dinamik.js';
import { derbiMi } from './derbi.js';
import { T, DILK } from './metin.js';
import { kulupGucu, golBeklenti } from './dunya.js';
import { clamp, hash } from './rng.js';
import { gunFark } from './takvim.js';

/* ---------- antrenman ---------- */
export const ANTRENMAN = {
  denge: { ad: 'Dengeli', ikon: '⚖️', aciklama: 'Her alana biraz zaman; maç keskinliği korunur.', kond: 9, risk: 1, bonus: { _: 0.012 } },
  hucum: { ad: 'Hücum', ikon: '⚔️', aciklama: 'Bitiricilik, pas ve topsuz koşular çalışılır.', kond: 8, risk: 1.05, bonus: { bit: 0.05, pas: 0.04, srm: 0.04, tsz: 0.04, viz: 0.03, ilk: 0.03, uzs: 0.03 } },
  savunma: { ad: 'Savunma', ikon: '🛡️', aciklama: 'Markaj, top kapma ve pozisyon alma çalışılır.', kond: 8, risk: 1.05, bonus: { kap: 0.05, mrk: 0.05, poz: 0.05, ons: 0.04, kaf: 0.03, krr: 0.02 } },
  duran: { ad: 'Duran top', ikon: '🎯', aciklama: 'Korner, serbest vuruş ve kafa toplarına özel çalışma.', kond: 9, risk: 1, bonus: { dur: 0.1, kaf: 0.05, ort: 0.04, zip: 0.03 } },
  kondisyon: { ad: 'Kondisyon', ikon: '🏃', aciklama: 'Dayanıklılık ve güç; sakatlık riski azalır.', kond: 11, risk: 0.85, bonus: { day: 0.05, hiz: 0.02, hzl: 0.02, guc: 0.02 } },
  dinlenme: { ad: 'Dinlenme', ikon: '🛌', aciklama: 'Yoğun fikstürde toparlanma; maç keskinliği biraz düşer.', kond: 14, risk: 0.8, bonus: { _: -0.015 } },
};
export const antrenmanAl = kar => ANTRENMAN[kar?.antrenman] ? kar.antrenman : 'denge';

/* ---------- ilişkiler ---------- */
export function iliskiHazirla(kar, D) {
  kar.iliski ||= { guven: 62, taraftar: clamp(Math.round(48 + (D.kulupler[kar.kulup]?.itibar ?? 50) * 0.2), 40, 75) };
  kar.moral ||= {};
  kar.gorusme ||= {};
  kar.taraftar ||= [];
  return kar.iliski;
}
export const moralAl = (kar, pid) => kar?.moral?.[pid] ?? 13;
/* moral uçlara yaklaştıkça zor ilerler: çok iyi durumdaki oyuncu bir güzel sözle daha da yükselmez, dipteki biraz daha düşmez. Ters yönde tam işler */
export const moralPay = (v, d) => d > 0 && v > 14 ? clamp((19.5 - v) / 5.5, 0.1, 1) : d < 0 && v < 9 ? clamp((v - 1) / 8, 0.1, 1) : 1;
const moralIlerle = (v, d) => clamp(Math.round((v + d * moralPay(v, d)) * 10) / 10, 1, 20);
export function moralEkle(kar, pid, d) { kar.moral[pid] = moralIlerle(moralAl(kar, pid), d); }
/* İki kulüp için tek kural. Maç: sonuç, beklentiyi aşma, oynama, gol, derbi. Hafta: ortaya dönüş */
const macMoral = ({ puan, fark, oynadi, bekliyor, gol, derbi }) => ((puan === 3 ? 1.1 : puan === 1 ? -0.1 : -1.2) + clamp(fark * 0.35, -0.7, 0.7) + (oynadi ? (puan === 3 ? 0.3 : 0) : bekliyor ? -0.7 : 0) + (gol || 0)) * (derbi ? 1.4 : 1);
const haftaMoral = v => v === 13 ? v : moralIlerle(v, clamp((13 - v) * 0.3, -1.8, 1.8));
export const moralYazi = v => v <= 5 ? 'Çok kötü' : v <= 8 ? 'Kötü' : v <= 11 ? 'Vasat' : v <= 14 ? 'İyi' : v <= 17 ? 'Çok iyi' : 'Mükemmel';
export const moralRenk = v => v <= 8 ? 'kotu' : v <= 11 ? 'orta' : 'iyi';
export function takimMorali(kar, D) {
  const ids = D.kulupler[kar.kulup].oyuncular;
  return ids.length ? ids.reduce((s, id) => s + moralAl(kar, id), 0) / ids.length : 13;
}
export const seviyeYazi = v => v >= 85 ? 'Çok yüksek' : v >= 68 ? 'Yüksek' : v >= 50 ? 'İyi' : v >= 35 ? 'Kararsız' : v >= 20 ? 'Düşük' : 'Çok düşük';

/* maç motoruna giden özellik düzeltmeleri: takım (antrenman) ve oyuncu (moral) */
export function motorBonus(kar, D) {
  const A = ANTRENMAN[antrenmanAl(kar)];
  const oyuncu = {};
  const tk = kar.konusma?.etki || 0;                                   // maç önü takım konuşması
  const uy = uyumBonus(kar, D);                                          // soyunma odası uyumu
  for (const id of D.kulupler[kar.kulup].oyuncular) oyuncu[id] = (moralAl(kar, id) - 13) * 0.005 + tk + uy + hazBonus(kar, id);
  const E = D.kulupler[kar.kulup].ekip || {};
  const ekipRisk = (1.12 - (E.kondisyoner ?? 10) * 0.012) * (1.06 - (E.saglik ?? 10) * 0.006);   // kondisyoner ve sağlık ekibi
  return { bonus: A.bonus, oBonus: oyuncu, risk: A.risk * ekipRisk, yardimci: E.yardimci ?? 10 };
}

/* rakip kulübün moral ve antrenman eki: bizimkiyle aynı kurallar (macMoral, haftaMoral), oyuncu oyuncu, bu sezon oynadıkları maçlardan. Kazanan yükselir, kaybeden düşer.
   Takım konuşması, biz yaptıysak onlara da sayılır: rakip hoca da konuşur ama her zaman doğru sözü bulmaz */
const pazartesi = (a, b) => { const n = g => Math.floor((Date.parse(g + 'T00:00:00Z') / 864e5 + 3) / 7); return Math.max(0, n(b) - n(a)); };   // iki gün arasında kaç hafta başı geçti
const oynayanlar = (m, t) => { const R = m.rap; return R?.s ? new Set((t ? R.b : R.a).map(x => typeof x === 'number' ? 'o' + x : x)) : R?.n ? new Set(R.n.filter(x => x[0] === t).map(x => x[1])) : null; };
export function rakipEk(D, kar, rid, ids, sm = null) {
  const M = (kar.sezon?.maclar || []).filter(m => m.s && (m.ev === rid || m.dep === rid) && m.zaman).sort((a, b) => a.zaman < b.zaman ? -1 : 1);
  const V = Object.fromEntries(ids.map(id => [id, 13])), ilk = new Set(ids.slice(0, 11));
  const ust = new Set([...(D.kulupler[rid]?.oyuncular || [])].map(id => D.oyuncular[id]).filter(Boolean).sort((p, q) => q.ca - p.ca).slice(0, 14).map(o => o.id));
  const sakatti = (id, gun) => !!D.oyuncular[id]?.sakat || (kar.sezon.sakatlar || []).some(([x, z]) => x === id && gunFark(z.slice(0, 10), gun) >= 0 && gunFark(z.slice(0, 10), gun) < 28);   // sakatken oynamayan küsmez
  const hafta = n => { for (; n > 0; n--) for (const id of ids) V[id] = haftaMoral(V[id]); };
  let son = null;
  for (const m of M) {
    const gun = m.zaman.slice(0, 10), t = m.ev === rid ? 0 : 1, a = m.s[t], y = m.s[1 - t];
    if (son) hafta(pazartesi(son, gun)); son = gun;
    const b = beklenen(D, m.ev, m.dep), puan = a > y ? 3 : a === y ? 1 : 0, fark = puan - (t ? b.depPuan : b.evPuan), derbi = ayniSehir(D, m.ev, m.dep), oyn = oynayanlar(m, t) || ilk, gol = {};
    for (const g of m.goller || []) if (g.id && g.t === t) gol[g.id] = (gol[g.id] || 0) + 1;
    for (const id of ids) { const oynadi = oyn.has(id); V[id] = moralIlerle(V[id], macMoral({ puan, fark, oynadi, bekliyor: !oynadi && ust.has(id) && !sakatti(id, gun), gol: gol[id], derbi })); }
  }
  if (son && kar.gun) hafta(pazartesi(son, kar.gun));
  const v = ids.length ? ids.reduce((s, id) => s + V[id], 0) / ids.length : 13;
  let kon = 0;
  if (sm && kar.konusma) { const b = beklenen(D, sm.ev, sm.dep), p = sm.ev === rid ? b.ev : b.dep; kon = Math.max(...['motive', 'sakin', 'beklenti'].map(t => konusmaPuan(t, p, v))) * 0.6; }
  return { moral: v, bonus: ANTRENMAN.denge.bonus, oBonus: Object.fromEntries(ids.map(id => [id, (V[id] - 13) * 0.005 + kon])) };
}

/* maç önü takım konuşması: etkisi maçtaki durumla (favori mi, sürpriz mi arıyoruz) ve takımın moraliyle değişir.
   Oyuncuların tepkisi gösterilir; sayılar gösterilmez. */
export const KONUSMA = [['motive', '🔥 Motive et'], ['sakin', '😌 Baskıyı al, rahat oynayın'], ['beklenti', '🏆 Bugün kazanmalıyız'], ['yok', '🤐 Konuşma yapma']];
export const konusmaPuan = (tur, p, m) => tur === 'motive' ? (p < 0.4 ? 0.025 : p < 0.6 ? 0.012 : -0.004) + (m < 11 ? 0.008 : 0)
  : tur === 'sakin' ? (p > 0.6 ? 0.02 : p > 0.4 ? 0.008 : -0.008) + (m > 15 ? 0.004 : 0)
  : (p > 0.6 ? 0.012 : p > 0.4 ? 0.016 : -0.012) - (m < 10 ? 0.008 : 0);
export function konusmaEtkisi(kar, D, sm, tur) {
  if (tur === 'yok') return { etki: 0, tepki: T('Oyuncular sessizce hazırlandı.', 'The players prepared quietly.') };
  const ben = kar.kulup, b = beklenen(D, sm.ev, sm.dep), p = sm.ev === ben ? b.ev : b.dep, m = takimMorali(kar, D);
  let e = konusmaPuan(tur, p, m);
  const S = kar.konusmaSon, n = S && S.tur === tur && S.sm !== sm.id ? S.n : 0; if (e > 0) e *= [1, 0.75, 0.55][n] ?? 0.4;   // her maç aynı söz etkisini yitirir
  const tepki = e >= 0.015 ? T('Oyuncular ayağa kalktı; gözleri parlıyor, sahaya çıkmak için sabırsızlar.', 'The players are on their feet, eyes shining, eager to get out there.')
    : e > 0.004 ? T('Takım dikkatle dinledi ve başını salladı.', 'The team listened carefully and nodded.')
    : e >= 0 ? T('Oyuncular dinledi ama pek etkilenmiş görünmüyor.', 'The players listened but did not seem moved.')
    : T('Soyunma odasında gerginlik var; bazı oyuncular konuşmayı yanlış anladı.', 'There is tension in the dressing room; some players took the talk the wrong way.');
  return { etki: e, tepki, n: n + 1 };
}

/* beklenen puan: güç farkından (hızlı simülasyonla aynı formül) */
export function beklenen(D, evId, depId) {
  const ge = kulupGucu(D, evId, true), gd = kulupGucu(D, depId, true);
  const [lh, la] = golBeklenti(ge - gd);
  const pois = l => { const p = []; let t = Math.exp(-l); for (let k = 0; k <= 9; k++) { p.push(t); t *= l / (k + 1); } return p; };
  const a = pois(lh), b = pois(la); let ev = 0, ber = 0;
  for (let i = 0; i <= 9; i++) for (let j = 0; j <= 9; j++) { const q = a[i] * b[j]; if (i > j) ev += q; else if (i === j) ber += q; }
  return { ev, ber, dep: 1 - ev - ber, evPuan: 3 * ev + ber, depPuan: 3 * (1 - ev - ber) + ber };
}
/* derbi mi? ülkeye göre (derbi.js): Türkiye'de dört büyük arası, başka ülkelerde aynı şehir ya da büyük maç */
export const ayniSehir = (D, a, b) => !!derbiMi(D, a, b);

/* performans hedefi: ligdeki yer (beklentiye göre) ve son 5 maçın formu. Güven ve taraftar bu hedefe doğru yürür;
   tek bir maç ya da basın cevabı yalnız küçük bir itki verir (birikip sonsuza büyümez). */
export function performansHedefi(kar, D, SZ) {
  const sz = kar.sezon, ben = kar.kulup; if (!sz) return { guven: 60, taraftar: 60 };
  const t = SZ.tablo(sz, false, sz.ligler ? D.kulupler[ben].lig : null), r = t.find(x => x.id === ben);
  if (!r || r.o < 3) return { guven: 62, taraftar: 60 };
  const bek = sz.beklenti?.[ben] ?? Math.ceil(t.length / 2);
  const form = (r.form || '').split('').reduce((s, x) => s + (x === 'G' ? 3 : x === 'B' ? 1 : 0), 0), nf = (r.form || '').length || 1;
  const formP = form / nf * 5;                                   // son 5 maçtan beklenen ölçeğe (0–15)
  return {
    guven: clamp(Math.round(58 + (bek - r.sira) * 4 + (formP - 7) * 1.4), 5, 96),
    taraftar: clamp(Math.round(55 + (bek - r.sira) * 2.5 + (formP - 7) * 3), 5, 96),
  };
}
export function macSonuIliski(kar, D, m, skorBen, oynayan, SZ) {
  iliskiHazirla(kar, D);
  const ben = kar.kulup, evMi = m.ev === ben, rakip = evMi ? m.dep : m.ev;
  const b = beklenen(D, m.ev, m.dep), bek = evMi ? b.evPuan : b.depPuan;
  const [a, y] = skorBen, puan = a > y ? 3 : a === y ? 1 : 0, fark = puan - bek;
  const derbi = ayniSehir(D, ben, rakip);
  const kupa = m.kupa && m.asama !== 'lig' ? 0.6 : 1;
  const I = kar.iliski, H = SZ ? performansHedefi(kar, D, SZ) : { guven: I.guven, taraftar: I.taraftar };
  const g0 = I.guven, t0 = I.taraftar;
  I.guven = clamp(I.guven + (H.guven - I.guven) * 0.18 + clamp(fark * 1.2 * kupa, -4, 4), 0, 100);
  I.taraftar = clamp(I.taraftar + (H.taraftar - I.taraftar) * 0.2 + clamp(fark * 2 * (derbi ? 1.8 : 1) * kupa + (a - y >= 3 ? 1.5 : y - a >= 3 ? -2 : 0), -8, 8), 0, 100);
  if (kar.basinIddia === m.id) { if (puan < 3) I.taraftar = clamp(I.taraftar - 3, 0, 100); kar.basinIddia = null; }
  // moral: sonuç, beklentiyi aşma, oynama süresi, gol
  const oyn = new Set(oynayan || []), golcu = {};
  for (const g of m.goller || []) if (g.id && ((g.t === 0) === evMi)) golcu[g.id] = (golcu[g.id] || 0) + 1;
  const kadro = D.kulupler[ben].oyuncular.map(id => D.oyuncular[id]).filter(Boolean).sort((p, q) => q.ca - p.ca);
  kadro.forEach((o, i) => {
    const oynadi = oyn.has(o.id);
    moralEkle(kar, o.id, macMoral({ puan, fark, oynadi, bekliyor: !oynadi && i < 14 && !o.sakat, gol: golcu[o.id], derbi }));   // ilk 14'te olup oynamayan sıkılır
  });
  return { puan, bek, fark, derbi, dg: I.guven - g0, dt: I.taraftar - t0 };
}

/* haftalık: moral yavaşça dengeye döner, uzun süre oynamayanlar huysuzlanır */
export function haftalikIliski(kar, D) {
  iliskiHazirla(kar, D);
  for (const id of D.kulupler[kar.kulup].oyuncular) { const v = moralAl(kar, id); if (v !== 13) kar.moral[id] = haftaMoral(v); }
  kar.iliski.taraftar = clamp(kar.iliski.taraftar + (60 - kar.iliski.taraftar) * 0.03, 0, 100);
}

/* ---------- oyuncuyla görüşme ---------- */
export const GORUSME = {
  ovgu: { ad: 'Öv', aciklama: 'Son dönemdeki emeğini takdir et.' },
  elestiri: { ad: 'Daha fazlasını iste', aciklama: 'Performansından memnun olmadığını söyle.' },
  soz: { ad: 'Forma sözü ver', aciklama: 'Önümüzdeki maçlarda ilk 11 şansı vereceğini söyle.' },
  destek: { ad: 'Moral ver', aciklama: 'Zor dönemde arkasında olduğunu göster.' },
  ikna: { ad: 'Kalması için ikna et', aciklama: 'Transfer talebinden vazgeçmesi için konuş.', talep: true },
};
export const gorusmeBekle = (kar, pid, gun) => { const g = kar.gorusme?.[pid]; return g ? Math.max(0, 7 - gunFark(g, gun)) : 0; };
export function gorus(kar, D, pid, tur, gun, oynamaOrani) {
  iliskiHazirla(kar, D);
  const o = D.oyuncular[pid]; if (!o || o.kulup !== kar.kulup) return null;
  if (gorusmeBekle(kar, pid, gun)) return null;
  const k = o.kisilik || {}, ad = o.soyad, v = moralAl(kar, pid);
  let d = 0, cevap = '';
  if (tur === 'ovgu') {
    /* övgü tekrarlandıkça azalır (dört haftada bir adım unutulur); kötü oynarken övülmek ters teper */
    const O = (kar.ovgu ||= {})[pid], f = (o.form || []).slice(-3), fo = f.length ? f.reduce((a, b) => a + b, 0) / f.length : null, n = O ? Math.max(0, O.n - Math.floor(gunFark(O.gun, gun) / 28)) : 0;
    kar.ovgu[pid] = { n: Math.min(6, n + 1), gun };
    if (fo != null && fo < 6.2) { d = -0.6; cevap = T(`${ad} başını eğdi: "Hocam, son maçlarda iyi değildim, bunu ben de biliyorum."`, `${ad} looked down: "Boss, I haven't been good lately, and I know it."`); }
    else if (oynamaOrani >= 0.6 && n >= 2) { d = 2.5 * Math.pow(0.5, n); cevap = T(`${ad} gülümsedi: "Sağ olun hocam, bunu sık duyuyorum."`, `${ad} smiled: "Thanks, boss, I hear that a lot."`); }
    else if (oynamaOrani >= 0.6) { d = 2.5 * Math.pow(0.5, n) * (fo == null || fo < 6.8 ? 0.6 : 1); cevap = T(`${ad} teşekkür etti: "Hocam, bu güven bana iyi geliyor. Sahada karşılığını vermeye devam edeceğim."`, `${ad} thanked you: "Boss, that trust means a lot. I'll keep repaying it on the pitch."`); }
    else { d = 0.8; cevap = T(`${ad} nazikçe dinledi ama pek ikna olmadı: "Oynamadan övülmek garip hissettiriyor hocam."`, `${ad} listened politely but wasn't convinced: "It feels strange to be praised when I'm not playing, boss."`); }
  } else if (tur === 'elestiri') {
    if ((k.pro ?? 11) >= 14 || (k.hir ?? 11) >= 14) { d = 2; cevap = T(`${ad} eleştiriyi olgunlukla karşıladı: "Haklısınız hocam, antrenmanda daha fazla yükleneceğim."`, `${ad} took the criticism maturely: "You're right, boss. I'll work harder in training."`); }
    else if ((k.ozg ?? 11) <= 8 || (k.bsk ?? 11) <= 7) { d = -3; cevap = T(`${ad} bu konuşmadan sonra bozuldu; kendine güveni sarsılmış görünüyor.`, `${ad} was upset by the conversation; his confidence looks shaken.`); }
    else { d = -1; cevap = T(`${ad} sessizce dinledi. Pek hoşuna gitmediği belli.`, `${ad} listened in silence. He clearly didn't like it.`); }
  } else if (tur === 'soz') {
    if (kar.soz?.[pid]) return { hata: T('Bu oyuncuya zaten forma sözü verdin.', 'You have already promised this player playing time.') };
    d = 3; cevap = T(`${ad} çok mutlu oldu: "Sözünüzü unutmayacağım hocam, hazır olacağım."`, `${ad} was delighted: "I won't forget your promise, boss. I'll be ready."`);
    (kar.soz ||= {})[pid] = { gun, kalan: 3, oynadi: 0 };
  } else if (tur === 'destek') {
    if (!o.sakat && v > 10) { d = 0.5; cevap = T(`${ad} gülümsedi: "Sağ olun hocam ama keyfim yerinde."`, `${ad} smiled: "Thanks, boss, but I'm in good spirits."`); }
    else { d = 2.5; cevap = o.sakat ? T(`${ad} duygulandı: "Bu dönemde yanımda olmanız çok önemli. Bir an önce döneceğim."`, `${ad} was moved: "Having you behind me right now means a lot. I'll be back as soon as I can."`) : T(`${ad} rahatladı: "Böyle bir konuşmaya ihtiyacım vardı hocam."`, `${ad} looked relieved: "I needed a talk like that, boss."`); }
  } else if (tur === 'ikna') {
    const t = kar.talep?.[pid]; if (!t || t.kabul) return { hata: T('Bu oyuncunun bekleyen bir transfer talebi yok.', 'This player has no pending transfer request.') };
    // sadakat, moral ve verilmiş forma sözü ikna şansını artırır; hırslı ve az oynayan zor ikna olur
    const p = clamp(0.3 + ((k.sad ?? 11) - 11) * 0.045 + (v - 8) * 0.03 + (kar.soz?.[pid] ? 0.2 : 0) - ((k.hir ?? 11) >= 15 && oynamaOrani < 0.4 ? 0.15 : 0), 0.05, 0.9);
    if ((hash(pid + gun) % 1000) / 1000 < p) {
      delete kar.talep[pid]; d = 3;
      cevap = T(`${ad} biraz düşündü ve talebini geri çekti: "Peki hocam, size güveniyorum. Formayı hak etmek için çalışacağım."`, `${ad} thought it over and withdrew his request: "OK boss, I trust you. I'll work to earn my place."`);
    } else {
      d = -1; t.ikna = (t.ikna || 0) + 1;
      cevap = T(`${ad} kararlı: "Hocam, saygım sonsuz ama burada istediğim kadar oynayamıyorum. Gitmek istiyorum."`, `${ad} is determined: "Boss, I have all the respect for you, but I'm not playing as much as I want here. I want to leave."`);
    }
  } else return null;
  moralEkle(kar, pid, d);
  kar.gorusme[pid] = gun;
  return { d, cevap, yeni: moralAl(kar, pid) };
}
/* ---------- transfer talebi: uzun süre mutsuz ya da yeteneğine göre az oynayan oyuncu gitmek ister (FM'deki gibi) ----------
   Haftalık bakılır: moral çok düşükse ya da ilk 11 kalitesindeyken çok az oynuyorsa huzursuzluk birikir; dört hafta sürerse
   oyuncu transfer talebinde bulunur. Talep açıkken morali her hafta biraz düşer. Menajer ikna etmeye çalışır ya da talebi kabul edip
   oyuncuyu sportif direktörün satış listesine koyar. Forma sözü verilmiş oyuncu talepte bulunmaz. */
export function huzursuzlukHaftalik(kar, D, oynamaOrani) {
  const K = D.kulupler[kar.kulup]; if (!K) return [];
  const O = K.oyuncular.map(id => D.oyuncular[id]).filter(Boolean);
  const ilk = [...O].sort((a, b) => b.ca - a.ca).slice(0, 13), esik = ilk.length ? ilk[ilk.length - 1].ca : 0;
  kar.huzur ||= {}; kar.talep ||= {};
  const bizde = new Set(K.oyuncular);
  for (const id of Object.keys(kar.talep)) if (!bizde.has(id)) delete kar.talep[id];      // satılan / ayrılan
  for (const id of Object.keys(kar.huzur)) if (!bizde.has(id)) delete kar.huzur[id];
  const yeni = [];
  for (const o of O) {
    const v = moralAl(kar, o.id), oran = oynamaOrani(o.id), k = o.kisilik || {};
    if (kar.talep[o.id]) { if (!kar.talep[o.id].kabul) moralEkle(kar, o.id, -0.6); continue; }
    const yetenekli = o.ca >= esik && o.yas >= 21 && o.yas <= 31 && !o.kiralik && !o.sakat;
    const kotu = v <= 6 || (yetenekli && oran < 0.25 && (k.hir ?? 11) >= 10);
    if (kotu && !kar.soz?.[o.id]) kar.huzur[o.id] = (kar.huzur[o.id] || 0) + 1;
    else if (kar.huzur[o.id]) kar.huzur[o.id] = Math.max(0, kar.huzur[o.id] - 1) || undefined;
    if ((kar.huzur[o.id] || 0) >= 4) { kar.talep[o.id] = { gun: kar.gun }; delete kar.huzur[o.id]; moralEkle(kar, o.id, -1.5); yeni.push(o); }
  }
  return yeni;
}
export const talepVar = (kar, pid) => !!kar?.talep?.[pid];

/* forma sözü takibi: her resmî maçtan sonra */
export function sozTakip(kar, D, ilk11) {
  const sonuc = [];
  for (const [pid, s] of Object.entries(kar.soz || {})) {
    if (!D.oyuncular[pid] || D.oyuncular[pid].kulup !== kar.kulup) { delete kar.soz[pid]; continue; }
    if (ilk11.includes(pid)) s.oynadi++;
    s.kalan--;
    if (s.kalan <= 0) {
      delete kar.soz[pid];
      if (s.oynadi >= 2) { moralEkle(kar, pid, 1.5); sonuc.push({ pid, tutuldu: true }); }
      else { moralEkle(kar, pid, -5); sonuc.push({ pid, tutuldu: false }); }
    }
  }
  return sonuc;
}

/* ---------- taraftar köşesi (kurmaca hesaplar, gerçek kişi yoktur) ---------- */
const slug = s => String(s || '').toLocaleLowerCase('tr-TR').normalize('NFKD').replace(/[̀-ͯ]/g, '').replace(/ı/g, 'i').replace(/[^a-z0-9]+/g, '');
function hesaplar(K) {
  const s = slug(K.sehir) || 'sehir', k = slug(K.kisa) || 'kulup', r = slug((K.ad.split(' ').slice(-1)[0] || '').split('-')[0]) || 'renk';
  return [`@${k}_yurekli`, `@kalearkasi_${s}`, `@${r}${k}`, `@tribun${s}`, `@${s}li_taraftar`, `@efsane_${k}`, `@${k}aski`, `@amigo_${s}`, `@${r}_kalpler`, `@kapali_${k}`];
}
const TT = {
  galibiyet: ['Bu takım bize çok yakışıyor! 💪', 'Üç puan cebimizde, şimdi sıradaki! 🔥', 'Hocanın planı tıkır tıkır işledi.', '{golcu} yine sahnede, adam şov yapıyor!', 'Tribünler doldu taştı, böyle devam! 🎉', 'Böyle oynarsak bu sezon bizi kimse durduramaz.'],
  farkli: ['Gol yağmuru! {skor} 🔥🔥', 'Rakibi sahadan sildik, bu takım başka!', 'Böyle bir maç yıllardır görmemiştim 😍', '{golcu} bugün ayrı bir dünyadaydı.'],
  beraberlik: ['Bir puan bir puandır ama bu maç kazanılırdı.', 'Ne kötü ne iyi, idare eder.', 'Son bölümde daha cesur olmalıydık.', 'Deplasmanda puan fena değil diyelim.', 'Bu kadroyla bu oyun yetmez, daha fazlası lazım.'],
  maglubiyet: ['Bugün hiç olmadı, kafamız sahada değildi 😤', 'Hocam bu dizilişle olmuyor!', 'Hemen toparlanmamız lazım, yoksa sezon kayar.', 'Moralleri bozmayalım, bir sonraki maça bakalım.', 'Orta saha yok gibiydi, rakip rahat oynadı.', 'Yönetim artık bir şeyler yapmalı.'],
  agir: ['Utanç verici bir gece. {skor} ne demek?! 😡', 'Bu skoru hak etmedik ama bu oyunla da bir yere varamayız.', 'Hoca istifa! (sinirle yazıyorum, sakinleşince silerim)', 'Taraftara özür borçlusunuz.'],
  derbiG: ['DERBİ BİZİM! Kimin büyük olduğu belli oldu 🏆', 'Derbi galibiyeti başka tat veriyor, bütün hafta keyif!', 'Komşuya selam olsun 😄'],
  derbiM: ['Derbi kaybedilmez, kaybedilmemeli…', 'Bir hafta sokağa çıkamam, iş yerinde rezil olacağım 😩', 'Derbi kaybetmek her şeyden kötü.'],
  gelen: ['{oyuncu} hoş geldin! Formayı ter içinde bırak 💪', '{oyuncu} transferi tam ihtiyacımız olandı.', 'Sportif direktöre teşekkürler, {oyuncu} iyi iş.'],
  giden: ['{oyuncu} gitti mi? Yerini kim dolduracak?', '{oyuncu} için teşekkürler, yolun açık olsun.', 'Bu satış hiç içime sinmedi…'],
  kupaTur: ['Kupada yolumuza devam! 🏅', 'Tur geldi, şimdi kupayı istiyoruz!'],
  kupaElendi: ['Kupaya veda etmek acı verdi.', 'Bu kupa bu sene bizim olmalıydı…'],
  sampiyon: ['ŞAMPİYON! 🏆🏆🏆', 'Bu gecenin sabahı yok! Şampiyonuz!', 'Hocam heykelini dikeceğiz!'],
};
const TT_EN = {
  galibiyet: ['This team suits us so well! 💪', 'Three points in the bag, bring on the next one! 🔥', "The gaffer's plan worked like clockwork.", '{golcu} steals the show again!', 'Packed stands, keep it going! 🎉', 'Play like this and nobody stops us this season.'],
  farkli: ['Goals galore! {skor} 🔥🔥', 'Wiped them off the pitch, this team is something else!', "Haven't seen a game like that in years 😍", '{golcu} was on another planet today.'],
  beraberlik: ['A point is a point, but we should have won that.', 'Not bad, not great, it will do.', 'We needed to be braver at the end.', "A point away from home isn't bad, I suppose.", "This isn't enough with this squad, we need more."],
  maglubiyet: ["Nothing went right today, heads weren't in it 😤", "Boss, this formation isn't working!", 'We need to bounce back now or the season slips away.', "Let's not get down, on to the next one.", 'No midfield at all, they played as they liked.', 'The board has to do something now.'],
  agir: ['A night of shame. {skor}, seriously?! 😡', "We didn't deserve that score, but we won't get anywhere playing like this.", "Manager out! (angry typing, I'll delete it when I calm down)", 'You owe the fans an apology.'],
  derbiG: ['THE DERBY IS OURS! Everyone knows who is boss 🏆', 'A derby win tastes different, smiling all week!', 'Greetings to the neighbours 😄'],
  derbiM: ["You don't lose a derby, you just don't…", "Can't leave the house for a week, I'll be mocked at work 😩", 'Losing a derby is the worst feeling.'],
  gelen: ['Welcome {oyuncu}! Leave your sweat on that shirt 💪', '{oyuncu} is exactly the signing we needed.', 'Thanks to the director of football, good work on {oyuncu}.'],
  giden: ["{oyuncu} is gone? Who's going to replace him?", 'Thanks for everything, {oyuncu}, all the best.', "I don't feel good about this sale at all…"],
  kupaTur: ['Through in the cup! 🏅', "We're through, now we want the trophy!"],
  kupaElendi: ['Going out of the cup hurts.', 'This cup should have been ours this year…'],
  sampiyon: ['CHAMPIONS! 🏆🏆🏆', "This night will never end! We're champions!", "Boss, we're building you a statue!"],
};
export function taraftarPaylas(kar, D, baglam, degisken = {}, gun = kar.gun, n = 3) {
  const K = D.kulupler[kar.kulup]; if (!K) return;
  const H = hesaplar(K), L = (DILK.en ? TT_EN : TT)[baglam]; if (!L) return;
  const t0 = hash(baglam + gun + (degisken.skor || '') + (degisken.oyuncu || ''));
  const sec = [];
  for (let i = 0; i < n; i++) {
    const metin = L[(t0 + i * 7) % L.length].replace('{skor}', degisken.skor || '').replace('{golcu}', degisken.golcu || T('golcümüz', 'our striker')).replace('{oyuncu}', degisken.oyuncu || T('yeni transfer', 'the new signing'));
    if (sec.some(x => x.metin === metin)) continue;
    sec.push({ gun, kim: H[((t0 >>> 3) + i * 3) % H.length], metin, ton: ['galibiyet', 'farkli', 'derbiG', 'gelen', 'kupaTur', 'sampiyon'].includes(baglam) ? '+' : ['maglubiyet', 'agir', 'derbiM', 'giden', 'kupaElendi'].includes(baglam) ? '-' : '0' });
  }
  (kar.taraftar ||= []).unshift(...sec);
  if (kar.taraftar.length > 30) kar.taraftar.length = 30;
}
