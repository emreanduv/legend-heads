/* 📊 Aylık kulüp raporu: her ayın başında kulübün bütün birimlerinden tek mail. Kim ne yaptı, ne planlıyor, senden ne bekliyor.
   Birimler birbirine bağlı: sağlık ekibi uzun sakatlığı SD'ye bildirir (SD o mevkiyi ihtiyaç listesine alır),
   altyapı B listesine girecek gençleri gösterir, yönetimin bütçe kararları SD'nin bütçesinde görünür.
   Ayrıca günlük: ilk takımdan bir oyuncu 6 haftadan uzun sakatlanırsa sağlık ekibi ve SD hemen yazar. */
import { T, paraYazi } from './metin.js';
import { kuralDurumu, bUygun, listeDegeri } from './kural.js';
import { donusYazi } from './saglik.js';
import { isler } from './yonetim.js';
import { baskan, vizyonDurum, TARZ } from './camia.js';
import { gorevler, raporlar } from './scout.js';
import { taksitBorcu } from './sd.js';
import { uefadaMi, uefaAsama } from './uefa.js';
import { zorunluBekleyen } from './posta.js';
import { uyeler } from './teknikEkip.js';

const OT = o => `${o.ad} ${o.soyad}`.trim();
const ayAdi = g => new Date(g + 'T12:00:00Z').toLocaleDateString(T('tr-TR', 'en-GB'), { month: 'long', year: 'numeric' });
const gunFark = (a, b) => Math.round((Date.parse(b + 'T12:00:00Z') - Date.parse(a + 'T12:00:00Z')) / 864e5);
const ilkTakim = (D, K) => new Set(K.oyuncular.map(id => D.oyuncular[id]).filter(Boolean).sort((a, b) => listeDegeri(b) - listeDegeri(a)).slice(0, 14).map(o => o.id));

/* günlük: uzun sakatlık → sağlık ekibi + SD */
export function sakatlikBildir(S, gun, posta) {
  const D = S.D, kar = S.kariyer; if (!kar || kar.issiz) return;
  const K = D.kulupler[kar.kulup], ilk = ilkTakim(D, K);
  for (const id of K.oyuncular) {
    const o = D.oyuncular[id]; if (!o?.sakat || o.sakat.sdBildi || (o.sakat.gun || 0) < 42 || !ilk.has(o.id)) continue;
    o.sakat.sdBildi = 1;
    const ayni = K.oyuncular.map(x => D.oyuncular[x]).filter(x => x && x.id !== o.id && !x.sakat && x.mevki === o.mevki).length;
    const pencere = !!D.pencere;
    posta({ kat: 'sd', onem: 2, ref: { oyuncu: o.id }, baslik: T(`🩺 Uzun sakatlık: ${OT(o)} (${donusYazi(o.sakat)})`, `🩺 Long-term injury: ${OT(o)} (${donusYazi(o.sakat)})`),
      metin: T(`Hocam, sağlık ekibinden: ${OT(o)} (${o.mevki}) ${o.sakat.tur || 'sakatlık'} nedeniyle ${donusYazi(o.sakat)} yok.\n\nSportif direktörden: ${o.mevki} mevkiinde ${ayni ? `${ayni} sağlam oyuncumuz var` : 'sağlam oyuncumuz kalmadı'}. ${pencere ? 'Transfer dönemi açık; bu mevkiyi ihtiyaç listemin başına aldım, uygun oyuncu bulursam getiririm.' : 'Dönem kapalı; dönem açılınca bu mevkiye bakacağım. Bu arada yedek ve altyapıdan çözeriz.'}`,
        `Boss, from the medical team: ${OT(o)} (${o.mevki}) is out for ${donusYazi(o.sakat)}.\n\nFrom the director of football: we have ${ayni || 'no'} fit players at ${o.mevki}. ${pencere ? 'The window is open; this position is now top of my list.' : 'The window is shut; I will look at this position when it opens. Until then we cover from the bench and academy.'}`),
      eylem: { act: 'oyuncu', v: o.id, etiket: T('👕 Oyuncu', '👕 Player') } });
  }
}

/* her ayın başı */
export function kulupRaporu(S, gun, posta) {
  const D = S.D, kar = S.kariyer; if (!kar || kar.issiz) return;
  const K = D.kulupler[kar.kulup], O = K.oyuncular.map(id => D.oyuncular[id]).filter(Boolean), sz = kar.sezon;
  const ayOnce = new Date(Date.parse(gun + 'T12:00:00Z') - 2 * 864e5).toISOString().slice(0, 7);
  const B = [], Ben = [], beklenen = [], beklenenEn = [];
  const bolum = (tr, en) => { B.push(tr); Ben.push(en); };

  // 🏛️ yönetim
  const bas = baskan(S), guven = Math.round(kar.iliski?.guven ?? 55), viz = vizyonDurum(S), is = isler(K);
  bolum(`🏛️ YÖNETİM\n• Başkan ${bas?.ad || ''} (${TARZ[bas?.tarz]?.ikon || ''} ${String(TARZ[bas?.tarz]?.ad || '')}) · yönetimin güveni ${guven}/100\n• Vizyon: ${viz.filter(v => v.tamam).length}/${viz.length} hedef şu an tutuyor${viz.filter(v => !v.tamam).length ? ` (eksik: ${viz.filter(v => !v.tamam).map(v => String(v.yazi)).join('; ')})` : ''}\n• Yatırımlar: ${is.magaza} mağaza${is.kredi?.length ? ` · ${is.kredi.length} kredi` : ''}${is.stadIs ? ' · stadyum işi sürüyor' : ''}`,
    `🏛️ BOARD\n• Chairman ${bas?.ad || ''} · board confidence ${guven}/100\n• Vision: ${viz.filter(v => v.tamam).length}/${viz.length} targets on track\n• Investments: ${is.magaza} stores${is.kredi?.length ? ` · ${is.kredi.length} loans` : ''}${is.stadIs ? ' · stadium works ongoing' : ''}`);
  if (guven < 35) bolum('• Yönetimin güveni düşük; sonuçlar düzelmezse başkan görüşme isteyecek.', '• Board confidence is low; the chairman will ask for a meeting if results do not improve.');

  // 💶 finans
  const maas = O.reduce((s, o) => s + (o.sozlesme?.maas || 0), 0), borc = taksitBorcu(D, K.id);
  bolum(`💶 FİNANS\n• Transfer bütçesi ${paraYazi(K.butce)} · haftalık maaş ${paraYazi(maas)} / ${paraYazi(K.maasButcesi)} (${Math.round(maas / Math.max(1, K.maasButcesi) * 100)}%)${borc ? `\n• Ödenecek bonservis taksitleri ${paraYazi(borc)}` : ''}`,
    `💶 FINANCE\n• Transfer budget ${paraYazi(K.butce)} · weekly wages ${paraYazi(maas)} / ${paraYazi(K.maasButcesi)}${borc ? `\n• Outstanding fee instalments ${paraYazi(borc)}` : ''}`);
  if (maas > K.maasButcesi * 1.05) bolum('• Maaşlar bütçenin üstünde; yönetim ve SD bunu izliyor.', '• Wages are over budget; the board and DoF are monitoring it.');

  // 🧑‍💼 sportif direktör
  const kd = kuralDurumu(D, K), P = D.pencere, liste = kar.liste || [];
  const biten = O.filter(o => !o.kiralik && o.sozlesme?.bitis <= D.sezon).sort((a, b) => listeDegeri(b) - listeDegeri(a));
  bolum(`🧑‍💼 SPORTİF DİREKTÖR\n• Transfer dönemi: ${P ? `açık, ${Math.max(0, gunFark(gun, P.son))} gün kaldı` : 'kapalı'} · takip listesi ${liste.length} oyuncu (${liste.filter(x => x.scout).length}'i scout raporundan)${kd ? `\n• ${String(kd.k.ad)}: ${kd.sayi}/${kd.sinir}${kd.disarida ? ` · ${kd.disarida} oyuncu listeye giremiyor, dönemde düzelteceğim` : ' · kurala uygunuz'}` : ''}${biten.length ? `\n• Sözleşmesi bu sezon biten ${biten.length} oyuncu: ${biten.slice(0, 4).map(o => `${o.soyad} (${o.yas})`).join(', ')}${biten.length > 4 ? '…' : ''}. İyi olanları ikna edip tutmaya çalışacağım.` : ''}`,
    `🧑‍💼 DIRECTOR OF FOOTBALL\n• Window: ${P ? `open, ${Math.max(0, gunFark(gun, P.son))} days left` : 'closed'} · shortlist ${liste.length} players${kd ? `\n• ${String(kd.k.ad)}: ${kd.sayi}/${kd.sinir}${kd.disarida ? ` · ${kd.disarida} cannot be registered, I will fix it in the window` : ' · compliant'}` : ''}${biten.length ? `\n• ${biten.length} contracts expire this season: ${biten.slice(0, 4).map(o => o.soyad).join(', ')}. I will try to keep the good ones.` : ''}`);
  if (kar.sd?.sozlesme === 'menajer' && biten.length) { beklenen.push(`${biten.length} oyuncunun sözleşme kararı sende (Sportif direktör → Sözleşmeler).`); beklenenEn.push(`${biten.length} contract decisions are yours.`); }

  // 🔭 scout
  const R = raporlar(kar).filter(r => (r.gun || '').startsWith(ayOnce)), G = gorevler(kar), AG = uyeler(K).filter(u => u.rol === 'scout');
  bolum(`🔭 SCOUT\n• Geçen ay ${R.length} rapor, ${R.filter(r => r.oneri === 'imza').length} imza önerisi · scout ağı ${AG.length} kişi, ${new Set(AG.map(u => u.odak?.hedef)).size} pazar${G.length ? ` · senin verdiğin ${G.length} görev sürüyor` : ''}${R.filter(r => r.oneri === 'imza').length ? `\n• Öne çıkan: ${R.filter(r => r.oneri === 'imza').sort((a, b) => b.ps - a.ps).slice(0, 3).map(r => `${r.ad} (${r.yas}, ${r.mevki}, ${r.kad || 'serbest'})`).join(', ')}` : ''}`,
    `🔭 SCOUTING\n• Last month ${R.length} reports, ${R.filter(r => r.oneri === 'imza').length} signing recommendations · network of ${AG.length} scouts${G.length ? ` · ${G.length} of your assignments running` : ''}`);

  // 🌱 altyapı
  const genc = O.filter(o => o.yas <= 19).sort((a, b) => (b.pa - b.ca) + b.ca * 0.3 - ((a.pa - a.ca) + a.ca * 0.3)), Bl = O.filter(o => bUygun(D, K, o));
  bolum(`🌱 ALTYAPI\n• Kadroda 19 yaş altı ${genc.length} oyuncu · Avrupa kupası B listesine uygun (kulüpte yetişmiş, 21 yaş altı) ${Bl.length}${genc.length ? `\n• En umut verenler: ${genc.slice(0, 3).map(o => `${o.soyad} (${o.yas}, ${o.mevki})`).join(', ')}` : ''}`,
    `🌱 ACADEMY\n• ${genc.length} under-19s in the squad · ${Bl.length} eligible for European cup List B${genc.length ? `\n• Most promising: ${genc.slice(0, 3).map(o => o.soyad).join(', ')}` : ''}`);

  // 🩺 sağlık
  const sk = O.filter(o => o.sakat).sort((a, b) => (b.sakat.gun || 0) - (a.sakat.gun || 0));
  bolum(`🩺 SAĞLIK\n• ${sk.length ? sk.map(o => `${o.soyad} (${o.mevki}): ${donusYazi(o.sakat)}`).join(' · ') : 'Sakat oyuncumuz yok.'}`,
    `🩺 MEDICAL\n• ${sk.length ? sk.map(o => `${o.soyad}: ${donusYazi(o.sakat)}`).join(' · ') : 'No injuries.'}`);

  // ⭐ Avrupa kupası
  if (uefadaMi(sz, K.id)) {
    const u = K.uefa?.sezon === D.sezon ? K.uefa : null;
    bolum(`⭐ Avrupa kupası\n• ${u ? `A listesi bildirildi (${u.A.length}/25, ${u.yerel} yerel yetişmiş)` : 'A listesi transfer dönemi kapanınca bildirilecek'}${uefaAsama(D, gun) === 'lig' && u?.asama === 'lig' ? ' · kış döneminden sonra eleme turları için en çok 3 yeni oyuncu eklenebilecek' : ''}`,
      `⭐ Avrupa kupası\n• ${u ? `List A registered (${u.A.length}/25)` : 'List A will be registered when the window closes'}`);
  }

  // 📌 senden beklenenler
  const z = zorunluBekleyen(kar).length;
  if (z) { beklenen.unshift(`Yanıt bekleyen ${z} karar var (gelen kutusunda ❗).`); beklenenEn.unshift(`${z} decisions are waiting for your answer.`); }
  const metin = T(`Hocam, ${ayAdi(gun)} kulüp raporu. Her birim kendi işini özetledi.\n\n${B.join('\n\n')}\n\n📌 SENDEN BEKLENEN KARARLAR\n${beklenen.length ? beklenen.map(x => `• ${x}`).join('\n') : '• Bekleyen kararın yok; asgari işler atanmış ve yürüyor. İnce ayar istersen Teknik ekip, Sportif direktör ve Scout merkezi ekranlarından yaparsın.'}`,
    `Boss, the club report for ${ayAdi(gun)}. Every department has summed up its work.\n\n${Ben.join('\n\n')}\n\n📌 DECISIONS WAITING FOR YOU\n${beklenenEn.length ? beklenenEn.map(x => `• ${x}`).join('\n') : '• No decisions pending; the basics are assigned and running. Fine-tune on the Backroom staff, Director of football and Scouting centre screens.'}`);
  posta({ kat: 'yonetim', onem: beklenen.length ? 2 : 1, anahtar: `kulupraporu-${gun.slice(0, 7)}`, baslik: T(`📊 Kulüp raporu · ${ayAdi(gun)}`, `📊 Club report · ${ayAdi(gun)}`), metin,
    eylem: { act: 'nav', v: 'camia', etiket: T('🏛️ Camia', '🏛️ Club') } });
}
