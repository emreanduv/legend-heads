/* 🎁 Sürpriz transfer: başkan ya da sportif direktör, transfer döneminde bir fırsat görünce teknik direktöre sormadan
   oyuncuyu alır (gerçekte de olur: başkanın "jest" transferi, SD'nin son gün bulduğu bonservissiz oyuncu).
   - 🌟 Dünya yıldızı: başkan. Popülist/sabırsız başkan daha istekli, mali disiplinci asla. Bütçe yetmezse başkan ek kaynak
     bulur: yalnız eksik kalan kadar, en çok bir yazlık bütçenin yarısı (kasa büyüdükçe büyümez); bedeli taksitlendirir.
   - 💎 Geleceğin yıldızı: SD. 20 yaş altı, potansiyeli kadronun çok üstünde, bedeli bütçenin en çok %35'i.
   - 🏷️ Fırsat: SD. Sözleşmesi biten ya da serbest, kadromuzdaki o mevkinin en iyisine yakın, ucuz.
   Her transfer döneminde en çok bir sürpriz. Maaş bütçesine, kadro sınırına ve yabancı kuralına uyulur (kimse listeden çıkarılmaz).
   Menajer istemediği alımla borca girmez: bütün taksitler, bekleyen öteki taksitler ve bir yıllık maaş düşülünce kasada pay
   kalmıyorsa ya da alım finansal kural cezası doğuruyorsa sürpriz yapılmaz. */
import { rng, hash } from './rng.js';
import { T } from './metin.js';
import { kulupGucu, maasHesapla, kulupTaban } from './dunya.js';
import { istenenUcret, gelmeIhtimali, transferEt, taksitBorcu, vadeOrani, sozlesmeYil, TAKSIT } from './sd.js';
import { menajerDevri } from './evrim.js';
import { ffpCezaDogar } from './ffp.js';
import { paraYazi } from './metin.js';
import { adayKurali, kuralDurumu } from './kural.js';
import { AB } from '../data/kurallar.js';

/* kontenjanda boş yer: yabancı / AB dışı sınırı için kaç kişilik yer var ve kim o kapsamda */
function kontenjan(D, K) {
  const kd = kuralDurumu(D, K); if (!kd || kd.alt || !['yabanci', 'abDisi'].includes(kd.k.tip)) return { bos: 0, kapsam: () => false };
  return { bos: Math.max(0, kd.sinir - kd.sayi), kapsam: o => kd.k.tip === 'yabanci' ? !kd.k.yerli.includes(o.uyruk) : !AB.has(o.uyruk) };
}

const OT = o => `${o.ad} ${o.soyad}`.trim();
const KADRO_SINIRI = 32;
const AGIRLIK = {   // başkanın tarzına göre: [yıldız, geleceğin yıldızı, fırsat]
  populist: [3, 1, 1], sabirsiz: [2.5, 0.5, 1.5], mali: [0, 1, 3], altyapici: [0.5, 3, 1], vizyoner: [1, 2, 1.5],
};

/* alımın gerektirdiği para: bütün taksitler + bekleyen borç + bir yıllık maaş + güvenli pay (yazlık bütçenin %20'si) */
const PAY = 0.2;
export function hediyeGerek(D, K, ucret, maas, taksit = 1) {
  const r = vadeOrani(D, K), prim = TAKSIT[taksit].reduce((s, p, i) => s + p * (1 + r) ** i, 0);
  return Math.round(ucret * prim + taksitBorcu(D, K.id) + (K.ffp?.kosullu?.tutar || 0) + maas * 52 + kulupTaban(K) * PAY);
}
/* sonraki yazlarda da eksiye düşmez mi? Her yaz önce taksitler ödenir, kalanın bir bölümü devreder (menajerDevri); kötü sezonun bütçesiyle hesaplanır */
export function hediyeYazlar(D, K, kasa, ucret, taksit = 1) {
  const t = kulupTaban(K) * 0.75, r = vadeOrani(D, K), plan = TAKSIT[taksit]; let b = kasa - ucret * plan[0];
  for (let y = 1; y < 5; y++) {
    b -= (D.taksitler || []).reduce((s, x) => s + (x.alici === K.id && x.sezon === D.sezon + y ? x.tutar : 0), 0) + ucret * (plan[y] || 0) * (1 + r) ** y;
    if (b < 0) return false;
    b = t + menajerDevri(b, t);
  }
  return true;
}

function adaylar(D, K, tur) {
  const hedef = kulupGucu(D, K.id), mev = {}, kt = kontenjan(D, K);
  for (const id of K.oyuncular) { const o = D.oyuncular[id]; if (o) mev[o.mevki] = Math.max(mev[o.mevki] || 0, o.ca); }
  const L = [], kurala = k => k.ok && !(k.bonus < 0);         // kontenjan doluysa, daha iyisi için de kimse listeden çıkarılmaz
  for (const o of Object.values(D.oyuncular)) {
    if (o.kulup === K.id || o.emekli || o.sakat || (!o.kulup && o.durum !== 'serbest')) continue;
    if (D.pencere?.rezerve?.includes(o.id) || !kurala(adayKurali(D, K, o))) continue;
    const biten = !o.kulup || o.sozlesme?.bitis <= D.sezon;
    if (tur === 'yildiz' && o.ca >= Math.max(hedef + 6, (mev[o.mevki] || 0) + 4) && o.yas >= 22 && o.yas <= 30) L.push([o, o.ca]);
    else if (tur === 'genc' && o.yas <= 20 && o.pa >= hedef + 12 && o.ca >= hedef - 25) L.push([o, o.pa]);
    else if (tur === 'firsat' && biten && o.yas <= 31 && o.ca >= (mev[o.mevki] || hedef) - 1) L.push([o, o.ca - o.yas * 0.3]);
  }
  if (kt.bos) for (const x of L) if (kt.kapsam(x[0])) x[1] += 4;   // boş yabancı kontenjanı öncelikle doldurulur
  return L.sort((a, b) => b[1] - a[1]).slice(0, 12).map(x => x[0]);
}

/* transfer döneminde her gün çağrılır */
export function surprizGunluk(S, gun, posta) {
  const D = S.D, kar = S.kariyer; if (!kar || kar.issiz || !D.pencere) return;
  const K = D.kulupler[kar.kulup]; if (!K || K.oyuncular.length >= KADRO_SINIRI) return;
  const anahtar = `${D.sezon}-${D.pencere.pencere || 'p'}`;
  const kt = kontenjan(D, K), once = (kar.surpriz ||= {})[anahtar], n = once ? (once.n || 1) : 0;
  const sinir = 1 + ((once?.bos0 ?? kt.bos) >= 2 && kt.bos >= 1 ? 1 : 0);   // satışlarla kontenjan boşaldıysa dönemde iki sürpriz olabilir
  if (n >= sinir) return;
  if (gun <= (D.pencere.bas || '') || kar.ayar?.surprizKapali) return;
  const r = rng(hash('surpriz' + K.id + gun) >>> 0);
  if (r() > Math.min(0.08, 0.02 * (1 + kt.bos))) return;                                       // dönem başına aşağı yukarı yarı yarıya bir sürpriz (uygun aday çıkarsa)
  const tarz = K.camia?.baskan?.tarz || 'vizyoner', w = AGIRLIK[tarz] || AGIRLIK.vizyoner;
  const turler = ['yildiz', 'genc', 'firsat'], top = w[0] + w[1] + w[2];
  const x = r() * top, ilk = turler[x < w[0] ? 0 : x < w[0] + w[1] ? 1 : 2];
  const deneme = [ilk, ...turler.filter(t => t !== ilk && w[turler.indexOf(t)] > 0)];
  const bosMaas = K.maasButcesi - K.oyuncular.reduce((s, id) => s + (D.oyuncular[id]?.sozlesme?.maas || 0), 0);
  for (const tur of deneme) {
    const enCok = tur === 'yildiz' ? Math.round(kulupTaban(K) * (tarz === 'populist' ? 0.5 : 0.35) / 1e5) * 1e5 : 0;
    for (const o of adaylar(D, K, tur)) {
      const biten = !o.kulup || o.sozlesme?.bitis <= D.sezon;
      const ucret = !o.kulup ? 0 : Math.round(istenenUcret(D, o) * (biten ? 0.35 : 1) / 5e4) * 5e4;
      const maas = Math.round(Math.max(maasHesapla(o, K), (o.sozlesme?.maas || 0) * 1.1) / 500) * 500;
      const sinir = tur === 'yildiz' ? K.butce + enCok : tur === 'genc' ? K.butce * 0.35 : K.butce * 0.3;
      if (ucret > sinir || maas > bosMaas * (tur === 'yildiz' ? 1.6 : 1) || gelmeIhtimali(D, o, K) < 0.45) continue;
      const taksit = tur === 'yildiz' && ucret > K.butce * 0.6 ? 3 : 1, gerek = ucret ? hediyeGerek(D, K, ucret, maas, taksit) : 0;
      const katki = tur === 'yildiz' && ucret ? Math.max(0, gerek - K.butce) : 0;   // başkan yalnız eksik kalanı, en çok enCok kadar bulur
      if (gerek > K.butce + enCok || (ucret && !hediyeYazlar(D, K, K.butce + katki, ucret, taksit)) || ffpCezaDogar(S, K, ucret, maas, sozlesmeYil(o.yas))) continue;
      const eski = o.kulup ? D.kulupler[o.kulup] : null;
      if (katki) K.butce += katki;                                // başkanın bulduğu ek kaynak
      if (tur === 'yildiz' && maas > bosMaas) K.maasButcesi += maas - Math.max(0, bosMaas);
      transferEt(D, o, K, ucret, maas, { pencere: D.pencere.pencere, taksit });
      if (D.pencere) D.pencere.rezerve = [...new Set([...(D.pencere.rezerve || []), o.id])];
      kar.surpriz[anahtar] = { pid: o.id, tur, gun, n: n + 1, bos0: once?.bos0 ?? kt.bos };
      const kim = tur === 'yildiz' ? T(`Başkan ${K.camia?.baskan?.ad || ''}`.trim(), `Chairman ${K.camia?.baskan?.ad || ''}`.trim()) : T('Sportif direktör', 'The director of football');
      const neden = {
        yildiz: T(`Hocam, sürpriz! Başkan bu yıldızı sana hediye etmek istedi. ${katki ? `Bütçeye ${paraYazi(katki)} ek kaynak buldu` : 'Bütçeden karşılandı'}${taksit > 1 ? ', bonservis 3 taksitte ödenecek' : ''}.`, `Surprise, boss! The chairman wanted to give you a star. ${katki ? `He found an extra ${paraYazi(katki)}` : 'It came out of the budget'}${taksit > 1 ? ', and the fee is paid in 3 instalments' : ''}.`),
        genc: T('Hocam, scoutlarımızın uzun süredir izlediği bir cevher boşa çıkmasın diye hızlı davrandım. Geleceğin yıldızı olabilir; gelişimini sana emanet ediyorum.', 'Boss, I moved fast so we would not lose a gem our scouts have tracked for a while. He could be a future star; his development is in your hands.'),
        firsat: T(`Hocam, ${biten ? 'sözleşmesi biten' : 'piyasada kalan'} bu oyuncuyu kaçırmak istemedim; fiyatı fırsattı.`, `Boss, I did not want to miss this ${biten ? 'out-of-contract ' : ''}player; the price was a bargain.`),
      }[tur];
      const etiket = { yildiz: T('🌟 Dünya yıldızı', '🌟 World-class star'), genc: T('💎 Geleceğin yıldızı', '💎 Future star'), firsat: T('🏷️ Fırsat transferi', '🏷️ Bargain signing') }[tur];
      posta({ kat: tur === 'yildiz' ? 'yonetim' : 'sd', onem: 2, ref: { oyuncu: o.id }, oyuncular: [[o.id, OT(o)]],
        baslik: T(`🎁 Sürpriz transfer: ${OT(o)} (${etiket})`, `🎁 Surprise signing: ${OT(o)} (${etiket})`),
        metin: T(`${neden}\n\n• ${OT(o)}, ${o.yas} yaş, ${o.mevki}${eski ? ` · ${eski.ad}` : ' · serbest'}\n• Bonservis: ${ucret ? paraYazi(ucret) : 'yok'}\n• Haftalık maaş: ${paraYazi(maas)}\n\n— ${kim}`,
          `${neden}\n\n• ${OT(o)}, ${o.yas}, ${o.mevki}${eski ? ` · ${eski.ad}` : ' · free agent'}\n• Fee: ${ucret ? paraYazi(ucret) : 'none'}\n• Weekly wage: ${paraYazi(maas)}\n\n— ${kim}`) });
      return kar.surpriz[anahtar];
    }
  }
}
