/* Oyuncuya özel antrenman ve sezon içi gelişim (Serbest Sezon, yalnız kendi kulübümüz).
   - Her oyuncunun bir programı ve yoğunluğu vardır; program hangi özelliğin gelişeceğini, yoğunluk hızı, yorgunluğu ve sakatlık riskini belirler.
   - Yıllık gelişimin (evrim.js) yaklaşık yarısı sezona yayılır: özellikler hafta hafta artar ya da düşer. Sezon içinde kazanılan
     (o.sg) yaz arasındaki yıllık hesaptan düşülür; yani aynı gelişim iki kez verilmez.
   - "Yeni mevki" programı komşu bir mevkiyi öğretir.
   Program oyuncunun üstünde durur (o.prog); oyuncu kulüp değiştirince geçersiz olur. Challenge dünyası her açılışta gerçek kadrolardan
   kurulduğu için orada sezon içi gelişim yoktur. */
import { AGIRLIK, TUM, KALECI_OZ, OZ_AD, YAKIN, MEVKI } from '../data/ozellikler.js';
import { clamp, rng, hash } from './rng.js';
import { yetenekHesapla } from './dunya.js';
import { tesisSeviye, TESIS_ADIM } from './tesis.js';
import { moralAl, moralEkle, ANTRENMAN, antrenmanAl } from './iliski.js';
import { T, C } from './metin.js';
import { alisHaftalik } from './aliskanlik.js';
const oyuncuAd = o => o.ad ? `${o.ad[0]}. ${o.soyad}` : o.soyad;

export const PROGRAM = {
  genel: { ad: ['Mevkisine göre', 'By position'], ikon: '⚖️', oz: [] },
  surat: { ad: ['Sürat', 'Speed'], ikon: '⚡', oz: ['hiz', 'hzl', 'cev'] },
  kuvvet: { ad: ['Kuvvet', 'Strength'], ikon: '💪', oz: ['guc', 'zip', 'den'] },
  dayan: { ad: ['Dayanıklılık', 'Stamina'], ikon: '🏃', oz: ['day', 'cls'] },
  top: { ad: ['Top hâkimiyeti', 'Ball control'], ikon: '⚽', oz: ['tek', 'ilk', 'srm'] },
  pas: { ad: ['Pas ve oyun kurma', 'Passing and playmaking'], ikon: '🎯', oz: ['pas', 'viz', 'ort'] },
  gol: { ad: ['Bitiricilik', 'Finishing'], ikon: '🥅', oz: ['bit', 'uzs', 'sgk'] },
  savunma: { ad: ['Savunma', 'Defending'], ikon: '🛡️', oz: ['mrk', 'kap', 'poz'] },
  hava: { ad: ['Hava topları', 'Aerial play'], ikon: '🪂', oz: ['kaf', 'zip'] },
  oyun: { ad: ['Oyun zekâsı', 'Game reading'], ikon: '🧠', oz: ['krr', 'ons', 'tko'] },
  duran: { ad: ['Duran top', 'Set pieces'], ikon: '🚩', oz: ['dur', 'ort'] },
  kurtaris: { ad: ['Kurtarış', 'Shot stopping'], ikon: '🧤', oz: ['ref', 'bir', 'cev'], kl: true },
  cikis: { ad: ['Hava hâkimiyeti ve çıkış', 'Claiming and rushing out'], ikon: '🙌', oz: ['hav', 'cik', 'elk'], kl: true },
  ayak: { ad: ['Ayakla oyun', 'Playing with the feet'], ikon: '🦶', oz: ['ayk', 'pas'], kl: true },
};
export const YOGUN = {
  hafif: { ad: ['Hafif', 'Light'], hiz: 0.75, kond: 2, risk: 0.75 },
  normal: { ad: ['Normal', 'Normal'], hiz: 1, kond: 0, risk: 1 },
  agir: { ad: ['Ağır', 'Heavy'], hiz: 1.2, kond: -4, risk: 1.6 },
};
const HAFTA = 44, PAY = 0.55;                                 // sezondaki antrenman haftası; yıllık gelişimin sezona yayılan payı
const FIZIK = ['hiz', 'hzl', 'day', 'cev', 'zip', 'den'];
export const yazi = x => T(x.ad[0], x.ad[1]);

/* oyuncunun seçebileceği programlar: kaleci programları kalecilere, saha programlarının çoğu saha oyuncularına */
export const programlar = o => Object.keys(PROGRAM).filter(k => o.mevki === 'KL' ? PROGRAM[k].kl || ['genel', 'kuvvet', 'oyun'].includes(k) : !PROGRAM[k].kl);
export const yeniMevkiler = o => (YAKIN[o.mevki] || []).filter(m => !(o.ikinci || []).includes(m));
/* seçilmemişse (ya da Otomatik seçiliyse) yardımcı antrenör belirler; otoO ve otoY seçimin Otomatik olduğunu söyler */
export function progAl(o) {
  const p = o.prog && o.prog.k === o.kulup ? o.prog : null;
  const mev = p?.m && yeniMevkiler(o).includes(p.m) ? p.m : null;
  const secO = p && (mev || programlar(o).includes(p.o)) ? p.o : null, secY = YOGUN[p?.y] ? p.y : null, on = secO && secY ? null : programOner(o);
  return { o: secO || on.o, y: secY || on.y, m: mev, otoO: !secO, otoY: !secY };
}
/* v: program adı ya da "mevki:STP" */
export function progYaz(o, v, y) {
  const s = progAl(o), sO = s.otoO ? 'oto' : s.o, sY = s.otoY ? 'oto' : s.y, m = String(v ?? '').startsWith('mevki:') ? v.slice(6) : null;
  if (v != null && !(m ? yeniMevkiler(o).includes(m) : v === 'oto' || programlar(o).includes(v))) return false;
  if (y != null && y !== 'oto' && !YOGUN[y]) return false;
  const n = { k: o.kulup, o: v == null ? sO : m ? 'genel' : v, y: y ?? sY };
  const mm = v == null ? s.m : m; if (mm) n.m = mm;
  if (o.prog?.m !== mm) delete o.mp;                          // başka mevkiye geçilirse baştan öğrenir
  if (v != null) delete o.gs;                                 // sıradaki özellik yeniden seçilsin
  o.prog = n;
  if (v != null && !mm && o.pa > o.ca && o.yas <= 27) o.gs = ozSec(o, rng(hash(`gs${o.id}${v}${o.ca}`)), true);   // sıradaki hedef hemen görünsün
  return true;
}
export const progYazi = o => { const p = progAl(o); return p.m ? `🔁 ${T('Yeni mevki', 'New position')}: ${C(MEVKI[p.m].ad)}` : `${PROGRAM[p.o].ikon} ${yazi(PROGRAM[p.o])}`; };

const agirlikTop = m => TUM.reduce((t, k) => t + (AGIRLIK[m][k] ?? (KALECI_OZ.includes(k) ? 0 : m === 'KL' ? 0.15 : 0.4)), 0);
const deger = (o, k) => Math.max(0.5, (AGIRLIK[o.mevki][k] ?? 0.4) / agirlikTop(o.mevki) * 12.24);   // bir özellik puanının yetenekteki karşılığı

/* bir yılda beklenen yetenek değişimi: evrim.js'teki gelisim() ile aynı formülün ortalaması (rastgelelik olmadan) */
export function yillikBeklenen(o, K, oran) {
  const a = o.yas + (o.mevki === 'KL' ? -2 : 0), bosluk = Math.max(0, o.pa - (o.ca - (o.sg || 0)));
  const tf = 0.8 + (K?.ekip?.antrenor ?? 8) / 50 + (K ? (tesisSeviye(K, 'antrenman') - 10) / TESIS_ADIM : 0), pf = 0.75 + (o.kisilik?.pro ?? 11) / 40;
  const of = a <= 23 ? (oran >= 0.65 ? 1.15 : oran >= 0.3 ? 1 : oran >= 0.1 ? 0.8 : 0.6) : oran >= 0.3 ? 1 : 0.5;
  if (a <= 23) return bosluk * 0.18 * 0.825 * tf * pf * of;
  if (a <= 27) return bosluk * 0.2 * tf * pf * of;
  if (a <= 30) return 0;
  return -(a <= 32 ? 2.75 : a <= 34 ? 5.25 : 8) / Math.sqrt(pf);
}

/* gelişecek ya da düşecek özellik: mevki ağırlığı, kişisel program ve takımın haftalık odağı */
export function ozSec(o, r, art, takim = {}) {
  const w = AGIRLIK[o.mevki], P = PROGRAM[progAl(o).o].oz, L = TUM.filter(k => o.mevki === 'KL' || !KALECI_OZ.includes(k));
  const g = L.map(k => {
    let a = w[k] ?? 0.4;
    if (o.mevki === 'KL' && w[k] == null && !P.includes(k)) return 0;
    if (art) { if (P.includes(k)) a = Math.max(a, 1.5) * 6; else if (takim[k] > 0) a *= 1.4; if (o.yas >= 28 && FIZIK.includes(k)) a *= 0.1; if (o.oz[k] >= 20) a = 0; }
    else { a = o.yas >= 30 && FIZIK.includes(k) ? 3 : 0.3; if (P.includes(k)) a *= 0.35; if (o.oz[k] <= 1) a = 0; }   // çalışılan özellik daha yavaş düşer
    return a;
  });
  const top = g.reduce((t, x) => t + x, 0); if (!top) return null;
  let u = r() * top, i = 0; while (i < L.length - 1 && u >= g[i]) { u -= g[i]; i++; }
  return L[i];
}
/* hiz: yoğunluğun çarpanı. Yazın yalnız normal hızın payı düşülür; ağır çalışmanın fazlası oyuncuda kalır, hafifin eksiği eksik kalır */
function degistir(o, k, d, gun, hiz = 1) {
  const once = o.ca; o.oz[k] = clamp(o.oz[k] + d, 1, 20); o.ca = yetenekHesapla(o.oz, o.mevki);
  if (o.ca > o.pa) o.pa = o.ca; o.zirve = Math.max(o.zirve ?? o.ca, o.ca); o.sg = (o.sg || 0) + (o.ca - once) / hiz;
  (o.gd ||= []).unshift({ g: gun, k, d }); if (o.gd.length > 12) o.gd.length = 12;
}
/* ağabeylik gibi antrenman dışı kazanımlar da aynı deftere yazılır */
export const ozArtir = (o, k, gun) => degistir(o, k, 1, gun);
export const gelisimAcik = kar => kar?.sezon?.tur === 'serbest' && !kar.issiz;

/* pazartesileri: her oyuncu bir hafta çalışır. Dönen: bu hafta değişenler ve öğrenilen mevkiler */
export function gelisimHaftalik(D, kar, gun, oran = () => 0.5) {
  if (!gelisimAcik(kar) || kar.gelGun === gun) return [];
  kar.gelGun = gun;
  const K = D.kulupler[kar.kulup], takim = ANTRENMAN[antrenmanAl(kar)].bonus, L = [];
  for (const id of K?.oyuncular || []) {
    const o = D.oyuncular[id]; if (!o?.oz) continue;
    if (o.prog?.k !== o.kulup) o.prog = { k: o.kulup, o: 'oto', y: 'oto' };
    const p = progAl(o), r = rng(hash(`gel${id}${gun}`)), Y = YOGUN[p.y];
    { const al = alisHaftalik(o); if (al) L.push({ o, alis: al.k, sil: al.sil }); }
    if (o.sakat) continue;                                    // sakat oyuncu çalışamaz
    if (p.y === 'agir') { const pro = o.kisilik?.pro ?? 11; if (pro <= 8 && moralAl(kar, id) > 8) moralEkle(kar, id, -0.2); }
    let e = yillikBeklenen(o, K, oran(id)) * PAY / HAFTA * (0.6 + r() * 0.8);
    e *= e > 0 ? Y.hiz : p.o === 'dayan' || p.o === 'surat' || p.o === 'kuvvet' ? 0.75 : 1;   // fizik çalışan yaşlı oyuncu daha yavaş düşer
    if (p.m) {
      e *= e > 0 ? 0.5 : 1;                                   // zamanının yarısı yeni mevkide
      o.mp = Math.min(100, (o.mp || 0) + (o.yas <= 21 ? 5 : o.yas <= 26 ? 4 : o.yas <= 30 ? 3 : 2) * Y.hiz * (0.7 + (o.kisilik?.pro ?? 11) / 36));
      if (o.mp >= 100) { (o.ikinci ||= []).push(p.m); L.push({ o, mevki: p.m }); progYaz(o, 'oto'); delete o.mp; }
    }
    if (!e) continue;
    o.gb = (o.gb || 0) + e;
    if (o.gb > 0) {
      if (!o.gs || o.oz[o.gs] >= 20) o.gs = ozSec(o, r, true, takim);
      if (o.gs && o.gb >= deger(o, o.gs)) { o.gb -= deger(o, o.gs); L.push({ o, k: o.gs, d: 1 }); degistir(o, o.gs, 1, gun, Y.hiz); delete o.gs; }
    } else if (o.gb < -0.5) {
      const k = ozSec(o, r, false, takim);
      if (k && -o.gb >= deger(o, k)) { o.gb += deger(o, k); L.push({ o, k, d: -1 }); degistir(o, k, -1, gun); }
    }
  }
  return L;
}
/* sıradaki özelliğe ne kadar kaldı (0–100) */
export const ilerleme = o => o.gs && (o.gb || 0) >= 0 ? { k: o.gs, yuzde: Math.min(99, Math.round((o.gb || 0) / deger(o, o.gs) * 100)) } : null;
/* son 60 günde değişen özellikler: { bit: 1, hiz: -1 } */
export function sonDegisim(o, gun, sure = 60) {
  const s = {}, t = Date.parse(gun || 0);
  for (const x of o.gd || []) if (t - Date.parse(x.g) <= sure * 864e5) s[x.k] = (s[x.k] || 0) + x.d;
  return Object.fromEntries(Object.entries(s).filter(([, d]) => d));
}
export function durum(o, K, oran = 0.5) {
  const e = yillikBeklenen(o, K, oran);
  return e >= 5 ? ['iyi', T('Hızlı gelişiyor', 'Improving fast')] : e >= 1.5 ? ['iyi', T('Gelişiyor', 'Improving')] : e > 0.3 ? ['orta', T('Yavaş gelişiyor', 'Improving slowly')]
    : e >= 0 ? ['orta', T('Olgun', 'At his level')] : e > -4 ? ['kotu', T('Fiziği azalıyor', 'Losing sharpness')] : ['kotu', T('Hızla geriliyor', 'Declining fast')];
}

/* yardımcının önerisi: mevkisi için önemli olup en geride kalan alan; yoğunluk yaşa, kondisyona ve kişiliğe göre */
export function programOner(o) {
  const w = AGIRLIK[o.mevki]; let en = 'genel', enP = 0;
  for (const k of programlar(o)) {
    const L = PROGRAM[k].oz.filter(x => (w[x] ?? 0) >= 2 && !(o.yas >= 28 && FIZIK.includes(x))); if (!L.length) continue;
    const ana = 3 + (o.ca * 0.085 / 1.04) * 1.15, acik = L.reduce((t, x) => t + (ana * (0.5 + Math.min(w[x], 3) / 6) - o.oz[x]) * w[x], 0) / L.length;   // o ağırlıktaki özellikten beklenen düzeye göre açık
    if (acik > enP + 0.01) { en = k; enP = acik; }
  }
  if (o.yas >= 31 && o.mevki !== 'KL') en = 'dayan';
  const kond = o.kondisyon ?? 100, pro = o.kisilik?.pro ?? 11;
  return { o: en, y: o.yas >= 32 || kond < 75 ? 'hafif' : o.yas <= 23 && pro >= 11 && kond >= 88 ? 'agir' : 'normal' };
}
/* bütün oyuncuları Otomatik'e alır; öğrenmekte olduğu yeni mevkiye dokunmaz */
export function yardimciAyarla(D, kar) {
  let n = 0;
  for (const id of D.kulupler[kar.kulup].oyuncular) { const o = D.oyuncular[id]; if (!o?.oz) continue; const s = progAl(o); if (s.m || s.otoO && s.otoY) continue; progYaz(o, 'oto', 'oto'); n++; }
  return n;
}
/* yardımcıya devretmeden önce menajerin elle verdiği programlar; geri alınca yalnız hâlâ Otomatik'te duran ve kulüpte olan oyuncuya döner */
export const programlariSakla = (D, kar) => Object.fromEntries(D.kulupler[kar.kulup].oyuncular.map(id => [id, D.oyuncular[id]]).filter(([, o]) => o?.oz).map(([id, o]) => [id, progAl(o)]).filter(([, s]) => !s.m && !(s.otoO && s.otoY)).map(([id, s]) => [id, [s.otoO ? 'oto' : s.o, s.otoY ? 'oto' : s.y]]));
export function programlariGeri(D, kar, P) {
  for (const [id, [v, y]] of Object.entries(P || {})) { const o = D.oyuncular[id]; if (!o?.oz || o.kulup !== kar.kulup) continue; const s = progAl(o); if (!s.m && s.otoO && s.otoY) progYaz(o, v, y); }
}

/* ayda bir: gelişim raporu (gelen kutusu) */
export function gelisimRaporu(D, kar, gun) {
  if (!gelisimAcik(kar)) return null;
  const O = D.kulupler[kar.kulup].oyuncular.map(id => D.oyuncular[id]).filter(o => o?.gd?.length);
  const X = O.map(o => ({ o, s: sonDegisim(o, gun, 31) })).filter(x => Object.keys(x.s).length);
  if (!X.length) return null;
  const top = x => Object.values(x.s).reduce((a, b) => a + b, 0), satir = x => `• ${oyuncuAd(x.o)}: ${Object.entries(x.s).map(([k, d]) => `${T(OZ_AD[k], OZ_EN[k] || k)} ${d > 0 ? '+' : ''}${d}`).join(', ')}`;
  const art = X.filter(x => top(x) > 0).sort((a, b) => top(b) - top(a)).slice(0, 6), dus = X.filter(x => top(x) < 0).sort((a, b) => top(a) - top(b)).slice(0, 4);
  if (!art.length && !dus.length) return null;
  return { kat: 'antrenman', onem: 1, anahtar: `gelisim-${gun}`, baslik: T('📈 Aylık gelişim raporu', '📈 Monthly development report'),
    metin: T('Hocam, son bir ayda antrenmanda değişenler:', 'Boss, here is what has changed in training over the past month:')
      + (art.length ? `\n\n${T('Gelişenler', 'Improved')}:\n${art.map(satir).join('\n')}` : '') + (dus.length ? `\n\n${T('Gerileyenler', 'Declined')}:\n${dus.map(satir).join('\n')}` : ''),
    eylem: { act: 'nav', v: 'antrenman', etiket: T('🏋️ Antrenman', '🏋️ Training') } };
}
export const OZ_EN = { bit: 'Finishing', uzs: 'Long shots', pas: 'Passing', ort: 'Crossing', srm: 'Dribbling', ilk: 'First touch', tek: 'Technique', kaf: 'Heading', mrk: 'Marking', kap: 'Tackling', dur: 'Set pieces',
  krr: 'Decisions', ons: 'Anticipation', poz: 'Positioning', tsz: 'Off the ball', viz: 'Vision', sgk: 'Composure', cls: 'Work rate', tko: 'Teamwork', lid: 'Leadership', agr: 'Aggression',
  hiz: 'Pace', hzl: 'Acceleration', day: 'Stamina', guc: 'Strength', cev: 'Agility', den: 'Balance', zip: 'Jumping', ref: 'Reflexes', elk: 'Handling', bir: 'One on ones', hav: 'Aerial command', cik: 'Rushing out', ayk: 'Kicking' };
