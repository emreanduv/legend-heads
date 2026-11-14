/* Güncel kadrolar: türetilmiş dünya verisi her hafta yenilenir (emreanduv.github.io/veri/cbm/v1/dunya.json, cbm-kadro iş akışı).
   Oyun açılınca en son veri indirilir ve cihazda saklanır; YENİ kariyerler ve menüdeki dünya bu güncel kadrolarla kurulur.
   Devam eden kariyerler kendi başladıkları verinin kopyasıyla sürer (onlara gerçek transferler zaten haftalık işlenir).
   Gerçek isim yoktur; isimler türetilmiştir (gerçek isimleri oyuncu kendi editör paketiyle verir). */
import TURETILMIS from '../data/turetilmis.js';
import { depoOku, depoYaz } from './depo.js';
import { TUM_LIGLER } from '../data/kitalar.js';

const URL_ = 'https://emreanduv.github.io/veri/cbm/v1/dunya.json';
const ANAHTAR = 'cbm.guncelVeri';
let onbellek = null;

const oyuncuSayisi = d => Object.values(d.ligler || {}).reduce((s, l) => s + (l.kulupler || []).reduce((t, k) => t + (k.oyuncular?.length || 0), 0), 0);
/* bu sürümün anlayacağı veri mi: aynı biçim sürümü, bilinen ligler, yeterince oyuncu, gömülüden yeni */
function uyumlu(d) {
  if (!d || typeof d !== 'object' || d.surum !== TURETILMIS.surum || !d.ligler || !d.guncel) return false;
  if (!Object.keys(d.ligler).every(l => TUM_LIGLER.includes(l))) return false;
  if (Object.keys(d.ligler).length < Object.keys(TURETILMIS.ligler).length) return false;
  return oyuncuSayisi(d) >= oyuncuSayisi(TURETILMIS) * 0.9;
}
const yeniMi = (d, ref) => (d?.guncel || '') > (ref?.guncel || '');

/* yeni kariyer ve menü dünyası için kullanılacak kaynak: cihazdaki güncel veri ya da oyuna gömülü olan */
export function enGuncel() { return onbellek && yeniMi(onbellek, TURETILMIS) ? onbellek : TURETILMIS; }
export const guncelTarih = () => (enGuncel().guncel || '').slice(0, 10);

/* açılışta önce cihazdaki (hızlı), sonra internetten yenisine bakılır */
export async function cihazdakiniOku() { try { const d = await depoOku(ANAHTAR); if (uyumlu(d)) onbellek = d; } catch (e) { /* */ } }
/* Dönen: yeni veri geldiyse true */
export async function internettenYenile() {
  try {
    const r = await fetch(URL_ + '?t=' + Math.floor(Date.now() / 6 / 3600e3), { cache: 'no-store' });
    if (!r.ok) return false;
    const d = await r.json();
    if (!uyumlu(d) || !yeniMi(d, enGuncel())) return false;
    onbellek = d; await depoYaz(ANAHTAR, d).catch(() => {});
    return true;
  } catch (e) { return false; }
}
