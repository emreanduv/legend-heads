/* Dünyanın yıllık evrimi: yaşlanma, gelişim/düşüş, emeklilik, altyapıdan gençler, kulüp güç/itibar/bütçe.
   Sözleşmeler ve transferler sportif direktörde (sd.js). */
import { trKaydet } from './arsiv.js';
import { clamp, rng, hash } from './rng.js';
import { oyuncuUret, yetenekHesapla, degerHesapla, maasHesapla, yasHesapla, kulupGucu, ligItibar, yuvarla, kulupTaban } from './dunya.js';
import { AGIRLIK, TUM, KALECI_OZ } from '../data/ozellikler.js';
import { LIG_SIRASI } from '../data/ligler.js';
import { altMi } from './altlig.js';
import { tumKurallar } from './kural.js';
import { akademiKulubu, akademiUlke, akademiGenc, AKADEMI_EK_GENC } from './akademi.js';
import { tesisSeviye, TESIS_ADIM } from './tesis.js';
import { PROGRAM, progAl } from './gelisim.js';

const FIZIK = ['hiz', 'hzl', 'day', 'cev', 'zip', 'den'];
const ZIHIN = ['krr', 'ons', 'poz', 'sgk', 'lid', 'tko', 'viz'];

export const kadroluKulupler = D => Object.values(D.kulupler).filter(K => !K.hafif);
export const kullanilanIsimler = D => new Set(Object.values(D.oyuncular).map(o => `${o.ad} ${o.soyad}`));
export function haber(D, h) { (D.haberler ||= []).unshift({ s: D.sezon, ...h }); if (D.haberler.length > 500) D.haberler.length = 500; trKaydet(D, h); }

/* özellikleri hedef yeteneğe doğru adım adım kaydır (gençler teknik/zihin, yaşlılar önce fizik kaybeder) */
export function ozAyarla(o, hedef, r) {
  const w = AGIRLIK[o.mevki], KL = o.mevki === 'KL';
  const anahtarlar = TUM.filter(k => KL || !KALECI_OZ.includes(k));
  const calisilan = o.prog && o.prog.k === o.kulup ? PROGRAM[progAl(o).o].oz : [];             // kişisel antrenman programı yaz arasındaki gelişimi de yönlendirir
  for (let i = 0; i < 90; i++) {
    const ca = yetenekHesapla(o.oz, o.mevki);
    if (Math.abs(ca - hedef) <= 1) break;
    const art = ca < hedef;
    const agirlik = k => {
      let a = w[k] ?? (KALECI_OZ.includes(k) ? 0 : 0.4);
      if (art && calisilan.includes(k)) a = Math.max(a, 1) * 2.5;
      if (art && o.yas >= 28 && FIZIK.includes(k)) a *= 0.1;          // 28'den sonra fizik artmaz
      if (art && o.yas <= 21 && ZIHIN.includes(k)) a *= 1.4;
      if (!art && o.yas >= 30 && FIZIK.includes(k)) a = Math.max(a, 1) * 3;
      if (!art && ZIHIN.includes(k) && o.yas >= 30) a *= 0.25;         // tecrübe kolay gitmez
      if (art ? o.oz[k] >= 20 : o.oz[k] <= 1) a = 0;
      return a;
    };
    const ag = anahtarlar.map(agirlik), top = ag.reduce((a, b) => a + b, 0);
    if (!top) break;
    let u = r() * top, j = 0;
    while (u > ag[j]) { u -= ag[j]; j++; }
    o.oz[anahtarlar[j]] += art ? 1 : -1;
  }
  o.ca = yetenekHesapla(o.oz, o.mevki);
  if (o.ca > o.pa) o.pa = o.ca;
  o.zirve = Math.max(o.zirve ?? o.ca, o.ca);
}

export const YEDEK_PAY = 0.4;   // yedek maçının A takım maçına göre gelişim payı
/* bir yıllık gelişim: yaş, potansiyel boşluğu, antrenör, profesyonellik, forma şansı */
export function gelisim(o, K, duzenli, r, mac = null) {
  const a = o.yas + (o.mevki === 'KL' ? -2 : 0), sg = o.sg || 0, bosluk = Math.max(0, o.pa - (o.ca - sg));   // sg: sezon içi antrenmanda değişen (gelisim.js); yıllık hesaptan düşülür
  const tf = 0.8 + (K?.ekip?.antrenor ?? 8) / 50 + (K ? (tesisSeviye(K, 'antrenman') - 10) / TESIS_ADIM : 0), pf = 0.75 + (o.kisilik?.pro ?? 11) / 40;
  /* forma süresi: geçen sezon oynadığı maç sayısı (yoksa kadrodaki yeri). Genç oynadıkça gelişir. */
  const of = mac != null && a <= 23 ? (mac >= 25 ? 1.15 : mac >= 12 ? 1 : mac >= 4 ? 0.8 : 0.6) : duzenli ? 1 : a <= 21 ? 0.7 : 0.5;
  let d;
  if (a <= 23) d = bosluk * (0.11 + r() * 0.14) * tf * pf * of * (r() < 0.25 ? 0.3 : 1);   // her genç patlamaz
  else if (a <= 27) d = bosluk * (0.1 + r() * 0.2) * tf * pf * of;
  else if (a <= 30) d = r.norm(0.3, 1.8);
  else if (a <= 32) d = -(1 + r() * 3.5) / Math.sqrt(pf);
  else if (a <= 34) d = -(3 + r() * 4.5) / Math.sqrt(pf);
  else d = -(5 + r() * 6);
  if (a <= 24 && r() < 0.04) d += 6 + r() * 10;                       // patlama
  let hedef = clamp(Math.round(o.ca - sg + d), 25, a <= 30 ? o.pa : o.ca);
  if (sg > 0) hedef = Math.max(hedef, o.ca);                           // sezonda kazandığını yazın geri vermez
  delete o.sg; delete o.gb; delete o.gs;
  if (hedef !== o.ca) ozAyarla(o, hedef, r);
}

export function emekliOlur(o, r, ligSeviye) {
  const sinir = o.mevki === 'KL' ? 35 : 33;
  if (o.yas >= sinir + 6) return true;
  if (o.yas < sinir) return false;
  let p = (o.yas - sinir + 1) * 0.12;
  if (ligSeviye && o.ca < ligSeviye * 0.75) p += 0.2;
  return r() < p;
}

/* forma numarası: kulüpte boş olan ilk numara */
export function numaraVer(D, K, o) {
  const dolu = new Set(K.oyuncular.filter(id => id !== o.id).map(id => D.oyuncular[id]?.no));
  if (o.no && !dolu.has(o.no)) return;
  let x = o.mevki === 'KL' ? 1 : 2;
  while (dolu.has(x) || (o.mevki !== 'KL' && (x === 1 || x === 12))) x++;
  o.no = x;
}

/* altyapı: her kulübe 2–4 genç; kalite kulüp itibarı ve scout/antrenörle */
export function altyapi(D, K, r, kullanilan) {
  const ts = tesisSeviye(K, 'altyapi');                              // altyapı tesisi: gençlerin sayısı ve kalitesi
  const ak = akademiKulubu(D, K);                                       // Akademi modu: bir genç fazla, gençler kulübün ülkesinden, karakter eğitimi
  const n = 1 + (r() < 0.65 ? 1 : 0) + (K.itibar > 70 && r() < 0.4 ? 1 : 0) + (ts >= 15 && r() < 0.5 ? 1 : 0) + (ak ? AKADEMI_EK_GENC : 0);
  const ligK = D.ligler[K.lig]?.kulupler || [K.id];
  const ligOrt = ligK.reduce((t, id) => t + kulupGucu(D, id), 0) / ligK.length;
  const seviye = kulupGucu(D, K.id) * 0.7 + ligOrt * 0.3;                   // büyük kulübün altyapısı daha iyi ama sınırsız değil
  const yeni = [];
  for (let i = 0; i < n; i++) {
    const mevki = r.weighted({ KL: 1, STP: 2, SĞB: 1, SLB: 1, DOS: 1, MOS: 2, OOS: 1.2, SĞK: 1, SLK: 1, SĞO: .6, SLO: .6, SF: 1.6 });
    const o = oyuncuUret(r, { id: `o${D.sonId++}`, kulup: K.id, lig: K.lig, mevki, hedefCA: seviye * (0.8 + (K.ekip?.antrenor ?? 8) / 90) * (0.94 + ts / 170), kullanilan, numara: 0, yasZorla: r.int(16, 18), sezon: D.sezon, uyrukZorla: ak ? akademiUlke(K) : null });
    if (ak) akademiGenc(o, r);
    const cevher = r() < 0.04;                                       // altyapı cevheri: özellikleri sıradan, potansiyeli büyük
    o.pa = clamp(Math.round(seviye * r.norm(1.03, 0.13) + ((K.ekip?.scout ?? 8) - 10) * 1.2 + (ts - 10) * 0.9 + (cevher ? 25 + r() * 15 : 0)), o.ca + 5, 200);
    if (cevher) o.cevher = true;
    o.sozlesme = { bitis: D.sezon + 3, maas: 0 };
    o.altyapi = true; o.muaf = true;                               // kulüpte yetişen: yerli yetişmiş sayılır (kural muafiyeti)
    o.deger = degerHesapla(o, K.lig); o.sozlesme.maas = Math.max(800, yuvarla(maasHesapla(o, K) * 0.6));
    D.oyuncular[o.id] = o; K.oyuncular.push(o.id); numaraVer(D, K, o);
    yeni.push(o);
  }
  return yeni;
}

/* kulübün güç sırası (1–9), itibar ve sezon bütçesi */
/* menajerin yazın devreden parası: bir yazlık bütçeye kadar olanın %35'i, üstünün %10'u, toplam en çok yarım yazlık bütçe. Hedef: Türkiye'de on sezon hep kazanan menajer lig ortancasının en çok 5-8 katında kalsın */
export const menajerDevri = (butce, taban) => Math.min(taban * 0.5, Math.min(butce, taban) * 0.35 + Math.max(0, butce - taban) * 0.1);
export function kulupleriGuncelle(D, siralar, r, menajerKulup = null) {
  let devir = null;                                           // menajerin kasasından devreden ve kesilen (yeni sezon iletisi)
  for (const lk of Object.keys(D.ligler)) {
    const L = D.ligler[lk], it = ligItibar(lk);
    const g = L.kulupler.map(id => [id, kulupGucu(D, id)]).sort((a, b) => b[1] - a[1]), n = g.length;
    g.forEach(([id], i) => {
      const K = D.kulupler[id];
      if (!K.hafif) K.guc = clamp(Math.round(9 - 5 * i / Math.max(1, n - 1)) - (altMi(lk) ? 3 : 0), 1, 9);
      const sira = siralar?.[lk]?.indexOf(id);
      const hedefItibar = K.guc * 10 * it + (sira >= 0 ? (n / 2 - sira) * 0.8 : 0);
      K.itibar = clamp(Math.round(K.itibar * 0.8 + hedefItibar * 0.2), 5, 99);
      const odul = sira >= 0 ? (n - sira) / n : 0.5;
      const taban = yuvarla(kulupTaban(K) * (0.75 + odul * 0.5));
      if (id === menajerKulup && K.butce > 0) { const x = menajerDevri(K.butce, taban); devir = { devreden: x, kesilen: K.butce - x }; }
      K.butce = yuvarla(taban + (id === menajerKulup ? (K.butce > 0 ? menajerDevri(K.butce, taban) : K.butce) : clamp(K.butce, 0, taban) * 0.15));   // 4.35: yapay zekâ kulübünde biriken para bütçeyi katlamaz; menajerin biriktirdiği menajerDevri ile, eksisi (ödenen taksit borcu) tam devreder
      if (!K.hafif) {
        const maas = K.oyuncular.reduce((s, x) => s + D.oyuncular[x].sozlesme.maas, 0);
        K.maasButcesi = yuvarla(Math.max(maas * 1.06, taban * 0.012 + maas * 0.9));
      }
      if (K.hafif) K.seviye = clamp(Math.round(K.seviye + (r() * 2 - 1) * 3 + (70 - K.seviye) * 0.05), 55, 110);
    });
  }
  return devir;
}

/* sezon geçişi: yaşlanma, gelişim, emeklilik, altyapı. Dönen: rapor (emekliler, gençler) */
export function yasla(D, r) {
  const rapor = { emekli: [], genc: [], yildizGenc: [] };
  const kullanilan = kullanilanIsimler(D);
  for (const K of kadroluKulupler(D)) {
    const O = K.oyuncular.map(id => D.oyuncular[id]);
    const duzenli = new Set([...O].sort((a, b) => b.ca - a.ca).slice(0, 15).map(o => o.id));
    const seviye = kulupGucu(D, K.id);
    for (const o of O) {
      o.yas = yasHesapla(o.dogum, D.sezon) ?? o.yas + 1;
      const son = o.kariyer?.[o.kariyer.length - 1], ym = o.ym?.s === D.sezon - 1 ? Math.round(o.ym.m * YEDEK_PAY) : 0,
        mac = son && son.s === D.sezon - 1 ? son.m + ym : ym || null;   // yedek takım maçları da süre sayılır
      delete o.ym;
      gelisim(o, K, duzenli.has(o.id), r, mac);
      if (emekliOlur(o, r, seviye)) {
        K.oyuncular = K.oyuncular.filter(id => id !== o.id);
        emekliYap(D, o, K);
        rapor.emekli.push(o);
      }
    }
  }
  for (const pid of [...(D.serbestler || []), ...(D.yurtdisi || [])]) {          // kulüpsüzler de yaşlanır
    const o = D.oyuncular[pid]; if (!o) continue;
    o.yas = yasHesapla(o.dogum, D.sezon) ?? o.yas + 1;
    gelisim(o, null, false, r);
    if (o.yas >= 33 || emekliOlur(o, r, 0)) { emekliYap(D, o, null); rapor.emekli.push(o); }
  }
  for (const K of kadroluKulupler(D)) {
    const g = altyapi(D, K, r, kullanilan);
    rapor.genc.push(...g);
  }
  rapor.yildizGenc = [...rapor.genc].sort((a, b) => b.pa - a.pa).slice(0, 8);
  tumKurallar(D);
  for (const o of Object.values(D.oyuncular)) o.deger = degerHesapla(o, o.kulup ? D.kulupler[o.kulup].lig : 'tr2');
  return rapor;
}

export function emekliYap(D, o, K) {
  D.serbestler = (D.serbestler || []).filter(x => x !== o.id);
  D.yurtdisi = (D.yurtdisi || []).filter(x => x !== o.id);
  if (o.anahtar) delete D.anahtar[o.anahtar];
  if ((o.zirve ?? o.ca) >= 150 || (K && (o.kariyer?.length ?? 0) >= 6)) {
    (D.efsaneler ||= []).unshift({ ad: o.ad, soyad: o.soyad, uyruk: o.uyruk, mevki: o.mevki, zirve: o.zirve ?? o.ca, kulup: K?.ad ?? o.sonKulup ?? '', sezon: D.sezon, gol: (o.kariyer || []).reduce((s, x) => s + (x.g || 0), 0) });
    if (D.efsaneler.length > 300) D.efsaneler.length = 300;
  }
  delete D.oyuncular[o.id];
}
