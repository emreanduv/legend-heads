/* 🧠 Akıllı Ekip'in temeli (4.38): bilgi kapısı ve öneri kalıbı. Henüz hiçbir ekrana ya da karara bağlı değildir; oyunu değiştirmez.
   1. Bilgi kapısı, gorunen(S, o): ekip oyuncuyu yalnız buradan okur ve menajerin ekranda gördüğünden fazlasını bilmez.
   2. Öneri kalıbı, oneriKur(S, {…}): gerekçedeki sayılar elle yazılmaz, KAYNAK'tan okunup değeriyle saklanır; denetle() onları oyundan yeniden hesaplar. */
import { T, gunAy, paraYazi } from './metin.js';
import { yildiz } from './dunya.js';
import { formOrt } from './taktik.js';
import { bilgiYuzde, bilinir, ozAralik } from './muzakere.js';
import { scoutAlgisi } from './scout.js';
import { yukler } from './diriKadro.js';
import { isAl } from './yonetimTarzi.js';

export const YILDIZ_REF = 170;                                    // ekrandaki yıldızın ölçüsü (ui/ekranlar.js YREF; test eşitliği denetler)

/* ---------- bilgi kapısı ---------- */
/* Ham yetenek ve potansiyel sayısı dışarı çıkmaz, yalnız ekrandaki yarım yıldız çıkar. Bilinmeyen potansiyel scout tahminidir (paTahmin).
   Gizli sakatlık eğilimi hiç okunmaz. Kondisyon, form ve moral yalnız kendi kadromuzda bilinir. */
export function gorunen(S, o) {
  if (!o) return null;
  const kar = S.kariyer, benim = !!kar?.kulup && o.kulup === kar.kulup, bilir = bilinir(S, o), y = yildiz(o.ca, YILDIZ_REF), s = o.sozlesme;
  return Object.freeze({
    id: o.id, ad: o.soyad || o.ad, kulup: o.kulup || null, yas: o.yas, mevki: o.mevki, ikinci: Object.freeze([...(o.ikinci || [])]), uyruk: o.uyruk, benim, bilgi: bilgiYuzde(S, o),
    yildiz: y, pa: bilir ? yildiz(o.pa, YILDIZ_REF) : Math.max(y, yildiz(scoutAlgisi(S, o)[1], YILDIZ_REF)), paTahmin: !bilir,
    oz: k => o.oz?.[k] == null ? null : bilir ? [o.oz[k], o.oz[k]] : ozAralik(S, o, k),          // [en az, en çok]
    deger: o.deger ?? null, maas: o.kulup ? s?.maas ?? null : null, soz: o.kulup ? s?.bitis ?? null : null,
    sakat: o.sakat ? Object.freeze({ tur: o.sakat.tur, bitis: o.sakat.bitis }) : null,
    kond: benim ? Math.round(o.kondisyon ?? 100) : null, form: benim ? yuvar1(formOrt(o)) : null, moral: benim ? o.moral ?? null : null,
  });
}
const yuvar1 = v => v == null ? null : Math.round(v * 10) / 10;

/* ---------- sayıların kaynağı ---------- */
const ond = v => T(v.toFixed(1).replace('.', ','), v.toFixed(1)), yz = v => T(String(v).replace('.', ','), String(v));
const gunFark = (a, b) => Math.round((Date.parse(String(b).slice(0, 10)) - Date.parse(String(a).slice(0, 10))) / 864e5);
const kulup = S => S.D.kulupler[S.kariyer.kulup];
/* oku(S, g): g oyuncunun görünen hâli, kulüp kaynaklarında null. Bilinmiyorsa null döner. yaz(v, g): cümlecik. oyuncu: 1 → oyuncu ister */
export const KAYNAK = {
  yas: { oyuncu: 1, oku: (S, g) => g.yas, yaz: v => T(`${v} yaşında`, `aged ${v}`) },
  yildiz: { oyuncu: 1, oku: (S, g) => g.yildiz, yaz: v => T(`yeteneği ${yz(v)} yıldız`, `ability ${yz(v)} ${v === 1 ? 'star' : 'stars'}`) },
  pa: { oyuncu: 1, oku: (S, g) => g.paTahmin ? null : g.pa, yaz: v => T(`potansiyeli ${yz(v)} yıldız`, `potential ${yz(v)} ${v === 1 ? 'star' : 'stars'}`) },
  paTahmin: { oyuncu: 1, oku: (S, g) => g.paTahmin ? g.pa : null, yaz: v => T(`scout tahminine göre potansiyeli ${yz(v)} yıldız`, `scouts estimate his potential at ${yz(v)} ${v === 1 ? 'star' : 'stars'}`) },
  kond: { oyuncu: 1, oku: (S, g) => g.kond, yaz: v => T(`kondisyonu %${v}`, `condition ${v}%`) },
  form: { oyuncu: 1, oku: (S, g) => g.form, yaz: v => T(`son maçlarda not ortalaması ${ond(v)}`, `average rating ${ond(v)} in recent matches`) },
  yuk: { oyuncu: 1, oku: (S, g) => { const y = g.benim ? yukler(S.kariyer, S.kariyer.gun)[g.id] : null; return y ? [...y] : null; }, yaz: v => T(`son ${v[1]} günde ${v[0]} maç`, `${v[0]} ${v[0] === 1 ? 'match' : 'matches'} in the last ${v[1]} ${v[1] === 1 ? 'day' : 'days'}`) },
  soz: { oyuncu: 1, oku: (S, g) => g.soz, yaz: v => T(`sözleşmesi 30 Haziran ${v} günü bitiyor`, `his contract ends on 30 June ${v}`) },
  deger: { oyuncu: 1, oku: (S, g) => g.deger, yaz: v => T(`piyasa değeri ${paraYazi(v)}`, `market value ${paraYazi(v)}`) },
  sakat: { oyuncu: 1, oku: (S, g) => g.sakat?.bitis ?? null, yaz: v => T(`sakat, tahmini dönüşü ${gunAy(v)}`, `injured, expected back ${gunAy(v)}`) },
  butce: { oku: S => kulup(S).butce ?? null, yaz: v => T(`transfer bütçemiz ${paraYazi(v)}`, `our transfer budget is ${paraYazi(v)}`) },
  yaklasan: { oku: S => { const k = S.kariyer; return k.gun ? (k.sezon?.maclar || []).filter(m => !m.s && (m.ev === k.kulup || m.dep === k.kulup) && gunFark(k.gun, m.zaman) >= 0 && gunFark(k.gun, m.zaman) <= 10).length : null; }, yaz: v => T(`önümüzdeki 10 günde ${v} maç`, `${v} ${v === 1 ? 'match' : 'matches'} in the next 10 days`) },
};
const oku = (S, k, pid) => { const x = KAYNAK[k]; if (!x) throw new Error(`bilinmeyen kaynak: ${k}`); const g = x.oyuncu ? gorunen(S, S.D.oyuncular[pid]) : null; return x.oyuncu && !g ? null : x.oku(S, g) ?? null; };

/* ---------- öneri kalıbı ---------- */
export const KIM = { sd: ['sd', '💼', 'Sportif direktör', 'Sporting director'], yrd: ['yardimci', '🧑‍🏫', 'Yardımcı antrenör', 'Assistant coach'], kond: ['kondisyoner', '🏃', 'Kondisyoner', 'Fitness coach'] };
/* konu → Yönetim tarzı satırı: yetkiyi oradaki ayar belirler */
export const KONU = { kadro: 'kadro', sozlesme: 'sozlesme', alim: 'alim', satis: 'satis', kiralik: 'kiralik', antrenman: 'antrenman' };
export const GUVEN = { emin: ['Eminim', 'I am sure'], sanirim: ['Sanırım', 'I think so'], degil: ['Emin değilim', 'I am not sure'] };
const BASKA_YOK = ['Başka uygun seçenek yok.', 'There is no other suitable option.'];

/* personel puanı ağır basar; oyuncuyu ne kadar tanıdığımız onu düşürür */
export const guvenBul = (puan, bilgi = 100) => { const g = puan / 20 * 0.6 + bilgi / 100 * 0.4; return g >= 0.8 ? 'emin' : g >= 0.5 ? 'sanirim' : 'degil'; };

/* cümleler [tr, en] biçimindedir, oyuncu adı {0}, {1} ile girer. Rakam yazılamaz: sayı yalnız gerekçede ve kaynağıyla olur */
function cumle(x, alan, n) {
  if (!Array.isArray(x) || x.length !== 2 || x.some(s => typeof s !== 'string' || !s)) throw new Error(`${alan}: [tr, en] olmalı`);
  for (const s of x) { const yer = [...s.matchAll(/\{(\d+)\}/g)]; if (/\d/.test(s.replace(/\{\d+\}/g, ''))) throw new Error(`${alan}: rakam yalnız gerekçede olur`); if (yer.some(m => +m[1] >= n)) throw new Error(`${alan}: olmayan oyuncu yeri`); }
  return [...x];
}
/* x: { kim, konu, pid: [oyuncular], ne, neden: [[kaynak, oyuncu sırası]], risk, baska, son }. Bilinen tek gerekçe yoksa öneri de yoktur (null) */
export function oneriKur(S, { kim, konu, pid = [], ne, neden = [], risk, baska = null, son = null }) {
  if (!KIM[kim] || !KONU[konu]) throw new Error('bilinmeyen kişi ya da konu');
  if (!S.kariyer?.kulup || S.kariyer.issiz || !kulup(S) || pid.some(id => !S.D.oyuncular[id])) return null;
  const L = [];
  for (const [k, i = 0] of neden) { const v = oku(S, k, pid[i]); if (v != null && L.length < 3) L.push(KAYNAK[k].oyuncu ? { k, i, v } : { k, v }); }
  const n = { kim, konu, gun: S.kariyer.gun || S.D.bugun || null, pid: [...pid], ne: cumle(ne, 'ne', pid.length), neden: L, risk: cumle(risk, 'risk', pid.length), baska: cumle(baska || BASKA_YOK, 'baska', pid.length), son };
  n.guven = guvenBul(kulup(S).ekip?.[KIM[kim][0]] ?? 8, pid.length ? Math.min(...pid.map(id => gorunen(S, S.D.oyuncular[id]).bilgi)) : 100);
  return L.length ? n : null;
}
/* yetki saklanmaz: ayar değişince bekleyen öneriye de hemen uyar. yrd: yapar ve özete yazar · sor: onay ister · ben: yalnız uyarır */
export const yetki = (S, n) => { const v = isAl(S, KONU[n.konu]); return v === 'sor' || v === 'ben' ? v : 'yrd'; };
/* saklanan sayıları oyundan yeniden hesaplar; tutmayanların listesi. Öneri günü denetlenir; sonraki günlerde "artık geçerli mi" sorusunu yanıtlar */
export const denetle = (S, n) => n.neden.map(x => ({ ...x, simdi: oku(S, x.k, n.pid[x.i]) })).filter(x => JSON.stringify(x.simdi) !== JSON.stringify(x.v));
/* aynı konu, bir şey değişmeden yeniden yazılmaz */
export const ayniOneri = (a, b) => !!a && !!b && ['kim', 'konu', 'pid', 'ne', 'neden'].every(k => JSON.stringify(a[k]) === JSON.stringify(b[k]));

/* ekrana yazılacak hâli, seçili dilde */
export function oneriYazi(S, n) {
  const ad = i => { const o = S.D.oyuncular[n.pid[i]]; return o ? o.soyad || o.ad : T('ayrılan oyuncu', 'a player who left'); }, y = x => T(...x).replace(/\{(\d+)\}/g, (m, i) => ad(+i));
  const coklu = n.pid.length > 1, [, ikon, tr, en] = KIM[n.kim];
  return { kim: `${ikon} ${T(tr, en)}`, ne: y(n.ne), neden: n.neden.map(x => { const s = KAYNAK[x.k].yaz(x.v); return KAYNAK[x.k].oyuncu && coklu ? `${ad(x.i)}: ${s}` : s; }), risk: y(n.risk), baska: y(n.baska), guven: T(...GUVEN[n.guven]), son: n.son ? gunAy(n.son) : null };
}
