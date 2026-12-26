/* Haber üretici: haberleri olgulardan oyun kendisi yazar (skor, puan durumu, seri, gol krallığı, transfer, sakatlık, kupa).
   Hiçbir haber sitesinden metin alınmaz; adlar oyunun türetilmiş kulüp ve oyuncu adlarıdır.
   Serbest Sezon: oyun dünyasında oynanan maçlardan. Challenge: gerçek sonuçlardan (oyundaki adlarla).
   gercekHaberler(): Gerçek Dünya sekmesi için açık veriden (son hafta sonuçları, puan durumu, kadro değişimleri). */
import { derbiMi } from './derbi.js';
const buyukH = s => s.charAt(0).toLocaleUpperCase('tr') + s.slice(1);
import { gecmisOzet } from './gecmis.js';
import * as SZ from './sezon.js';
import { kulupGucu, kaynakAdi } from './dunya.js';
import { hash } from './rng.js';
import { LIG_SIRASI } from '../data/ligler.js';
import { ek, tek, sayiYazi } from './dil.js';
import { kupaBilgi, asamaAdi, eslesmeSonuc } from './kupa.js';
import { rng } from './rng.js';
import { T, A, C, sira as siraEn, SAYI_EN, gunAy, paraYazi, DILK } from './metin.js';

const SINIR = 400;
export function haberEkle(kar, h) {
  const L = kar.haberler ||= [];
  if (h.anahtar && L.some(x => x.anahtar === h.anahtar)) return null;
  const x = { id: 'h' + hash((h.anahtar || '') + h.baslik + h.gun).toString(36), ...h };
  L.unshift(x); if (L.length > SINIR) L.length = SINIR;
  return x;
}
const sec = (t, L) => L[(t >>> 0) % L.length];
const K = (D, id) => A(D.kulupler[id]?.ad) || '—';
const skorYaz = s => `${s[0]}-${s[1]}`;
const ligAd = (D, lk) => A(D.ligler[lk]?.ad) || '';
const SY = n => DILK.en ? SAYI_EN(n) : sayiYazi(n);

/* bir takımın ligdeki güncel serisi */
/* bas: yalnız o günden sonraki maçlar (yeni gelen hocanın serisi öncekinin maçlarını saymaz) */
export function seri(sz, id, lig, bas = '') {
  const L = sz.maclar.filter(m => !m.kupa && m.s && (!bas || (m.zaman || '').slice(0, 10) >= bas) && (m.ev === id || m.dep === id) && (!lig || !m.lig || m.lig === lig)).sort((a, b) => (b.zaman || '').localeCompare(a.zaman || ''));
  const r = L.map(m => { const [a, y] = m.ev === id ? m.s : [m.s[1], m.s[0]]; return a > y ? 'G' : a === y ? 'B' : 'M'; });
  const say = f => { let n = 0; for (const x of r) { if (!f(x)) break; n++; } return n; };
  return { G: say(x => x === 'G'), M: say(x => x === 'M'), Y: say(x => x !== 'M'), K: say(x => x !== 'G'), son: r[0] };
}
/* oyuncu adı kısa (türetilmiş) */
const OA = (D, id) => { const o = D.oyuncular[id]; return o ? o.soyad : ''; };
const OT = (D, id) => { const o = D.oyuncular[id]; return o ? `${o.ad} ${o.soyad}`.trim() : ''; };

/* ---------- günün maçları ---------- */
export function macHaberleri(ctx, oynanan) {
  const { D, sz, kar, gun } = ctx, ben = kar.kulup, cik = [];
  const ligMaclari = oynanan.filter(m => !m.kupa);
  const ligler = [...new Set(ligMaclari.map(m => m.lig || sz.lig))];
  for (const lk of ligler) {
    const bugun = ligMaclari.filter(m => (m.lig || sz.lig) === lk), ids = new Set(bugun.map(m => m.id));
    const once = SZ.tablo({ ...sz, maclar: sz.maclar.filter(m => !ids.has(m.id)) }, false, sz.ligler ? lk : null);
    const sonra = SZ.tablo(sz, false, sz.ligler ? lk : null);
    const sira = (T, id) => T.findIndex(r => r.id === id) + 1;
    // zirve değişti
    if (sonra[0] && once[0] && sonra[0].id !== once[0].id && sonra[0].o >= 2) {
      const L = sonra[0], E = once[0];
      cik.push({ onem: 3, kat: 'lig', lig: lk, k: [L.id, E.id], anahtar: `zirve-${lk}-${gun}`,
        baslik: T(sec(hash(gun + lk), [`${tek(ligAd(D, lk), 'de')} zirve el değiştirdi: ${K(D, L.id)}`, `${K(D, L.id)} liderliğe yükseldi`, `${tek(ligAd(D, lk), 'de')} yeni lider ${K(D, L.id)}`]),
          sec(hash(gun + lk), [`New leaders in the ${ligAd(D, lk)}: ${K(D, L.id)}`, `${K(D, L.id)} go top`, `${K(D, L.id)} take over at the top of the ${ligAd(D, lk)}`])),
        metin: T(`${K(D, L.id)}, ${L.p} puanla ${tek(ligAd(D, lk), 'in')} zirvesine çıktı. ${ek(K(D, E.id), 'i')} ${L.p - E.p > 0 ? `${L.p - E.p} puan geride bıraktı` : 'averajla geçti'}.`,
          `${K(D, L.id)} moved top of the ${ligAd(D, lk)} on ${L.p} points, ${L.p - E.p > 0 ? `${L.p - E.p} clear of ${K(D, E.id)}` : `ahead of ${K(D, E.id)} on goal difference`}.`) });
    }
    for (const m of bugun) {
      const [a, y] = m.s, kaz = a > y ? m.ev : a < y ? m.dep : null, kay = kaz === m.ev ? m.dep : kaz ? m.ev : null, fark = Math.abs(a - y);
      const t = hash(m.id);
      if (fark >= 4) cik.push({ onem: 2, kat: 'lig', lig: lk, k: [m.ev, m.dep], anahtar: `fark-${m.id}`,
        baslik: T(sec(t, [`${ek(K(D, kaz), 'den')} gol şov: ${K(D, m.ev)} ${skorYaz(m.s)} ${K(D, m.dep)}`, `${ek(K(D, kaz), 'den')} farklı galibiyet`, `${K(D, kay)} ${sayiYazi(fark)} golle yıkıldı`]),
          sec(t, [`Goal fest for ${K(D, kaz)}: ${K(D, m.ev)} ${skorYaz(m.s)} ${K(D, m.dep)}`, `${K(D, kaz)} run riot`, `${K(D, kay)} hammered by ${SY(fark)} goals`])),
        metin: T(`${tek(ligAd(D, lk), 'de')} ${K(D, m.ev)} ile ${K(D, m.dep)} arasındaki maç ${skorYaz(m.s)} bitti. ${K(D, kaz)} rakibine ${sayiYazi(fark)} gol fark attı.`,
          `${K(D, m.ev)} v ${K(D, m.dep)} in the ${ligAd(D, lk)} finished ${skorYaz(m.s)}. ${K(D, kaz)} won by ${SY(fark)} goals.`) });
      if (kaz) {
        const gk = kulupGucu(D, kaz), gy = kulupGucu(D, kay);
        if (gy - gk >= 14) cik.push({ onem: 2, kat: 'lig', lig: lk, k: [kaz, kay], anahtar: `surpriz-${m.id}`,
          baslik: T(sec(t >> 2, [`Sürpriz sonuç: ${K(D, kaz)} ${ek(K(D, kay), 'i')} devirdi`, `${ek(K(D, kay), 'e')} ${K(D, kaz)} şoku`, `${K(D, kaz)} favoriyi yıktı: ${skorYaz(m.s)}`]),
            sec(t >> 2, [`Upset: ${K(D, kaz)} topple ${K(D, kay)}`, `${K(D, kaz)} stun ${K(D, kay)}`, `${K(D, kaz)} beat the favourites ${skorYaz(m.s)}`])),
          metin: T(`Kâğıt üstünde daha zayıf görülen ${K(D, kaz)}, ${ek(K(D, kay), 'i')} ${m.ev === kaz ? 'evinde' : 'deplasmanda'} ${a > y ? skorYaz(m.s) : `${y}-${a}`} yendi.`,
            `Underdogs on paper, ${K(D, kaz)} beat ${K(D, kay)} ${a > y ? skorYaz(m.s) : `${y}-${a}`} ${m.ev === kaz ? 'at home' : 'away'}.`) });
      }
      const sev = ['ev', 'dep'].map(k => sira(once, m[k]));
      if (sev[0] && sev[1] && sev[0] <= 3 && sev[1] <= 3 && sonra.length >= 10) cik.push({ onem: 2, kat: 'lig', lig: lk, k: [m.ev, m.dep], anahtar: `zirvemaci-${m.id}`,
        baslik: T(kaz ? `Zirve yarışında kazanan ${K(D, kaz)}` : `Zirve maçında kazanan çıkmadı`, kaz ? `${K(D, kaz)} win the top-of-the-table clash` : `Honours even at the top`),
        metin: T(`${tek(ligAd(D, lk), 'in')} üst sıralarını ilgilendiren maçta ${K(D, m.ev)} ile ${K(D, m.dep)} ${skorYaz(m.s)} ayrıldı.${kaz ? ` ${K(D, kaz)} ${sira(sonra, kaz)}. sıraya ${sira(sonra, kaz) < sev[kaz === m.ev ? 0 : 1] ? 'yükseldi' : 'tutundu'}.` : ''}`,
          `In a big game near the top of the ${ligAd(D, lk)}, ${K(D, m.ev)} and ${K(D, m.dep)} finished ${skorYaz(m.s)}.${kaz ? ` ${K(D, kaz)} ${sira(sonra, kaz) < sev[kaz === m.ev ? 0 : 1] ? 'climb' : 'stay'} ${siraEn(sira(sonra, kaz))}.` : ''}`) });
      const dr = derbiMi(D, m.ev, m.dep);
      if (dr) { const ad = dr.ad === 'derbi' ? T('Dev derbi', 'The big derby') : dr.ad === 'klasik' ? T('Büyük maç', 'The big match') : T(`${dr.ad} derbisi`, `The ${dr.ad} derby`), adK = dr.ad === 'derbi' ? T('dev derbide', 'the big derby') : dr.ad === 'klasik' ? T('büyük maçta', 'the big match') : T(`${dr.ad} derbisinde`, `the ${dr.ad} derby`);
        cik.push({ onem: 2, kat: 'lig', lig: lk, k: [m.ev, m.dep], anahtar: `derbi-${m.id}`,
        baslik: T(kaz ? `${buyukH(adK)} gülen ${K(D, kaz)}` : `${buyukH(adK)} puanlar paylaşıldı`, kaz ? `${K(D, kaz)} win ${adK}` : `${ad} ends level`),
        metin: T(kaz ? `${buyukH(adK)} ${K(D, kaz)}, ${ek(K(D, kay), 'i')} ${Math.max(a, y)}-${Math.min(a, y)} yendi. ${dr.tur === 'sehir' ? 'Şehrin bir yakası bayram yaptı.' : 'Bütün ülke bu maçı konuştu.'}` : `${buyukH(adK)} ${K(D, m.ev)} ile ${K(D, m.dep)} ${skorYaz(m.s)} berabere kaldı.`,
          kaz ? `${K(D, kaz)} beat ${K(D, kay)} ${Math.max(a, y)}-${Math.min(a, y)} in ${adK}. ${dr.tur === 'sehir' ? 'Half the city is celebrating.' : 'The whole country is talking about it.'}` : `${K(D, m.ev)} and ${K(D, m.dep)} drew ${skorYaz(m.s)} in ${adK}.`) }); }
      // hat-trick
      const say = {};
      for (const g of m.goller || []) if (g.id) say[g.id] = (say[g.id] || 0) + 1;
      for (const [pid, n] of Object.entries(say)) if (n >= 3) {
        const o = D.oyuncular[pid]; if (!o) continue;
        cik.push({ onem: 2, kat: 'rekor', lig: lk, k: [o.kulup], anahtar: `hat-${m.id}-${pid}`, oyuncu: pid,
          baslik: T(n >= 4 ? `${OT(D, pid)} ${sayiYazi(n)} golle geceye damga vurdu` : sec(t >> 4, [`${ek(OT(D, pid), 'den')} hat-trick!`, `${OT(D, pid)} üç golle yıldızlaştı`, `Hat-trick: ${OT(D, pid)}`]),
            n >= 4 ? `${OT(D, pid)} steals the show with ${SY(n)} goals` : sec(t >> 4, [`Hat-trick for ${OT(D, pid)}!`, `${OT(D, pid)} shines with a hat-trick`, `Hat-trick: ${OT(D, pid)}`])),
          metin: T(`${K(D, o.kulup)} forması giyen ${OT(D, pid)}, ${K(D, m.ev)} ${skorYaz(m.s)} ${K(D, m.dep)} maçında ${sayiYazi(n)} gol attı.`,
            `${K(D, o.kulup)}'s ${OT(D, pid)} scored ${SY(n)} in ${K(D, m.ev)} ${skorYaz(m.s)} ${K(D, m.dep)}.`) });
      }
    }
    // gol krallığı eşikleri
    const bugunGol = {};
    for (const m of bugun) for (const g of m.goller || []) if (g.id) bugunGol[g.id] = (bugunGol[g.id] || 0) + 1;
    for (const [pid, n] of Object.entries(bugunGol)) {
      const son = sz.gol?.[pid] || 0, ilk = son - n;
      const esik = [10, 15, 20, 25, 30, 35, 40].find(e => ilk < e && son >= e);
      if (!esik) continue;
      const kr = SZ.krallik(sz, D, 'gol', sz.ligler ? lk : null, 3), lider = kr[0]?.id === pid;
      if (esik === 10 && !lider) continue;
      cik.push({ onem: 2, kat: 'rekor', lig: lk, k: [D.oyuncular[pid]?.kulup], anahtar: `golesik-${pid}-${esik}-${sz.yil || sz.sezon}`, oyuncu: pid,
        baslik: T(`${OT(D, pid)} ${esik} gole ulaştı${lider ? ', krallıkta zirvede' : ''}`, `${OT(D, pid)} reaches ${esik} goals${lider ? ' and leads the scoring charts' : ''}`),
        metin: T(`${K(D, D.oyuncular[pid]?.kulup)} golcüsü ${OT(D, pid)} ${tek(ligAd(D, lk), 'de')} sezonun ${son}. golünü attı.${lider ? ' Gol krallığı yarışında ilk sırada.' : kr[0] ? ` Krallıkta ${OT(D, kr[0].id)} ${kr[0].x} golle önde.` : ''}`,
          `${K(D, D.oyuncular[pid]?.kulup)} striker ${OT(D, pid)} scored his ${siraEn(son)} ${ligAd(D, lk)} goal of the season.${lider ? ' He tops the scoring charts.' : kr[0] ? ` ${OT(D, kr[0].id)} leads the race with ${kr[0].x}.` : ''}`) });
    }
    // seriler
    for (const id of new Set(bugun.flatMap(m => [m.ev, m.dep]))) {
      const s = seri(sz, id, sz.ligler ? lk : null), ad = K(D, id), t = hash(id + gun);
      if ([5, 7, 10].includes(s.G)) cik.push({ onem: 2, kat: 'lig', lig: lk, k: [id], anahtar: `seriG-${id}-${s.G}-${gun}`, baslik: T(sec(t, [`${ad} durdurulamıyor: üst üste ${s.G} galibiyet`, `${ek(ad, 'den')} ${s.G} maçlık galibiyet serisi`]), sec(t, [`Unstoppable ${ad}: ${s.G} wins in a row`, `${ad} on a ${s.G}-game winning run`])), metin: T(`${ad} ligde son ${s.G} maçının hepsini kazandı.`, `${ad} have won each of their last ${s.G} league games.`) });
      else if ([10, 15, 20].includes(s.Y)) cik.push({ onem: 2, kat: 'lig', lig: lk, k: [id], anahtar: `seriY-${id}-${s.Y}-${gun}`, baslik: T(`${ad} ${s.Y} maçtır yenilmiyor`, `${ad} unbeaten in ${s.Y}`), metin: T(`${ad} ligde son ${s.Y} maçta mağlubiyet yüzü görmedi.`, `${ad} haven't lost in their last ${s.Y} league games.`) });
      if ([4, 6, 8].includes(s.M)) cik.push({ onem: 2, kat: 'lig', lig: lk, k: [id], anahtar: `seriM-${id}-${s.M}-${gun}`, baslik: T(sec(t >> 3, [`${ek(ad, 'de')} kriz: üst üste ${s.M} yenilgi`, `${ad} kan kaybediyor: ${s.M} maçta ${s.M} mağlubiyet`]), sec(t >> 3, [`Crisis at ${ad}: ${s.M} defeats in a row`, `${ad} in freefall: ${s.M} straight losses`])), metin: T(`${ad} ligde son ${s.M} maçını kaybetti. Puan durumunda ${sira(sonra, id)}. sırada.`, `${ad} have lost their last ${s.M} league games and sit ${siraEn(sira(sonra, id))}.`) });
      else if ([7, 10].includes(s.K)) cik.push({ onem: 1, kat: 'lig', lig: lk, k: [id], anahtar: `seriK-${id}-${s.K}-${gun}`, baslik: T(`${ad} ${s.K} maçtır kazanamıyor`, `${ad} without a win in ${s.K}`), metin: T(`${ad} ligde son ${s.K} maçta galibiyet alamadı.`, `${ad} have gone ${s.K} league games without a win.`) });
    }
    // hafta tamamlandıysa özet
    const hd = kar.hd ||= {}; const tam = hd.tamHafta ||= {};
    for (const h of [...new Set(bugun.map(m => m.hafta))].sort((a, b) => a - b)) {
      const hm = sz.maclar.filter(m => !m.kupa && (m.lig || sz.lig) === lk && m.hafta === h);
      if (!hm.length || hm.some(m => !m.s) || (tam[lk] || 0) >= h) continue;
      tam[lk] = h;
      const golS = hm.reduce((s, m) => s + m.s[0] + m.s[1], 0), enF = hm.slice().sort((a, b) => Math.abs(b.s[0] - b.s[1]) - Math.abs(a.s[0] - a.s[1]) || (b.s[0] + b.s[1]) - (a.s[0] + a.s[1]))[0];
      const L = sonra[0], son3 = sonra.slice(-3).map(r => K(D, r.id));
      cik.push({ onem: 1, kat: 'ozet', lig: lk, k: [L?.id], anahtar: `ozet-${lk}-${sz.yil || sz.sezon}-${h}`, hafta: h,
        baslik: T(`${tek(ligAd(D, lk), 'de')} ${h}. hafta geride kaldı`, `${ligAd(D, lk)}: matchweek ${h} roundup`),
        metin: T(`${hm.length} maçta ${golS} gol atıldı (maç başına ${(golS / hm.length).toLocaleString('tr-TR', { maximumFractionDigits: 1 })}). Haftanın en dikkat çeken sonucu: ${K(D, enF.ev)} ${skorYaz(enF.s)} ${K(D, enF.dep)}. Zirvede ${L ? `${K(D, L.id)} (${L.p} puan)` : '—'} var; son üç sırada ${son3.join(', ')} bulunuyor.`,
          `${golS} goals in ${hm.length} games (${(golS / hm.length).toLocaleString('en-GB', { maximumFractionDigits: 1 })} per game). Result of the week: ${K(D, enF.ev)} ${skorYaz(enF.s)} ${K(D, enF.dep)}. ${L ? `${K(D, L.id)} (${L.p} pts)` : '—'} lead the way; ${son3.join(', ')} make up the bottom three.`) });
    }
  }
  // kupalar
  const kupaMac = oynanan.filter(m => m.kupa);
  const gecenler = new Set();
  for (const m of kupaMac) {
    if (m.asama === 'lig') continue;
    const esler = sz.maclar.filter(x => x.kupa === m.kupa && x.esle === m.esle);
    if (esler.some(x => !x.s) || gecenler.has(m.kupa + m.esle)) continue;
    gecenler.add(m.kupa + m.esle);
    const w = eslesmeSonuc(sz, D, m.kupa, m.esle, rng(hash(m.id) >>> 0)); if (!w) continue;
    const son = esler.sort((a, b) => (b.ayak || 1) - (a.ayak || 1))[0], l = son.ev === w ? son.dep : son.ev;
    const bizim = id => D.kulupler[id]?.lig?.length === 2;
    if (!bizim(w) && !bizim(l)) continue;
    const kb0 = kupaBilgi(m.kupa), kb = { ...kb0, ad: A(kb0.ad) }, as = C(asamaAdi(m)), final = m.asama === 'final';
    const gw = kulupGucu(D, w), gl = kulupGucu(D, l), surpriz = gl - gw >= 12;
    if (!final && !surpriz && !['ceyrek', 'yari'].includes(m.asama) && !(bizim(w) && D.kulupler[w].lig === D.kulupler[ben]?.lig)) continue;
    cik.push({ onem: final ? 3 : surpriz ? 2 : 1, kat: 'kupa', kupa: m.kupa, k: [w, l], anahtar: `kupa-${m.kupa}-${m.esle}`,
      baslik: T(final ? `${kb.ad} ${ek(K(D, w), 'in')}!` : surpriz ? `${tek(kb.ad, 'de')} sürpriz: ${K(D, w)} ${ek(K(D, l), 'i')} eledi` : `${kb.ad} ${as}: ${K(D, w)} turu geçti`,
        final ? `${K(D, w)} win the ${kb.ad}!` : surpriz ? `${kb.ad} shock: ${K(D, w)} knock out ${K(D, l)}` : `${kb.ad} ${as}: ${K(D, w)} go through`),
      metin: T(final ? `${kb.ad} finalinde ${K(D, son.ev)} ile ${K(D, son.dep)} karşılaştı. Kupayı ${K(D, w)} kaldırdı${son.uz?.pen ? ' (penaltılarla)' : son.uz ? ' (uzatmalarda)' : ''}.` : `${kb.ad} ${as} eşleşmesinde ${K(D, w)}, ${ek(K(D, l), 'i')} saf dışı bıraktı${son.uz?.pen ? '; tur penaltılarla geldi' : ''}.`,
        final ? `${K(D, son.ev)} met ${K(D, son.dep)} in the ${kb.ad} final. ${K(D, w)} lifted the trophy${son.uz?.pen ? ' on penalties' : son.uz ? ' after extra time' : ''}.` : `${K(D, w)} knocked out ${K(D, l)} in the ${kb.ad} ${as}${son.uz?.pen ? ', on penalties' : ''}.`) });
  }
  return cik;
}

/* sakatlıklar: önemli oyuncular, uzun süreli */
export function sakatlikHaberleri(ctx, yeni) {
  const { D } = ctx, cik = [];
  for (const [pid] of yeni) {
    const o = D.oyuncular[pid]; if (!o?.sakat || o.ca < 132 || o.sakat.gun < 21) continue;
    cik.push({ onem: o.sakat.gun >= 60 ? 2 : 1, kat: 'saglik', k: [o.kulup], anahtar: `sakat-${pid}-${o.sakat.bas}`, oyuncu: pid,
      baslik: T(`${ek(K(D, o.kulup), 'e')} kötü haber: ${OT(D, pid)} sakatlandı`, `Blow for ${K(D, o.kulup)}: ${OT(D, pid)} injured`),
      metin: T(`${K(D, o.kulup)} forması giyen ${OT(D, pid)} (${o.sakat.tur}) ${o.sakat.gun >= 60 ? 'aylarca' : 'bir süre'} sahalardan uzak kalacak. Tahmini dönüş: ${gunAy(o.sakat.bitis)}.`,
        `${K(D, o.kulup)}'s ${OT(D, pid)} (${C(o.sakat.tur)}) will be out for ${o.sakat.gun >= 60 ? 'months' : 'a while'}. Expected back: ${gunAy(o.sakat.bitis)}.`) });
  }
  return cik;
}

/* transferler: SD'lerin yaptığı işlemler (D.haberler'deki transfer kayıtlarından) */
export function transferHaberleri(ctx, liste, pencere) {
  const { D, kar } = ctx, cik = [];
  const bizim = id => D.kulupler[id]?.lig?.length === 2;
  const L = liste.filter(h => h.tur === 'transfer' && (bizim(h.to) || bizim(h.from))).sort((a, b) => (b.ucret || 0) - (a.ucret || 0));
  const gz = (id, en) => { const o = D.oyuncular[id], z = o ? gecmisOzet(D, o, en) : ''; return z ? (en ? `\n\nBackground: ${z}.` : `\n\nGeçmişi: ${z}.`) : ''; };
  for (const h of L.slice(0, 10)) {
    const ad = `${h.o.ad} ${h.o.soyad}`.trim(), al = h.to === 'yurtdisi' ? 'yurt dışına' : K(D, h.to), sat = h.from && D.kulupler[h.from] ? K(D, h.from) : 'yurt dışından';
    const para = h.ucret ? paraYazi(h.ucret) : T('bonservissiz', 'free transfer');
    const benim = h.to === kar.kulup || h.from === kar.kulup;
    cik.push({ onem: benim ? 3 : h.ucret >= 25e6 ? 3 : h.ucret >= 8e6 ? 2 : 1, kat: 'transfer', k: [h.to, h.from].filter(x => D.kulupler[x]), anahtar: `tr-${h.o.id}-${h.to}-${pencere}`, oyuncu: h.o.id,
      baslik: T(h.to === 'yurtdisi' ? `${ad} yurt dışına transfer oldu` : sec(hash(ad), [`${K(D, h.to)}, ${ek(ad, 'i')} kadrosuna kattı`, `${ad} artık ${K(D, h.to)} forması giyecek`, `Transfer: ${ad} → ${K(D, h.to)}`]),
        h.to === 'yurtdisi' ? `${ad} moves abroad` : sec(hash(ad), [`${K(D, h.to)} sign ${ad}`, `${ad} joins ${K(D, h.to)}`, `Transfer: ${ad} → ${K(D, h.to)}`])),
      metin: T(`${ad} (${h.o.yas}, ${h.o.mevki}) ${sat === 'yurt dışından' ? 'yurt dışından' : ek(sat, 'den')} ${h.to === 'yurtdisi' ? 'yurt dışındaki bir kulübe' : ek(al, 'e')} geçti. Bonservis: ${para}.${gz(h.o.id, false)}`,
        `${ad} (${h.o.yas}, ${C(h.o.mevki)}) moves ${h.from && D.kulupler[h.from] ? `from ${K(D, h.from)}` : 'from abroad'} ${h.to === 'yurtdisi' ? 'to a club abroad' : `to ${K(D, h.to)}`}. Fee: ${para}.${gz(h.o.id, true)}`) });
  }
  const serbest = liste.filter(h => h.tur === 'serbest' && bizim(h.from)).length;
  if (L.length > 10 || serbest) cik.push({ onem: 1, kat: 'transfer', k: [], anahtar: `trozet-${pencere}`, baslik: T(`${pencere.startsWith('kis') ? 'Kış' : 'Yaz'} transfer dönemi kapandı`, `${pencere.startsWith('kis') ? 'Winter' : 'Summer'} transfer window closes`),
    metin: T(`${LIG_SIRASI.length} ligde toplam ${L.length} transfer yapıldı${serbest ? `, ${serbest} oyuncu serbest kaldı` : ''}. En pahalı transfer: ${L[0] ? `${L[0].o.ad} ${L[0].o.soyad} → ${L[0].to === 'yurtdisi' ? 'yurt dışı' : K(D, L[0].to)}` : '—'}.`,
      `${L.length} transfers across the ${LIG_SIRASI.length} leagues${serbest ? `, ${serbest} players released` : ''}. Biggest deal: ${L[0] ? `${L[0].o.ad} ${L[0].o.soyad} → ${L[0].to === 'yurtdisi' ? 'abroad' : K(D, L[0].to)}` : '—'}.`) });
  return cik;
}

/* günde en fazla n haber: önemliler önce */
export function haberSuz(L, n = 6) {
  const s = L.filter(h => h.kat !== 'ozet').sort((a, b) => b.onem - a.onem);
  return [...s.filter((h, i) => h.onem >= 3 || i < n), ...L.filter(h => h.kat === 'ozet')];
}

/* ---------- Gerçek Dünya: açık veriden (oyun içi adlarla) ---------- */
export function gercekHaberler(v, kulup, lig, transferler = [], D = null) {
  if (!v?.ligler) return [];
  const out = [];
  const ad = k => A(kulup(k)?.ad) || null;
  for (const L of v.ligler) {
    const la = A(lig(L.kod)?.ad) || L.kod; if (!L.tablo?.length) continue;
    const TB = L.tablo, son = (L.sonuclar || []).filter(m => m.s), sonH = Math.max(0, ...son.map(m => m.hafta || 0)), H = son.filter(m => m.hafta === sonH);
    const lider = TB[0], ikinci = TB[1];
    if (lider && ad(lider.k ?? lider.takim)) out.push({ kat: 'lig', lig: L.kod, onem: 2, zaman: H[0]?.zaman || v.guncel,
      baslik: T(`${tek(la, 'de')} zirvede ${ad(lider.k)}${ikinci && lider.p - ikinci.p > 0 ? ` (${lider.p - ikinci.p} puan fark)` : ''}`, `${ad(lider.k)} top the ${la}${ikinci && lider.p - ikinci.p > 0 ? ` (${lider.p - ikinci.p} pts clear)` : ''}`),
      metin: T(`${L.hafta}. hafta itibarıyla ${ad(lider.k)} ${lider.p} puanla ${tek(la, 'in')} lideri.${ikinci && ad(ikinci.k) ? ` ${ad(ikinci.k)} ${ikinci.p} puanla ikinci sırada.` : ''}`,
        `After matchweek ${L.hafta}, ${ad(lider.k)} lead the ${la} on ${lider.p} points.${ikinci && ad(ikinci.k) ? ` ${ad(ikinci.k)} are second on ${ikinci.p}.` : ''}`) });
    if (H.length) {
      const gol = H.reduce((s, m) => s + m.s[0] + m.s[1], 0), enF = H.slice().sort((a, b) => Math.abs(b.s[0] - b.s[1]) - Math.abs(a.s[0] - a.s[1]))[0];
      out.push({ kat: 'ozet', lig: L.kod, onem: 1, zaman: H[0].zaman, baslik: T(`${la}: ${sonH}. haftanın sonuçları`, `${la}: matchweek ${sonH} results`),
        metin: H.filter(m => ad(m.evk) && ad(m.depk)).map(m => `${ad(m.evk)} ${m.s[0]}-${m.s[1]} ${ad(m.depk)}`).join(' · ') + T(` — toplam ${gol} gol.`, ` — ${gol} goals in total.`),
        detay: enF && ad(enF.evk) ? T(`En farklı skor: ${ad(enF.evk)} ${enF.s[0]}-${enF.s[1]} ${ad(enF.depk)}.`, `Biggest margin: ${ad(enF.evk)} ${enF.s[0]}-${enF.s[1]} ${ad(enF.depk)}.`) : '' });
      for (const m of H) if (Math.abs(m.s[0] - m.s[1]) >= 4 && ad(m.evk) && ad(m.depk)) out.push({ kat: 'lig', lig: L.kod, onem: 2, zaman: m.zaman, baslik: T(`${ek(ad(m.s[0] > m.s[1] ? m.evk : m.depk), 'den')} gol şov: ${ad(m.evk)} ${m.s[0]}-${m.s[1]} ${ad(m.depk)}`, `Goal fest for ${ad(m.s[0] > m.s[1] ? m.evk : m.depk)}: ${ad(m.evk)} ${m.s[0]}-${m.s[1]} ${ad(m.depk)}`), metin: T(`${tek(la, 'de')} ${sonH}. haftanın en farklı skoru.`, `The biggest win of ${la} matchweek ${sonH}.`) });
    }
    for (const r of TB) {
      const f = r.form || '', k = ad(r.k); if (!k) continue;
      if (/^G{5}$/.test(f)) out.push({ kat: 'lig', lig: L.kod, onem: 2, zaman: v.guncel, baslik: T(`${k} son beş maçın hepsini kazandı`, `${k} have won their last five`), metin: T(`${tek(la, 'de')} ${r.sira}. sıradaki ${k} müthiş bir form yakaladı (${r.p} puan).`, `${k}, ${siraEn(r.sira)} in the ${la}, are in superb form (${r.p} pts).`) });
      else if (/^M{4,5}$/.test(f.slice(-4))) out.push({ kat: 'lig', lig: L.kod, onem: 2, zaman: v.guncel, baslik: T(`${ek(k, 'de')} kötü gidiş sürüyor`, `${k}'s slump goes on`), metin: T(`${k} son ${f.slice(-5) === 'MMMMM' ? 'beş' : 'dört'} maçını kaybetti, ${r.sira}. sırada.`, `${k} have lost their last ${f.slice(-5) === 'MMMMM' ? 'five' : 'four'} and sit ${siraEn(r.sira)}.`) });
    }
  }
  for (const t of transferler.slice(0, 12)) {
    const o = t.o || {}, n = kaynakAdi(t.k, o); if (!n) continue;
    const yeni = t.yeni ? D?.kulupler[t.yeni]?.ad : null, eski = t.eski ? D?.kulupler[t.eski]?.ad : null;
    const yeniE = A(yeni), eskiE = A(eski);
    out.push({ kat: 'transfer', onem: 1, zaman: t.t, baslik: T(yeni ? `${n} ${ek(yeni, 'e')} katıldı` : `${n} ${eski ? ek(eski, 'den') + ' ' : ''}ayrıldı`, yeni ? `${n} joins ${yeniE}` : `${n} leaves${eski ? ' ' + eskiE : ''}`),
      metin: T(`Kadro değişikliği: ${n}${o.mevki ? ` (${o.mevki})` : ''} ${eski ? ek(eski, 'den') : 'başka bir kulüpten'} ${yeni ? ek(yeni, 'e') : 'liglerimizin dışındaki bir kulübe'} geçti.`,
        `Squad change: ${n}${o.mevki ? ` (${C(o.mevki)})` : ''} moves ${eski ? `from ${eskiE}` : 'from another club'} ${yeni ? `to ${yeniE}` : 'to a club outside our leagues'}.`) });
  }
  return out.sort((a, b) => (b.zaman || '').localeCompare(a.zaman || '') || b.onem - a.onem);
}
