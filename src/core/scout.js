/* 🔭 Scout merkezi (FM 2010'daki gibi): bütün scout raporları kalıcı bir arşivde birikir; sezon sezon ve toplam listelenir.
   - Rapor kaynakları: menajerin istediği gözlem (7 gün), aylık genç yetenek keşfi, scout görevleri (haftalık).
   - Scout görevi: bir ülkeye, bir lige, bir mevkiye, gençlere ya da sözleşmesi bitenlere scout gönder; 1–3 ay sürer, her pazartesi
     2–4 rapor gelir. Aynı anda yürüyen görev sayısı scout ağının gücüne bağlı (1 + ağ/6).
   - Rapor: o günkü kulüp, yaş, değer, scoutun gördüğü mevcut ve potansiyel yıldızları (bizim kadroya göre), öneri.
     Sonradan "şimdi nerede, ne değerde" ve scoutun isabeti (önerdiği gençlerin gelişimi) görülür.
   Kayıt sıkıştırılmış dizilerle kar.scoutArsiv'de (en çok 3000 rapor). */
import { hash, clamp } from './rng.js';
import { T } from './metin.js';
import { kulupGucu, ligItibar } from './dunya.js';
import { scoutRaporu, ONERI } from './muzakere.js';
import { kadroHazirla } from './kupa.js';
import { uyeler, odakAdi } from './teknikEkip.js';
import { tavsiyeDegerlendir, kulupDizilisi, YONERGE_VARSAYILAN } from './sd.js';

const h01 = s => (hash(s) >>> 0) / 4294967295;
const gunEkle = (g, n) => new Date(Date.parse(g + 'T12:00:00Z') + n * 864e5).toISOString().slice(0, 10);
const gunFark = (a, b) => Math.round((Date.parse(b + 'T12:00:00Z') - Date.parse(a + 'T12:00:00Z')) / 864e5);
const ONERI_KOD = { imza: 2, izle: 1, unut: 0 }, KOD_ONERI = ['unut', 'izle', 'imza'];
const KAYNAK = ['istek', 'kesif', 'gorev', 'ag'];
export const GOREV_TUR = {
  ulke: [T('Ülke', 'Country'), '🌍'], lig: [T('Lig', 'League'), '🏆'], mevki: [T('Mevki', 'Position'), '🎯'],
  genc: [T('Genç yetenekler', 'Young talents'), '🌱'], biten: [T('Sözleşmesi bitenler', 'Expiring contracts'), '📝'],
};

/* rapor kaydı: [gün, sezon, pid, ad, yaş, mevki, uyruk, kulüpId, kulüpAd, mevcut★×2, potansiyel★×2, öneri, değer, kaynak, görevId] */
const R = x => ({ gun: x[0], sezon: x[1], pid: x[2], ad: x[3], yas: x[4], mevki: x[5], uy: x[6], kid: x[7], kad: x[8], ys: x[9] / 2, ps: x[10] / 2, oneri: KOD_ONERI[x[11]], deger: x[12], kaynak: KAYNAK[x[13]], gorev: x[14] || null });
export const raporlar = kar => (kar.scoutArsiv || []).map(R);

/* scoutun gördüğü yıldızlar (bizim kadrodaki o mevkinin en iyisine göre; scout ağı zayıfsa yanılır, rapor hep aynı) */
export function scoutAlgisi(S, o) {
  const K = S.D.kulupler[S.kariyer.kulup], sapma = (21 - (K.ekip?.scout ?? 8)) * 0.7;
  return [o.ca + (h01(o.id + K.id + 'a') * 2 - 1) * sapma, o.pa + (h01(o.id + K.id + 'p') * 2 - 1) * sapma * 1.6];
}
function yildiz(S, o) {
  const D = S.D, K = D.kulupler[S.kariyer.kulup], [algi, palgi] = scoutAlgisi(S, o);
  const bizim = K.oyuncular.map(id => D.oyuncular[id]).filter(x => x && x.mevki === o.mevki).sort((a, b) => b.ca - a.ca)[0]?.ca ?? kulupGucu(D, K.id);
  const y = v => clamp(Math.round((2.5 + (v - bizim) / 8) * 2) / 2, 0.5, 5);
  return [y(algi), Math.max(y(algi), y(Math.max(algi, palgi)))];
}
export function raporYaz(S, o, kaynak = 'istek', gorev = null) {
  const D = S.D, kar = S.kariyer; if (!o || !kar || kar.issiz || o.kulup === kar.kulup) return null;
  const Rp = scoutRaporu(S, o); if (!Rp) return null;
  const [ys, ps] = yildiz(S, o), K = D.kulupler[o.kulup];
  const rec = [kar.gun || D.bugun, D.sezon, o.id, `${o.ad} ${o.soyad}`.trim(), o.yas, o.mevki, o.uyruk, o.kulup || 0, K?.ad || '', ys * 2, ps * 2, ONERI_KOD[Rp.oneri], o.deger, KAYNAK.indexOf(kaynak), gorev || 0];
  (kar.scoutArsiv ||= []).push(rec);
  if (kar.scoutArsiv.length > 3000) kar.scoutArsiv.splice(0, kar.scoutArsiv.length - 3000);
  const r = R(rec); r.sdye = sdyeGonder(S, o, r);
  return r;
}
/* "imza at" denen ya da gelecek vaat eden (genç, potansiyeli 4★+) oyuncu kendiliğinden SD'nin önüne düşer:
   menajerin ayrıca "Sportif direktöre öner" demesi gerekmez. Menajerin kendi önerdiği kayıtlara dokunulmaz. */
function sdyeGonder(S, o, r) {
  const kar = S.kariyer, K = S.D.kulupler[kar.kulup];
  if (!((r.oneri === 'imza' && r.ps >= 3) || (r.yas <= 21 && r.ps >= 4 && r.oneri !== 'unut'))) return false;   // zayıf oyuncu "imza" önerisiyle de listeye girmez
  const L = kar.liste ||= []; if (L.some(y => y.pid === o.id)) return false;
  try {
    const x = tavsiyeDegerlendir(S.D, K, o, kar.sd || YONERGE_VARSAYILAN, kar.taktik?.dizilis || kulupDizilisi(S.D, K));
    x.scout = 1; L.push(x);
    if (L.length > 40) { const i = L.findIndex(y => y.scout); L.splice(i >= 0 ? i : 0, 1); }   // önce en eski scout kaydı düşer
    return true;
  } catch (e) { console.warn('sdye', e); return false; }
}

/* ---------- görevler ---------- */
export const gorevSiniri = S => 1 + Math.floor((S.D.kulupler[S.kariyer.kulup]?.ekip?.scout ?? 8) / 6);
export const gorevler = kar => (kar.scoutGorev || []).filter(g => !g.bitti);
export function gorevVer(S, { tur, hedef = null, ay = 2 }) {
  const kar = S.kariyer; if (!GOREV_TUR[tur]) return T('Bilinmeyen görev.', 'Unknown assignment.');
  if (gorevler(kar).length >= gorevSiniri(S)) return T(`Scout ağımız aynı anda en çok ${gorevSiniri(S)} görev yürütebilir.`, `Our scouting network can run at most ${gorevSiniri(S)} assignments at once.`);
  if ((tur === 'ulke' || tur === 'lig' || tur === 'mevki') && !hedef) return T('Görevin hedefini seç.', 'Choose a target.');
  const id = `g${(kar.scoutGorev?.length || 0) + 1}${(hash(kar.gun + tur + hedef) >>> 0) % 1000}`;
  (kar.scoutGorev ||= []).push({ id, tur, hedef, bas: kar.gun, son: gunEkle(kar.gun, ay * 30), rapor: 0 });
  return T('Scout görevi verildi; raporlar her pazartesi gelecek.', 'Assignment given; reports will arrive every Monday.');
}
export function gorevBitir(S, id) { const g = (S.kariyer.scoutGorev || []).find(x => x.id === id); if (g) g.bitti = S.kariyer.gun; }
export function gorevAdi(S, g) {
  const D = S.D, [ad] = GOREV_TUR[g.tur];
  const h = g.tur === 'lig' ? D.ligler[g.hedef]?.ad : g.tur === 'ulke' ? g.hedefAd || g.hedef : g.tur === 'mevki' ? g.hedef : '';
  return `${GOREV_TUR[g.tur][1]} ${ad}${h ? `: ${h}` : ''}`;
}
function adaylar(S, g) {
  const D = S.D, kar = S.kariyer, K = D.kulupler[kar.kulup], hedef = kulupGucu(D, K.id);
  const yakin = new Set((kar.scoutArsiv || []).filter(x => gunFark(x[0], kar.gun) < 150).map(x => x[2]));
  let L = Object.values(D.oyuncular).filter(o => o.kulup !== K.id && !yakin.has(o.id) && (o.kulup || o.durum === 'serbest'));
  if (g.tur === 'ulke') L = L.filter(o => o.uyruk === g.hedef);
  if (g.tur === 'lig') L = L.filter(o => D.kulupler[o.kulup]?.lig === g.hedef);
  if (g.tur === 'mevki') L = L.filter(o => o.mevki === g.hedef);
  if (g.tur === 'genc' && g.hedef) {                          // bir ligin gençleri (ör. ikinci lig): kadrolar gerekirse oluşturulur
    for (const kid of D.ligler[g.hedef]?.kulupler || []) if (D.kulupler[kid]?.hafif) kadroHazirla(D, D.kulupler[kid]);
    L = Object.values(D.oyuncular).filter(o => o.kulup && o.kulup !== K.id && !yakin.has(o.id) && D.kulupler[o.kulup]?.lig === g.hedef && o.yas <= 21 && o.pa >= hedef * 0.9);
  } else if (g.tur === 'genc') L = L.filter(o => o.yas <= 21 && o.pa >= hedef * 0.92);
  if (g.tur === 'biten') L = L.filter(o => !o.kulup || o.sozlesme?.bitis <= D.sezon + 1);
  const puan = o => g.tur === 'genc' ? o.pa + (o.cevher ? 6 : 0) : -Math.abs(o.ca - (hedef + 4)) + (o.yas <= 24 ? 4 : 0) - (o.deger > K.butce * 1.5 ? 6 : 0);
  return L.map(o => [o, puan(o) + h01(o.id + kar.gun) * 6]).sort((a, b) => b[1] - a[1]).map(x => x[0]);
}
/* her pazartesi */
export function scoutHaftalik(S, gun, posta) {
  const kar = S.kariyer; if (!kar || kar.issiz || new Date(gun + 'T12:00:00Z').getUTCDay() !== 1) return;
  const D = S.D, sc = D.kulupler[kar.kulup]?.ekip?.scout ?? 8, n = sc >= 15 ? 4 : sc >= 9 ? 3 : 2;
  for (const g of gorevler(kar)) {
    if (g.son < gun) { g.bitti = gun; posta({ kat: 'sd', onem: 1, baslik: T(`🔭 Scout görevi tamamlandı: ${gorevAdi(S, g)}`, `🔭 Assignment complete: ${gorevAdi(S, g)}`), metin: T(`Görev boyunca ${g.rapor} rapor hazırlandı. Hepsi Scout merkezinde duruyor.`, `${g.rapor} reports were filed during the assignment. They are all in the scouting centre.`), eylem: { act: 'nav', v: 'scout', etiket: T('🔭 Scout merkezi', '🔭 Scouting centre') } }); continue; }
    const yeni = adaylar(S, g).slice(0, n).map(o => { (kar.gozlem ||= {})[o.id] = gun; return raporYaz(S, o, 'gorev', g.id); }).filter(Boolean);
    if (!yeni.length) continue;
    g.rapor += yeni.length;
    const satir = r => `${r.sdye ? '🧑‍💼' : '•'} ${r.ad} (${r.yas}, ${r.mevki}, ${r.kad || T('serbest', 'free agent')}) · ${'★'.repeat(Math.floor(r.ys))}${r.ys % 1 ? '½' : ''} / ${'★'.repeat(Math.floor(r.ps))}${r.ps % 1 ? '½' : ''} · ${ONERI[r.oneri][0]} ${T(ONERI[r.oneri][1], ONERI[r.oneri][2])}`;
    posta({ kat: 'sd', onem: yeni.some(r => r.oneri === 'imza') ? 2 : 1, baslik: T(`🔭 Scout raporları: ${gorevAdi(S, g)} (${yeni.length})`, `🔭 Scout reports: ${gorevAdi(S, g)} (${yeni.length})`),
      metin: T(`Bu haftanın raporları (mevcut / potansiyel yıldız, kadromuza göre):\n\n${yeni.map(satir).join('\n')}${yeni.some(r => r.sdye) ? '\n\n🧑‍💼 işaretliler (imza önerilenler ve gelecek vaat eden gençler) sportif direktörün takip listesine kendiliğinden girdi.' : ''}\n\nOyuncuların bütün özellikleri artık kartlarında görünüyor.`, `This week's reports (current / potential stars, relative to our squad):\n\n${yeni.map(satir).join('\n')}${yeni.some(r => r.sdye) ? '\n\n🧑‍💼 Marked players (signing recommendations and promising youngsters) were added to the DoF shortlist automatically.' : ''}\n\nTheir full attributes are now visible on their profiles.`),
      eylem: { act: 'nav', v: 'scout', etiket: T('🔭 Scout merkezi', '🔭 Scouting centre') }, oyuncular: yeni.map(r => [r.pid, r.ad]) });
  }
}

/* scout ağı: her scout her pazartesi kendi pazarından rapor yazar (puanı 14 ve üstüyse iki); hepsi tek mailde */
export function agHaftalik(S, gun, posta) {
  const kar = S.kariyer; if (!kar || kar.issiz || new Date(gun + 'T12:00:00Z').getUTCDay() !== 1) return;
  const D = S.D, K = D.kulupler[kar.kulup], U = uyeler(K).filter(u => u.rol === 'scout' && u.odak?.hedef);
  if (!U.length) return;
  const R = [];
  for (const u of U) {
    const n = u.puan >= 14 ? 2 : 1;
    const yeni = adaylar(S, { tur: u.odak.tur, hedef: u.odak.hedef }).slice(0, n).map(o => { (kar.gozlem ||= {})[o.id] = gun; const r = raporYaz(S, o, 'ag', u.id); return r && { ...r, scout: u }; }).filter(Boolean);
    u.rapor = (u.rapor || 0) + yeni.length; R.push(...yeni);
  }
  if (!R.length) return;
  const yz = v => `${'★'.repeat(Math.floor(v))}${v % 1 ? '½' : ''}`;
  const satir = r => `${r.sdye ? '🧑‍💼' : '•'} ${r.ad} (${r.yas}, ${r.mevki}, ${r.kad || T('serbest', 'free agent')}) · ${yz(r.ys)} / ${yz(r.ps)} · ${ONERI[r.oneri][0]} — ${r.scout.ad}, ${odakAdi(D, r.scout.odak)}`;
  posta({ kat: 'sd', onem: R.some(r => r.oneri === 'imza') ? 2 : 0, baslik: T(`🔭 Scout ağı: haftanın ${R.length} raporu`, `🔭 Scouting network: ${R.length} reports this week`),
    metin: T(`Hocam, scoutlarımızın bu haftaki raporları (mevcut / potansiyel yıldız, kadromuza göre):\n\n${R.map(satir).join('\n')}${R.some(r => r.sdye) ? '\n\n🧑‍💼 işaretliler sportif direktörün takip listesine girdi.' : ''}`,
      `Boss, this week's reports from our scouts (current / potential stars, relative to our squad):\n\n${R.map(satir).join('\n')}`),
    eylem: { act: 'nav', v: 'scout', etiket: T('🔭 Scout merkezi', '🔭 Scouting centre') }, oyuncular: R.map(r => [r.pid, r.ad]) });
}

/* sezon sezon özet (ve toplam) */
export function sezonOzet(S) {
  const D = S.D, kar = S.kariyer, L = raporlar(kar), M = {};
  for (const r of L) {
    const z = M[r.sezon] ||= { sezon: r.sezon, n: 0, imza: 0, izle: 0, unut: 0, bize: 0, gelisen: 0, enIyi: [] };
    z.n++; z[r.oneri]++;
    const o = D.oyuncular[r.pid];
    if (o?.kulup === kar.kulup) z.bize++;
    if (o && r.yas <= 21 && o.ca >= 0 && (o.zirve ?? o.ca) >= 0 && r.ps >= 4 && o.deger > r.deger * 1.5) z.gelisen++;
    z.enIyi.push(r);
  }
  const Z = Object.values(M).sort((a, b) => b.sezon - a.sezon);
  for (const z of Z) z.enIyi = z.enIyi.sort((a, b) => b.ps - a.ps || b.ys - a.ys).slice(0, 3);
  const top = Z.reduce((t, z) => ({ n: t.n + z.n, imza: t.imza + z.imza, izle: t.izle + z.izle, unut: t.unut + z.unut, bize: t.bize + z.bize, gelisen: t.gelisen + z.gelisen }), { n: 0, imza: 0, izle: 0, unut: 0, bize: 0, gelisen: 0 });
  return { Z, top };
}
export { ligItibar };
