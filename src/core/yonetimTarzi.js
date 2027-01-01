/* 🎛️ Yönetim tarzı (4.38): hangi iş yardımcıda, hangisi sorulur, hangisi menajerde. Kendi kaydı yoktur: her satır oyunun zaten kullandığı
   alanı okur ve yazar (kar.ayar, kar.otoKadro, kar.sd). Bu yüzden eski kayıtlarda hiçbir seçim değişmez, iki ayrı gerçek oluşmaz.
   Değerler: yrd (yardımcım yapar) · sor (hazırlar, onayımı ister) · ben (kendim yaparım). */
import { T } from './metin.js';
import { YONERGE_VARSAYILAN } from './sd.js';
import { progAl, yardimciAyarla, programlariSakla, programlariGeri, gelisimAcik } from './gelisim.js';
import { hazOto } from './hazirlik.js';
import { diriYaz } from './diriKadro.js';
import { otoDegTercihi, otoDegTercihiYaz, otoTaktikTercihi, otoTaktikTercihiYaz } from '../mac/tercih.js';


const ayar = (kar, x) => { kar.ayar = { ...(kar.ayar || {}), ...x }; for (const k in x) if (x[k] === undefined) delete kar.ayar[k]; };
const sdYaz = (S, x) => {
  const kar = S.kariyer; kar.sd = { ...(kar.sd || YONERGE_VARSAYILAN), ...x };
  const P = S.D?.pencere?.kullanici; if (P && P.kulup === kar.kulup) P.yon = { ...P.yon, ...x };   // açık transfer döneminde de hemen geçerli
};
const kadro = (D, kar) => (D?.kulupler[kar.kulup]?.oyuncular || []).map(id => D.oyuncular[id]).filter(Boolean);
const elleProg = (D, kar) => kadro(D, kar).some(o => { if (!o.oz) return false; const s = progAl(o); return !s.m && !(s.otoO && s.otoY); });

/* k: { ikon, ad, sec: { değer: ne olur }, al(S), yaz(S, v) } */
export const ISLER = {
  akis: { ikon: '⏩', ad: ['Devam düğmesi', 'Continue button'], sec: { yrd: ['Sıradaki resmî maça kadar gider, yalnız senden karar isteyen mesajda durur.', 'Goes to your next competitive match and stops only when a decision is yours.'], ben: ['Gün gün ilerler.', 'Moves one day at a time.'] }, et: { yrd: ['Maça kadar', 'To the match'], ben: ['Gün gün', 'Day by day'] },
    al: S => S.kariyer.ayar?.hepsi ? 'yrd' : 'ben', yaz: (S, v) => ayar(S.kariyer, { hepsi: v === 'yrd' ? S.kariyer.ayar?.hepsi || { v: 2 } : undefined }) },
  kadro: { ikon: '📋', ad: ['İlk 11', 'Starting XI'], sec: { yrd: ['Her maçtan önce form, kondisyon ve morale göre kurar. Dizilişin ve rollerin aynı kalır.', 'Picked before every match on form, condition and morale. Your formation and roles stay the same.'], kond: ['Kondisyon, maç yükü ve sakatlık riskine daha çok bakar. Hocan ne kadar iyiyse o kadar isabetli.', 'Puts more weight on condition, workload and injury risk. The better your fitness coach, the better the calls.'], sor: ['Maç önünde değişiklik önerir, tek dokunuşla onaylarsın.', 'Suggests changes before the match; you approve with one tap.'], ben: ['Kadro senin bıraktığın gibi çıkar. Oynayamayanın yerini yardımcın doldurur.', 'The team plays as you left it. Your assistant fills in only for players who are unavailable.'] },
    al: S => S.kariyer.ayar?.kadroSor ? 'sor' : !S.kariyer.otoKadro ? 'ben' : S.kariyer.diri?.kim === 'kond' ? 'kond' : 'yrd', yaz: (S, v) => { S.kariyer.otoKadro = v === 'yrd' || v === 'kond'; if (v === 'kond' || S.kariyer.diri) diriYaz(S.kariyer, 'kim', v); ayar(S.kariyer, { kadroSor: v === 'sor' ? 1 : undefined }); } },
  mac: { ikon: '🔄', ad: ['Maç içi değişiklikler', 'Substitutions'], sec: { yrd: ['Yorgun, sakat ve etkisiz oyuncuyu kendisi değiştirir.', 'Replaces tired, injured and ineffective players himself.'], ben: ['Değişiklikler sende; yardımcın yalnız öneri verir.', 'You make the changes; your assistant only makes suggestions.'] },
    al: S => S.kariyer.ayar?.mac || (cihazMac() ? 'yrd' : 'ben'), yaz: (S, v) => ayar(S.kariyer, { mac: v }) },
  /* maç ekranındaki "Dizilişi de değiştirebilir" düğmesiyle aynı izin (cihazda durur). ayri: hazır tarzlar buna dokunmaz, geri dönüşe de girmez */
  dizilis: { ayri: 1, ikon: '📐', ad: ['Maç içinde diziliş değişikliği', 'In-match formation changes'], sec: { ben: ['Dizilişine ve zihniyetine dokunulmaz; yardımcın yalnız öneri verir.', 'Your formation and mentality are left alone; your assistant only makes suggestions.'], yrd: ['Yardımcın maçın gidişine göre dizilişi ve zihniyeti değiştirebilir.', 'Your assistant may change the formation and mentality as the match goes.'] }, et: { ben: ['Dizilişime dokunma', 'Leave it alone'], yrd: ['Yardımcım değiştirebilir', 'Assistant may change it'] },
    al: () => otoTaktikTercihi() ? 'yrd' : 'ben', yaz: (S, v) => otoTaktikTercihiYaz(v === 'yrd') },
  basin: { ikon: '🎙️', ad: ['Basın toplantıları', 'Press conferences'], sec: { yrd: ['Hepsine yardımcın katılır.', 'Your assistant attends them all.'], sor: ['Derbi, büyük rakip ve kupa maçlarında sen, öbürlerinde yardımcın.', 'You take derbies, big opponents and cup ties; your assistant does the rest.'], ben: ['Hepsine sen katılırsın.', 'You attend them all.'] }, et: { sor: ['Büyük maçlar bende', 'Big matches are mine'] },
    al: S => ({ ben: 'ben', oto: 'sor' })[S.kariyer.ayar?.basin || 'oto'] || 'yrd', yaz: (S, v) => ayar(S.kariyer, { basin: { yrd: 'yardimci', sor: 'oto', ben: 'ben' }[v] }) },
  antrenman: { ikon: '🏋️', ad: ['Kişisel antrenman', 'Individual training'], sec: { yrd: ['Her oyuncunun programını yardımcın seçer.', 'Your assistant picks every programme.'], ben: ['Seçtiğin programlar geçerli, seçmediğin oyuncu boş kalmaz.', 'Your programmes apply; players you leave alone still train.'] },
    al: S => elleProg(S.D, S.kariyer) ? 'ben' : S.kariyer.ayar?.ant || 'yrd',   // elle verilmiş tek program bile varsa iş menajerdedir
    yaz: (S, v) => { const kar = S.kariyer, a = kar.ayar || {}, acik = gelisimAcik(kar) && S.D;
      if (v === 'yrd' && acik && elleProg(S.D, kar)) { const p = programlariSakla(S.D, kar); yardimciAyarla(S.D, kar); ayar(kar, { antSakla: p }); }
      if (v === 'ben' && acik && (a.antSakla || a.hepsi?.prog)) { programlariGeri(S.D, kar, a.antSakla || a.hepsi.prog); ayar(kar, { antSakla: undefined }); if (kar.ayar.hepsi?.prog) kar.ayar.hepsi = { v: 2 }; }
      ayar(kar, { ant: v }); } },
  sozlesme: { ikon: '✍️', ad: ['Sözleşme yenileme', 'Contract renewals'], sec: { yrd: ['Sportif direktör görüşür ve imzalar.', 'The director of football negotiates and signs.'], sor: ['Anlaşmayı hazırlar, imza için sana sorar.', 'He agrees the terms and asks you to sign.'], ben: ['Sen görüşürsün. Yenilemediğin oyuncu yazın bedelsiz gider.', 'You negotiate. Anyone you do not renew leaves on a free in the summer.'] },
    al: S => ({ menajer: 'ben', sor: 'sor' })[S.kariyer.sd?.sozlesme] || 'yrd', yaz: (S, v) => sdYaz(S, { sozlesme: { yrd: 'sd', sor: 'sor', ben: 'menajer' }[v] }) },
  alim: { ikon: '🛒', ad: ['Oyuncu alımı', 'Signing players'], sec: { yrd: ['Sportif direktör ihtiyaca ve bütçeye göre alır.', 'The director of football signs players by need and budget.'], sor: ['Anlaşır, her alım için onayını ister.', 'He agrees terms and asks you to approve every signing.'], ben: ['Kendiliğinden oyuncu almaz; yalnız senin önerdiğini alır, kadro çok azalırsa tamamlar.', 'He signs nobody on his own: only players you recommend, or to fill a squad that is too small.'] },
    al: S => S.kariyer.sd?.alim || 'yrd', yaz: (S, v) => sdYaz(S, { alim: v }) },
  satis: { ikon: '📩', ad: ['Gelen teklifler', 'Incoming bids'], sec: { yrd: ['Sportif direktör cevaplar: önemli oyuncuyu ucuza vermez, sonucu sana yazar.', 'The director of football answers: key players do not go cheaply, and he reports back.'], sor: ['Her teklif sana gelir.', 'Every bid comes to you.'] },
    al: S => S.kariyer.sd?.satis || 'sor', yaz: (S, v) => sdYaz(S, { satis: v }) },
  kiralik: { ikon: '🔁', ad: ['Kiralıkların satın alma opsiyonu', 'Options to buy loan players'], sec: { yrd: ['Kadroda yeri olan ve bütçeye uyan oyuncuyu sportif direktör alır.', 'The director of football buys players who earn a place and fit the budget.'], sor: ['Sezon bitmeden sana sorulur.', 'You are asked before the season ends.'] },
    al: S => S.kariyer.sd?.opsiyon || 'sor', yaz: (S, v) => sdYaz(S, { opsiyon: v }) },
  oy: { ikon: '🗳️', ad: ['Federasyon oylaması', 'FA assembly votes'], sec: { yrd: ['Başkan kulübün çıkarına göre oy verir, sana yazar.', "The chairman votes in the club's interest and lets you know."], sor: ['Oyu sen belirlersin.', 'You decide the vote.'] },
    al: S => S.kariyer.ayar?.oy || 'sor', yaz: (S, v) => ayar(S.kariyer, { oy: v }) },
  ekip: { ikon: '👥', ad: ['Teknik ekip', 'Backroom staff'], sec: { yrd: ['Yönetim ve sportif direktör gerekirse değiştirir.', 'The board and the director of football make changes when needed.'], ben: ['Kimse kendiliğinden değişmez, arama ve seçim sende.', 'Nobody is replaced automatically; you search and choose.'] },
    al: S => S.kariyer.ayar?.ekip || 'yrd', yaz: (S, v) => ayar(S.kariyer, { ekip: v }) },
  hazirlik: { ikon: '🏕️', ad: ['Hazırlık maçları', 'Friendlies'], sec: { yrd: ['Programı yardımcın kurar, istersen değiştirirsin.', 'Your assistant sets the programme; you can still change it.'], ben: ['Program boş başlar, maçları sen eklersin.', 'The programme starts empty and you add the matches.'] },
    al: S => S.kariyer.ayar?.haz || 'yrd', yaz: (S, v) => { const H = S.kariyer.hazirlik; ayar(S.kariyer, { haz: v }); if (v === 'yrd' && H && !H.oto) hazOto(S); } },
};
const ET = { kond: ['Kondisyonerim', 'My fitness coach'], yrd: ['Yardımcım', 'My assistant'], sor: ['Bana sor', 'Ask me'], ben: ['Ben', 'Me'] };
export const etiket = (k, v) => T(...(ISLER[k].et?.[v] || ET[v]));

/* hazır tarzlar */
export const TARZLAR = {
  tam: { ikon: '🤖', ad: ['Tam otomatik', 'Fully automatic'], alt: ['İşler ekibinde. Sen takımın dizilişini kur, maçlara çık.', 'Your staff run everything. Set the formation and play the matches.'], is: { akis: 'yrd', kadro: 'yrd', mac: 'yrd', basin: 'yrd', antrenman: 'yrd', sozlesme: 'yrd', alim: 'yrd', satis: 'yrd', kiralik: 'yrd', oy: 'yrd', ekip: 'yrd', hazirlik: 'yrd' } },
  yari: { ikon: '🤝', ad: ['Yarı yarıya', 'Half and half'], alt: ['Günlük işler ekibinde. İlk 11 ve maç sende, transfer ve sözleşme sana sorulur.', 'Staff handle the day-to-day. The team and the match are yours; transfers and contracts need your approval.'], is: { akis: 'yrd', kadro: 'ben', mac: 'ben', basin: 'sor', antrenman: 'yrd', sozlesme: 'sor', alim: 'sor', satis: 'sor', kiralik: 'sor', oy: 'yrd', ekip: 'yrd', hazirlik: 'yrd' } },
  elle: { ikon: '✋', ad: ['Tam manuel', 'Fully manual'], alt: ['Her kararı sen verirsin. Unuttuğun iş oyunu kilitlemez.', 'Every decision is yours. Forgotten jobs never block the game.'], is: { akis: 'ben', kadro: 'ben', mac: 'ben', basin: 'ben', antrenman: 'ben', sozlesme: 'ben', alim: 'ben', satis: 'sor', kiralik: 'sor', oy: 'sor', ekip: 'ben', hazirlik: 'ben' } },
};
export const tarzAdi = k => k === 'ozel' ? T('Karma', 'Mixed') : T(...TARZLAR[k].ad);
export const tarzAcik = kar => !!kar && !kar.issiz && !kar.emekli;
export const isAl = (S, k) => { const v = ISLER[k].al(S); return ISLER[k].sec[v] ? v : Object.keys(ISLER[k].sec)[0]; };
export const hepsi = S => Object.fromEntries(Object.keys(ISLER).filter(k => !ISLER[k].ayri).map(k => [k, isAl(S, k)]));
export const tarzBul = S => { const h = hepsi(S); return Object.keys(TARZLAR).find(t => Object.entries(TARZLAR[t].is).every(([k, v]) => h[k] === v)) || 'ozel'; };
export function isYaz(S, k, v) { if (!ISLER[k]?.sec[v] || !S.kariyer) return false; ISLER[k].yaz(S, v); return true; }
/* hazır tarz seçilince kendi seçimlerin saklanır, geri dönülebilir */
export function tarzYaz(S, t) {
  if (!TARZLAR[t] || !S.kariyer) return false;
  const once = tarzBul(S) === 'ozel' ? hepsi(S) : null;
  for (const [k, v] of Object.entries(TARZLAR[t].is)) if (isAl(S, k) !== v) isYaz(S, k, v);
  if (once) ayar(S.kariyer, { tarzOnce: once });
  if (!S.kariyer.ayar?.mac) isYaz(S, 'mac', TARZLAR[t].is.mac);                          // maç seçimi cihazda da duruyor: kariyere açıkça yazılır
  return true;
}
export function tarzGeri(S) {
  const a = S.kariyer?.ayar; if (!a) return false;
  const e = a.hepsi, h = a.tarzOnce || (e && !e.v ? { akis: 'ben', basin: { ben: 'ben', oto: 'sor' }[e.basin] || 'yrd', kadro: e.kadro ? 'yrd' : 'ben', sozlesme: e.soz === 'menajer' ? 'ben' : 'yrd', ...(Object.keys(e.prog || {}).length ? { antrenman: 'ben' } : {}) } : null);
  if (!h) return false;
  const sira = ['antrenman', ...Object.keys(h).filter(k => k !== 'antrenman')];          // saklanan programlar 'akis' kapanmadan önce döner
  for (const k of sira) if (h[k]) isYaz(S, k, h[k]);
  ayar(S.kariyer, { tarzOnce: undefined }); return true;
}
export const geriVar = S => !!(S.kariyer?.ayar?.tarzOnce || (S.kariyer?.ayar?.hepsi && !S.kariyer.ayar.hepsi.v));
/* Maç ekranı seçimi cihazda tutar (cbm4.otoDeg). Kariyerler birbirinin seçimini bozmasın diye maç başında kariyerin seçimi oraya yazılır,
   maçta değiştirilirse maç sonunda kariyere döner. Bu sürümden önceki cihaz seçimi ayrıca saklanır: eski kariyer ondan başlar. */
const ESKI = 'cbm4.otoDegEski';
function cihazMac() { try { const e = localStorage.getItem(ESKI); return e == null ? otoDegTercihi() : e === '1'; } catch (e) { return otoDegTercihi(); } }
export function macBasiEsle(S) {
  if (!S.kariyer) return;
  try { if (localStorage.getItem(ESKI) == null) localStorage.setItem(ESKI, otoDegTercihi() ? '1' : '0'); } catch (e) { /* depolama yok */ }
  const v = ISLER.mac.al(S); ayar(S.kariyer, { mac: v }); otoDegTercihiYaz(v === 'yrd');
}
export function macSonuEsle(S) { if (S.kariyer?.ayar?.mac) ayar(S.kariyer, { mac: otoDegTercihi() ? 'yrd' : 'ben' }); }
