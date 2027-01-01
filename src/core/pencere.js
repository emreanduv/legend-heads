/* Canlı transfer dönemi, gün gün (CM/FM'deki gibi): kulüpler dönemin farklı günlerinde iş bitirir, büyük işler ortaya ve son güne yığılır.
   Her gün: kulübümüzün işleri (gelen/giden, onay bekleyen) gelen kutusuna, ligdeki ve dünyadaki transferler haberlere ve
   "Transfer gündemi" özetine düşer. Son günden bir gün önce uyarı, son gün kapanış raporu. Motor: sd.js pencereAc/pencereGunu. */
import { teklifEkle } from './teklif.js';
import { pencereGunu } from './sd.js';
import { listeGuncelle, gercekGundem } from './kariyer.js';
import { transferHaberleri, haberEkle } from './haberUret.js';
import { trKayitlari } from './arsiv.js';
import { gecmisOzet } from './gecmis.js';
import { T, A, C, paraYazi } from './metin.js';
import { uyrukBilgi } from '../data/names/havuz.js';
import { ulkeAd } from './millitakim.js';
import { yildiz } from './dunya.js';
import { uefaBildir, uefadaMi, bildirimPostasi } from './uefa.js';

const OT = o => `${o.ad} ${o.soyad}`.trim();
const gunEkle = (g, n) => new Date(Date.parse(g + 'T12:00:00Z') + n * 864e5).toISOString().slice(0, 10);
const gunAy = g => { const d = new Date(g + 'T12:00:00Z'); return d.toLocaleDateString(T('tr-TR', 'en-GB'), { day: 'numeric', month: 'long' }); };
const K = (D, id) => D.kulupler[id] ? A(D.kulupler[id].ad) : T('yurt dışı', 'abroad');

/* ayrılan oyuncunun satırı: kim, nereye, kaça, neden */
function gidenSatir(D, x) {
  const o = D.oyuncular[x.pid], nere = x.alici ? A(D.kulupler[x.alici]?.ad || '') : o?.kulup && D.kulupler[o.kulup] ? A(D.kulupler[o.kulup].ad) : o?.durum === 'yurtdisi' ? T('yurt dışı', 'abroad') : T('serbest oyuncu', 'free agent');
  const ucret = x.tur === 'kiralik' ? T('kiralık', 'loan') : x.ucret ? T(`bonservis ${paraYazi(x.ucret)}`, `fee ${paraYazi(x.ucret)}`) : T('bedelsiz', 'free');
  const kim = o ? `${OT(o)} (${o.mevki}, ${o.yas})` : x.ad;
  return `• ${kim} → ${nere} · ${ucret}\n   ${T('Neden', 'Why')}: ${x.neden || T('belirtilmedi', 'not given')}`;
}

/* gelen oyuncu satırı: kim, nereden, kaça, hangi ülkeden, hangi mevki, maaş ve sözleşme, neden */
export function gelenSatir(D, x) {
  const o = D.oyuncular[x.pid]; if (!o) return `• ${x.ad}`;
  const u = uyrukBilgi(o.uyruk), f = x.from || o.onceki?.kulup || o.onceki?.durum;
  const nere = f && D.kulupler[f] ? A(D.kulupler[f].ad) : f === 'yurtdisi' ? T('yurt dışı', 'abroad') : T('serbest oyuncu', 'free agent');
  const ucret = x.tur === 'kiralik' ? T('kiralık', 'loan') : x.ucret ? T(`bonservis ${paraYazi(x.ucret)}`, `fee ${paraYazi(x.ucret)}`) : T('bedelsiz', 'free');
  const sz = o.sozlesme ? T(` · haftalık ${paraYazi(o.sozlesme.maas)} · ${o.sozlesme.bitis} yazına kadar`, ` · ${paraYazi(o.sozlesme.maas)}/week · until summer ${o.sozlesme.bitis}`) : '';
  const yz = yildiz(o.ca), pz = yildiz(o.pa ?? o.ca);
  const neden = x.ihtiyac || x.neden || (x.tavsiye ? T('teknik direktörün tavsiyesi', "manager's recommendation") : null);
  return `• ${OT(o)} — ${o.mevki}, ${o.yas} ${T('yaş', 'yrs')}, ${u.b} ${ulkeAd(o.uyruk)}\n   ← ${nere} · ${ucret}${sz}\n   ${T('Yetenek', 'Ability')} ${yz}★ · ${T('potansiyel', 'potential')} ${pz}★${neden ? `\n   ${T('Neden', 'Why')}: ${neden}` : ''}`;
}

export function pencereIsle(S, bugun, yarin, posta) {
  const D = S.D, kar = S.kariyer, P = D.pencere; if (!P) return;
  const pencere = P.pencere, son = P.son, kis = pencere === 'kis';
  const R = pencereGunu(D, bugun); if (!R) return;
  const ben = kar.issiz ? null : kar.kulup, lig = ben && D.kulupler[ben]?.lig;
  // 1) kulübümüz: SD raporu birikir, gelen/giden ve onay bekleyenler
  if (ben) {
    if (!kar.sdRapor || kar.sdRapor.yil !== D.sezon || kar.sdRapor.pencere !== pencere) kar.sdRapor = { yil: D.sezon, pencere, liste: [], genc: kar.sdRapor?.genc || [] };
    kar.sdRapor.liste.push(...R.rapor);
    listeGuncelle(kar, R.rapor);
    const ad = x => D.oyuncular[x.pid] ? OT(D.oyuncular[x.pid]) : x.ad;
    const gel = R.rapor.filter(x => x.tur === 'gelen'), git = R.rapor.filter(x => x.tur === 'giden' || x.tur === 'kiralik');
    if (gel.length || git.length) posta({ kat: 'sd', onem: 2, baslik: gel.length ? T(`✅ Transfer tamam: ${gel.map(ad).join(', ')}`, `✅ Done deal: ${gel.map(ad).join(', ')}`) : T(`👋 Ayrılık: ${git.map(ad).join(', ')}`, `👋 Departure: ${git.map(ad).join(', ')}`),
      metin: T(`Hocam, bugün${gel.length ? ` kadromuza katılanlar:\n${gel.map(x => gelenSatir(D, x)).join('\n')}` : ''}${git.length ? `${gel.length ? '\n\n' : ' '}Aramızdan ayrılanlar:\n${git.map(x => gidenSatir(D, x)).join('\n')}` : ''}${gel.map(x => D.oyuncular[x.pid]).filter(Boolean).map(o => { const z = gecmisOzet(D, o); return z ? `\n• ${OT(o)}: ${z}` : ''; }).join('')}`,
        `Boss, today${gel.length ? ` we signed:\n${gel.map(x => gelenSatir(D, x)).join('\n')}` : ''}${git.length ? `${gel.length ? '\n\n' : ' '}Leaving us:\n${git.map(x => gidenSatir(D, x)).join('\n')}` : ''}`),
      ...(gel.length === 1 && D.oyuncular[gel[0].pid] ? { ref: { oyuncu: gel[0].pid } } : {}),
      eylem: { act: 'nav', v: 'sd', etiket: T('🧑‍💼 Sportif direktör', '🧑‍💼 Director of football') } });
    for (const b of R.bekleyen.filter(x => x.tur === 'teklif')) teklifEkle(S, { pid: b.pid, kulup: b.alici, ucret: b.ucret, maas: b.maas }, posta);
    R.bekleyen = R.bekleyen.filter(x => x.tur !== 'teklif');
    if (kar.sd?.alim === 'sor') for (const b of R.bekleyen.filter(x => x.tur === 'alis')) {   // her alım ayrı ayrı, tek dokunuşla sorulur
      (kar.bekleyen ||= []).push(b); const o = D.oyuncular[b.pid], K = D.kulupler[ben]; if (!o) continue;
      posta({ kat: 'sd', onem: 2, zorunlu: true, anahtar: `alim-${b.pid}-${bugun}`, ref: { oyuncu: b.pid, onay: b.pid }, baslik: T(`🛒 Alım onayı: ${OT(o)} (${b.ucret ? paraYazi(b.ucret) : 'bedelsiz'})`, `🛒 Signing to approve: ${OT(o)} (${b.ucret ? paraYazi(b.ucret) : 'free'})`),
        metin: T(`Hocam, ${OT(o)} (${o.yas}, ${o.mevki}) ile anlaştım; onayını bekliyorum.\n\n• Kulübü: ${b.satan ? A(D.kulupler[b.satan]?.ad) : 'yok'}\n• Bonservis: ${b.ucret ? paraYazi(b.ucret) : 'yok'}\n• Haftalık maaş: ${paraYazi(b.maas)}\n• Transfer bütçemiz: ${paraYazi(K.butce)}${b.neden ? `\n• Neden: ${b.neden}` : ''}\n\nReddedersen bu dönem ona bir daha gitmem.`,
          `Boss, I have agreed a deal for ${OT(o)} (${o.yas}, ${C(o.mevki)}) and need your approval.\n\n• Club: ${b.satan ? A(D.kulupler[b.satan]?.ad) : 'none'}\n• Fee: ${b.ucret ? paraYazi(b.ucret) : 'none'}\n• Weekly wage: ${paraYazi(b.maas)}\n• Our transfer budget: ${paraYazi(K.butce)}\n\nIf you turn it down I will not go back for him this window.`),
        eylem: { act: 'alimOnay', v: `${b.pid}:evet`, etiket: T('✅ Onayla', '✅ Approve') }, eylem2: { act: 'alimOnay', v: `${b.pid}:hayir`, etiket: T('❌ Reddet', '❌ Turn down') } });
    }
    if (kar.sd?.alim === 'sor') R.bekleyen = R.bekleyen.filter(x => x.tur !== 'alis');
    if (R.bekleyen.length) {
      (kar.bekleyen ||= []).push(...R.bekleyen);
      posta({ kat: 'sd', onem: 2, baslik: T(`⏳ ${R.bekleyen.length} transfer onayınızı bekliyor`, `⏳ ${R.bekleyen.length} transfer(s) await your approval`),
        metin: T('Hocam, anlaşmaya vardığımız büyük işler var; son söz sizin. Sportif direktör ekranından onaylayabilir ya da reddedebilirsiniz.', 'Boss, we have agreed some major deals; the final word is yours. Approve or reject them on the director of football screen.'),
        eylem: { act: 'nav', v: 'sd', etiket: T('🧑‍💼 Onayla / reddet', '🧑‍💼 Approve / reject') } });
    }
  }
  // 2) günün transferleri: haberler; gelen kutusuna bomba transfer, pazartesi haftalık özet ve son gün özeti
  const kayit = trKayitlari(D).filter(x => x.s === D.sezon && x.p === pencere && !x.sb && !x.kir);
  const bugunL = kayit.filter(x => x.g === bugun);
  if (bugunL.length) {
    const hb = bugunL.map(x => ({ tur: 'transfer', o: { id: x.id, ad: x.ad, soyad: '', yas: x.yas, mevki: x.mv }, from: x.from, to: x.to || 'yurtdisi', ucret: x.ucret }));
    for (const h of transferHaberleri({ D, kar }, hb, `${pencere}${D.sezon}`)) if (!String(h.anahtar).startsWith('trozet')) haberEkle(kar, { gun: yarin, ...h });
  }
  const ligMi = x => lig && (D.kulupler[x.from]?.lig === lig || D.kulupler[x.to]?.lig === lig);
  const satir = x => `• ${x.ad} (${x.yas}, ${x.mv}): ${K(D, x.from)} → ${K(D, x.to)}${x.ucret ? `, ${paraYazi(x.ucret)}` : T(', bedelsiz', ', free')}`;
  const ozet = (L, baslikTR, baslikEN, onem, anahtar) => {
    const ligL = L.filter(ligMi).sort((a, b) => b.ucret - a.ucret), dunya = L.filter(x => !ligMi(x) && x.ucret >= 5e6).sort((a, b) => b.ucret - a.ucret).slice(0, 4);
    if (!ligL.length && !dunya.length) return;
    const kalan = Math.max(0, Math.round((Date.parse(son) - Date.parse(bugun)) / 864e5));
    posta({ kat: 'haber', onem, anahtar, baslik: T(baslikTR, baslikEN),
      metin: T(`${ligL.length ? `Ligimizde (${ligL.length} transfer):\n${ligL.slice(0, 10).map(satir).join('\n')}${ligL.length > 10 ? `\n…ve ${ligL.length - 10} transfer daha` : ''}` : 'Ligimizde imza yok.'}${dunya.length ? `\n\nDünyada öne çıkanlar:\n${dunya.map(satir).join('\n')}` : ''}${kalan ? `\n\nDönemin kapanmasına ${kalan} gün var.` : ''}`,
        `${ligL.length ? `In our league (${ligL.length} deals):\n${ligL.slice(0, 10).map(satir).join('\n')}${ligL.length > 10 ? `\n…and ${ligL.length - 10} more` : ''}` : 'No signings in our league.'}${dunya.length ? `\n\nAround the world:\n${dunya.map(satir).join('\n')}` : ''}${kalan ? `\n\n${kalan} days until the window closes.` : ''}`),
      eylem: { act: 'nav', v: 'arsiv', etiket: T('📚 Transfer arşivi', '📚 Transfer archive') } });
  };
  for (const x of bugunL.filter(x => x.to !== ben && x.from !== ben && ((ligMi(x) && x.ucret >= 25e6) || x.ucret >= 70e6)).sort((a, b) => b.ucret - a.ucret).slice(0, 2))   // bomba transfer
    posta({ kat: 'haber', onem: 0, anahtar: `bomba-${x.id}-${D.sezon}`, baslik: T(`💥 Bomba transfer: ${x.ad} ${K(D, x.to)} yolunda`, `💥 Blockbuster: ${x.ad} to ${K(D, x.to)}`),
      metin: T(`${x.ad} (${x.yas}, ${x.mv}), ${paraYazi(x.ucret)} bedelle ${K(D, x.from)} kulübünden ${K(D, x.to)} kulübüne geçti. Dönemin en çok konuşulan işlerinden biri.`, `${x.ad} (${x.yas}, ${x.mv}) has moved from ${K(D, x.from)} to ${K(D, x.to)} for ${paraYazi(x.ucret)}. One of the most talked-about deals of the window.`),
      oyuncu: x.id, eylem: { act: 'oyuncu', v: x.id, etiket: T('👤 Oyuncuyu gör', '👤 View player') } });
  if (bugun === son) ozet(bugunL, `⏰ Son gün çılgınlığı: ${bugunL.length} transfer`, `⏰ Deadline day madness: ${bugunL.length} deals`, 2, `trson-ozet-${bugun}`);
  else if (new Date(bugun + 'T12:00:00Z').getUTCDay() === 1) { const once = gunEkle(bugun, -7); ozet(kayit.filter(x => x.g > once && x.g <= bugun), `📰 Haftanın transferleri · ${gunAy(bugun)}`, `📰 Transfers of the week · ${gunAy(bugun)}`, 0, `trhafta-${bugun}`); }
  // 3) son günden önce uyarı
  if (!R.kapandi && gunEkle(bugun, 1) === son && ben) posta({ kat: 'sd', onem: 2, anahtar: `trson-${son}`, baslik: T(`⏰ Yarın ${kis ? 'kış' : 'yaz'} transfer döneminin son günü`, `⏰ Tomorrow is ${kis ? 'winter' : 'summer'} deadline day`),
    metin: T(`Hocam, yarın gece yarısı dönem kapanıyor. Kulüpler son güne iş bırakır; listendeki oyuncular ve satış listemiz için son şans. ${(kar.liste || []).filter(x => x.karar === 'liste' && !x.sonuc).length} oyuncu takip listemizde.`, `Boss, the window shuts at midnight tomorrow. Clubs leave deals to the last day; last chance for our shortlist and transfer list. ${(kar.liste || []).filter(x => x.karar === 'liste' && !x.sonuc).length} players on our shortlist.`),
    eylem: { act: 'nav', v: 'sd', etiket: T('🧑‍💼 Sportif direktör', '🧑‍💼 Director of football') } });
  // 4) kapanış
  if (R.kapandi) {
    const donem = trKayitlari(D).filter(x => x.s === D.sezon && x.p === pencere && !x.sb);
    const hb = donem.map(x => ({ tur: 'transfer', o: { id: x.id, ad: x.ad, soyad: '', yas: x.yas, mevki: x.mv }, from: x.from, to: x.to || 'yurtdisi', ucret: x.ucret }));
    for (const h of transferHaberleri({ D, kar }, hb, `${pencere}${D.sezon}`)) if (String(h.anahtar).startsWith('trozet')) haberEkle(kar, { gun: yarin, ...h });
    if (ben) {
      gercekGundem(D, kar, { gercekCikis: R.gercekCikis, rapor: kar.sdRapor?.liste || [] });
      const L = kar.sdRapor?.liste || [], ad = x => D.oyuncular[x.pid] ? OT(D.oyuncular[x.pid]) : x.ad;
      const gel = L.filter(x => x.tur === 'gelen'), git = L.filter(x => x.tur === 'giden' || x.tur === 'kiralik');
      const top = donem.filter(x => x.from === ben || x.to === ben);
      const al = top.filter(x => x.to === ben).reduce((s, x) => s + x.ucret, 0), sat = top.filter(x => x.from === ben).reduce((s, x) => s + x.ucret, 0);
      posta({ kat: 'sd', onem: 2, baslik: T(`${kis ? 'Kış' : 'Yaz'} transfer dönemi kapandı`, `The ${kis ? 'winter' : 'summer'} transfer window has closed`),
        metin: T(`Hocam, dönem kapandı.\n\nGelenler: ${gel.map(ad).join(', ') || 'yok'}\nGidenler: ${git.map(ad).join(', ') || 'yok'}\nHarcama: ${paraYazi(al)} · Satış geliri: ${paraYazi(sat)} · Net: ${sat - al >= 0 ? '+' : '−'}${paraYazi(Math.abs(sat - al))}${(kar.bekleyen || []).length ? `\n\n${kar.bekleyen.length} büyük transfer hâlâ onayınızı bekliyor.` : ''}\n\nBütün dönemin transferleri ve kulüp kulüp harcamalar arşivde.`,
          `Boss, the window is closed.\n\nIn: ${gel.map(ad).join(', ') || 'none'}\nOut: ${git.map(ad).join(', ') || 'none'}\nSpent: ${paraYazi(al)} · Received: ${paraYazi(sat)} · Net: ${sat - al >= 0 ? '+' : '−'}${paraYazi(Math.abs(sat - al))}${(kar.bekleyen || []).length ? `\n\n${kar.bekleyen.length} major transfer(s) still await your approval.` : ''}\n\nEvery deal of the window and spending by club are in the archive.`),
        eylem: { act: 'nav', v: 'arsiv', etiket: T('📚 Dönemin transferleri', '📚 Window transfers') } });
      // federasyon ve Kıta Federasyonu'na kadro bildirimi: lig kuralı (yabancı sınırı vb.) dönem içinde uyduruldu; Avrupa'da oynuyorsak A/B listesi
      if (uefadaMi(kar.sezon, ben)) { const x = uefaBildir(D, D.kulupler[ben], { asama: kis ? 'kis' : 'lig' }); if (x?.A && x.B) posta(bildirimPostasi(D, D.kulupler[ben], x)); }
    }
  }
}
