/* Rakip hocalar: her kulübün başında uydurma adlı bir hoca vardır. Adı, oyun anlayışı ve huyu kulübün kimliğinden çıkar (kayıtta yer tutmaz);
   kayda yalnız değişenler girer: kar.hocalar[kulüp] = { n: kaçıncı hoca, gun: göreve başladığı gün, ara: seninle arası −3…3 }.
   Anlayışı sahaya yansır (zihniyet, pres, takım talimatları). Serbest Sezon'da kötü giden hoca görevden alınır, yerine yenisi gelir. */
import { hash, rng } from './rng.js';
import { isimUret, YAKIN_HAVUZ, kulupGucu } from './dunya.js';
import { UYRUK, LIG_UYRUK, HOCA_YASAK } from '../data/names/havuz.js';
import { ayniSehir, iliskiHazirla } from './iliski.js';
import { sirala } from './beklenti.js';
import { seri } from './haberUret.js';
import * as SZ from './sezon.js';
import { T, A, DILK } from './metin.js';

export const ANLAYIS = {
  kontrol: { ad: ['Kontrollü oyun', 'Controlled game'], zihniyet: 'dengeli', pres: 'orta', oyun: { pas: -1 } },
  pres: { ad: ['Önde baskı', 'High pressing'], zihniyet: 'dengeli', pres: 'yuksek', oyun: { hat: 1, tempo: 1 } },
  hucum: { ad: ['Hücum futbolu', 'Attacking football'], zihniyet: 'hucum', pres: 'orta', oyun: { genis: 1 } },
  tedbir: { ad: ['Tedbirli oyun', 'Cautious game'], zihniyet: 'savunma', pres: 'orta', oyun: { genis: -1 } },
  bekle: { ad: ['Bekle ve vur', 'Sit back and strike'], zihniyet: 'savunma', pres: 'dusuk', oyun: { pas: 1 } },
};
const PAY = ['kontrol', 'kontrol', 'kontrol', 'pres', 'pres', 'hucum', 'hucum', 'tedbir', 'tedbir', 'bekle'];
export const HUY = { sakin: ['Sakin', 'Calm'], igneli: ['İğneleyici', 'Provocative'], saygili: ['Saygılı', 'Respectful'], gururlu: ['Gururlu', 'Proud'] };
const HL = Object.keys(HUY);
/* hocalar kulübün ülkesinin yerlisidir: ikinci küme (en2) üst ligle aynı ülkedir, kupalardaki yabancı kulüplerin ülkesi kendi üstündedir */
const yerli = K => { const y = K.lig === 'yd' ? K.ulke : (LIG_UYRUK[K.lig] || LIG_UYRUK[String(K.lig).slice(0, 2)])?.yerli; return UYRUK[y] ? y : UYRUK[YAKIN_HAVUZ[y]] ? YAKIN_HAVUZ[y] : 'EN'; };
/* tanınmış bir hoca ya da oyuncunun adına denk gelen ad geçilir (HOCA_YASAK: yalnız özetler) */
const adOf = i => `${i.ad} ${i.soyad}`, tohum = (kid, n) => rng(hash(`hoca:${kid}:${n}`) >>> 0);
function hocaAdi(r, u, olur) { let i; for (let k = 0; k < 120; k++) { i = isimUret(r, u, new Set()); if (!HOCA_YASAK.has(hash(adOf(i))) && olur(adOf(i))) break; } return i; }
/* ad havuzu küçük ülkelerde iki kulübe aynı hoca düşmesin: ilk hocalar kulüp sırasıyla, ülke içinde tekrarsız dağıtılır (küme değişse de ad kalır) */
const ILK = new WeakMap();
function ilkAdlar(D) {
  const say = Object.keys(D.kulupler).length; let c = ILK.get(D.kulupler); if (c?.say === say) return c;
  c = { say, ad: {}, dolu: {} }; for (const kid in D.kulupler) { const u = yerli(D.kulupler[kid]), d = c.dolu[u] ??= new Set(), a = adOf(hocaAdi(tohum(kid, 0), u, x => !d.has(x))); d.add(a); c.ad[kid] = a; }
  ILK.set(D.kulupler, c); return c;
}

export function hocaAl(D, kar, kid) {
  const K = D.kulupler[kid]; if (!K || kid === kar?.kulup) return null;
  const x = kar?.hocalar?.[kid] || {}, n = x.n || 0, r = tohum(kid, n), u = yerli(K), ilk = ilkAdlar(D);
  const i = hocaAdi(r, u, n ? x => !ilk.dolu[u]?.has(x) : x => x === ilk.ad[kid]);
  return { kulup: kid, ad: `${i.ad} ${i.soyad}`, soyad: i.soyad, yas: 38 + Math.floor(r() * 27), anlayis: PAY[Math.floor(r() * PAY.length)], huy: HL[Math.floor(r() * HL.length)], n, gun: x.gun || null, ara: x.ara || 0 };
}
export const anlayisYazi = h => T(...ANLAYIS[h.anlayis].ad);
export const huyYazi = h => T(...HUY[h.huy]);
export const araYazi = h => h.ara >= 2 ? T('Dostça', 'Friendly') : h.ara === 1 ? T('Saygılı', 'Respectful') : h.ara === 0 ? T('Mesafeli', 'Distant') : h.ara === -1 ? T('Soğuk', 'Cold') : T('Gergin', 'Tense');

/* hocanın anlayışı rakibin taktiğine işlenir; kendinden çok güçlü takıma karşı hücumcu hoca da dengeli çıkar */
/* kendinden belirgin güçlü kulübe karşı temkin: 12 puan ve daha zayıf takım savunmada başlar, 25 ve ötesinde baskıyı da bırakıp kendi sahasında bekler.
   Her kulüpte aynı işler; menajerin takımında yalnız her şey yardımcıya bırakılmışsa ve taktiğe elle dokunulmamışsa (4.38.1) */
export const TEMKIN = [12, 25];
export const temkin = fark => fark <= -TEMKIN[1] ? { zihniyet: 'savunma', pres: 'dusuk' } : fark <= -TEMKIN[0] ? { zihniyet: 'savunma' } : null;
export function temkinliTaktik(t, fark) { const k = temkin(fark); return !k || t.zihniyet !== 'dengeli' ? t : { ...t, zihniyet: k.zihniyet, pres: k.pres && t.pres === 'orta' ? k.pres : t.pres }; }
export function hocaTaktik(D, kar, kid, t, fark = 0) {
  const h = hocaAl(D, kar, kid); if (!h) return t; const a = ANLAYIS[h.anlayis], k = temkin(fark);
  const zihniyet = k ? k.zihniyet : a.zihniyet === 'hucum' && fark <= -8 ? 'dengeli' : a.zihniyet, pres = k && a.zihniyet !== 'savunma' ? k.pres || 'orta' : k?.pres || a.pres;
  return { ...t, zihniyet, pres, oyun: { ...a.oyun } };
}

/* sıradaki rakibin bize göre gücü (Otomatik takım talimatı bununla seçilir); rakip belli değilse ya da kadrosu henüz yoksa 0 */
export function siradakiFark(D, kar, m = kar?.sezon && SZ.siradaki(kar.sezon)) {
  const r = m && D.kulupler[m.ev === kar.kulup ? m.dep : m.ev]; return r?.oyuncular?.length >= 11 ? kulupGucu(D, r.id, true) - kulupGucu(D, kar.kulup, true) : 0;
}

/* bu sezon iki takımın maçları (benim açımdan) */
export function aramizdaki(sz, ben, kid) {
  const o = { G: 0, B: 0, M: 0 }; for (const m of sz?.maclar || []) if (m.s && ((m.ev === ben && m.dep === kid) || (m.dep === ben && m.ev === kid))) { const f = (m.s[0] - m.s[1]) * (m.ev === ben ? 1 : -1); o[f > 0 ? 'G' : f < 0 ? 'M' : 'B']++; }
  return o;
}

/* maç önü sözü: gerçek duruma göre (derbi, bu sezonki maçımız, seri, sıra) ve huyuna göre; aynı maçta hep aynı söz */
export function hocaSozu(D, kar, m) {
  const ben = kar.kulup, kid = m.ev === ben ? m.dep : m.ev, h = hocaAl(D, kar, kid); if (!h) return null;
  const sz = kar.sezon, tb = SZ.tablo(sz), yer = id => tb.find(r => r.id === id), a = yer(kid), b = yer(ben), ar = aramizdaki(sz, ben, kid), se = seri(sz, kid), biz = A(D.kulupler[ben].ad), r = hash(m.id + h.ad) >>> 0;
  const sec = L => L[r % L.length], ig = h.huy === 'igneli', gu = h.huy === 'gururlu', sa = h.huy === 'saygili';
  if (h.ara <= -2) return sec([T('Karşı kulübeyle konuşacak bir şeyim yok. Cevabı sahada veririz.', 'I have nothing to say to the other bench. We will answer on the pitch.'), T('Söylediklerini unutmadık. Oyuncularım hazır.', 'We have not forgotten what was said. My players are ready.')]);
  if (ayniSehir(D, ben, kid)) return ig ? T('Derbide herkes kendi boyunu görür.', 'In a derby everyone finds out how tall they really are.') : sa ? T('Bu şehir güzel bir derbiyi hak ediyor. İki takıma da başarılar.', 'This city deserves a good derby. Good luck to both teams.') : T('Derbinin favorisi olmaz. Sonuna kadar mücadele edeceğiz.', 'There are no favourites in a derby. We will fight to the end.');
  if (ar.M > ar.G) return ig ? T('Onları bu sezon yendik. Yine yeneriz.', 'We have beaten them this season. We will do it again.') : T('Geçen maçı biz kazandık ama bu yeni bir maç.', 'We won the last meeting, but this is a new game.');
  if (ar.G > ar.M) return gu ? T('O yenilginin hesabını kapatmaya geldik.', 'We are here to settle the score for that defeat.') : T('Son maçtan ders çıkardık. Bu kez farklı olacak.', 'We learned from the last meeting. It will be different this time.');
  if (se.M >= 3) return gu ? T('Kötü sonuçlar bizi yıldırmaz. Bu takım ayağa kalkar.', 'Bad results will not break us. This team will get back up.') : T('Zor günlerden geçiyoruz. Bir galibiyet her şeyi değiştirir.', 'We are going through hard times. One win changes everything.');
  if (se.G >= 3) return ig ? T('Seriyi bozacak takım bu hafta karşımıza çıkmıyor.', 'The team that ends our run is not the one we face this week.') : T('Formdayız ama ayağımız yere basıyor.', 'We are in form, but our feet are on the ground.');
  if (a && b && a.o >= 4 && b.sira + 5 < a.sira) return ig ? T(`${biz} baskı altında. Kaybedecek bir şeyi olmayan biziz.`, `${biz} are under pressure. We are the ones with nothing to lose.`) : T(`${biz} güçlü bir takım. Sabırlı olmamız gerekecek.`, `${biz} are a strong side. We will need to be patient.`);
  if (a && b && a.o >= 4 && a.sira + 5 < b.sira) return ig ? T('Tablo her şeyi anlatıyor.', 'The table says it all.') : T('Kâğıt üstünde öndeyiz ama maçı kâğıt oynamıyor.', 'We are ahead on paper, but games are not played on paper.');
  return { sakin: T('Kendi oyunumuza bakacağız.', 'We will focus on our own game.'), igneli: T('Onları iyi izledik. Zayıf yerlerini biliyoruz.', 'We have watched them closely. We know their weak spots.'), saygili: T(`${biz} takımına ve hocasına saygı duyuyorum.`, `I respect ${biz} and their manager.`), gururlu: T('Buraya puan almaya değil, kazanmaya geldik.', 'We are not here for a point. We are here to win.') }[h.huy];
}

/* menajerin cevabı: aynı maçta bir kez. Saygı araları ısıtır; iğne taraftarı coşturur, yönetimi biraz gerer, arayı soğutur */
export const CEVAP = [['saygi', '🤝', 'Saygılı cevap', 'Respectful reply'], ['igne', '🔥', 'İğneli cevap', 'Sharp reply'], ['sus', '🤐', 'Cevap verme', 'Say nothing']];
/* cevap ve demeç iki dilde saklanır: dil sonradan değişirse ekranda o dil görünür (eski kayıtta düz yazı) */
const ikiDil = f => { const e = DILK.en; try { DILK.en = false; const tr = f(); DILK.en = true; return { tr, en: f() }; } finally { DILK.en = e; } };
const dilYazi = x => x && typeof x === 'object' ? (DILK.en ? x.en : x.tr) : x;
export const cevapVerildi = (kar, m) => { const c = kar.hocaCevap; return c?.mac === m.id ? { ...c, metin: dilYazi(c.metin), soz: dilYazi(c.soz) } : null; };
export function hocaCevap(D, kar, m, tur) {
  if (cevapVerildi(kar, m) || !CEVAP.some(c => c[0] === tur)) return null;
  const kid = m.ev === kar.kulup ? m.dep : m.ev, h = hocaAl(D, kar, kid); if (!h) return null;
  const soz = ikiDil(() => hocaSozu(D, kar, m)), I = iliskiHazirla(kar, D), x = { ...(kar.hocalar?.[kid] || {}) }, k = (v, a, b) => Math.max(a, Math.min(b, v)); let metin;
  if (tur === 'saygi') { x.ara = k(h.ara + 1, -3, 3); I.guven = k(I.guven + 0.4, 0, 100); metin = () => T(`${h.ad} sözlerini duyunca teşekkür etti.`, `${h.ad} heard your words and thanked you.`); }
  else if (tur === 'igne') { x.ara = k(h.ara - (h.huy === 'sakin' ? 1 : 2), -3, 3); I.taraftar = k(I.taraftar + 1, 0, 100); I.guven = k(I.guven - 0.4, 0, 100); metin = () => h.huy === 'sakin' ? T(`Taraftar cevabını sevdi. ${h.ad} gülüp geçti.`, `The fans loved your reply. ${h.ad} laughed it off.`) : T(`Taraftar cevabını sevdi. ${h.ad} bunu unutmayacak.`, `The fans loved your reply. ${h.ad} will not forget it.`); }
  else metin = () => T('Cevap vermedin. Gündem maça döndü.', 'You said nothing. The focus is back on the match.');
  if (tur !== 'sus') (kar.hocalar ||= {})[kid] = x;
  kar.hocaCevap = { mac: m.id, tur, metin: ikiDil(metin), soz }; return cevapVerildi(kar, m);
}

/* haftalık (Serbest Sezon, kendi ligimiz): beklentinin çok gerisinde kalan ve üst üste kazanamayan hoca görevden alınır; haftada en çok bir */
export function hocalarHaftalik(D, kar, gun) {
  const sz = kar.sezon; if (!sz || sz.tur !== 'serbest') return [];
  const tb = SZ.tablo(sz), bek = sirala(D, sz.lig).map(x => x.id), r = rng(hash('hocahafta' + kar.kulup + gun) >>> 0);
  const bas = `${+gun.slice(0, 4) - (gun.slice(5, 7) < '07' ? 1 : 0)}-07-01`;
  const say = kar.hocaSay?.bas === bas ? kar.hocaSay : { bas, n: Object.values(kar.hocalar || {}).filter(x => x.gun && x.gun >= bas).length };   // bir kulüp sezonda iki kez hoca değiştirebilir: kulüpler değil değişiklikler sayılır
  if (say.n >= Math.round(bek.length * 0.25)) return [];
  const aday = tb.filter(t => t.id !== kar.kulup && D.kulupler[t.id] && (t.o || 0) >= 7).map(t => ({ id: t.id, sira: t.sira, geri: t.sira - (bek.indexOf(t.id) + 1), gun: kar.hocalar?.[t.id]?.gun })).map(x => ({ ...x, se: seri(sz, x.id, sz.lig, x.gun) }))
    .filter(x => !x.gun || Date.parse(gun) - Date.parse(x.gun) > 70 * 864e5).filter(x => (x.geri >= 5 && x.se.K >= 3) || x.se.K >= 7 || x.se.M >= 5).sort((a, b) => b.geri + b.se.K - a.geri - a.se.K)[0];
  if (!aday || r() > 0.55) return [];
  const eski = hocaAl(D, kar, aday.id); (kar.hocalar ||= {})[aday.id] = { n: eski.n + 1, gun }; say.n++; kar.hocaSay = say;
  const yeni = hocaAl(D, kar, aday.id), ad = A(D.kulupler[aday.id].ad);
  return [{ kat: 'lig', lig: sz.lig, onem: 2, k: [aday.id], anahtar: `hoca-${aday.id}-${gun}`, baslik: T(`${ad} hoca değiştirdi: ${yeni.ad} göreve başladı`, `${ad} change manager: ${yeni.ad} takes over`),
    metin: T(`${ad}, ${aday.se.K} maçtır kazanamayan ${eski.ad} ile yollarını ayırdı. Takım ligde ${aday.sira}. sırada. Yeni hoca ${yeni.ad} (${yeni.yas}), oyun anlayışı: ${anlayisYazi(yeni).toLocaleLowerCase('tr')}.`,
      `${ad} have parted company with ${eski.ad} after ${aday.se.K} games without a win. The team are number ${aday.sira} in the table. The new manager is ${yeni.ad} (${yeni.yas}); style: ${anlayisYazi(yeni).toLowerCase()}.`) }];
}
