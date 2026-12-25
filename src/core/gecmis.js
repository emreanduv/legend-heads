/* Oyuncu geçmişi (transferden önce nerelerde oynadı, neler yaptı): gerçek kariyer olguları — yıllar, kulüp, maç, gol, kiralık, A milli maç/gol —
   açık kaynaktan (Vikipedi bilgi kutusu) türetilmiş veride gelir. Kulüpler oyundaki kimliğe ya da türetilmiş dış kulübe (şehir + renk) çevrilmiştir;
   gerçek kulüp adı yoktur. Oyunda oynanan sezonlar (o.kariyer) bunun üstüne eklenir.
   Geçmiş kayıt dosyasına yazılmaz: oyuncunun kaynak anahtarıyla (o.anahtar) çalışırken bulunur. */
import TURETILMIS from '../data/turetilmis.js';
import { kaynakOku } from './kayit.js';

let IDX = null, DIS = [];
function indeks() {
  if (IDX) return IDX;
  IDX = new Map();
  for (const V of [TURETILMIS, kaynakOku()]) {                // indirilmiş daha yeni veri varsa o öne geçer
    if (!V?.ligler) continue;
    if (V.disKulup) DIS = V.disKulup;
    for (const l of Object.values(V.ligler)) for (const c of l.kulupler) for (const o of c.oyuncular) if (o.k != null && (o.g || o.mi)) IDX.set(o.k, { g: o.g || [], mi: o.mi || null });
  }
  return IDX;
}
export function gecmisSifirla() { IDX = null; }

/* kulüp referansı → görünüm: oyundaki kulüpse { id }, değilse { ad, kisa, renk1, renk2, ulke } */
export function kulupRef(D, ref) {
  if (typeof ref === 'string') {
    const K = D.kulupler[ref];
    if (K) return { id: K.id, ad: K.ad, kisa: K.kisa, renk1: K.renk1, renk2: K.renk2 };
    return null;
  }
  const c = DIS[ref]; if (!c) return null;
  const ad = `${c.sehir} ${c.renkAd?.length ? c.renkAd.join('-') : 'Spor'}`;
  return { ad, kisa: (c.sehir.slice(0, 1) + (c.renkAd?.[0] || 'S').slice(0, 1) + (c.renkAd?.[1] || c.sehir.slice(1, 2)).slice(0, 1)).toLocaleUpperCase('tr'), renk1: c.renk?.[0] || '#2A4F8A', renk2: c.renk?.[1] || '#F2F2F2', ulke: c.ulke };
}

/* satırlar: { yil: '2016–18', kulup, mac, gol, kiralik, oyun } — gerçek geçmiş + oyunda oynanan sezonlar */
export function gecmis(D, o) {
  const x = o.anahtar != null ? indeks().get(o.anahtar) : null, satir = [];
  for (const [yb, ys, ref, mac, gol, kira] of x?.g || []) {
    const k = kulupRef(D, ref); if (!k) continue;
    const yil = !ys ? `${yb}–` : ys === yb ? `${yb}` : `${yb}–${String(ys).slice(-2)}`;
    satir.push({ yil, yb, kulup: k, mac: mac >= 0 ? mac : null, gol: gol >= 0 ? gol : null, kiralik: !!kira });
  }
  for (const s of o.kariyer || []) {
    const K = D.kulupler[s.k];
    satir.push({ yil: `${s.s}/${String((+s.s || 0) + 1).slice(-2)}`, yb: +s.s, kulup: K ? { id: K.id, ad: K.ad, kisa: K.kisa, renk1: K.renk1, renk2: K.renk2 } : { ad: '—' }, mac: s.m, gol: s.g, asist: s.a, oyun: true });
  }
  /* şu anki kulübü listede yoksa (gerçek transfer verisi bilgi kutusundan yeni, ya da oyunda bu sezon geldi) en alta eklenir */
  const K = o.kulup && D.kulupler[o.kulup];
  if (K && satir.length && satir[satir.length - 1].kulup?.id !== K.id) {
    const yb = o.onceki?.sezon || D.sezon || new Date().getFullYear();
    satir.push({ yil: `${yb}–`, yb, kulup: { id: K.id, ad: K.ad, kisa: K.kisa, renk1: K.renk1, renk2: K.renk2 }, mac: null, gol: null, oyun: true });
  }
  return { satir, milli: x?.mi || null };
}

/* UEFA "yerel yetişmiş" tanımı (2025/26 ŞL yönetmeliği Md. 31): 15 yaşından 21 yaşını doldurduğu sezonun sonuna kadar
   en az 3 sezon aynı kulüpte (kulüpte yetişmiş) ya da aynı federasyonun kulüplerinde (federasyonda yetişmiş) kayıtlı olmak.
   Gerçek kariyer verisinden (Vikipedi bilgi kutusu: yıllar ve kulüpler) hesaplanır. Bilgi kutusu çoğu zaman yalnız profesyonel
   kariyeri verir, altyapı yılları eksik kalabilir; veri yoksa null döner (çağıran tahmine düşer). */
const kulupUlke = ref => typeof ref === 'string' ? ref.slice(0, 2) : (DIS[ref]?.ulke || '').toLowerCase();
export function yetisme(o, K) {
  const x = o.anahtar != null ? indeks().get(o.anahtar) : null; if (!x?.g?.length || !K) return null;
  const dy = +String(o.dogum || '').slice(0, 4); if (!dy) return null;
  const w1 = dy + 15, w2 = dy + 22, ulke = (K.lig || '').slice(0, 2);
  const sure = f => x.g.filter(f).reduce((s, [yb, ys]) => s + Math.max(0, Math.min(ys || w2, w2) - Math.max(yb, w1)), 0);
  return { kulup: sure(([, , ref]) => ref === K.id) >= 3, fed: sure(([, , ref]) => kulupUlke(ref) === ulke) >= 3 };
}

/* kısa özet: transfer haberleri ve sportif direktör önerileri için ("Son: Londra Mavi 31 maç 12 gol · önceki kulüpler: …") */
export function gecmisOzet(D, o, en = false) {
  const { satir, milli } = gecmis(D, o); if (!satir.length) return '';
  const son = satir.filter(s => !s.oyun).at(-1), onceki = [...new Set(satir.filter(s => !s.oyun && s !== son).map(s => s.kulup.ad))].slice(-3).reverse();
  const p = [];
  if (son && son.mac != null) p.push(en ? `${son.kulup.ad} (${son.yil}): ${son.mac} app${son.mac === 1 ? '' : 's'}, ${son.gol ?? 0} goal${son.gol === 1 ? '' : 's'}` : `${son.kulup.ad} (${son.yil}): ${son.mac} maç, ${son.gol ?? 0} gol`);
  if (onceki.length) p.push((en ? 'before: ' : 'önceki: ') + onceki.join(', '));
  if (milli?.[0]) p.push(en ? `${milli[0]} cap${milli[0] === 1 ? '' : 's'}, ${milli[1]} goal${milli[1] === 1 ? '' : 's'} for his country` : `A milli takımda ${milli[0]} maç, ${milli[1]} gol`);
  return p.join(' · ');
}

/* eski kayıtlar: gerçek A milli maç ve golü (kaynaktaki mi) bir kez oyuncuya ekler; yeni dünyalarda dunyaUret zaten yazar */
export function milliDoldur(D) {
  if (!D || D.milliDoldu) return;
  const I = indeks();
  for (const o of Object.values(D.oyuncular)) {
    if (o.anahtar == null) continue;
    const mi = I.get(o.anahtar)?.mi;
    if (mi?.[0] > 0) { o.milliMac = (o.milliMac || 0) + mi[0]; o.milliGol = (o.milliGol || 0) + Math.max(0, mi[1] || 0); }
  }
  D.milliDoldu = true;
}
