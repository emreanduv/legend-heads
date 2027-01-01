/* Milli takım ekranı: teklifler (görev yoksa) ya da takım: sıradaki maç, federasyon güveni, eleme/turnuva tablosu, kadro ve taktik. */
import { esc } from './parca.js';
import { zorlukSecimi } from './zorlukSecim.js';
import { MEVKI, MEVKI_SIRA } from '../data/ozellikler.js';
import { DIZILIS, ZIHNIYET, PRES } from '../core/taktik.js';
import { T, A, gunAy, DILK } from '../core/metin.js';
import { atlaNot } from '../mac/tercih.js';
import * as MT from '../core/millitakim.js';

const mevkiEt = m => `<span class="mv g-${MEVKI[m]?.grup || 'O'}">${m}</span>`;
const B = uy => `<span class="bayrak">${MT.ulkeBayrak(uy)}</span>`;
const U = uy => `${B(uy)} ${esc(MT.ulkeAd(uy))}`;
const DZ = ['4-3-3', '4-2-3-1', '4-4-2', '4-1-4-1', '3-5-2', '3-4-3', '5-3-2'].filter(d => DIZILIS[d]);
const guvenRenk = g => g >= 60 ? 'iyi' : g >= 35 ? 'orta' : 'kotu';
const guvenYazi = g => g >= 75 ? T('Çok güveniyor', 'Very confident') : g >= 55 ? T('Memnun', 'Satisfied') : g >= 35 ? T('Kararsız', 'Unsure') : g >= 20 ? T('Huzursuz', 'Uneasy') : T('Görevin tehlikede', 'Your job is at risk');
const skorYazi = x => x.s ? `${x.s[0]}-${x.s[1]}${x.uz?.pen ? ` <span class="dim">(${T('pen', 'pens')} ${x.uz.pen[0]}-${x.uz.pen[1]})</span>` : x.uz ? ` <span class="dim">(${T('uz.', 'aet')} ${x.uz.toplam[0]}-${x.uz.toplam[1]})</span>` : ''}` : '';
const yerYazi = x => x.tarafsiz ? T('tarafsız saha', 'neutral') : x.ev ? T('içeride', 'home') : T('deplasman', 'away');

function teklifEkrani(S, UI, evUlke) {
  const D = S.D, kar = S.kariyer, it = kar.itibar ?? 50, L = MT.teklifListesi(D, kar, it, evUlke);
  const satir = (x, acik) => `<tr${acik ? '' : ' class="dim"'}><td class="ad">${U(x.uy)}${x.uy === evUlke ? ` <span class="dim kucuk-yazi">· ${T('ligimizin ülkesi', 'our league\'s country')}</span>` : ''}</td><td class="sayi">${x.sira}.</td><td class="dg">${acik ? `<button class="btn pri kucuk" data-act="milliKabul" data-v="${x.uy}">✍️ ${T('Kabul et', 'Accept')}</button>` : `<span class="dim kucuk-yazi">${T('itibar', 'rep.')} ${x.gerek}</span>`}</td></tr>`;
  const G = kar.milliGecmis || [];
  return `<div class="ph"><h2>🌍 ${T('Milli takım', 'National team')}</h2><span class="r">${T('itibarın', 'your reputation')} ${it}</span></div>
  <div class="pnl"><div class="bd"><p>${T('Federasyonlar teknik direktör arıyor. Kulüp görevinle birlikte (ya da işsizken) bir milli takımı yönetebilirsin: kadroyu o ülkenin dünyadaki bütün oyuncularından sen seçersin, milli aralarda eleme ve hazırlık maçlarına, yazın turnuvalara çıkarsın. Maçlar gerçek Milli maç takvimindeki günlerde oynanır.', 'National federations are looking for a manager. You can run a national team alongside your club job (or while unemployed): you pick the squad from all of that country\'s players in the world and take charge of qualifiers and friendlies in international breaks and tournaments in the summer. Matches are played on the real international calendar dates.')}</p></div></div>
  <div class="pnl"><div class="cap">📨 ${T('Seni isteyen federasyonlar', 'Federations interested in you')} <span>${T('güç sırası', 'strength rank')}</span></div><div class="tw"><table class="lt mt-tb"><tbody>${L.acik.map(x => satir(x, true)).join('') || `<tr><td class="dim">${T('Şu an itibarına uygun teklif yok.', 'No offers match your reputation right now.')}</td></tr>`}</tbody></table></div></div>
  ${L.sonraki.length ? `<div class="pnl"><div class="cap">🔒 ${T('İtibarın yükselince', 'When your reputation grows')}</div><div class="tw"><table class="lt mt-tb"><tbody>${L.sonraki.map(x => satir(x, false)).join('')}</tbody></table></div></div>` : ''}
  ${G.length ? `<div class="pnl"><div class="cap">📜 ${T('Milli takım geçmişin', 'Your national team career')}</div><div class="tw"><table class="lt"><tbody>${G.map(g => `<tr><td>${U(g.uy)}</td><td class="dim">${esc(g.bas)} – ${esc(g.son)}</td><td class="c">${g.mac} ${T('maç', 'matches')}</td><td>${g.neden === 'kovuldu' ? '❌ ' + T('görevden alındı', 'sacked') : '🚪 ' + T('ayrıldı', 'left')}</td></tr>`).join('')}</tbody></table></div></div>` : ''}`;
}

function tabloHtml(tb, uy, cikan = 2) {
  return `<table class="lt"><thead><tr><th>#</th><th>${T('Takım', 'Team')}</th><th class="c">O</th><th class="c gizle-tel">G</th><th class="c gizle-tel">B</th><th class="c gizle-tel">M</th><th class="c">${T('Av', 'GD')}</th><th class="c">P</th></tr></thead><tbody>${tb.map((t, i) => `<tr class="${t.uy === uy ? 'me' : ''}"><td class="${i < cikan ? 'iyi' : ''}">${i + 1}</td><td>${U(t.uy)}</td><td class="c">${t.o}</td><td class="c gizle-tel">${t.g}</td><td class="c gizle-tel">${t.b}</td><td class="c gizle-tel">${t.m}</td><td class="c">${t.a - t.y > 0 ? '+' : ''}${t.a - t.y}</td><td class="c"><b>${t.p}</b></td></tr>`).join('')}</tbody></table>`;
}

export function milliTakimEkran(S, UI, { evUlke = null, sezonBitti = false, bildirim = null } = {}) {
  const D = S.D, kar = S.kariyer, m = kar.milli, not = bildirim ? `<div class="mt-not">${esc(bildirim)}</div>` : '';
  if (!m) return not + teklifEkrani(S, UI, evUlke);
  const gun = kar.gun || '', x = MT.siradaki(kar), hazir = MT.bekleyen(S, sezonBitti);
  const sonraki = x ? `<div class="mt-mac"><div class="mt-takim">${B(m.uy)}<b>${esc(MT.ulkeAd(m.uy))}</b></div><div class="mt-orta"><div class="dim kucuk-yazi">${esc(x.asama ? `${x.ad} · ${x.asama}` : x.ad)}</div><b>vs</b><div class="dim kucuk-yazi">${esc(gunAy(x.gun))} · ${yerYazi(x)}</div></div><div class="mt-takim">${B(x.rak)}<b>${esc(MT.ulkeAd(x.rak))}</b></div></div>
    ${hazir ? `<div class="row merkez"><button class="btn pri" data-act="milliMac" data-v="izle">▶️ ${T('Maça çık (izle)', 'Kick off (watch)')}</button><button class="btn" data-act="milliMac" data-v="hizli">⏩ ${T('Hızlı sonuç', 'Quick result')}</button></div><p class="dim merkez kucuk-yazi">⏩ ${atlaNot(DILK.en, { ad: T('Hızlı sonuçta', 'Quick result') })}</p>` : `<p class="dim merkez kucuk-yazi">${x.gun > gun ? T(`Maça ${Math.max(1, Math.round((Date.parse(x.gun) - Date.parse(gun)) / 864e5))} gün var. Devam ile o güne gelince takımın başına geçersin.`, `${Math.max(1, Math.round((Date.parse(x.gun) - Date.parse(gun)) / 864e5))} days to go. Press Continue; on the day you take charge.`) : ''}</p>`}`
    : `<p class="dim">${T('Planlanmış maç yok; takvim yılı başında yeni maçlar belli olur.', 'No matches scheduled; new fixtures are set at the start of the calendar year.')}</p>`;
  const E = m.eleme, Tn = m.turnuva;
  const eleme = E ? `<div class="pnl"><div class="cap">🗺️ ${esc(E.ad)} <span>${E.bitti ? (E.son?.cikti ? '✅ ' + T('katıldık', 'qualified') : '❌ ' + T('elendik', 'out')) : T(`ilk ${E.cikan} turnuvaya gider`, `top ${E.cikan} qualify`)}</span></div><div class="tw">${tabloHtml(MT.elemeTablo(E), m.uy, E.cikan)}</div></div>` : '';
  const ko = Tn && Tn.asama === 'ko' ? `<div class="bd kucuk-yazi">${m.maclar.filter(y => y.tur === 'ko').map(y => `${esc(y.asama)}: ${U(y.rak)} ${y.s ? `<b>${skorYazi(y)}</b>` : `<span class="dim">${esc(gunAy(y.gun))}</span>`}`).join(' · ')}</div>` : '';
  const turnuva = Tn ? `<div class="pnl"><div class="cap">🏆 ${esc(Tn.ad)} <span>${Tn.bitti ? esc(Tn.sonuc || '') : esc(Tn.yer || '')}</span></div><div class="tw">${tabloHtml(MT.turnuvaTablo(Tn), m.uy, 2)}</div>${ko}</div>` : '';
  const oynanan = m.maclar.filter(y => y.s).slice(-8).reverse();
  const sonuclar = oynanan.length ? `<div class="pnl"><div class="cap">📋 ${T('Son maçlar', 'Recent matches')}</div><div class="tw"><table class="lt mt-tb"><tbody>${oynanan.map(y => { const r = y.uz?.pen ? (y.uz.pen[0] > y.uz.pen[1] ? 'G' : 'M') : y.s[0] > y.s[1] ? 'G' : y.s[0] < y.s[1] ? 'M' : 'B'; return `<tr><td class="dim tarih kucuk-yazi">${esc(gunAy(y.gun))}</td><td class="ad">${U(y.rak)} <span class="dim kucuk-yazi">${esc(y.asama || y.ad)}</span></td><td class="dg"><b class="${r === 'G' ? 'iyi' : r === 'M' ? 'kotu' : ''}">${skorYazi(y)}</b></td><td class="dim kucuk-yazi ad kul">${(y.goller || []).map(g => esc(g.ad)).join(', ')}</td></tr>`; }).join('')}</tbody></table></div></div>` : '';
  // kadro
  const havuz = (MT.havuzlar(D)[m.uy] || []).slice(0, 60), sec = new Set(m.kadro);
  const ekstra = m.kadro.map(id => D.oyuncular[id]).filter(o => o && !havuz.includes(o));
  const liste = [...havuz, ...ekstra].sort((a, b) => (sec.has(b.id) - sec.has(a.id)) || MEVKI_SIRA.indexOf(a.mevki) - MEVKI_SIRA.indexOf(b.mevki) || b.ca - a.ca);
  const grupSay = g => m.kadro.map(id => D.oyuncular[id]).filter(o => o && (o.mevki === 'KL' ? 'K' : MEVKI[o.mevki]?.grup) === g).length;
  const kadro = `<div class="pnl"><div class="cap">👕 ${T('Kadro', 'Squad')} <span>${m.kadro.length}/26 · ${T('KL', 'GK')} ${grupSay('K')} · D ${grupSay('D')} · ${T('OS', 'M')} ${grupSay('O')} · F ${grupSay('F')}</span></div>
    <div class="bd row pills"><button class="sp ${m.oto ? 'on' : ''}" data-act="milliOto">🤖 ${T('Yardımcım seçsin', 'Let my assistant pick')}</button><span class="dim kucuk-yazi">${m.oto ? T('Yardımcın her aradan önce en formdaki oyuncuları seçer.', 'Your assistant picks the players in form before each break.') : T('Kadroyu sen belirliyorsun: oyuncuya dokun, ekle ya da çıkar.', 'You pick the squad: tap a player to add or remove.')}</span></div>
    <div class="tw mt-kadro"><table class="lt mt-tb"><tbody>${liste.map(o => `<tr class="click ${sec.has(o.id) ? 'me' : ''}" data-act="milliKadro" data-v="${o.id}"><td class="dar">${sec.has(o.id) ? '✅' : '➕'}</td><td class="mv-h">${mevkiEt(o.mevki)}</td><td class="ad"><b>${esc(`${o.ad} ${o.soyad}`.trim())}</b>${o.sakat ? ' 🩹' : ''}</td><td class="sayi">${o.yas}</td><td class="dim ad kul">${esc(A(D.kulupler[o.kulup]?.ad) || '')}</td><td class="sayi"><b>${o.ca}</b></td><td class="dim kap">${o.milliMac || 0} ${T('maç', 'caps')}</td></tr>`).join('')}</tbody></table></div></div>`;
  const tk = m.taktik || {};
  const taktik = `<div class="pnl"><div class="cap">📋 ${T('Taktik', 'Tactics')} <span>${T('ilk 11 yardımcıdan', 'XI by the assistant')}</span></div><div class="bd">
    <div class="row pills"><button class="sp ${!tk.dizilis ? 'on' : ''}" data-act="milliDiz" data-v="">🤖 ${T('Yardımcı', 'Assistant')}</button>${DZ.map(d => `<button class="sp ${tk.dizilis === d ? 'on' : ''}" data-act="milliDiz" data-v="${d}">${d}</button>`).join('')}</div>
    <div class="row pills">${ZIHNIYET.map(([k, a]) => `<button class="sp ${(tk.zihniyet || 'dengeli') === k ? 'on' : ''}" data-act="milliZih" data-v="${k}">${esc(T(a, { savunma: '🛡️ Defensive', dengeli: '⚖️ Balanced', hucum: '⚔️ Attacking' }[k]))}</button>`).join('')}</div>
    <div class="row pills"><span class="dim kucuk-yazi">${T('Pres', 'Press')}:</span>${PRES.map(([k, a]) => `<button class="sp ${(tk.pres || 'orta') === k ? 'on' : ''}" data-act="milliPres" data-v="${k}">${esc(T(a, { dusuk: 'Low', orta: 'Medium', yuksek: 'High' }[k]))}</button>`).join('')}</div></div></div>`;
  const hedef = Tn && !Tn.bitti ? `${esc(Tn.ad)}: ${esc(MT.hedefYazi(m.hedefT))}` : E && !E.bitti ? `${esc(E.ad)}: ${m.hedefE === 'cik' ? T('turnuvaya katılmak', 'qualify') : T('iyi mücadele, mümkünse katılmak', 'compete well, qualify if possible')}` : T('Hazırlık maçlarında takımı oturtmak', 'Settle the team in friendlies');
  return `${not}<div class="ph"><h2>${B(m.uy)} ${esc(MT.ulkeAd(m.uy))}</h2><span class="r">${T('milli takım', 'national team')} · ${T('güç sırası', 'rank')} ${MT.ulkeSirasi(D).findIndex(y => y[0] === m.uy) + 1}.</span></div>
  <div class="grid g2">
    <div class="pnl"><div class="cap">⚽ ${T('Sıradaki maç', 'Next match')}</div><div class="bd">${sonraki}</div></div>
    <div class="pnl"><div class="cap">🏛️ ${T('Federasyon', 'Federation')} <span>${guvenYazi(m.guven)}</span></div><div class="bd"><div class="dn-uyum"><div class="dn-bar mt-guven ${guvenRenk(m.guven)}"><i style="width:${m.guven}%"></i></div><b>${m.guven}</b></div>
      <p class="kucuk-yazi">🎯 ${T('Hedef', 'Target')}: <b>${hedef}</b></p>
      ${m.gecmis.length ? `<p class="dim kucuk-yazi">${m.gecmis.map(g => `${esc(g.ad)}: ${esc(g.sonuc)}`).join('<br>')}</p>` : ''}
      <div class="row"><button class="btn kucuk" data-act="milliIstifa">🚪 ${T('Görevi bırak', 'Resign')}</button></div></div></div>
  </div>
  ${turnuva}${eleme}${sonuclar}${taktik}${kadro}`;
}

/* yeni kariyer: kulüpsüz, yalnız milli takım (FM'deki gibi). Bütün uygun ülkeler; zayıf ülkeyle başlamak itibarı düşük başlatır. */
export function milliYeniEkran(D, UI) {
  if (!D) return '';
  const L = MT.teklifler(D, null, 0, null), sec = UI.yeniMilli;
  const satir = x => `<tr class="click ${sec === x.uy ? 'me' : ''}" data-act="yeniUlke" data-v="${x.uy}"><td class="sayi">${x.sira}.</td><td class="ad">${U(x.uy)}</td><td class="dg dim kucuk-yazi">${T('güç', 'strength')} ${x.guc}</td></tr>`;
  return `<div class="ph"><h2>🌍 ${T('Milli takım kariyeri', 'National team career')}</h2><span class="r">${L.length} ${T('ülke', 'nations')}</span></div>
  <div class="pnl"><div class="bd"><p>${T('Kulüpsüz başlarsın: yalnız bir milli takımın teknik direktörüsün. Kadroyu o ülkenin dünyadaki bütün oyuncularından seçersin; milli aralarda eleme ve hazırlık maçlarına, yazın turnuvalara çıkarsın. Dünya akar: ligler oynanır, transferler olur. İstersen sonradan kulüplere başvurup ikisini birlikte yürütebilirsin.', 'You start without a club, as the manager of a national team only. Pick your squad from all of that country\'s players in the world and take charge in qualifiers, friendlies and summer tournaments. The world keeps turning: leagues are played, transfers happen. You can apply for club jobs later and do both.')}</p></div></div>
  <div class="grid g2">
    <div class="pnl"><div class="cap">🏳️ ${T('Ülkeni seç', 'Pick your nation')}</div><div class="tw mt-kadro"><table class="lt mt-tb"><tbody>${L.map(satir).join('')}</tbody></table></div></div>
    <div class="pnl"><div class="cap">✍️ ${T('Göreve başla', 'Take the job')}</div><div class="bd">
      ${sec ? `<p style="font-size:calc(20px*var(--yazi))">${U(sec)}</p>` : `<p class="dim">${T('Soldan bir ülke seç.', 'Pick a nation from the list.')}</p>`}
      <label class="alan${UI.adUyari ? ' hata' : ''}"><span>${T('Menajer adı', 'Manager name')}</span><input id="menajerAd" type="text" maxlength="28" value="${esc(UI.menajerAd || '')}" placeholder="${T('Adınız ve soyadınız', 'Your full name')}" autocomplete="name"></label>
      ${zorlukSecimi(UI)}
      <button class="btn pri buyuk" data-act="baslat" ${sec ? '' : 'disabled'}>✔ ${sec ? esc(T(`${MT.ulkeAd(sec)} ile göreve başla`, `Start with ${MT.ulkeAd(sec)}`)) : T('Göreve başla', 'Start')}</button>
    </div></div>
  </div>`;
}
