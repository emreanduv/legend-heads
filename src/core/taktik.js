/* Dizilişler, asistanın ilk 11 seçimi ve takım görevleri.
   Yer koordinatları göreli: rx kendi kalesinden uzaklık (0–105), ry 0 sağ kanat – 68 sol kanat. */
import { oynayamaz } from './kural.js';
import { MEVKI } from '../data/ozellikler.js';

export const DIZILIS = {
  '4-4-2': [['KL', 4, 34], ['SĞB', 17, 10], ['STP', 15, 26], ['STP', 15, 42], ['SLB', 17, 58], ['SĞO', 32, 12], ['MOS', 30, 29], ['MOS', 30, 39], ['SLO', 32, 56], ['SF', 45, 31], ['SF', 46, 39]],
  '4-4-2 Elmas': [['KL', 4, 34], ['SĞB', 17, 10], ['STP', 15, 26], ['STP', 15, 42], ['SLB', 17, 58], ['DOS', 26, 34], ['MOS', 32, 22], ['MOS', 32, 46], ['OOS', 39, 34], ['SF', 46, 30], ['SF', 46, 38]],
  '4-4-2 Savunma': [['KL', 4, 34], ['SĞB', 17, 10], ['STP', 15, 26], ['STP', 15, 42], ['SLB', 17, 58], ['SĞO', 31, 12], ['DOS', 27, 29], ['DOS', 27, 39], ['SLO', 31, 56], ['SF', 45, 31], ['SF', 46, 39]],
  '4-4-1-1': [['KL', 4, 34], ['SĞB', 17, 10], ['STP', 15, 26], ['STP', 15, 42], ['SLB', 17, 58], ['SĞO', 32, 12], ['MOS', 30, 29], ['MOS', 30, 39], ['SLO', 32, 56], ['OOS', 40, 34], ['SF', 47, 34]],
  '4-4-2 Dar': [['KL', 4, 34], ['SĞB', 17, 10], ['STP', 15, 26], ['STP', 15, 42], ['SLB', 17, 58], ['MOS', 31, 22], ['DOS', 27, 34], ['MOS', 31, 46], ['OOS', 38, 34], ['SF', 46, 30], ['SF', 46, 38]],
  '4-3-3': [['KL', 4, 34], ['SĞB', 17, 10], ['STP', 15, 26], ['STP', 15, 42], ['SLB', 17, 58], ['DOS', 27, 34], ['MOS', 33, 25], ['MOS', 33, 43], ['SĞK', 44, 11], ['SLK', 44, 57], ['SF', 47, 34]],
  '4-3-3 Hücum': [['KL', 4, 34], ['SĞB', 17, 10], ['STP', 15, 26], ['STP', 15, 42], ['SLB', 17, 58], ['MOS', 30, 25], ['MOS', 30, 43], ['OOS', 37, 34], ['SĞK', 44, 11], ['SLK', 44, 57], ['SF', 47, 34]],
  '4-3-3 Savunma': [['KL', 4, 34], ['SĞB', 17, 10], ['STP', 15, 26], ['STP', 15, 42], ['SLB', 17, 58], ['DOS', 27, 27], ['DOS', 27, 41], ['MOS', 32, 34], ['SĞK', 43, 11], ['SLK', 43, 57], ['SF', 47, 34]],
  '4-2-3-1': [['KL', 4, 34], ['SĞB', 17, 10], ['STP', 15, 26], ['STP', 15, 42], ['SLB', 17, 58], ['DOS', 27, 29], ['DOS', 27, 39], ['SĞK', 40, 11], ['OOS', 39, 34], ['SLK', 40, 57], ['SF', 47, 34]],
  '4-2-3-1 Geniş': [['KL', 4, 34], ['SĞB', 17, 10], ['STP', 15, 26], ['STP', 15, 42], ['SLB', 17, 58], ['DOS', 27, 29], ['MOS', 29, 39], ['SĞO', 36, 8], ['OOS', 39, 34], ['SLO', 36, 60], ['SF', 47, 34]],
  '4-1-4-1': [['KL', 4, 34], ['SĞB', 17, 10], ['STP', 15, 26], ['STP', 15, 42], ['SLB', 17, 58], ['DOS', 25, 34], ['SĞO', 34, 11], ['MOS', 34, 28], ['MOS', 34, 40], ['SLO', 34, 57], ['SF', 46, 34]],
  '4-5-1': [['KL', 4, 34], ['SĞB', 17, 10], ['STP', 15, 26], ['STP', 15, 42], ['SLB', 17, 58], ['SĞO', 32, 11], ['MOS', 31, 24], ['DOS', 28, 34], ['MOS', 31, 44], ['SLO', 32, 57], ['SF', 46, 34]],
  '4-3-2-1': [['KL', 4, 34], ['SĞB', 17, 10], ['STP', 15, 26], ['STP', 15, 42], ['SLB', 17, 58], ['DOS', 27, 34], ['MOS', 31, 23], ['MOS', 31, 45], ['OOS', 39, 26], ['OOS', 39, 42], ['SF', 47, 34]],
  '4-3-1-2': [['KL', 4, 34], ['SĞB', 17, 10], ['STP', 15, 26], ['STP', 15, 42], ['SLB', 17, 58], ['DOS', 27, 34], ['MOS', 31, 23], ['MOS', 31, 45], ['OOS', 38, 34], ['SF', 46, 29], ['SF', 46, 39]],
  '4-2-2-2': [['KL', 4, 34], ['SĞB', 17, 10], ['STP', 15, 26], ['STP', 15, 42], ['SLB', 17, 58], ['DOS', 27, 28], ['DOS', 27, 40], ['OOS', 37, 15], ['OOS', 37, 53], ['SF', 46, 29], ['SF', 46, 39]],
  '4-1-3-2': [['KL', 4, 34], ['SĞB', 17, 10], ['STP', 15, 26], ['STP', 15, 42], ['SLB', 17, 58], ['DOS', 26, 34], ['SĞO', 33, 12], ['MOS', 32, 34], ['SLO', 33, 56], ['SF', 46, 29], ['SF', 46, 39]],
  '4-2-4': [['KL', 4, 34], ['SĞB', 17, 10], ['STP', 15, 26], ['STP', 15, 42], ['SLB', 17, 58], ['MOS', 29, 28], ['MOS', 29, 40], ['SĞK', 43, 10], ['SF', 46, 28], ['SF', 46, 40], ['SLK', 43, 58]],
  '3-5-2': [['KL', 4, 34], ['STP', 15, 22], ['STP', 14, 34], ['STP', 15, 46], ['SĞO', 31, 7], ['DOS', 27, 34], ['MOS', 33, 26], ['MOS', 33, 42], ['SLO', 31, 61], ['SF', 45, 30], ['SF', 46, 38]],
  '3-4-3': [['KL', 4, 34], ['STP', 15, 22], ['STP', 14, 34], ['STP', 15, 46], ['SĞO', 32, 8], ['MOS', 30, 28], ['MOS', 30, 40], ['SLO', 32, 60], ['SĞK', 44, 14], ['SF', 47, 34], ['SLK', 44, 54]],
  '3-4-3 Elmas': [['KL', 4, 34], ['STP', 15, 22], ['STP', 14, 34], ['STP', 15, 46], ['DOS', 26, 34], ['SĞO', 32, 10], ['SLO', 32, 58], ['OOS', 38, 34], ['SĞK', 44, 14], ['SF', 47, 34], ['SLK', 44, 54]],
  '3-4-1-2': [['KL', 4, 34], ['STP', 15, 22], ['STP', 14, 34], ['STP', 15, 46], ['SĞO', 31, 8], ['MOS', 29, 28], ['MOS', 29, 40], ['SLO', 31, 60], ['OOS', 39, 34], ['SF', 46, 29], ['SF', 46, 39]],
  '3-4-2-1': [['KL', 4, 34], ['STP', 15, 22], ['STP', 14, 34], ['STP', 15, 46], ['SĞO', 31, 8], ['MOS', 29, 28], ['MOS', 29, 40], ['SLO', 31, 60], ['OOS', 39, 24], ['OOS', 39, 44], ['SF', 47, 34]],
  '3-5-1-1': [['KL', 4, 34], ['STP', 15, 22], ['STP', 14, 34], ['STP', 15, 46], ['SĞO', 31, 7], ['DOS', 27, 34], ['MOS', 32, 25], ['MOS', 32, 43], ['SLO', 31, 61], ['OOS', 40, 34], ['SF', 47, 34]],
  '3-1-4-2': [['KL', 4, 34], ['STP', 15, 22], ['STP', 14, 34], ['STP', 15, 46], ['DOS', 25, 34], ['SĞO', 32, 8], ['MOS', 32, 27], ['MOS', 32, 41], ['SLO', 32, 60], ['SF', 46, 29], ['SF', 46, 39]],
  '3-6-1': [['KL', 4, 34], ['STP', 15, 22], ['STP', 14, 34], ['STP', 15, 46], ['SĞO', 31, 7], ['DOS', 27, 27], ['DOS', 27, 41], ['SLO', 31, 61], ['OOS', 37, 24], ['OOS', 37, 44], ['SF', 47, 34]],
  '3-3-4': [['KL', 4, 34], ['STP', 15, 22], ['STP', 14, 34], ['STP', 15, 46], ['DOS', 27, 34], ['MOS', 31, 22], ['MOS', 31, 46], ['SĞK', 43, 10], ['SF', 46, 28], ['SF', 46, 40], ['SLK', 43, 58]],
  '5-3-2': [['KL', 4, 34], ['SĞB', 20, 7], ['STP', 14, 22], ['STP', 13, 34], ['STP', 14, 46], ['SLB', 20, 61], ['MOS', 30, 25], ['DOS', 28, 34], ['MOS', 30, 43], ['SF', 44, 30], ['SF', 45, 38]],
  '5-4-1': [['KL', 4, 34], ['SĞB', 20, 7], ['STP', 14, 22], ['STP', 13, 34], ['STP', 14, 46], ['SLB', 20, 61], ['SĞO', 31, 12], ['MOS', 29, 28], ['MOS', 29, 40], ['SLO', 31, 56], ['SF', 45, 34]],
  '5-4-1 Elmas': [['KL', 4, 34], ['SĞB', 20, 7], ['STP', 14, 22], ['STP', 13, 34], ['STP', 14, 46], ['SLB', 20, 61], ['DOS', 26, 34], ['SĞO', 31, 14], ['SLO', 31, 54], ['OOS', 37, 34], ['SF', 46, 34]],
  '5-2-3': [['KL', 4, 34], ['SĞB', 20, 7], ['STP', 14, 22], ['STP', 13, 34], ['STP', 14, 46], ['SLB', 20, 61], ['MOS', 30, 28], ['MOS', 30, 40], ['SĞK', 43, 14], ['SF', 46, 34], ['SLK', 43, 54]],
  '5-2-1-2': [['KL', 4, 34], ['SĞB', 20, 7], ['STP', 14, 22], ['STP', 13, 34], ['STP', 14, 46], ['SLB', 20, 61], ['DOS', 27, 28], ['DOS', 27, 40], ['OOS', 37, 34], ['SF', 46, 29], ['SF', 46, 39]],
  '5-3-1-1': [['KL', 4, 34], ['SĞB', 20, 7], ['STP', 14, 22], ['STP', 13, 34], ['STP', 14, 46], ['SLB', 20, 61], ['MOS', 30, 24], ['DOS', 27, 34], ['MOS', 30, 44], ['OOS', 39, 34], ['SF', 47, 34]],
  '5-2-2-1': [['KL', 4, 34], ['SĞB', 20, 7], ['STP', 14, 22], ['STP', 13, 34], ['STP', 14, 46], ['SLB', 20, 61], ['DOS', 27, 28], ['DOS', 27, 40], ['OOS', 38, 21], ['OOS', 38, 47], ['SF', 47, 34]],
  '5-3-2 Kanat': [['KL', 4, 34], ['SĞB', 23, 6], ['STP', 14, 22], ['STP', 13, 34], ['STP', 14, 46], ['SLB', 23, 62], ['MOS', 31, 26], ['DOS', 27, 34], ['MOS', 31, 42], ['SF', 45, 30], ['SF', 46, 38]],
};
export const DIZILIS_SIRA = Object.keys(DIZILIS);
/* ekranda üç grup: üçlü, dörtlü, beşli savunma */
export const DIZILIS_GRUP = [['3', 'Üçlü savunma'], ['4', 'Dörtlü savunma'], ['5', 'Beşli savunma']].map(([g, ad]) => [ad, Object.keys(DIZILIS).filter(k => k[0] === g)]);
/* yapay zekâ kulüplerin diziliş seçiminde gerçek futboldaki yaygınlık payı (kadroya en uygun olan kazanır; eşitlikte yaygın olan) */
const YAYGIN = { '4-2-3-1': 1.035, '4-3-3': 1.035, '4-4-2': 1.03, '4-1-4-1': 1.02, '3-5-2': 1.015, '3-4-3': 1.015, '5-3-2': 1.01, '4-3-3 Hücum': 1.01, '3-4-2-1': 1.01, '4-4-1-1': 1.01, '5-4-1': 1.0, '4-2-3-1 Geniş': 1.0,
  '4-2-4': 0.95, '3-3-4': 0.95, '4-2-2-2': 0.96, '3-6-1': 0.96, '5-2-2-1': 0.96, '4-4-2 Dar': 0.96, '5-3-2 Kanat': 0.97, '4-3-2-1': 0.97, '4-4-2 Elmas': 0.975, '5-3-1-1': 0.97 };
export const yayginlik = dz => YAYGIN[dz] ?? 0.985;
export const arkaSayisi = dz => (DIZILIS[dz] || []).filter(y => ['SĞB', 'SLB', 'STP'].includes(y[0])).length;


export const ZIHNIYET = [['savunma', '🛡️ Savunma'], ['dengeli', '⚖️ Dengeli'], ['hucum', '⚔️ Hücum']];
export const PRES = [['dusuk', 'Düşük'], ['orta', 'Orta'], ['yuksek', 'Yüksek']];
/* takım talimatları: -1 / 0 / +1 (T.oyun). [anahtar, ad TR, ad EN, seçenekler TR, seçenekler EN, açıklamalar TR, açıklamalar EN]. Etkileri motorda ölçülmüştür (test/oyun-talimat) */
export const OYUN = [
  ['tempo', '⏱️ Tempo', '⏱️ Tempo', ['Sakin', 'Normal', 'Yüksek'], ['Slow', 'Normal', 'Fast'],
    ['Top sabırla dolaşır, takım az yorulur.', 'Oyunun akışına göre.', 'Top çabuk gider; paslar aceleye gelir, takım yorulur.'], ['Patient passing that saves legs.', 'As the game flows.', 'The ball moves quickly; passes get rushed and legs tire.']],
  ['genis', '↔️ Genişlik', '↔️ Width', ['Dar', 'Normal', 'Geniş'], ['Narrow', 'Normal', 'Wide'],
    ['Oyuncular ortada toplanır, paslar kısalır.', 'Dizilişin kendi genişliği.', 'Kanatlar çizgiye basar, rakip savunma açılır.'], ['Players crowd the middle and passes get shorter.', 'The natural width of the formation.', 'Wide men hug the line and stretch the defence.']],
  ['hat', '🧱 Savunma hattı', '🧱 Defensive line', ['Derin', 'Normal', 'Önde'], ['Deep', 'Normal', 'High'],
    ['Arkada boşluk kalmaz ama rakip sana yaklaşır.', 'Topa göre ilerler, geriler.', 'Rakibi kalenden uzak tutar, arkada koşu yolu bırakır.'], ['No space behind, but they get closer to you.', 'Moves up and down with the ball.', 'Keeps them away from goal but leaves room to run into.']],
  ['pas', '🦶 Pas tarzı', '🦶 Passing', ['Kısa', 'Karışık', 'Doğrudan'], ['Short', 'Mixed', 'Direct'],
    ['Yakındaki arkadaşa güvenli pas.', 'Duruma göre.', 'Top hemen ileri gider; daha çok kayıp, daha hızlı hücum.'], ['Safe passes to the nearest man.', 'Depends on the situation.', 'The ball goes forward at once: more losses, faster attacks.']],
];
/* Otomatik: T.oyun yoksa yardımcı antrenör rakibe göre seçer (fark = rakibin gücü − bizimki). Güçlü rakibe karşı topu çabuk ileri oynar ve
   takımı dinlendirir; zayıf rakibe karşı topu tutar, sahayı açar. */
export const oyunOner = (fark = 0) => fark >= 6 ? { pas: 1, tempo: -1 } : fark <= -6 ? { pas: -1, genis: 1 } : {};
export const oyunAl = (T, fark = 0) => T?.oyun || oyunOner(fark);
/* k 'oto' ise Otomatik'e döner; taban: Otomatik'ten elle ayara geçerken başlanacak seçimler */
export const oyunAyarla = (T, k, v, taban = {}) => { if (k === 'oto') return { ...T, oyun: null }; const o = { ...(T.oyun || taban) }; if (v) o[k] = v; else delete o[k]; return { ...T, oyun: o }; };
/* rakibe özel talimat (T.ozel[rakip oyuncu id]): yakın markaj, üstüne bas, sert gir */
export const OZEL = [['mark', '👤', 'Yakın markaj', 'Tight marking'], ['bas', '🏃', 'Üstüne bas', 'Close down'], ['sert', '🦵', 'Sert gir', 'Hard tackling']];
export const ozelAyarla = (T, id, k) => { const z = { ...(T.ozel || {}) }, o = { ...(z[id] || {}) }; if (o[k]) delete o[k]; else o[k] = 1; if (Object.keys(o).length) z[id] = o; else delete z[id]; return { ...T, ozel: z }; };

/* bireysel talimatlar (FM'deki gibi): her oyuncuya -1 / 0 / +1. Motor bunları kararlarında ve yerleşiminde kullanır.
   kaleciye yalnız "pas" anlamlıdır (kısa oyna / uzun vur). */
export const TALIMAT = [
  ['sut', '🎯 Şut', ['Daha az şut', 'Normal', 'Daha çok şut']],
  ['calim', '🌀 Top sürme', ['Az çalım', 'Normal', 'Daha çok çalım']],
  ['pas', '🦶 Pas', ['Güvenli pas', 'Normal', 'Riskli pas']],
  ['ileri', '↕️ Hücum katkısı', ['Geride kal', 'Normal', 'İleri çık']],
];
/* oyuncu rolleri (FM'deki gibi): mevkiye göre hazır talimat kalıpları. Bireysel talimat verilmişse o önce gelir.
   ic: kanat oyuncusu hücumda içeri kat eder. */
export const ROL = {
  KL: [['kaleci', 'Kaleci', 'Dengeli oynar.', {}], ['kurucu', 'Oyun kurucu kaleci', 'Kısa pasla oyunu geriden kurar.', { pas: -1 }], ['uzun', 'Klasik kaleci', 'Topu uzun vurur, risk almaz.', { pas: 1 }]],
  bek: [['bek', 'Bek', 'Hem savunur hem destek verir.', {}], ['bindiren', 'Bindiren bek', 'Kanattan sürekli hücuma çıkar.', { ileri: 1 }], ['savunan', 'Savunan bek', 'Geride kalır, güvenli oynar.', { ileri: -1, pas: -1 }]],
  STP: [['stoper', 'Stoper', 'Dengeli savunur.', {}], ['kurucu', 'Oyun kurucu stoper', 'Geriden ileri pas arar.', { pas: 1 }], ['kesici', 'Kesici stoper', 'Basit ve güvenli oynar.', { pas: -1, calim: -1 }]],
  DOS: [['onlibero', 'Ön libero', 'Savunmanın önünde kalır.', { ileri: -1, pas: -1 }], ['derin', 'Derin oyun kurucu', 'Geriden oyunu yönlendirir.', { ileri: -1, pas: 1 }], ['topkapan', 'Top kapan', 'Her yere koşar, top kazanır.', { ileri: 1 }], ['b2b', 'Box-to-box', 'İki ceza sahası arasında koşar.', { ileri: 1, sut: 1, b2b: 1 }]],
  MOS: [['ortasaha', 'Orta saha', 'Dengeli oynar.', {}], ['b2b', 'Box-to-box', 'İki ceza sahası arasında koşar.', { ileri: 1, sut: 1, b2b: 1 }], ['kurucu', 'Oyun kurucu', 'Ara pası ve uzun pası sever.', { pas: 1 }]],
  OOS: [['onnumara', 'On numara', 'Pas ve şut dengesi.', {}], ['golge', 'Gölge forvet', 'Ceza sahasına girer, şut arar.', { ileri: 1, sut: 1 }], ['kurucu', 'Serbest oyun kurucu', 'Top sürer, son pası arar.', { pas: 1, calim: 1 }], ['b2b', 'Box-to-box', 'İki ceza sahası arasında koşar.', { ileri: 1, sut: 1, b2b: 1 }], ['uc', 'İleri uç', 'Önde bekler, üçüncü forvet gibi oynar; beke yardım etmez.', { calim: 1, uc: 1 }]],
  kanat: [['kanat', 'Kanat', 'Çizgiye iner, orta açar.', { calim: 1 }], ['ic', 'İçe kat eden kanat', 'İçeri girip şut çeker.', { sut: 1, calim: 1, ic: 1 }], ['savunan', 'Savunan kanat', 'Beke yardım eder.', { ileri: -1, pas: -1 }], ['uc', 'İleri uç', 'Önde bekler, üçüncü forvet gibi oynar; beke yardım etmez.', { calim: 1, uc: 1 }]],
  SF: [['santrfor', 'Santrfor', 'Dengeli forvet.', {}], ['avci', 'Gol avcısı', 'Ofsayt çizgisinde bekler, her fırsatta şut.', { sut: 1, ileri: 1, pas: -1 }], ['hedef', 'Hedef forvet', 'Topu saklar, takımı oyuna sokar.', { calim: -1, pas: -1 }], ['sahte9', 'Sahte 9', 'Geriye gelip oyun kurar.', { ileri: -1, pas: 1 }], ['uc', 'İleri uç', 'Önde bekler, üçüncü forvet gibi oynar; beke yardım etmez.', { calim: 1, uc: 1 }]],
};
export const rolGrubu = m => m === 'KL' ? 'KL' : (m === 'SĞB' || m === 'SLB') ? 'bek' : m === 'STP' ? 'STP' : m === 'DOS' ? 'DOS' : m === 'MOS' ? 'MOS' : m === 'OOS' ? 'OOS' : m === 'SF' ? 'SF' : 'kanat';
export const rolBul = (m, k) => (ROL[rolGrubu(m)] || []).find(r => r[0] === k) || null;
/* 4.34 ölçümü, 4-3-3, aynı tohumla eşli maçlar (± standart hata, maç başına): kanatlar ve santrfor ileri uç +0,24 ±0,05 gol, +0,08 ±0,05 yenen, +0,11 ±0,06 puan (960);
   üç iki yönlü orta saha: şutları 1,5 → 3,3, yenen gol beklentisi +0,14 ±0,04, puan +0,02 ±0,07 (640); ikisi birlikte açık maç: +0,21 gol, +0,30 yenen, −0,06 ±0,06 puan (960) */
/* özelliklere göre en uygun rol (yapay zekâ kulüpleri ve asistan için) */
export function rolOner(o) {
  const z = o.oz || {}, g = rolGrubu(o.mevki), p = (...k) => k.reduce((t, x) => t + (z[x] || 10), 0) / k.length;
  const sk = {
    KL: { kurucu: p('ayk', 'pas') - 2, uzun: 10.5 - (z.ayk || 10) * 0.05 },
    bek: { bindiren: p('hiz', 'day', 'ort') - 2.4, savunan: p('mrk', 'kap', 'poz') - 1.5 },
    STP: { kurucu: p('pas', 'viz', 'sgk') - 0.5, kesici: 12 - p('pas', 'tek') * 0.3 },
    DOS: { onlibero: p('poz', 'mrk', 'kap') - 1, derin: p('pas', 'viz', 'krr'), topkapan: p('kap', 'day', 'cls') - 0.5 },
    MOS: { b2b: p('day', 'cls', 'tsz') - 0.5, kurucu: p('pas', 'viz', 'tek') - 0.5 },
    OOS: { golge: p('bit', 'tsz', 'uzs') - 0.5, kurucu: p('pas', 'viz', 'srm') - 0.5 },
    kanat: { kanat: p('ort', 'hiz', 'srm') - 0.5, ic: p('bit', 'uzs', 'srm') + 0.2, savunan: p('cls', 'kap', 'mrk') - 1.5 },
    SF: { avci: p('bit', 'tsz', 'hzl') - 1.8, hedef: p('kaf', 'guc', 'zip') - 0.2, sahte9: p('pas', 'viz', 'tek') - 1 },
  }[g] || {};
  const taban = p('krr', 'tko') - 0.6;                                      // varsayılan rolün eşiği
  let en = null, eb = taban; for (const [k, v] of Object.entries(sk)) if (v > eb) { eb = v; en = k; }
  return en && en !== ROL[g][0][0] ? en : null;
}
export function rolleriSec(O) { const r = {}; for (const o of O) { if (!o) continue; const k = rolOner(o); if (k) r[o.id] = k; } return r; }
/* '' = menajer bilerek varsayılan rolü seçti; kaydın hiç olmaması = bu oyuncuya rol verilmedi (yerin rolünü alabilir) */
export function rolAyarla(T, id, k) { return { ...T, rol: { ...(T.rol || {}), [id]: k || '' } }; }
export const talimatSay = (T, id) => Object.values(T?.talimat?.[id] || {}).filter(Boolean).length;
export function talimatAyarla(T, id, k, v) {
  const t = { ...(T.talimat || {}) }, o = { ...(t[id] || {}) };
  if (v) o[k] = v; else delete o[k];
  if (Object.keys(o).length) t[id] = o; else delete t[id];
  return { ...T, talimat: t };
}

/* yer uyumu: aynı mevki tam, yakın mevki iyi, aynı bölge orta */
const YAKIN_YER = {
  MOS: ['DOS', 'OOS'], DOS: ['MOS', 'STP'], OOS: ['MOS', 'SF', 'SĞK', 'SLK'], SĞO: ['SĞK', 'SĞB'], SLO: ['SLK', 'SLB'],
  SĞK: ['SĞO', 'SF', 'OOS'], SLK: ['SLO', 'SF', 'OOS'], SF: ['OOS', 'SĞK', 'SLK'], SĞB: ['SĞO', 'STP'], SLB: ['SLO', 'STP'], STP: ['DOS', 'SĞB', 'SLB'],
};
export function uyum(o, yer) {                               // 0–1
  if (o.mevki === yer) return 1;
  if (o.ikinci?.includes(yer)) return 0.92;
  const yi = (YAKIN_YER[yer] || []).indexOf(o.mevki);
  if (yi >= 0) return yi === 0 ? 0.87 : 0.82;                // en yakın mevki (ör. MOS → DOS) bir tık önde
  if (yer === 'KL' || o.mevki === 'KL') return 0.05;
  return MEVKI[o.mevki].grup === MEVKI[yer].grup ? 0.7 : 0.45;
}
export const etkinlik = (o, yer) => Math.round(o.ca * uyum(o, yer) * (0.7 + 0.3 * (o.kondisyon ?? 100) / 100));

/* asistan: diziliş için en iyi 11 (zor yerlerden başlayarak), sonra 9 yedek (önce kaleci) */
/* maç günü seçimi: son maç notları (form), kondisyon ve moral. Yorgun ya da formsuz oyuncu yerini formdaki yedeğe bırakır. */
const clamp01 = x => Math.max(0.35, Math.min(1.2, x));
export const formOrt = o => { const f = (o.form || []).slice(-4); return f.length ? f.reduce((a, b) => a + b, 0) / f.length : null; };
export function gunlukCarpan(o) {
  const k = o.kondisyon ?? 100, f = formOrt(o);
  const kc = k >= 92 ? 1 : k >= 86 ? 0.95 : k >= 80 ? 0.86 : k >= 72 ? 0.74 : 0.55;        // yorgun oyuncu dinlendirilir (sakatlık riski)
  const fc = f == null ? 1 : 1 + Math.max(-0.14, Math.min(0.1, (f - 6.8) * 0.1));
  const mc = 1 + Math.max(-0.03, Math.min(0.03, ((o.moral ?? 13) - 13) * 0.006));
  return kc * fc * mc;
}
export function asistanKur(oyuncular, dizilis = '4-4-2', musait = o => !o.sakat && !oynayamaz(o) && !(o.ceza > 0) && !o.milliTurnuva, sec = {}) {
  const D = DIZILIS[dizilis], havuz = oyuncular.filter(musait), secilen = new Set(), ilk11 = Array(11).fill(null);
  const yw = clamp01((sec.yardimci ?? 12) / 14);           // yardımcı antrenörün kalitesi: zayıf yardımcı form ve yorgunluğu yarım tartar
  const gc = sec.gunluk ? o => 1 + (gunlukCarpan(o) - 1) * yw : () => 1;
  const sira = D.map((d, i) => [i, havuz.filter(o => uyum(o, d[0]) >= 0.82).length]).sort((a, b) => a[1] - b[1]).map(x => x[0]);
  for (const i of sira) {
    let en = null, es = -1;
    for (const o of havuz) { if (secilen.has(o.id)) continue; const u = uyum(o, D[i][0]); const s = etkinlik(o, D[i][0]) * u * gc(o); if (s > es) { es = s; en = o; } }   // asistan doğal mevkiyi kollar
    if (en) { secilen.add(en.id); ilk11[i] = en.id; }
  }
  /* iyileştirme: iki yerin oyuncularını takas et ya da dışarıdakini al; toplam uyum artıyorsa uygula
     (açgözlü seçim bir stoperi sol beke koyup gerçek sol beki dışarıda bırakmasın) */
  const byId = Object.fromEntries(havuz.map(o => [o.id, o]));
  const puan = (o, i) => o ? etkinlik(o, D[i][0]) * uyum(o, D[i][0]) * gc(o) : 0;   // etkinlik mevki cezasını zaten taşır; bir kez daha uyum: doğal mevki yeğlenir ama 113'lük orta saha 84'lük ön liberonun gerisinde kalmaz
  for (let tur = 0, degisti = true; degisti && tur < 8; tur++) {
    degisti = false;
    for (let i = 0; i < 11; i++) for (let j = i + 1; j < 11; j++) {
      const a = byId[ilk11[i]], b = byId[ilk11[j]];
      if (puan(b, i) + puan(a, j) > puan(a, i) + puan(b, j) + 0.5) { [ilk11[i], ilk11[j]] = [ilk11[j], ilk11[i]]; degisti = true; }
    }
    for (let i = 0; i < 11; i++) for (const o of havuz) {
      if (secilen.has(o.id)) continue;
      if (puan(o, i) > puan(byId[ilk11[i]], i) + 0.5) { if (ilk11[i]) secilen.delete(ilk11[i]); secilen.add(o.id); ilk11[i] = o.id; degisti = true; }
    }
  }
  const kalan = havuz.filter(o => !secilen.has(o.id));
  const yedek = [];
  const yg = o => o.ca * gc(o);
  const kl = kalan.filter(o => o.mevki === 'KL').sort((a, b) => yg(b) - yg(a))[0]; if (kl) yedek.push(kl.id);
  for (const g of ['D', 'O', 'F', 'D', 'O', 'F', 'O', 'D']) {
    const o = kalan.filter(x => !yedek.includes(x.id) && x.mevki !== 'KL' && MEVKI[x.mevki].grup === g).sort((a, b) => yg(b) - yg(a))[0];
    if (o) yedek.push(o.id);
  }
  for (const o of kalan.filter(x => !yedek.includes(x.id) && x.mevki !== 'KL').sort((a, b) => b.ca - a.ca)) { if (yedek.length >= 9) break; yedek.push(o.id); }
  return { dizilis, ilk11, yedek: yedek.slice(0, 9) };
}

/* görevler: kaptan liderlik, penaltı bitiricilik+soğukkanlılık, korner/serbest vuruş orta+duran top */
export function gorevSec(ilk11Oyuncular) {
  const en = f => ilk11Oyuncular.filter(Boolean).sort((a, b) => f(b) - f(a))[0]?.id ?? null;
  return {
    kaptan: en(o => o.oz.lid * 2 + o.yas * 0.3 + o.ca * 0.02),
    penalti: en(o => o.mevki === 'KL' ? -99 : o.oz.bit + o.oz.sgk + o.oz.dur * 0.5),
    korner: en(o => o.mevki === 'KL' ? -99 : o.oz.ort + o.oz.dur - (['STP', 'SĞB', 'SLB'].includes(o.mevki) ? 6 : 0)),   // korneri önce orta saha ya da kanat kullanır; savunmacı ancak belirgin iyiyse
    serbest: en(o => o.mevki === 'KL' ? -99 : o.oz.dur * 1.5 + o.oz.uzs + o.oz.tek * 0.5),
  };
}

/* menajerin elle verdiği görev (kaptan, penaltı, korner, serbest) sahada oldukça onundur; yardımcı yalnız kendi seçtiklerini yeniler */
export const gorevKoru = (T, ilk11, g) => { const y = { ...g }; for (const k of Object.keys(T.gorevElle || {})) if (k in y && ilk11.includes(T[k])) y[k] = T[k]; return y; };
/* eski kayıtta kornerciyi kimin seçtiği yazmıyor: hiçbir şey değişmez, yardımcı bir kez öneri yazar. Dönen: önerilen oyuncu ya da null */
export function kornerciOneri(D, T) {
  if (!T?.ilk11 || T.gorevElle?.korner) return null;
  const O = T.ilk11.map(id => D.oyuncular[id]).filter(Boolean), s = O.find(o => o.id === T.korner), y = D.oyuncular[gorevSec(O).korner];
  return s && y && s !== y && ['STP', 'SĞB', 'SLB'].includes(s.mevki) ? y : null;
}

/* menajerin verdiği rol yerle birlikte de hatırlanır (yerRol): aynı dizilişte kadro değişince yeni gelen, kendi rolü yoksa ve o rolü
   oynayabiliyorsa yerin rolünü alır. Araya o rolü oynayamayan biri girse de yerin rolü kaybolmaz; eskiler kendi rolünü saklar */
/* k: yazıldığında o rolü kendi kaydında taşıyan oyuncu. Kaydı sonradan silinmişse rolü eski bir sürüm kaldırmıştır, yer de unutur */
const yerRolAl = T => T.yerRol?.dz === T.dizilis ? T.yerRol.r.map((x, i) => { const k = T.yerRol.k?.[i]; return k && T.rol?.[k] == null ? null : x; }) : [];
const yerRolYaz = (T, rol, ilk11, r) => ({ dz: T.dizilis, r, k: ilk11.map((id, i) => id && r[i] && rol[id] === r[i] ? id : null) });
export function rolDevret(D, T, sonra) {
  const rol = { ...(T.rol || {}) }, y = yerRolAl(T), r = T.ilk11.map((id, i) => y[i] || rol[id] || null);
  sonra.forEach((id, i) => { if (id && rol[id] == null && r[i] && rolBul(D.oyuncular[id]?.mevki, r[i])) rol[id] = r[i]; });
  return { rol, yerRol: yerRolYaz(T, rol, sonra, r) };
}
/* menajer taktiğe dokundu: yerlerin rolü artık orada duran oyuncularınki; varsayılana dönülen yer boşalır.
   once: dokunmadan önceki ilk 11. Sahada zaten rolsüz oynayan biri yer değiştirince yeni yerinin rolünü almaz; kulübeden giren alır */
export const yerRolYenile = (T, once = []) => { const y = yerRolAl(T), r = T.ilk11.map((id, i) => (T.rol?.[id] ?? (once.includes(id) && once[i] !== id ? null : y[i])) || null); return { ...T, yerRol: yerRolYaz(T, T.rol || {}, T.ilk11, r) }; };
/* kayıtlı taktiği kadroya göre doğrula: ayrılan/sakat oyuncu varsa asistan boşluğu doldurur */
export function taktikHazirla(D, kid, eski) {
  const O = D.kulupler[kid].oyuncular.map(id => D.oyuncular[id]);
  const dz = DIZILIS[eski?.dizilis] ? eski.dizilis : '4-4-2';
  const var_ = new Set(O.filter(o => !o.sakat && !oynayamaz(o) && !(o.ceza > 0) && !o.milliTurnuva).map(o => o.id));
  if (!eski || eski.ilk11?.length !== 11) {
    const t = asistanKur(O, dz);
    return { ...t, ...gorevSec(t.ilk11.map(id => D.oyuncular[id])), rol: rolleriSec(t.ilk11.map(id => D.oyuncular[id])), zihniyet: 'dengeli', pres: 'orta' };
  }
  const ilk11 = eski.ilk11.map(id => var_.has(id) ? id : null);
  const kullan = new Set(ilk11.filter(Boolean));
  const yedek = (eski.yedek || []).filter(id => var_.has(id) && !kullan.has(id));
  ilk11.forEach((id, i) => {
    if (id) return;
    const yer = DIZILIS[dz][i][0];
    const aday = O.filter(o => var_.has(o.id) && !kullan.has(o.id)).sort((a, b) => etkinlik(b, yer) - etkinlik(a, yer))[0];
    if (aday) { ilk11[i] = aday.id; kullan.add(aday.id); const yi = yedek.indexOf(aday.id); if (yi >= 0) yedek.splice(yi, 1); }
  });
  for (const o of O.filter(o => var_.has(o.id) && !kullan.has(o.id) && !yedek.includes(o.id)).sort((a, b) => b.ca - a.ca)) { if (yedek.length >= 9) break; yedek.push(o.id); }
  const t = { ...eski, dizilis: dz, ilk11, yedek: yedek.slice(0, 9) };
  const g = gorevSec(ilk11.map(id => D.oyuncular[id]));
  for (const k of ['kaptan', 'penalti', 'korner', 'serbest']) if (!ilk11.includes(t[k])) t[k] = g[k];
  if (t.duran) for (const k of ['korner', 'serbest']) if (t.duran[k]?.hedef && !ilk11.includes(t.duran[k].hedef)) t.duran = { ...t.duran, [k]: { ...t.duran[k], hedef: null } };   // G130: hedef oyuncu ilk 11'de değilse otomatik
  t.zihniyet ??= 'dengeli'; t.pres ??= 'orta';
  if (t.rol) Object.assign(t, rolDevret(D, { ...eski, dizilis: dz }, ilk11)); else t.rol = rolleriSec(ilk11.map(id => D.oyuncular[id]));   // eski kayıtlar: asistanın önerdiği roller
  return t;
}

/* yapay zekâ rakip: dizilişi kadrosuna göre seçer */
export function rakipTaktik(D, kid, musait) {
  const O = D.kulupler[kid].oyuncular.map(id => D.oyuncular[id]);
  let en = null, es = -1;
  for (const dz of DIZILIS_SIRA) {
    const t = asistanKur(O, dz, musait);
    const s = t.ilk11.reduce((a, id, i) => a + (id ? etkinlik(D.oyuncular[id], DIZILIS[dz][i][0]) : 0), 0) * yayginlik(dz);
    if (s > es) { es = s; en = t; }
  }
  return { ...en, ...gorevSec(en.ilk11.map(id => D.oyuncular[id])), rol: rolleriSec(en.ilk11.map(id => D.oyuncular[id])), zihniyet: 'dengeli', pres: 'orta' };
}
