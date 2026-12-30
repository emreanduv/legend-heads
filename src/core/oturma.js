/* Taktik alışkanlığı: takım, dizilişi ve oyun tarzını haftalarla öğrenir. Kayıtta kar.oturma = { kulup, d: { diziliş: 0–100 }, s: { 'pres:yuksek': 0–100 }, taze, kapali }.
   Eski kayıtta (alan yoksa) o an kullanılan taktik oturmuş başlar. Yeni görevde (taze) ilk resmî maça kadar denemeler serbesttir, sahaya çıkılan taktik oturmuş sayılır.
   Rakip takımlar da aynı hesaptan geçer. Alışkanlık yalnız eksiltir; tek artı ekoldür: aynı dizilişte ısrar eden takımın kimliği (o.ek = { dz, n: hafta }). */
import { DIZILIS, OYUN, rakipTaktik } from './taktik.js';
import { gunFark } from './takvim.js';

export const TABAN = 30, HAFTA = 14, IKINCI = 7, UNUT = 3;     // hiç çalışılmamış taktik; haftalık kazanç; çalışılan ikinci taktik; kullanılmayanın haftalık kaybı
/* 0 puanın bütün özelliklerdeki karşılığı (motor birimi: 1 = 10 özellik puanı). 4.32 ölçümü, aynı tohumla eşli maçlar: −0,075 → maç başına −0,22 puan (±0,05; 1100 maç),
   −0,1 → −0,27 (±0,06; 960), −0,3 → −0,62 (±0,06; 960). 0,1 ile yarı bilinen düzen (50 puan, −0,05) aradan okununca yaklaşık −0,15 puandır ve birkaç haftada sıfırlanır. */
export const GUC = 0.1;
const YOL = { zihniyet: ['savunma', 'dengeli', 'hucum'], pres: ['dusuk', 'orta', 'yuksek'] }, sinir = v => Math.max(0, Math.min(100, v));

/* taktiğin tarz parçaları: zihniyet, pres ve dört takım talimatı (Otomatik'te dördü birden 'oto') */
export const tarz = T => ['zihniyet:' + (T?.zihniyet || 'dengeli'), 'pres:' + (T?.pres || 'orta'), ...OYUN.map(([k]) => `${k}:${T?.oyun ? T.oyun[k] || 0 : 'oto'}`)];
/* iki dizilişin ortak yerleri (0–1) */
const ortak = {};
export function benzer(a, b) {
  if (a === b) return 1; const k = a < b ? a + '|' + b : b + '|' + a; if (ortak[k] != null) return ortak[k];
  const kalan = (DIZILIS[b] || []).map(y => y[0]); let n = 0;
  for (const [y] of DIZILIS[a] || []) { const i = kalan.indexOf(y); if (i >= 0) { n++; kalan.splice(i, 1); } }
  return ortak[k] = n / 11;
}
const uzak = (a, b) => { const [k, x] = a.split(':'), [k2, y] = b.split(':'); if (k !== k2) return null; if (x === y) return 0; if (x === 'oto' || y === 'oto') return 1; const Y = YOL[k]; return Math.abs(Y ? Y.indexOf(x) - Y.indexOf(y) : x - y); };
/* bilinen bir dizilişe ya da tarza yakın olan sıfırdan başlamaz */
export const dizilisPuan = (o, dz) => { let e = Math.max(TABAN, o.d[dz] || 0); for (const [k, v] of Object.entries(o.d)) e = Math.max(e, v * benzer(k, dz) ** 2); return e; };
const parcaPuan = (o, p) => { let e = Math.max(TABAN, o.s[p] || 0); for (const [k, v] of Object.entries(o.s)) { const u = uzak(k, p); if (u) e = Math.max(e, v - 30 * u); } return e; };
export const tarzPuan = (o, T) => { const P = tarz(T); return P.reduce((a, p) => a + parcaPuan(o, p), 0) / P.length; };
const topla = (d, s) => 0.6 * d + 0.4 * s;

const oturmus = (T, v = 100) => ({ d: { [T.dizilis]: v }, s: Object.fromEntries(tarz(T).map(p => [p, v])) });
export function oturmaAl(kar, T) {
  const o = kar.oturma;
  if (!o) kar.oturma = { kulup: kar.kulup, ...oturmus(T) };
  else if (o.kulup !== kar.kulup || !o.d || !o.s) kar.oturma = { kulup: kar.kulup, ...oturmus(T), taze: 1, ...(o.kapali ? { kapali: 1 } : {}) };
  return kar.oturma;
}
/* ekol: oturmuş (90+) taktikle geçen her hafta 1 artar, EKOL_TAM haftada tamamlanır. Diziliş değişince birden silinmez, haftada 4 azalır.
   Alanı olmayan kayıtta kulüpteki biten sezonlar sayılır; hiç değiştirmeden oynamış menajer güncellemede sıfırdan başlamaz.
   Güncelleme anında yeni bir diziliş deneniyorsa geçmiş sezonlar ek.bek'te bekler, ilk oturan (90+) dizilişe bir kez yazılır. */
export const EKOL_TAM = 120, EKOL_GUC = 0.03;
export function ekolAl(kar, T) {
  const o = oturmaAl(kar, T);
  if (!o.ek?.dz) { const g = o.taze ? 0 : Math.min(EKOL_TAM, 40 * (kar.gecmis || []).filter(g => g.kid === kar.kulup).length); o.ek = { dz: T.dizilis, n: 0, ...(g ? { bek: g } : {}) }; }
  if (o.ek.bek && o.ek.dz === T.dizilis && toplamPuan(o, T) >= 90) { o.ek.n = Math.max(o.ek.n, o.ek.bek); delete o.ek.bek; }
  return o.ek;
}
export const ekolPay = (kar, T) => { const o = oturmaAl(kar, T); if (o.taze || o.kapali) return 0; const e = ekolAl(kar, T); return e.dz === T.dizilis ? e.n / EKOL_TAM : 0; };
function ekolHafta(kar, T) { const e = ekolAl(kar, T); if (e.dz === T.dizilis) { if (toplamPuan(kar.oturma, T) >= 90) e.n = Math.min(EKOL_TAM, e.n + 1); } else if ((e.n -= 4) <= 0) kar.oturma.ek = { dz: T.dizilis, n: 0, ...(e.bek ? { bek: e.bek } : {}) }; }
/* ekran için: { d, s, top } tam sayılar */
export function oturmaPuan(kar, T) {
  const o = oturmaAl(kar, T); if (o.taze) return { d: 100, s: 100, top: 100 };
  const d = dizilisPuan(o, T.dizilis), s = tarzPuan(o, T); return { d: Math.round(d), s: Math.round(s), top: Math.round(topla(d, s)) };
}
/* resmî maça çıkarken: serbest deneme dönemi biter */
export function sahayaCik(kar, T) { const o = oturmaAl(kar, T); if (o.taze) { Object.assign(o, oturmus(T)); delete o.taze; } return o; }
/* pazartesi: kullanılan taktik oturur, çalışılan ikinci taktik yarı hızla ilerler, ötekiler yavaşça unutulur */
export function haftalikOturma(kar, T, ikinci = null) {
  const o = oturmaAl(kar, T); if (o.taze || o.kapali) return o;
  const ileri = (t, n) => ({ d: [[t.dizilis, Math.min(100, dizilisPuan(o, t.dizilis) + n)]], s: tarz(t).map(p => [p, Math.min(100, parcaPuan(o, p) + n)]) });
  const A = ileri(T, HAFTA), B = ikinci ? ileri(ikinci, IKINCI) : { d: [], s: [] };
  for (const k of ['d', 's']) {
    const yeni = {}; for (const [a, v] of Object.entries(o[k])) if (v - UNUT > TABAN) yeni[a] = v - UNUT;
    for (const [a, v] of [...B[k], ...A[k]]) yeni[a] = Math.max(yeni[a] || 0, v);
    o[k] = yeni;
  }
  ekolHafta(kar, T);
  return o;
}
/* motora giden: her dizilişin özellik düzeltmesi (maçta diziliş değişirse yenisinin alışkanlığı geçerlidir). T: menajerin kalıcı taktiği */
export function oturmaMotor(o, T) {
  if (!o || o.kapali) return null; const s = tarzPuan(o, T);
  return Object.fromEntries(Object.keys(DIZILIS).map(dz => [dz, (topla(dizilisPuan(o, dz), s) - 100) / 100 * GUC + (o.ek?.dz === dz ? o.ek.n / EKOL_TAM * EKOL_GUC : 0)]));
}
/* rakip: tam kadroyla oynadığı diziliş ve hocasının tarzı oturmuştur; hoca yeniyse takım onu da haftalarla öğrenir */
const EV = new WeakMap();
export function rakipOturma(D, kid, T, { hocaGun = null, gun = null } = {}) {
  const K = D.kulupler[kid], imza = K.oyuncular.map(id => id + ':' + D.oyuncular[id]?.ca).join(); let e = EV.get(K);
  if (e?.imza !== imza) EV.set(K, e = { imza, dz: rakipTaktik(D, kid, () => true).dizilis });
  const hafta = hocaGun && gun ? Math.max(0, Math.floor(gunFark(hocaGun, gun) / 7)) : null, v = hafta == null ? 100 : sinir(44 + HAFTA * hafta);
  return { kulup: kid, ...oturmus({ ...T, dizilis: e.dz }, Math.min(100, v)) };
}
export const toplamPuan = (o, T) => Math.round(topla(dizilisPuan(o, T.dizilis), tarzPuan(o, T)));
