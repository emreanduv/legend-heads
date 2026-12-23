/* 📋 UEFA kadro bildirimi (Şampiyonlar Ligi / Avrupa Ligi / Konferans Ligi, 2025/26 yönetmeliği, Madde 31):
   - A listesi: en çok 25 oyuncu, en az 2 kaleci. 25'in 8'i "yerel yetişmiş" oyunculara ayrılır; bu 8'in en çok 4'ü
     "federasyonda yetişmiş" olabilir, gerisi "kulüpte yetişmiş". Yerel yetişmiş oyuncu azsa liste o kadar küçülür (17 + yerel).
   - B listesi: sınırsız; 21 yaş altı (2025/26 için 1 Ocak 2004 ve sonrası doğumlu) ve 15 yaşından beri en az 2 yıl kulüpte.
     A ve B toplamında en az 3 kaleci.
   - Lig aşaması için A listesi yaz dönemi kapanınca verilir; eleme turları için kış döneminden sonra en çok 3 yeni oyuncu eklenebilir.
   - Avrupa kupası maçlarında yabancı sınırı yoktur: ligdeki kontenjan dışı oyuncu listede ise oynar; listede olmayan oynayamaz.
   Kulüpte/federasyonda yetişme süresini kayıtta tutmuyoruz; tahmin: kulüpte yetişmiş = altyapıdan çıkan ya da kulüpte yerli
   yetişmiş sayılan; federasyonda yetişmiş = kulübün ülkesinin vatandaşı (gerçekte çoğu öyledir ama istisnaları var).
   Liste sportif direktör tarafından "kalma değeri"ne göre (güç, gelişme payı, form, ilk 11) en güçlü şekilde kurulur. */
import { T } from './metin.js';
import { KURAL } from '../data/kurallar.js';
import { kalmaDegeri } from './sd.js';
import { kulupteYetismis, bUygun, UEFA_KUPA } from './kural.js';
import { yetisme } from './gecmis.js';
import { kayitKisitli, yeniTransfer } from './ffp.js';
export { yarismaAyarla, yarismaGeri, oynayamaz, UEFA_KUPA, kulupteYetismis } from './kural.js';

const A_MAX = 25, YEREL = 8, FED_MAX = 4, KIS_EK = 3;   // UEFA ŞL yönetmeliği 2025/26 Madde 31

const ulkeUyruk = K => { const u = (K.lig || '').slice(0, 2); return KURAL[u]?.yerli?.[0] || u.toUpperCase(); };
/* federasyonda yetişmiş: gerçek kariyer verisi varsa ondan (3 sezon, 15–21 yaş); yoksa tahmin: kulübün ülkesinin vatandaşı */
export const fedYetismis = (o, K) => { if (kulupteYetismis(o, K)) return false; const y = yetisme(o, K); return y ? y.fed : o.uyruk === ulkeUyruk(K); };
export const yetismeKaynak = (o, K) => yetisme(o, K) ? 'veri' : 'tahmin';
const kaleci = o => o.mevki === 'KL';

/* A listesini en güçlü şekilde kur. sabit: kış ekinde korunan eski liste; ek: en çok kaç yeni oyuncu girebilir */
function aKur(D, K, { sabit = null, ek = Infinity } = {}) {
  const kisit = kayitKisitli(D, K);   // CFCB sportif tedbiri: bu sezonun yeni transferleri A listesine yazılamaz
  const O = K.oyuncular.map(id => D.oyuncular[id]).filter(o => o && !(o.kiralik && o.kiralik.sahip === K.id && o.kulup !== K.id) && !(kisit && yeniTransfer(D, o) && !bUygun(D, K, o)));
  const deger = new Map(O.map(o => [o.id, kalmaDegeri(D, K, o)]));
  const B = O.filter(o => bUygun(D, K, o));
  const bKaleci = B.filter(kaleci).length;
  const aday = O.filter(o => !bUygun(D, K, o) || (kaleci(o) && bKaleci < 1)).sort((a, b) => deger.get(b.id) - deger.get(a.id));
  const A = [], yeni = [];
  let yerelSlot = 0, fedSay = 0, digerSlot = 0;
  const koy = o => {
    if (A.includes(o)) return true;
    const yeniMi = sabit && !sabit.includes(o.id); if (yeniMi && yeni.length >= ek) return false;
    const ky = kulupteYetismis(o, K), fy = fedYetismis(o, K);
    if ((ky || (fy && fedSay < FED_MAX)) && yerelSlot < YEREL) { yerelSlot++; if (fy) fedSay++; }
    else if (digerSlot < A_MAX - YEREL) digerSlot++;
    else return false;
    A.push(o); if (yeniMi) yeni.push(o); return true;
  };
  // eski listedekiler (kış): kadroda kaldıysa yerini korur
  if (sabit) for (const id of sabit) { const o = O.find(x => x.id === id); if (o) koy(o); }
  // kaleciler: A'da en az 2, A+B'de en az 3
  const kl = aday.filter(kaleci), istenenKl = Math.max(2, 3 - bKaleci);
  for (const o of kl) { if (A.filter(kaleci).length >= istenenKl) break; koy(o); }
  // önce yerel yetişmişler yerel kontenjana (değerine göre), sonra herkes kalan yerlere
  for (const o of aday) if (!kaleci(o) && (kulupteYetismis(o, K) || fedYetismis(o, K)) && yerelSlot < YEREL) koy(o);   // yerel kontenjan yalnız yerel yetişmişe açık: en iyileriyle doldur
  for (const o of aday) { if (A.length >= A_MAX) break; if (kaleci(o) && A.filter(kaleci).length >= 4) continue; koy(o); }
  const disari = aday.filter(o => !A.includes(o));
  return { A: A.map(o => o.id), B: B.map(o => o.id), disari: disari.map(o => o.id), yerel: yerelSlot, fed: fedSay, yeni: yeni.map(o => o.id) };
}

/* sezonda UEFA'da oynayan kulüp mü */
export function uefadaMi(sz, kid) { return !!sz?.maclar?.some(m => UEFA_KUPA.has(m.kupa) && (m.ev === kid || m.dep === kid)); }

/* hangi aşamanın listesi: ön eleme (lig aşaması listesinden önce), lig aşaması (yaz dönemi kapanınca, 2 Eylül), eleme turları (kış dönemi sonrası) */
export function uefaAsama(D, gun) { const g = gun || D.bugun || ''; return g < `${D.sezon}-09-05` ? 'on' : g < `${D.sezon + 1}-02-06` ? 'lig' : 'kis'; }

/* listeyi bildir: aşama değişince yeniden kurulur; eleme turlarında (kis) lig listesine en çok 3 yeni oyuncu eklenir */
export function uefaBildir(D, K, { asama = uefaAsama(D) } = {}) {
  if (!K || K.hafif || K.lig === 'yd') return null;
  const once = K.uefa?.sezon === D.sezon ? K.uefa : null;
  if (once && once.asama === asama) return once;
  const kis = asama === 'kis' && once;
  const x = aKur(D, K, kis ? { sabit: once.A.filter(id => D.oyuncular[id]?.kulup === K.id), ek: KIS_EK } : {});
  K.uefa = { sezon: D.sezon, asama, A: x.A, gun: D.bugun || null, yerel: x.yerel, fed: x.fed };
  return { ...K.uefa, B: x.B, disari: x.disari, yeni: x.yeni, ilk: !kis };
}

/* menajere SD'nin bildirim maili */
export function bildirimPostasi(D, K, x) {
  const ad = id => { const o = D.oyuncular[id]; return o ? `${o.ad} ${o.soyad}`.trim() : id; };
  const satir = ids => ids.map(id => { const o = D.oyuncular[id]; return `• ${ad(id)} (${o?.mevki || ''}, ${o?.yas || ''})`; }).join('\n');
  const baslik = x.ilk ? T('📋 Avrupa kupası kadro listesi bildirildi', '📋 European cup squad list registered') : T('📋 Avrupa kupası listesi güncellendi (eleme turları)', '📋 European cup list updated (knockout stage)');
  const tr = `Hocam, Avrupa kupası için A listemizi federasyon aracılığıyla Kıta Federasyonu'na bildirdim: ${x.A.length}/25 oyuncu, ${x.yerel} yerel yetişmiş (${x.fed}'ü federasyonda yetişmiş, en çok 4 olabilir). Ligdeki yabancı sınırı Avrupa kupası maçlarında geçerli değil.${x.yeni?.length && !x.ilk ? `\n\nListeye eklenen yeni oyuncular (en çok 3):\n${satir(x.yeni)}` : ''}${x.B.length ? `\n\nB listesi (21 yaş altı, kulüpte yetişmiş, sınırsız):\n${satir(x.B)}` : ''}${x.disari.length ? `\n\nListeye giremeyenler (Avrupa maçlarında oynayamaz):\n${satir(x.disari)}` : ''}\n\nListeyi kim kalmalı ölçüme göre kurdum: bugünkü güç, gelişme payı, son maç notları ve ilk 11'deki yer.`;
  const en = `Boss, I have registered our A list with the Continental Federation through the FA: ${x.A.length}/25 players, ${x.yerel} locally trained (${x.fed} association-trained, max 4). The domestic foreign-player limit does not apply in European cup matches.${x.yeni?.length && !x.ilk ? `\n\nNew additions (max 3):\n${satir(x.yeni)}` : ''}${x.B.length ? `\n\nList B (under-21, club-trained, unlimited):\n${satir(x.B)}` : ''}${x.disari.length ? `\n\nLeft out (cannot play in Europe):\n${satir(x.disari)}` : ''}\n\nI picked the list on current ability, development, recent form and place in the XI.`;
  return { kat: 'sd', onem: 1, baslik, metin: T(tr, en), eylem: { act: 'nav', v: 'kadroBildir', etiket: T('📋 Kadro bildirimi', '📋 Squad registration') } };
}

/* ekranda: bildirilen liste (varsa) ya da SD'nin şu an kuracağı liste */
export function uefaOnizleme(D, K, sz) {
  const kayitli = K.uefa?.sezon === D.sezon ? K.uefa : null;
  const x = aKur(D, K, kayitli?.asama === 'kis' ? {} : {});
  const A = kayitli ? kayitli.A.filter(id => D.oyuncular[id]?.kulup === K.id) : x.A;
  const B = x.B, Aset = new Set(A), Bset = new Set(B);
  const disari = K.oyuncular.filter(id => !Aset.has(id) && !Bset.has(id));
  return { kayitli, A, B, disari, yerel: kayitli ? kayitli.yerel : x.yerel, fed: kayitli ? kayitli.fed : x.fed, avrupada: uefadaMi(sz, K.id), asama: uefaAsama(D) };
}
