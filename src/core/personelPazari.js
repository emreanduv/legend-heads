/* 🔎 Personel arama (4.35): teknik direktör özelliğe göre eleman arar (ör. Kondisyon en az 15), adayı baş isim ya da ek eleman olarak ister.
   Oyunda bir görevlinin etkisi tek sayıdır (baş ismin puanı); burada o sayı görevin özelliğidir, diğer özellikler aynı kişinin başka görevde
   ne kadar iyi olacağını gösterir. Adaylar kurmacadır, her yarı dönemde (Temmuz, Ocak) yenilenir ve hesapla üretilir: kayda yalnız işe alınanlar girer.
   Dağılım, gelme sınırı ve tazminat oyun içi tahmindir. */
import { rng, hash, clamp } from './rng.js';
import { isimUret } from './dunya.js';
import { personelHazirla, beklenenPuan, ekipMaasi, ROLLER } from './ekip.js';
import { ekIste, UYE } from './teknikEkip.js';
import { T, paraYazi } from './metin.js';

/* özellik → görev (baş isim) */
export const OZ = {
  kondisyon: { ad: () => T('Kondisyon', 'Fitness'), ikon: '🏃', rol: 'kondisyoner' },
  tedavi: { ad: () => T('Tedavi', 'Treatment'), ikon: '🩺', rol: 'fizyo' },
  antrenman: { ad: () => T('Saha antrenmanı', 'Coaching'), ikon: '📋', rol: 'antrenor' },
  taktik: { ad: () => T('Maç taktiği', 'Match tactics'), ikon: '🧑‍🏫', rol: 'yardimci' },
  gozlem: { ad: () => T('Oyuncu gözlemi', 'Scouting'), ikon: '🔭', rol: 'scout' },
};
const SAYI = 140, UYRUK = ['TR', 'TR', 'TR', 'DE', 'ES', 'IT', 'PT', 'NL', 'FR', 'EN', 'BR', 'AR', 'BE', 'GR'], TAZMINAT_HAFTA = 13;
const YAKIN = { kondisyon: 'tedavi', tedavi: 'kondisyon', antrenman: 'taktik', taktik: 'antrenman', gozlem: 'taktik' };
const donem = kar => { const g = String(kar.gun || ''); return `${g.slice(0, 4)}${+g.slice(5, 7) >= 7 ? 'b' : 'a'}`; };

let ONB = null;
export function adaylar(S) {
  const D = S.D, kar = S.kariyer, an = `${D.tohum}|${donem(kar)}`;
  if (ONB?.an !== an) {
    const r = rng(hash('personel' + an) >>> 0), ad = new Set(), OZL = Object.keys(OZ);
    ONB = { an, L: Array.from({ length: SAYI }, (_, i) => {
      const as = OZL[i % OZL.length], p = clamp(Math.round(r.norm(10.5, 3.8)), 3, 20), oz = {};
      for (const k of OZL) oz[k] = k === as ? p : clamp(Math.round(p * (YAKIN[as] === k ? 0.75 : 0.45) + r.norm(0, 1.8)), 1, p);
      const u = r.pick(UYRUK), n = isimUret(r, u, ad);
      return { id: `a${hash(an + i).toString(36)}`, ad: `${n.ad} ${n.soyad}`, uyruk: u, yas: r.int(31, 61), oz, as };
    }) };
  }
  const al = new Set(kar.pzAlinan || []); return ONB.L.filter(a => !al.has(a.id));
}
/* bu kulübe gelir mi: çok iyi eleman küçük kulübe gelmez */
export const gelirMi = (K, a) => Math.max(...Object.values(a.oz)) <= beklenenPuan(K) + 5;
export const maasi = a => ekipMaasi(Math.max(...Object.values(a.oz)));
export function ara(S, oz, min) {
  const K = S.D.kulupler[S.kariyer.kulup];
  return adaylar(S).filter(a => a.oz[oz] >= min).map(a => ({ ...a, gelir: gelirMi(K, a), maas: maasi(a) })).sort((a, b) => b.gelir - a.gelir || b.oz[oz] - a.oz[oz] || a.maas - b.maas);
}
const bul = (S, id, oz) => OZ[oz] && adaylar(S).find(a => a.id === id);
const yok = () => ({ ok: false, metin: T('Bu aday artık boşta değil.', 'This candidate is no longer available.') });
const gelmez = a => ({ ok: false, metin: T(`${a.ad} daha büyük bir kulüp bekliyor; teklifimizi geri çevirdi.`, `${a.ad} is waiting for a bigger club and turned us down.`) });

/* baş ismi değiştir: maaş farkının yıllığı ve gidenin tazminatı transfer bütçesinden */
export function basMaliyet(S, a, oz) {
  const K = S.D.kulupler[S.kariyer.kulup], eski = personelHazirla(S.D, K)[OZ[oz].rol];
  return Math.max(0, maasi(a) - eski.maas) * 52 + eski.maas * TAZMINAT_HAFTA;
}
export function basYap(S, id, oz) {
  const D = S.D, kar = S.kariyer, K = D.kulupler[kar.kulup], a = bul(S, id, oz); if (!a) return yok();
  if (!gelirMi(K, a)) return gelmez(a);
  const rol = OZ[oz].rol, R = ROLLER[rol], P = personelHazirla(D, K), eski = P[rol], mal = basMaliyet(S, a, oz);
  if ((kar.iliski?.guven ?? 55) < 30) return { ok: false, metin: T('Yönetim: sonuçlar düzelmeden yeni harcamaya onay vermiyoruz.', 'Board: no new spending until results improve.') };
  if (K.butce < mal) return { ok: false, metin: T(`Yönetim: bütçe yetmiyor (maliyet ${paraYazi(mal)}).`, `Board: the budget does not allow it (cost ${paraYazi(mal)}).`) };
  K.butce -= mal; const puan = clamp(a.oz[oz] + (K.ekipEk?.[R.alan] || 0), 1, 20);
  K.ekip[R.alan] = puan; P[rol] = { ad: a.ad, puan, maas: maasi(a), yas: a.yas, bas: D.sezon, kim: 'menajer', oz: a.oz };
  (kar.pzAlinan ||= []).push(id); if (kar.pzAlinan.length > 60) kar.pzAlinan = kar.pzAlinan.slice(-60);
  return { ok: true, ad: a.ad, metin: T(`Yönetim onayladı: ${a.ad} göreve başladı (${OZ[oz].ad()} ${a.oz[oz]}/20). ${eski.ad} (${eski.puan}/20) ile yollar ayrıldı. Tazminat ve maaş farkı ${paraYazi(mal)} transfer bütçesinden düştü.`, `Board approved: ${a.ad} has started (${OZ[oz].ad()} ${a.oz[oz]}/20). We parted ways with ${eski.ad} (${eski.puan}/20). Compensation and extra wages of ${paraYazi(mal)} came out of the transfer budget.`) };
}
/* ek eleman: teknikEkip'in sınırı ve yönetim onayı aynen geçerli. Yardımcı antrenörün ek elemanı yoktur. */
export const ekOlur = oz => !!UYE[OZ[oz].rol];
export function ekYap(S, id, oz) {
  const kar = S.kariyer, K = S.D.kulupler[kar.kulup], a = bul(S, id, oz); if (!a || !ekOlur(oz)) return yok();
  if (!gelirMi(K, a)) return gelmez(a);
  const rol = OZ[oz].rol, x = ekIste(S, rol, rol === 'scout' ? { tur: 'lig', hedef: K.lig.slice(0, 2) } : null, { ad: a.ad, yas: a.yas, puan: a.oz[oz], maas: maasi(a) });
  if (x.ok) { x.ad = a.ad; (kar.pzAlinan ||= []).push(id); }
  return x;
}
