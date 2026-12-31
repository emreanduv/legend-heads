/* Kiralık takibi (Serbest Sezon): kiraya verdiğimiz oyuncular orada oynuyor mu, gelişecek mi; kış döneminde geri çağırma.
   Kayıt: o.kiralik.b = kiraya gittiğinde o sezon oynamış olduğu maç, g = gol (o.kiralik'in kendisi sd.js'te kurulur). kar.kirPosta = son raporun haftası. */
import { T, A } from './metin.js';
import { kurallariUygula, kadroDisilari } from './kural.js';
import { ffpIzin } from './ffp.js';
import { kiradanDondu } from './sure.js';
import { numaraVer, haber } from './evrim.js';
import { kiraMaasiGeri } from './sd.js';
const EN_COK = 30, ad = o => [o.ad, o.soyad].filter(Boolean).join(' ');
export const kiralikAcik = kar => kar?.sezon?.tur === 'serbest' && !kar.issiz && !kar.emekli;

/* { o, K, m, g, a, top, yurtdisi, durum } — durum: yeni | duzenli | ara | yedek */
export function kiraliklar(D, kar) {
  if (!kiralikAcik(kar)) return [];
  const sz = kar.sezon;
  return Object.values(D.oyuncular).filter(o => o.kiralik?.sahip === kar.kulup && o.kulup !== kar.kulup).map(o => {
    const k = o.kiralik; if (k.b == null) { k.b = sz.mac?.[o.id] || 0; k.g = sz.gol?.[o.id] || 0; k.t = kar.gun; }
    const K = D.kulupler[o.kulup] || null, top = K ? (sz.maclar || []).filter(m => m.s && (m.ev === K.id || m.dep === K.id) && (m.zaman || '').slice(0, 10) >= (k.t || '')).length : 0;
    const m = Math.max(0, (sz.mac?.[o.id] || 0) - k.b), oran = top ? m / top : 0;
    return { o, K, m, top, g: Math.max(0, (sz.gol?.[o.id] || 0) - (k.g || 0)), yurtdisi: !K, durum: !K ? 'yurtdisi' : top < 3 ? 'yeni' : oran >= 0.65 ? 'duzenli' : oran >= 0.3 ? 'ara' : 'yedek' };
  }).sort((a, b) => b.o.pa - a.o.pa || (a.o.id < b.o.id ? -1 : 1));
}
export const DURUM = {
  yeni: ['Yeni gitti', 'Just joined'], duzenli: ['Düzenli oynuyor', 'Plays regularly'], ara: ['Ara sıra oynuyor', 'Plays now and then'], yedek: ['Pek oynamıyor', 'Hardly plays'], yurtdisi: ['Yurt dışında', 'Abroad'],
};
export const durumYazi = d => T(DURUM[d][0], DURUM[d][1]);

/* geri çağırma yalnız kış döneminde: { ok, neden } */
export function geriDurumu(D, kar, id) {
  const o = D.oyuncular[id]; if (!kiralikAcik(kar) || !o?.kiralik || o.kiralik.sahip !== kar.kulup || o.kulup === kar.kulup) return { ok: false, neden: '' };
  if (!o.kulup) return { ok: false, neden: T('Yurt dışındaki kulüp sezon sonundan önce geri göndermiyor.', 'The club abroad will not send him back before the end of the season.') };
  if (D.pencere?.pencere !== 'kis') return { ok: false, neden: T('Kış transfer döneminde geri çağırabilirsin.', 'You can recall him in the winter window.') };
  if ((D.kulupler[kar.kulup]?.oyuncular.length || 0) >= EN_COK) return { ok: false, neden: T(`Kadro dolu (${EN_COK}); önce yer aç.`, `The squad is full (${EN_COK}); make room first.`) };
  const E = D.kulupler[o.kulup], K = D.kulupler[kar.kulup]; if (o.mevki === 'KL' && !E?.oyuncular.some(x => x !== id && D.oyuncular[x]?.mevki === 'KL')) return { ok: false, neden: '', uyari: T('Kulübünün başka kalecisi yok, göndermiyor.', 'His club has no other goalkeeper and will not send him.') };
  // engel değil, uyarı: menajer bilerek karar versin
  const dis = kadroDisilari(D, { ...K, oyuncular: [...K.oyuncular, id] }), once = kadroDisilari(D, K).size;
  const uyari = [ffpIzin(D, K, o.sozlesme?.maas || 0, 0) ? '' : T('Maaşıyla kadro maliyeti sınırını aşarız; yönetim başka bir oyuncumuzu satabilir.', 'His wages would take us over the squad cost limit; the board may sell another of our players.'), dis.has(id) ? T('Kadro kuralı yüzünden oynayamaz.', 'Squad rules would leave him ineligible.') : dis.size > once ? T('Kadro kuralı yüzünden bir oyuncumuz liste dışı kalır.', 'Squad rules would leave one of our players ineligible.') : ''].filter(Boolean).join(' ');
  return { ok: true, neden: '', uyari };
}
export function geriCagir(D, kar, id) {
  if (!geriDurumu(D, kar, id).ok) return false;
  const o = D.oyuncular[id], E = D.kulupler[o.kulup], K = D.kulupler[kar.kulup];
  E.oyuncular = E.oyuncular.filter(x => x !== id); kurallariUygula(D, E);
  kiradanDondu(kar.sezon, D, id, o.kiralik.t);
  kiraMaasiGeri(o); delete o.kiralik; o.geriCag = D.sezon; K.oyuncular.push(id); o.kulup = K.id; numaraVer(D, K, o); kurallariUygula(D, K);
  if (Array.isArray(D.pencere?.rezerve) && !D.pencere.rezerve.includes(id)) D.pencere.rezerve.push(id);       // bu dönem yeniden gönderilmez
  kar.cikis = (kar.cikis || []).filter(x => x.pid !== id);
  haber(D, { tur: 'transfer', d: 'kis', kiralik: true, o: { id, ad: o.ad, soyad: o.soyad, mevki: o.mevki, uyruk: o.uyruk, yas: o.yas }, from: E.id, to: K.id, ucret: 0 });
  return true;
}
/* dört haftada bir rapor; kış dönemi açılınca oynamayanlar için uyarı */
export function kiralikPosta(D, kar, gun) {
  const L = kiraliklar(D, kar); if (!L.length) return null;
  const hf = Math.floor(Date.parse(gun) / 6048e5), kis = D.pencere?.pencere === 'kis', yedek = L.filter(x => x.durum === 'yedek'), uyar = kis && yedek.length && kar.kirKis !== kar.sezon.sezon;
  if (kar.kirPosta == null) { kar.kirPosta = hf; return null; }
  if (!uyar && hf - kar.kirPosta < 4) return null;
  if (!L.some(x => x.top >= 3)) return null;
  kar.kirPosta = hf; if (uyar) kar.kirKis = kar.sezon.sezon;
  const satir = x => `• ${ad(x.o)} (${x.o.yas}) · ${x.K ? A(x.K.ad) : T('yurt dışı', 'abroad')}: ${x.K ? T(`${x.top} maçın ${x.m} tanesinde oynadı${x.g ? `, ${x.g} gol` : ''}`, `played ${x.m} of ${x.top} matches${x.g ? `, ${x.g} goals` : ''}`) + ' · ' : ''}${durumYazi(x.durum)}`;
  return { kat: 'sd', onem: uyar ? 2 : 0, anahtar: `kiralik-${gun}`, baslik: uyar ? T(`🔁 Kiralıkta oynamayan ${yedek.length} oyuncumuz var`, `🔁 ${yedek.length} of our loaned players hardly play`) : T('🔁 Kiralık raporu', '🔁 Loan report'),
    metin: T(`${L.map(satir).join('\n')}\n\n${uyar ? 'Kış dönemi açık: oynamayanı geri çağırabilirsiniz.' : 'Düzenli oynayan genç yazın daha çok gelişir.'}`, `${L.map(satir).join('\n')}\n\n${uyar ? 'The winter window is open: you can recall anyone who is not playing.' : 'Youngsters who play regularly improve more over the summer.'}`),
    eylem: { act: 'nav', v: 'yedek', etiket: T('🌱 Yedek takım', '🌱 Reserves') } };
}
