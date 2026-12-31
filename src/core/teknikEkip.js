/* 👥 Teknik ekip kadrosu: kulüpte her şey baştan atanmış olur (asgari şartları başkan, yönetim, futbol şubesi ve SD sağlar),
   ince işçilik teknik direktördedir.
   - Baş isimler (yardımcı, baş antrenör, kondisyoner, fizyoterapist, baş scout, SD) ekip.js'de; burada onların altındaki ekip:
     scoutlar (her biri bir pazara odaklı), ek kondisyoner, ek fizyoterapist, ek antrenör.
   - Asgari ekip kulübün büyüklüğüne göre (itibar). Sayılar tahmindir: büyük Avrupa kulüplerinin onlarca kişilik scout ağı vardır;
     oyunda haftalık rapor yükü için ölçeklendi.
   - SD scoutları pazarlara dağıtır: kendi ligimiz, ikinci ligin gençleri, büyük Avrupa ligleri, Güney Amerika… Teknik direktör
     bir scoutun pazarını değiştirebilir ya da ek eleman isteyebilir (yönetim bütçeye ve kulübün büyüklüğüne bakıp onaylar).
   - Teknik direktörün istediği ek kondisyoner / fizyoterapist / antrenör ilgili alanı +1 güçlendirir (en çok +2).
   - Her scout her hafta kendi pazarından rapor yazar; raporlar Scout merkezine düşer, gelecek vaat edenler SD listesine girer. */
import { rng, hash, clamp } from './rng.js';
import { A, T, paraYazi } from './metin.js';
import { isimUret } from './dunya.js';
import { personelHazirla, ROLLER, ekipMaasi } from './ekip.js';
import { altKod } from './altlig.js';

export const UYE = {
  scout: { ad: () => T('Scout', 'Scout'), ikon: '🔭', bas: 'scout', alan: 'scout' },
  kondisyoner: { ad: () => T('Kondisyoner', 'Fitness coach'), ikon: '🏃', bas: 'kondisyoner', alan: 'kondisyoner' },
  fizyo: { ad: () => T('Fizyoterapist', 'Physio'), ikon: '🩺', bas: 'fizyo', alan: 'saglik' },
  antrenor: { ad: () => T('Antrenör', 'Coach'), ikon: '📋', bas: 'antrenor', alan: 'antrenor' },
};
const EK_SINIR = { scout: 4, kondisyoner: 2, fizyo: 2, antrenor: 2 };   // teknik direktörün asgarinin üstüne isteyebileceği
/* asgari ekip. Kaynak: Liverpool'un "küçük" sayılan ağı ~12–15 tam zamanlı scout, Manchester United'ınki ~80
   (The Athletic, Kasım 2020). Orta ve küçük kulüpler, kondisyoner/fizyo/antrenör sayıları için açık veri bulamadım: tahmin. */
export function asgari(K) {
  const it = K.itibar ?? 50;
  return it >= 75 ? { scout: 12, kondisyoner: 3, fizyo: 4, antrenor: 4 } : it >= 60 ? { scout: 8, kondisyoner: 2, fizyo: 3, antrenor: 3 }
    : it >= 45 ? { scout: 4, kondisyoner: 1, fizyo: 2, antrenor: 2 } : { scout: 2, kondisyoner: 1, fizyo: 1, antrenor: 1 };
}
export const uyeler = K => (K.uyeler ||= []);

/* scout odağı */
export const ODAK = { lig: [() => T('Lig', 'League'), '🏆'], genc: [() => T('Ligin gençleri (21 altı)', 'League youngsters (U21)'), '🌱'], ulke: [() => T('Ülke', 'Country'), '🌍'] };
export function odakAdi(D, od) {
  if (!od) return '—';
  const h = od.tur === 'ulke' ? (od.ad || od.hedef) : D.ligler[od.hedef]?.ad || od.hedef;
  return `${ODAK[od.tur]?.[1] || ''} ${ODAK[od.tur]?.[0]() || ''}: ${A(h)}`;   // lig ve ülke adı da oyunun dilinde
}
function varsayilanOdaklar(D, K) {
  const lk = K.lig, ust = lk.slice(0, 2), alt = altKod(ust);
  const buyuk = ['en', 'es', 'it', 'de', 'fr', 'pt', 'nl'].filter(x => x !== ust && D.ligler[x]);
  const L = [{ tur: 'lig', hedef: ust }];
  if (D.ligler[alt]) L.push({ tur: 'genc', hedef: alt });
  for (const b of buyuk.slice(0, 2)) L.push({ tur: 'lig', hedef: b });
  if (D.ligler.br) L.push({ tur: 'genc', hedef: 'br' });
  for (const b of buyuk.slice(2)) L.push({ tur: 'lig', hedef: b });
  if (D.ligler.ar) L.push({ tur: 'genc', hedef: 'ar' });
  L.push({ tur: 'genc', hedef: ust });
  for (const b of ['be', 'at', 'sc', 'gr'].filter(x => x !== ust && D.ligler[x])) L.push({ tur: 'lig', hedef: b });
  const ULKE = { NG: T('Nijerya', 'Nigeria'), SN: T('Senegal', 'Senegal'), CI: T('Fildişi Sahili', 'Ivory Coast'), RS: T('Sırbistan', 'Serbia'), HR: T('Hırvatistan', 'Croatia'), GH: T('Gana', 'Ghana') };
  const say = {}; for (const o of Object.values(D.oyuncular)) if (ULKE[o.uyruk]) say[o.uyruk] = (say[o.uyruk] || 0) + 1;
  for (const u of Object.keys(ULKE).filter(u => (say[u] || 0) >= 20)) L.push({ tur: 'ulke', hedef: u, ad: ULKE[u] });
  return L;
}

function kisi(D, K, rol, puan, tohum) {
  const r = rng(tohum >>> 0), u = (K.lig || 'tr').slice(0, 2).toUpperCase();
  let ad = 'Ekip üyesi';
  try { const i = isimUret(r, u === 'EN' ? 'EN' : u, new Set()); ad = `${i.ad} ${i.soyad}`; } catch (e) { try { const i = isimUret(r, 'TR', new Set()); ad = `${i.ad} ${i.soyad}`; } catch (e2) { /* isim yok */ } }
  return { id: `u${(hash(K.id + rol + tohum) >>> 0).toString(36)}`, rol, ad, puan, maas: ekipMaasi(puan), yas: r.int(27, 60), bas: D.sezon };
}

/* teknik direktörün istediği ek elemanların alana katkısı (baş ismin puanı üzerine, en çok +2) */
export function katkiUygula(D, K) {
  const P = personelHazirla(D, K), ek = K.ekipEk ||= {};
  for (const rol of ['kondisyoner', 'fizyo', 'antrenor']) {
    const R = UYE[rol], b = Math.min(2, uyeler(K).filter(u => u.rol === rol && u.kim === 'menajer').length);
    const once = ek[R.alan] || 0; if (b === once) continue;
    const taban = (K.ekip[R.alan] ?? 8) - once, yeni = clamp(taban + b, 1, 20);
    K.ekip[R.alan] = yeni; if (P[R.bas]) P[R.bas].puan = yeni; ek[R.alan] = b;
  }
}

/* asgari ekibi kur / tamamla (kariyer başı, sezon başı). Dönen: yeni gelenler */
export function ekipKur(S) {
  const D = S.D, kar = S.kariyer; if (!kar || kar.issiz) return [];
  const K = D.kulupler[kar.kulup]; personelHazirla(D, K);
  const A = asgari(K), U = uyeler(K), yeni = [], od = varsayilanOdaklar(D, K);
  const taban = rol => K.ekip[UYE[rol].alan] ?? 8;
  for (const rol of Object.keys(UYE)) {
    let n = U.filter(u => u.rol === rol).length, i = 0;
    while (n < A[rol] && i++ < 12) {
      const p = clamp(Math.round(taban(rol) - 2 + (hash(K.id + rol + n + D.sezon) % 5)), 1, 20);
      const x = { ...kisi(D, K, rol, p, hash(K.id + rol + n + D.sezon)), kim: 'kulup' };
      const gercek = (K.yonetim?.ekip?.[rol] || []).slice(1).find(a => !U.some(u => u.ad === a));   // kulübün gerçek ekibinden (Vikipedi), türetilmiş adla
      if (gercek && !(K.gercekUye ||= []).includes(gercek)) { x.ad = gercek; x.gercek = 1; K.gercekUye.push(gercek); }
      if (rol === 'scout') x.odak = od.find(o => !U.some(u => u.rol === 'scout' && u.odak?.tur === o.tur && u.odak?.hedef === o.hedef)) || od[n % od.length];
      U.push(x); yeni.push(x); n++;
    }
  }
  katkiUygula(D, K);
  return yeni;
}
export function ekipKurPostasi(S, yeni) {
  const D = S.D, K = D.kulupler[S.kariyer.kulup], U = uyeler(K);
  const grup = rol => U.filter(u => u.rol === rol);
  const satir = u => `• ${u.ad} (${u.puan}/20)${u.odak ? ` · ${odakAdi(D, u.odak)}` : ''}`;
  const tr = `Hocam, başkan ve yönetimin onayıyla teknik ekibin asgari kadrosunu tamamladık. Ek eleman ya da scoutların pazarlarında değişiklik istersen Teknik ekip ekranından söyle; bütçeye ve kulübün büyüklüğüne bakıp yönetime götürürüm.\n\n${Object.keys(UYE).filter(r => grup(r).length).map(r => `${UYE[r].ikon} ${UYE[r].ad()} (${grup(r).length})\n${grup(r).map(satir).join('\n')}`).join('\n\n')}`;
  const en = `Boss, with the board's approval we have completed the minimum backroom staff. If you want extra staff or different scouting markets, tell me on the Backroom staff screen; I will check the budget and take it to the board.\n\n${Object.keys(UYE).filter(r => grup(r).length).map(r => `${UYE[r].ikon} ${UYE[r].ad()} (${grup(r).length})\n${grup(r).map(satir).join('\n')}`).join('\n\n')}`;
  return { kat: 'sd', onem: 1, baslik: T(`👥 Teknik ekip tamam: ${yeni.length} yeni eleman`, `👥 Backroom staff complete: ${yeni.length} new`), metin: T(tr, en), eylem: { act: 'nav', v: 'teknikEkip', etiket: T('👥 Teknik ekip', '👥 Backroom staff') } };
}

/* teknik direktörün isteği: yönetim bütçeye, sınıra ve güvene bakar */
export function ekIste(S, rol, odak = null, aday = null) {   // aday: personel aramasında seçilen kişi (personelPazari.js)
  const D = S.D, kar = S.kariyer, K = D.kulupler[kar.kulup]; if (!UYE[rol]) return { ok: false, metin: T('Bilinmeyen görev.', 'Unknown role.') };
  const U = uyeler(K), ek = U.filter(u => u.rol === rol && u.kim === 'menajer').length;
  if (ek >= EK_SINIR[rol]) return { ok: false, metin: T(`Yönetim: bu alanda zaten ${ek} ek eleman aldık; daha fazlası kulübün yapısını aşar.`, `Board: we already added ${ek} extra staff here; more would exceed the club's structure.`) };
  if (rol === 'scout' && !odak?.hedef) return { ok: false, metin: T('Scoutun bakacağı pazarı seç.', 'Choose the scout\'s market.') };
  const p = clamp(Math.round((K.ekip[UYE[rol].alan] ?? 8) - 1 + (hash(K.id + rol + kar.gun) % 4)), 1, 20);
  const x = { ...kisi(D, K, rol, p, hash(K.id + rol + kar.gun + ek)), ...(aday || {}), kim: 'menajer', istek: kar.gun };
  const yillik = x.maas * 52, guven = kar.iliski?.guven ?? 55;
  if (guven < 30) return { ok: false, metin: T('Yönetim: sonuçlar düzelmeden yeni harcamaya onay vermiyoruz.', 'Board: no new spending until results improve.') };
  if (K.butce < yillik * 3) return { ok: false, metin: T(`Yönetim: bütçe yetmiyor (yıllık maliyet ${paraYazi(yillik)}).`, `Board: the budget does not allow it (annual cost ${paraYazi(yillik)}).`) };
  if (odak) x.odak = odak;
  K.butce -= yillik; U.push(x); katkiUygula(D, K);
  return { ok: true, uye: x, metin: T(`Yönetim onayladı: ${UYE[rol].ad()} ${x.ad} (${x.puan}/20) göreve başladı${x.odak ? `, pazarı ${odakAdi(D, x.odak)}` : ''}. Yıllık maliyet ${paraYazi(yillik)} transfer bütçesinden düştü.`, `Board approved: ${UYE[rol].ad()} ${x.ad} (${x.puan}/20) has started${x.odak ? `, market ${odakAdi(D, x.odak)}` : ''}. Annual cost ${paraYazi(yillik)} taken from the transfer budget.`) };
}
export function odakDegis(S, id, odak) {
  const K = S.D.kulupler[S.kariyer.kulup], u = uyeler(K).find(x => x.id === id && x.rol === 'scout'); if (!u || !odak?.hedef) return false;
  u.odak = odak; return true;
}
export function uyeCikar(S, id) {
  const K = S.D.kulupler[S.kariyer.kulup], U = uyeler(K), u = U.find(x => x.id === id); if (!u) return T('Bulunamadı.', 'Not found.');
  const n = U.filter(x => x.rol === u.rol).length;
  if (u.kim !== 'menajer' && n <= asgari(K)[u.rol]) return T('Yönetim: asgari ekip bu; bu kişiyi çıkarırsak kulübün ihtiyacı karşılanmaz.', 'Board: this is the minimum staff; we cannot let this person go.');
  K.uyeler = U.filter(x => x.id !== id); katkiUygula(S.D, K);
  return T(`${u.ad} ile yollar ayrıldı.`, `${u.ad} has left.`);
}
