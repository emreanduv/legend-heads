/* Sezon öncesi hazırlık kampı (Serbest Sezon): ilk resmî maça kadar cumartesileri hazırlık maçı. Rakipleri yardımcı seçer (Otomatik) ya da menajer.
   Oynayan oyuncu maç temposu kazanır; tempo ilk resmî maçtan sonraki beş haftada küçük bir artıdır, hiç oynamayan ağır başlar.
   Sonuçlar puan durumuna, istatistiğe ve para işlerine karışmaz. Kayıt: kar.hazirlik = { sezon, ilk, oto, L: [{ id, gun, tur, rak, ev, s, gol }], n: { oyuncu: puan } } */
import { rng, hash, clamp } from './rng.js';
import { T, A } from './metin.js';
import { gunAl, gunEkle, gunFark, haftaGunu, gunYazi } from './takvim.js';
import { kulupGucu } from './dunya.js';
import * as SZ from './sezon.js';
import { oynayamaz } from './kural.js';
import { sakatlikUret, sakatla, macRiski } from './saglik.js';
import { moralEkle } from './iliski.js';

export const HAZ_TUR = { kolay: ['Kolay rakip', 'Weaker side', -26, -9, 0.8], denk: ['Dengimiz', 'Even match', -5, 5, 1], guclu: ['Güçlü rakip', 'Stronger side', 7, 24, 1.3] };
export const HAZ_EN_COK = 6, HAZ_SURE = 35;
const SIRA = ['kolay', 'denk', 'guclu', 'denk', 'kolay', 'denk'];
export const hazTurYazi = t => T(HAZ_TUR[t][0], HAZ_TUR[t][1]);

/* rakip: başka ligden, istenen güçte bir kulüp. Uygunu yoksa güç farkı en yakın olan */
function rakipBul(D, kar, tur, tohum, disla) {
  const ben = D.kulupler[kar.kulup], g = kulupGucu(D, ben.id), [, , a, b] = HAZ_TUR[tur], r = rng(hash(tohum));
  const L = Object.values(D.kulupler).filter(k => k.id !== ben.id && k.lig !== ben.lig && !disla.has(k.id)).map(k => [k.id, kulupGucu(D, k.id) - g]).filter(x => Number.isFinite(x[1]));
  if (!L.length) return null;
  const U = L.filter(x => x[1] >= a && x[1] <= b), orta = (a + b) / 2;
  return U.length ? U[Math.floor(r() * U.length)][0] : L.sort((x, y) => Math.abs(x[1] - orta) - Math.abs(y[1] - orta) || (x[0] < y[0] ? -1 : 1))[0][0];
}
const bosGunler = (kar, H) => { const L = []; for (let g = gunEkle(kar.gun, 2); g <= gunEkle(H.ilk, -5); g = gunEkle(g, 1)) if ([3, 6].includes(haftaGunu(g)) && !H.L.some(m => Math.abs(gunFark(m.gun, g)) < 3)) L.push(g); return L; };
const kullanilan = H => new Set(H.L.map(m => m.rak));
function ekle(D, kar, H, gun, tur, ev) {
  const id = `h${H.sezon}-${H.no = (H.no || 0) + 1}`, rak = rakipBul(D, kar, tur, id + kar.kulup + (D.tohum || 0), kullanilan(H)); if (!rak) return null;
  const m = { id, gun, tur, rak, ev, s: null }; H.L.push(m); H.L.sort((a, b) => a.gun < b.gun ? -1 : 1); return m;
}
function otoKur(D, kar, H) {
  H.L = H.L.filter(m => m.s); let i = H.L.length;
  for (const g of bosGunler(kar, H)) { if (i >= HAZ_EN_COK) break; if (haftaGunu(g) !== 6 || gunFark(kar.gun, g) < 7) continue; ekle(D, kar, H, g, SIRA[i], i % 2 === 0); i++; }
}
/* bu sezonun kampı; sezon başladıysa ya da mod uygun değilse null */
export function hazirlikAl(S) {
  const D = S.D, kar = S.kariyer, sz = kar?.sezon;
  if (!D || !sz || sz.tur !== 'serbest' || kar.issiz || kar.emekli || !kar.gun) return null;
  const H = kar.hazirlik; if (H?.sezon === sz.sezon && H.kulup === kar.kulup) return H;
  const B = SZ.benimMaclar(sz), sm = SZ.siradaki(sz); if (!sm?.zaman || B.some(m => m.s) || gunFark(kar.gun, gunAl(sm.zaman)) < 9) return null;
  const y = kar.hazirlik = { sezon: sz.sezon, kulup: kar.kulup, ilk: gunAl(sm.zaman), oto: kar.ayar?.haz !== 'ben', L: [], n: {} };
  if (y.oto) otoKur(D, kar, y); return y;
}
export const hazAcik = (kar, H) => !!H && kar.gun < H.ilk;
export const hazBugun = (kar, H) => H?.L.find(m => m.gun === kar.gun && !m.s) || null;
const degisir = (kar, H, id) => { const m = H?.L.find(x => x.id === id); return m && !m.s && m.gun > kar.gun ? m : null; };
export function hazOto(S) { const H = hazirlikAl(S); if (!hazAcik(S.kariyer, H)) return false; H.oto = true; otoKur(S.D, S.kariyer, H); return true; }
export function hazTurSec(S, id, tur) { const H = hazirlikAl(S), m = degisir(S.kariyer, H, id); if (!m || !HAZ_TUR[tur]) return false; const r = rakipBul(S.D, S.kariyer, tur, `${id}${tur}${H.no = (H.no || 0) + 1}`, kullanilan(H)); if (!r) return false; m.tur = tur; m.rak = r; H.oto = false; return true; }
export function hazSaha(S, id) { const H = hazirlikAl(S), m = degisir(S.kariyer, H, id); if (!m) return false; m.ev = !m.ev; H.oto = false; return true; }
export function hazSil(S, id) { const H = hazirlikAl(S), m = degisir(S.kariyer, H, id); if (!m) return false; H.L = H.L.filter(x => x !== m); H.oto = false; return true; }
export const hazEklenir = (kar, H) => hazAcik(kar, H) && H.L.length < HAZ_EN_COK && bosGunler(kar, H).length > 0;
export function hazEkle(S) { const kar = S.kariyer, H = hazirlikAl(S); if (!hazEklenir(kar, H)) return false; const B = bosGunler(kar, H), g = B.find(x => haftaGunu(x) === 6) || B[0]; if (!ekle(S.D, kar, H, g, 'denk', H.L.length % 2 === 0)) return false; H.oto = false; return true; }

/* sonuç: s = [biz, rakip]; oynayan = bizim oyuncular */
export function hazIsle(S, m, s, oynayan, gol = []) {
  const D = S.D, kar = S.kariyer, H = kar.hazirlik; if (!H || m.s) return;
  m.s = s; m.gol = gol.slice(0, 9); const p = HAZ_TUR[m.tur][4], fark = s[0] - s[1];
  const d = fark > 0 ? (m.tur === 'guclu' ? 0.4 : 0.2) : fark <= -3 ? -0.3 : 0;
  for (const id of new Set(oynayan)) { if (D.oyuncular[id]?.kulup !== kar.kulup) continue; H.n[id] = Math.round(((H.n[id] || 0) + p) * 10) / 10; if (d) moralEkle(kar, id, d); }
}
export const hazKadro = (D, kar) => D.kulupler[kar.kulup].oyuncular.map(id => D.oyuncular[id]).filter(o => o && !o.sakat && !oynayamaz(o));
/* menajer maça çıkmadıysa takımı yardımcı yönetir: en az oynayanlara öncelik vererek 18 oyuncu kullanır */
export function hazYardimci(S, m) {
  const D = S.D, kar = S.kariyer, H = kar.hazirlik, r = rng((hash(m.id + kar.kulup) ^ (D.tohum || 0)) >>> 0), K = D.kulupler[kar.kulup];
  const O = K.oyuncular.map(id => D.oyuncular[id]).filter(o => o && !o.sakat && !oynayamaz(o)).sort((a, b) => b.ca - a.ca).slice(0, 26).sort((a, b) => (H.n[a.id] || 0) - (H.n[b.id] || 0) || b.ca - a.ca);
  const kl = O.filter(o => o.mevki === 'KL').slice(0, 2), oyn = [...kl.slice(0, 1), ...O.filter(o => o.mevki !== 'KL').slice(0, 16), ...kl.slice(1)];
  const s = m.ev ? SZ.hizliSkor(D, kar.kulup, m.rak, r) : SZ.hizliSkor(D, m.rak, kar.kulup, r).reverse();
  const gol = SZ.golleriDagit(D, kar.kulup, s[0], r, 0, oyn).filter(g => !g.kk).map(g => g.id).filter(id => D.oyuncular[id]?.kulup === kar.kulup), sakat = [];
  for (const o of oyn) { const k = Math.max(40, Math.round((kar.kond?.[o.id] ?? o.kondisyon ?? 100) - 14 - r() * 8)); (kar.kond ||= {})[o.id] = k; o.kondisyon = k; if (r() < macRiski(o, 1) * 0.5) { sakatla(D, o, sakatlikUret(o, r, K, m.gun)); sakat.push(o); } }
  hazIsle(S, m, s, oyn.map(o => o.id), gol); return { s, sakat };
}
const ad = o => o ? [o.ad, o.soyad].filter(Boolean).join(' ') : '';
const golYazi = (D, m) => { const n = {}; for (const id of m.gol || []) n[id] = (n[id] || 0) + 1; return Object.entries(n).map(([id, x]) => ad(D.oyuncular[id]) + (x > 1 ? ` (${x})` : '')).join(', '); };
/* günlük akış: bugün oynanmadan geçilen maçı yardımcı yönetir; yarın maç varsa haber verir */
export function hazirlikGunluk(S, bugun, yarin, posta) {
  const D = S.D, kar = S.kariyer, ilkMi = kar.hazirlik?.sezon !== kar.sezon?.sezon, H = hazirlikAl(S); if (!H) return;
  if (ilkMi && H.L.length) posta({ kat: 'antrenman', onem: 1, anahtar: `kamp-${H.sezon}`, baslik: T('🏕️ Sezon öncesi hazırlık programı', '🏕️ Pre-season programme'),
    metin: T(`Hocam, ilk resmî maça kadar ${H.L.length} hazırlık maçı ayarladım. Oynayan oyuncular maç temposu kazanır, sezona hızlı girer. Rakipleri ve sahayı Fikstür ekranından değiştirebilirsiniz.\n\n`, `Boss, I have arranged ${H.L.length} friendlies before our first competitive match. Players who feature gain match sharpness and start the season faster. You can change the opponents and venues on the Fixtures screen.\n\n`) + H.L.map(m => `• ${gunYazi(m.gun)}: ${A(D.kulupler[m.rak].ad)} (${m.ev ? T('ev', 'home') : T('deplasman', 'away')})`).join('\n'),
    eylem: { act: 'nav', v: 'fikstur', etiket: T('📅 Fikstüre git', '📅 Go to fixtures') } });
  const m = H.L.find(x => x.gun === bugun && !x.s), rak = x => A(D.kulupler[x.rak].ad);
  if (m && hazKadro(D, kar).length < 11) { H.L = H.L.filter(x => x !== m);          // sahaya 11 kişi çıkmıyor: maç iptal, neden yazılır
    posta({ kat: 'antrenman', onem: 1, anahtar: `haz-iptal-${m.id}`, baslik: T(`Hazırlık maçı iptal: ${rak(m)}`, `Friendly called off: ${rak(m)}`), metin: T('Sahaya çıkacak 11 sağlam oyuncumuz yoktu, maçı iptal ettim.', 'We did not have 11 fit players, so I called the match off.') });
  } else if (m) { const { s, sakat } = hazYardimci(S, m), g = golYazi(D, m);
    posta({ kat: 'antrenman', onem: sakat.length ? 2 : 0, anahtar: `haz-son-${m.id}`, baslik: T(`Hazırlık maçı: ${rak(m)} ${s[0]}-${s[1]}`, `Friendly: ${rak(m)} ${s[0]}-${s[1]}`),
      metin: T(`Takımı yardımcınız yönetti ve 18 oyuncuya süre verdi. ${s[0] > s[1] ? 'Kazandık' : s[0] < s[1] ? 'Kaybettik' : 'Berabere kaldık'}: ${s[0]}-${s[1]}.${g ? `\nGollerimiz: ${g}.` : ''}${sakat.length ? `\nSakatlanan: ${sakat.map(ad).join(', ')}.` : ''}`, `Your assistant took charge and gave 18 players a run-out. We ${s[0] > s[1] ? 'won' : s[0] < s[1] ? 'lost' : 'drew'} ${s[0]}-${s[1]}.${g ? `\nOur scorers: ${g}.` : ''}${sakat.length ? `\nInjured: ${sakat.map(ad).join(', ')}.` : ''}`) }); }
  const y = H.L.find(x => x.gun === yarin && !x.s);
  if (y) posta({ kat: 'antrenman', onem: 1, anahtar: `haz-gun-${y.id}`, baslik: T(`⚽ Bugün hazırlık maçı: ${rak(y)}`, `⚽ Friendly today: ${rak(y)}`),
    metin: T(`${rak(y)} ile ${y.ev ? 'kendi sahamızda' : 'deplasmanda'} oynuyoruz. Maça Fikstür ekranından çıkabilirsiniz. Devam derseniz takımı yardımcınız yönetir.`, `We play ${rak(y)} ${y.ev ? 'at home' : 'away'}. You can take charge from the Fixtures screen. If you continue, your assistant will run the match.`),
    eylem: { act: 'nav', v: 'fikstur', etiket: T('⚽ Maça git', '⚽ Go to the match') } });
}
/* tempo puanı → maçtaki küçük etki (moralin üç puanı kadar), beş haftada söner */
export const hazSeviye = (H, id) => { const n = H?.n?.[id] || 0; return n >= 2.8 ? 3 : n >= 1.6 ? 2 : n > 0 ? 1 : 0; };
export const hazSeviyeYazi = s => [T('Maç eksiği var', 'Short of match practice'), T('Isınıyor', 'Getting there'), T('Hazır', 'Ready'), T('Tam tempo', 'Fully sharp')][s];
export function hazBonus(kar, id) {
  const H = kar?.hazirlik; if (!H || H.sezon !== kar.sezon?.sezon || H.kulup !== kar.kulup || !kar.gun || !H.L.some(m => m.s)) return 0;
  const g = gunFark(H.ilk, kar.gun); if (g < 0 || g >= HAZ_SURE) return 0;
  return [-0.012, 0, 0.008, 0.015][hazSeviye(H, id)] * clamp(1 - g / HAZ_SURE, 0, 1);
}
