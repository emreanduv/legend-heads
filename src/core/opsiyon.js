/* Satın alma opsiyonlu kiralık (4.35): kiralarken oyuncunun satış bedeli baştan yazılır, sezon içinde değeri artsa da değişmez.
   Karşılığı peşin kiralama bedelidir. Kayıt: o.kiralik.opsiyon = bedel. Sezonun bitmesine üç maç kala sportif direktör kararı sorar
   (zorunlu mesaj): oyun kendi kendine ilerlerken opsiyon sessizce yanmasın.
   ORAN ve KIRA oyun içi tahmindir, belirli bir sözleşmeden alınmadı. */
import { istenenUcret, transferEt, ilkTaksit, taksitPrim, vadeOrani, kiraMaasiGeri } from './sd.js';
import { yuvarla } from './dunya.js';
import { istenenMaas, para } from './muzakere.js';
import { benimMaclar } from './sezon.js';
import { postaEkle, cevapla } from './posta.js';
import { T, A } from './metin.js';
const ORAN = 1.1, KIRA = 0.06, KALAN_MAC = 3, adi = o => [o.ad, o.soyad].filter(Boolean).join(' ');

/* yetmeyen para: iki tutar yuvarlanınca aynı görünüyorsa ("1 milyon gerekiyor, 1 milyon var") bin olarak yazılır */
export const ikiTutar = (a, b) => { const x = [para(a), para(b)], bin = v => T(`${v.toLocaleString('tr-TR')} bin €`, `€${v.toLocaleString('en-GB')}k`); return x[0] === x[1] ? [bin(Math.ceil(a / 1e3)), bin(Math.floor(b / 1e3))] : x; };
/* kulüp opsiyon verir mi: { bedel, kira } ya da { neden } */
export function opsiyonSart(D, o) {
  const satan = D.kulupler[o.kulup]; if (!satan) return { neden: '' };
  if ((o.sozlesme?.bitis ?? 0) <= D.sezon + 1) return { neden: T('Sözleşmesi zaten bu sezonun sonunda bitiyor; kulübü opsiyon yazmıyor.', 'His contract ends after this season anyway; his club will not add an option.') };
  const enIyi = satan.oyuncular.map(id => D.oyuncular[id]).filter(x => x && x.yas <= 21).sort((a, b) => b.pa - a.pa)[0];
  if (o.yas <= 21 && enIyi?.id === o.id) return { neden: T(`${satan.ad} onu geleceğin oyuncusu görüyor; satın alma opsiyonu vermiyor.`, `${A(satan.ad)} sees him as a player for the future and will not add an option to buy.`) };
  const bedel = yuvarla(istenenUcret(D, o) * ORAN);
  return { bedel, kira: yuvarla(bedel * KIRA) };
}
/* kadromuzda, opsiyonu duran kiralıklar */
export const opsiyonlular = (D, kar) => (D.kulupler[kar?.kulup]?.oyuncular || []).map(id => D.oyuncular[id]).filter(o => o?.kiralik?.opsiyon != null && o.kiralik.sahip !== kar.kulup);
/* taksitli alımın peşinatı ve vade farkıyla toplamı */
export const taksitOzet = (D, K, bedel, n = 3) => ({ pesin: ilkTaksit(bedel, n), toplam: Math.round(bedel * taksitPrim(n, vadeOrani(D, K))) });
const yanitla = (kar, pid) => cevapla(kar, p => p.ref?.opsiyon === pid);

export function opsiyonKullan(S, pid, taksit = 1) {
  const D = S.D, kar = S.kariyer, K = D.kulupler[kar.kulup], o = opsiyonlular(D, kar).find(x => x.id === pid);
  if (!o) yanitla(kar, pid);                                   // opsiyon kalmamışsa zorunlu soru da kapanır, kariyer beklemesin
  if (!o) return { ok: false, metin: T('Bu oyuncu için kullanılabilecek bir opsiyon yok.', 'There is no option to use for this player.') };
  const bedel = o.kiralik.opsiyon, sahip = D.kulupler[o.kiralik.sahip];
  if (!sahip) { yanitla(kar, pid); delete o.kiralik.opsiyon; }
  if (!sahip) return { ok: false, metin: T('Kulübü artık oyunda değil.', 'His club is no longer in the game.') };
  const pesin = ilkTaksit(bedel, taksit);
  const [ger, var_] = ikiTutar(pesin, K.butce);
  if (K.butce < pesin) return { ok: false, metin: T(`Transfer bütçen yetmiyor: ${ger} gerekiyor, ${var_} var.`, `Your transfer budget is too small: you need ${ger} and have ${var_}.`) };
  const simdi = o.kiralik.maas?.[1] || 0; kiraMaasiGeri(o);
  const maas = Math.max(istenenMaas(D, o, K), simdi);          // kiralıkta aldığından aza imza atmaz
  K.oyuncular = K.oyuncular.filter(x => x !== pid); delete o.kiralik; sahip.oyuncular.push(pid); o.kulup = sahip.id;   // satış kaydı gerçek sahibinden yazılsın
  transferEt(D, o, K, bedel, maas, { pencere: String(kar.gun || '').slice(5, 7) === '01' ? 'kis' : 'yaz', taksit });
  yanitla(kar, pid);
  return { ok: true, metin: T(`${adi(o)} artık bizim oyuncumuz! Bonservis ${para(bedel)}${taksit > 1 ? ` (${taksit} taksit, peşinat ${para(pesin)})` : ''}, maaş haftalık ${para(maas)}, sözleşme ${o.sozlesme.bitis} yazına kadar.`, `${adi(o)} is now our player! Fee ${para(bedel)}${taksit > 1 ? ` (${taksit} instalments, ${para(pesin)} now)` : ''}, wages ${para(maas)} a week, contract until summer ${o.sozlesme.bitis}.`) };
}
export function opsiyonBirak(S, pid) {
  const o = opsiyonlular(S.D, S.kariyer).find(x => x.id === pid); yanitla(S.kariyer, pid);
  if (!o) return false; delete o.kiralik.opsiyon; return true;
}
/* SD'nin kararı: kadroda ilk 16'ya giren, bedeli değerini aşmayan ve kasayı boşaltmayan oyuncu alınır */
function sdKarari(S, o, gun) {
  const D = S.D, kar = S.kariyer, K = D.kulupler[kar.kulup], b = o.kiralik.opsiyon, n = ilkTaksit(b, 1) <= K.butce * 0.6 ? 1 : 3;
  const sira = K.oyuncular.map(id => D.oyuncular[id]).filter(Boolean).sort((x, y) => y.ca - x.ca).indexOf(o) + 1;
  const neden = sira > 16 ? T(`kadroda ${sira}. sırada, ilk 16'ya giremiyor`, `he ranks ${sira} in the squad, outside our top 16`) : b > o.deger * 1.15 ? T('bedeli bugünkü değerinin üstünde', 'the fee is above his value today') : ilkTaksit(b, n) > K.butce * 0.6 ? T('bütçemizin çoğunu götürecekti', 'it would take most of our budget') : '';
  const R = neden ? null : opsiyonKullan(S, o.id, n); if (!R?.ok) opsiyonBirak(S, o.id);
  postaEkle(kar, { gun, kat: 'sd', onem: 1, ref: { oyuncu: o.id }, anahtar: `opsiyon-${o.id}-${D.sezon}`, baslik: R?.ok ? T(`🔁 ${adi(o)} artık bizim`, `🔁 ${adi(o)} is now ours`) : T(`🔁 ${adi(o)}: opsiyonu kullanmadım`, `🔁 ${adi(o)}: option not used`),
    metin: R?.ok ? R.metin : T(`Hocam, ${adi(o)} için ${para(b)} tutarındaki opsiyonu kullanmadım: ${neden || 'bütçemiz yetmedi'}. Sezon sonunda kulübüne dönecek.`, `Boss, I did not use the ${para(b)} option on ${adi(o)}: ${neden || 'our budget was too small'}. He returns to his club at the end of the season.`) });
}
/* günlük: kulüpte üç resmî maç kala karar sorusu; oyuncu ya da kulüp değişmişse eski soru kapanır */
export function opsiyonIsle(S, gun) {
  const D = S.D, kar = S.kariyer; if (!kar?.sezon || kar.issiz || kar.sezon.tur !== 'serbest') return;
  const L = opsiyonlular(D, kar);
  cevapla(kar, p => p.ref?.opsiyon && !L.some(o => o.id === p.ref.opsiyon));
  if (!L.length || benimMaclar(kar.sezon).filter(m => !m.s).length > KALAN_MAC) return;
  const K = D.kulupler[kar.kulup];
  for (const o of L) {
    if (kar.sd?.opsiyon === 'yrd') { sdKarari(S, o, gun); continue; }   // Yönetim tarzı → opsiyon: Yardımcım
    const b = o.kiralik.opsiyon, tk = taksitOzet(D, K, b), m = kar.sezon.mac?.[o.id] || 0, g = kar.sezon.gol?.[o.id] || 0;
    postaEkle(kar, { gun, kat: 'sd', onem: 2, zorunlu: true, anahtar: `opsiyon-${o.id}-${D.sezon}`, ref: { opsiyon: o.id },
      baslik: T(`🔁 ${adi(o)}: satın alma opsiyonu`, `🔁 ${adi(o)}: option to buy`),
      metin: T(`Hocam, ${adi(o)} için satın alma opsiyonumuz sezon sonunda bitiyor.\n\n• Opsiyon bedeli: ${para(b)}\n• Bugünkü değeri: ${para(o.deger)}\n• Bu sezon: ${m} maç${g ? `, ${g} gol` : ''}\n• 3 taksit: şimdi ${para(tk.pesin)}, iki yaz boyunca kalanı; toplam ${para(tk.toplam)}\n• Transfer bütçemiz: ${para(K.butce)}\n\nKullanmazsak yazın kulübüne döner.`,
        `Boss, our option to buy ${adi(o)} runs out at the end of the season.\n\n• Option fee: ${para(b)}\n• Value today: ${para(o.deger)}\n• This season: ${m} ${m === 1 ? 'match' : 'matches'}${g ? `, ${g} ${g === 1 ? 'goal' : 'goals'}` : ''}\n• 3 instalments: ${para(tk.pesin)} now, the rest over the next two summers; ${para(tk.toplam)} in total\n• Our transfer budget: ${para(K.butce)}\n\nIf we do not use it, he goes back to his club in the summer.`),
      eylem: { act: 'opsiyon', v: `${o.id}:1`, etiket: T('Satın al, peşin', 'Buy, pay now') }, eylem2: { act: 'opsiyon', v: `${o.id}:3`, etiket: T('Satın al, 3 taksit', 'Buy, 3 instalments') }, eylem3: { act: 'opsiyon', v: `${o.id}:0`, etiket: T('Kullanma', 'Do not use') } });
  }
}
