/* Oyunla birlikte gelen kadro verisindeki kulüp numarası → gerçek kulübün sabit anahtarı (tsdb).
   Eski kayıtlar ve düzenleyici paketleri yalnız numara taşır (za-y07) ve oyunun içindeki veriyle yazılmıştır; internetten inen yeni
   veride aynı numara başka kulübe geçmiş olabilir. Bu yüzden eski numara önce burada, oyunun kendi verisinde aranır. */
import TURETILMIS from '../data/turetilmis.js';
let H = null;
export function gomuluTsdb(id) {
  if (!H) { H = new Map(); for (const [lk, L] of Object.entries(TURETILMIS.ligler)) for (const c of L.kulupler) if (c.tsdb != null) H.set(`${lk}-${c.id}`, c.tsdb); }
  return H.get(id) ?? null;
}
