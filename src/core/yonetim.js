/* 🏛️ Yönetim kurulu toplantısı ve kulübün büyük işleri (FM/CM'deki "board request", daha derin):
   Menajer ayda bir toplantıya öneri götürür; beş kurul üyesi tek tek oy verir, başkanın tarzı veto edebilir.
   Kabul edilen işler oyunu gerçekten değiştirir:
   - 🏟️ Stadyum büyütme: kapasite bir sezon sonra artar → bilet geliri (finans.js kapasiteyi kullanır).
   - 🏪 Taraftar mağazası: her mağaza sezon sonunda transfer bütçesine ticari gelir getirir.
   - 🏦 Banka kredisi: transfer bütçesi bugün büyür; üç sezon boyunca faiziyle taksit ödenir (sezon sonunda bütçeden düşer).
   - 🌱/🏋️ Tesis yatırımı: tesis.js'teki inşaat (altyapıdan gelen gençler / gelişim).
   Kim neye karar verir tablosu (GOREVLER) Camia ekranında gösterilir. */
import { rng, hash, clamp } from './rng.js';
import { T, paraYazi } from './metin.js';
import { ligItibar, yuvarla } from './dunya.js';
import { kurulDurum, camiaHazirla, TARZ } from './camia.js';
import { yatirimIste, yatirimBedeli, tesisSeviye, tesisEtki } from './tesis.js';
const L = (tr, en) => ({ toString: () => T(tr, en), toLocaleLowerCase: l => T(tr, en).toLocaleLowerCase(l), toLowerCase: () => T(tr, en).toLowerCase() });   // dil sonradan değişse de doğru yazılır

const gunFark = (a, b) => Math.round((Date.parse(b + 'T12:00:00Z') - Date.parse(a + 'T12:00:00Z')) / 864e5);
const bugunK = S => S.kariyer.gun || S.D.bugun || `${S.kariyer.sezon?.yil ?? new Date().getFullYear()}-07-01`;   // sezon öncesi gün henüz yazılmamış olabilir
export const TOPLANTI_ARA = 30;

/* kim neye karar verir */
export const GOREVLER = [
  ['👔', L('Teknik direktör (sen)', 'Manager (you)'), L('İlk 11 ve taktik · kim kalır, kim satılır, kim kiralık gider · altyapıdan A takıma kim çıkar · alınmasını istediğin oyuncular · gelen teklifleri kabul ya da ret', 'Line-up and tactics · who stays, who is sold, who goes on loan · which youngsters are promoted · players you want signed · accepting or rejecting bids')],
  ['🧑‍💼', L('Sportif direktör', 'Director of football'), L('Pazarlık ve transferin kendisi · sözleşme uzatmaları · ihtiyaç analizi · cevapsız tekliflere ret', 'Negotiating and completing deals · contract renewals · squad needs · rejecting bids you leave unanswered')],
  ['⚽', L('Futbol şubesi sorumlusu', 'Head of football'), L('Teknik ekip ile yönetim arasında köprü · aylık nabız raporu · teknik heyetin isteklerini kurula taşır', 'Bridge between staff and board · monthly pulse report · takes the staff\'s requests to the board')],
  ['🏛️', L('Başkan', 'Chairman'), L('Transfer bütçesi · yıldız transfer onayı · teknik direktörün geleceği · kulüp vizyonu', 'Transfer budget · approving marquee signings · the manager\'s future · club vision')],
  ['👥', L('Yönetim kurulu', 'The board'), L('Stadyum, mağaza, kredi ve tesis yatırımları oylamayla · mali işler kasayı, altyapı sorumlusu gençleri korur', 'Stadium, stores, loans and facilities by vote · finance guards the coffers, the academy chief protects the youngsters')],
  ['🗳️', L('Kongre (üyeler)', 'Members\' assembly'), L('Üç yılda bir başkanı seçer', 'Elects the chairman every three years')],
];

/* kulübün işleri (dünyada, kulübe bağlı) */
export const isler = K => (K.isler ||= { magaza: Math.max(1, Math.round((K.itibar ?? 50) / 20)), kredi: [], stadIs: null });
export const magazaGeliri = (K) => yuvarla(isler(K).magaza * (0.08e6 + (K.itibar ?? 50) ** 2 * 120) * ligItibar(K.lig));
const krediFaiz = K => 0.06 + Math.max(0, 0.04 - (K.itibar ?? 50) / 2500);

export function oneriler(S) {
  const D = S.D, K = D.kulupler[S.kariyer.kulup], I = isler(K), it = ligItibar(K.lig);
  const ek = Math.round(K.stad.kapasite * 0.2 / 500) * 500, stadBedel = yuvarla(ek * 8000 * it);   // gerçek ölçü: Anfield Road tribünü ~£80 milyon / ~7.000 koltuk; genişletmede koltuk başı 5–12 bin €
  const magBedel = yuvarla((0.35e6 + (K.itibar ?? 50) * 8e3) * it);
  const kredi = yuvarla(Math.max(1.5e6, (K.itibar ?? 50) * 0.09e6 * it * it));
  return [
    { k: 'stad', ikon: '🏟️', ad: T('Stadyumu büyüt', 'Expand the stadium'), ac: T(`+${ek.toLocaleString('tr-TR')} koltuk (${K.stad.kapasite.toLocaleString('tr-TR')} → ${(K.stad.kapasite + ek).toLocaleString('tr-TR')}). Bedel ${paraYazi(stadBedel)}; inşaat gelecek sezon başında biter.`, `+${ek.toLocaleString('en-GB')} seats (${K.stad.kapasite.toLocaleString('en-GB')} → ${(K.stad.kapasite + ek).toLocaleString('en-GB')}). Cost ${paraYazi(stadBedel)}; ready by next season.`), bedel: stadBedel, ek, kapali: I.stadIs ? T('Süren bir stadyum inşaatı var.', 'A stadium project is already under way.') : null },
    { k: 'magaza', ikon: '🏪', ad: T('Yeni taraftar mağazası aç', 'Open a new club store'), ac: T(`Şu an ${I.magaza} mağaza, sezonluk ticari gelir ${paraYazi(magazaGeliri(K))}. Yeni mağaza sezonda +${paraYazi(magazaGeliri(K) / I.magaza)} getirir. Bedel ${paraYazi(magBedel)}.`, `${I.magaza} stores now, commercial income ${paraYazi(magazaGeliri(K))} a season. A new store adds +${paraYazi(magazaGeliri(K) / I.magaza)} a season. Cost ${paraYazi(magBedel)}.`), bedel: magBedel, kapali: I.magaza >= 12 ? T('Mağaza ağı doydu.', 'The store network is saturated.') : null },
    { k: 'kredi', ikon: '🏦', ad: T('Banka kredisi çek', 'Take a bank loan'), ac: T(`Transfer bütçesine bugün ${paraYazi(kredi)}. Üç sezon boyunca %${Math.round(krediFaiz(K) * 100)} faizle taksit: sezonda ${paraYazi(yuvarla(kredi * (1 + krediFaiz(K) * 2) / 3))}.`, `${paraYazi(kredi)} into the transfer budget today. Repaid over three seasons at ${Math.round(krediFaiz(K) * 100)}% interest: ${paraYazi(yuvarla(kredi * (1 + krediFaiz(K) * 2) / 3))} a season.`), bedel: 0, tutar: kredi, kapali: I.kredi.length >= 2 ? T('Banka yeni kredi vermiyor: iki kredi zaten sürüyor.', 'The bank will not lend more: two loans are already running.') : null },
    { k: 'altyapi', ikon: '🌱', ad: T('Altyapı tesisine yatırım', 'Invest in the academy'), ac: T(`Seviye ${tesisSeviye(K, 'altyapi')} → ${tesisSeviye(K, 'altyapi') + 1}. Bedel ${paraYazi(yatirimBedeli(K, 'altyapi'))}. Etkisi: ${tesisEtki(K, 'altyapi')}.`, `Level ${tesisSeviye(K, 'altyapi')} → ${tesisSeviye(K, 'altyapi') + 1}. Cost ${paraYazi(yatirimBedeli(K, 'altyapi'))}. Effect: ${tesisEtki(K, 'altyapi')}.`), bedel: yatirimBedeli(K, 'altyapi'), kapali: S.kariyer.tesisIs ? T('Süren bir tesis inşaatı var.', 'A facilities project is already under way.') : null },
    { k: 'antrenman', ikon: '🏋️', ad: T('Antrenman tesisine yatırım', 'Invest in training facilities'), ac: T(`Seviye ${tesisSeviye(K, 'antrenman')} → ${tesisSeviye(K, 'antrenman') + 1}. Bedel ${paraYazi(yatirimBedeli(K, 'antrenman'))}. Etkisi: ${tesisEtki(K, 'antrenman')}.`, `Level ${tesisSeviye(K, 'antrenman')} → ${tesisSeviye(K, 'antrenman') + 1}. Cost ${paraYazi(yatirimBedeli(K, 'antrenman'))}. Effect: ${tesisEtki(K, 'antrenman')}.`), bedel: yatirimBedeli(K, 'antrenman'), kapali: S.kariyer.tesisIs ? T('Süren bir tesis inşaatı var.', 'A facilities project is already under way.') : null },
  ];
}
export const toplantiBekle = S => { const g = S.kariyer.kurulToplanti?.gun; return g ? Math.max(0, TOPLANTI_ARA - gunFark(g, bugunK(S))) : 0; };

/* oylama: her üye kendi bakışıyla, başkanın tarzı veto edebilir */
const EGILIM = { // [görev] → { öneri: eğilim }
  mali: { stad: -10, magaza: 4, kredi: -22, altyapi: -6, antrenman: -6 },
  altyapi: { altyapi: 22, antrenman: 6, kredi: -4 },
  sube: { antrenman: 12, altyapi: 6, kredi: 6, stad: 2 },
  sekreter: { stad: 6, magaza: 6 },
  sozcu: { stad: 10, magaza: 8, kredi: -4 },
};
const BASKAN = { // tarz → öneri → eğilim (veto < -15)
  mali: { kredi: -30, stad: -8, magaza: 6 }, populist: { stad: 14, magaza: 10, kredi: 6 }, altyapici: { altyapi: 18, antrenman: 6, kredi: -8 },
  vizyoner: { antrenman: 10, stad: 8, altyapi: 6 }, sabirsiz: { kredi: 10, altyapi: -8 },
};
export function toplanti(S, k) {
  const D = S.D, kar = S.kariyer, K = D.kulupler[kar.kulup], O = oneriler(S).find(x => x.k === k);
  if (!O || O.kapali || toplantiBekle(S)) return null;
  const B = camiaHazirla(D, K).baskan, r = rng(hash(K.id + bugunK(S) + k) >>> 0);
  const kasa = K.butce >= O.bedel;
  const oylar = kurulDurum(S).map(u => {
    const p = u.p - 56 + (EGILIM[u.g]?.[k] || 0) + (kasa ? 0 : -14) - (O.bedel > Math.max(0, K.butce) * 0.5 ? 8 : 0) + r.int(-8, 8);
    return { ad: u.ad, gorev: String(u.gorev), oy: p >= 6 ? 'evet' : p <= -6 ? 'hayir' : 'cekimser' };
  });
  const evet = oylar.filter(x => x.oy === 'evet').length, hayir = oylar.filter(x => x.oy === 'hayir').length;
  const bEgilim = (BASKAN[B.tarz]?.[k] || 0) + ((kar.iliski?.guven ?? 55) - 55) * 0.4;
  const veto = bEgilim < -15, kabul = !veto && kasa && ((evet > hayir && evet >= 2) || (bEgilim > 12 && evet >= hayir));
  kar.kurulToplanti = { gun: bugunK(S), k, kabul, oylar, veto };
  let metin;
  if (!kabul) metin = veto ? T(`Başkan ${B.ad} öneriyi oylamaya bile sunmadı: "${k === 'kredi' ? 'Bu kulüp borçla yönetilmez.' : 'Şu an önceliğimiz bu değil.'}"`, `Chairman ${B.ad} would not even put it to a vote: "${k === 'kredi' ? 'This club is not run on debt.' : 'This is not our priority right now.'}"`)
    : !kasa && O.bedel ? T(`Kurul öneriyi reddetti (${evet} evet, ${hayir} hayır). Mali işler: "Kasada ${paraYazi(O.bedel)} yok; önce oyuncu satışıyla kasayı doldurmak gerekiyor."`, `The board voted it down (${evet} for, ${hayir} against). Finance: "We do not have ${paraYazi(O.bedel)}; we need player sales to fill the coffers first."`)
    : T(`Kurul öneriyi reddetti (${evet} evet, ${hayir} hayır).`, `The board voted it down (${evet} for, ${hayir} against).`);
  else {
    const I = isler(K);
    if (k === 'stad') { K.butce -= O.bedel; I.stadIs = { ek: O.ek, sezon: D.sezon + 1 }; metin = T(`Kabul edildi (${evet}-${hayir}). Stadyum inşaatı başladı: gelecek sezon ${(K.stad.kapasite + O.ek).toLocaleString('tr-TR')} kişilik olacak. ${paraYazi(O.bedel)} bütçeden düştü.`, `Approved (${evet}-${hayir}). Stadium works have started: capacity will be ${(K.stad.kapasite + O.ek).toLocaleString('en-GB')} next season. ${paraYazi(O.bedel)} came out of the budget.`); }
    else if (k === 'magaza') { K.butce -= O.bedel; I.magaza++; metin = T(`Kabul edildi (${evet}-${hayir}). ${I.magaza}. taraftar mağazası açılıyor; sezon sonunda ticari gelir bütçeye eklenir.`, `Approved (${evet}-${hayir}). Club store no. ${I.magaza} is opening; commercial income is added to the budget at season end.`); }
    else if (k === 'kredi') { const f = krediFaiz(K); K.butce += O.tutar; I.kredi.push({ tutar: O.tutar, taksit: yuvarla(O.tutar * (1 + f * 2) / 3), kalan: 3, sezon: D.sezon }); metin = T(`Kabul edildi (${evet}-${hayir}). ${paraYazi(O.tutar)} kredi transfer bütçesine geçti. Üç sezon boyunca sezon sonunda ${paraYazi(I.kredi.at(-1).taksit)} taksit ödenecek.`, `Approved (${evet}-${hayir}). A ${paraYazi(O.tutar)} loan is in the transfer budget. ${paraYazi(I.kredi.at(-1).taksit)} will be repaid at the end of each of the next three seasons.`); }
    else { kar.tesisSezon = null; const x = yatirimIste(kar, D, k, bugunK(S)); metin = x?.tamam ? T(`Kabul edildi (${evet}-${hayir}). ${x.metin}`, `Approved (${evet}-${hayir}). ${x.metin}`) : (x?.metin || ''); if (!x?.tamam) kar.kurulToplanti.kabul = false; }
  }
  kar.kurulToplanti.metin = metin;
  return { kabul: kar.kurulToplanti.kabul, metin, oylar, veto };
}

/* sezon sonu: mağaza geliri, kredi taksiti, stadyum açılışı → posta */
export function yonetimSezonSonu(S, posta) {
  const D = S.D, kar = S.kariyer, K = D.kulupler[kar?.kulup]; if (!K || kar.issiz) return;
  const I = isler(K), satir = [];
  const mg = magazaGeliri(K); K.butce += mg; satir.push(T(`🏪 ${I.magaza} mağazadan ticari gelir: +${paraYazi(mg)}`, `🏪 Commercial income from ${I.magaza} stores: +${paraYazi(mg)}`));
  for (const k of I.kredi) { K.butce -= k.taksit; k.kalan--; satir.push(T(`🏦 Kredi taksiti: −${paraYazi(k.taksit)}${k.kalan ? ` (${k.kalan} taksit kaldı)` : ' (kredi kapandı)'}`, `🏦 Loan repayment: −${paraYazi(k.taksit)}${k.kalan ? ` (${k.kalan} left)` : ' (loan repaid)'}`)); }
  I.kredi = I.kredi.filter(k => k.kalan > 0);
  if (I.stadIs && D.sezon + 1 >= I.stadIs.sezon) { K.stad.kapasite += I.stadIs.ek; satir.push(T(`🏟️ Yeni tribünler açıldı: stadyum artık ${K.stad.kapasite.toLocaleString('tr-TR')} kişilik.`, `🏟️ The new stands are open: capacity is now ${K.stad.kapasite.toLocaleString('en-GB')}.`)); I.stadIs = null; }
  posta({ kat: 'yonetim', onem: 1, baslik: T('📒 Mali işler: sezon kapanışı', '📒 Finance: end-of-season accounts'), metin: T(`Hocam, mali işlerden sezon kapanışı:\n\n${satir.join('\n')}\n\nGüncel transfer bütçesi: ${paraYazi(K.butce)}`, `Boss, the end-of-season accounts from finance:\n\n${satir.join('\n')}\n\nTransfer budget now: ${paraYazi(K.butce)}`), eylem: { act: 'nav', v: 'camia', etiket: T('🏛️ Camia', '🏛️ The club') } });
}
