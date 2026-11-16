/* 🏛️ Camia ekranı: başkan ve yönetim kurulu, başkanla görüşme, sözler, kulüp vizyonu, tribünler ve pankartlar. */
import { esc } from './parca.js';
import { T } from '../core/metin.js';
import * as CA from '../core/camia.js';
import * as YN from '../core/yonetim.js';
import { paraYazi } from '../core/metin.js';

const yuzde = v => `<div class="cm-bar"><i style="width:${Math.max(3, Math.min(100, v))}%;background:${v >= 62 ? 'var(--ok, #2e9d5b)' : v >= 40 ? 'var(--warn, #d9a21b)' : 'var(--bad, #c8463c)'}"></i></div>`;
const DUR = { destek: ['🟢', T('Destek', 'For')], cekimser: ['🟡', T('Çekimser', 'Undecided')], karsi: ['🔴', T('Karşı', 'Against')] };
const tarih = g => g ? g.slice(5).split('-').reverse().join('.') : '';

export function camiaEkran(S, UI) {
  const D = S.D, kar = S.kariyer;
  if (!kar || kar.issiz) return `<div class="pnl"><div class="bd dim">${T('Camia ekranı bir kulübü yönetirken açılır.', 'The club screen opens while you manage a club.')}</div></div>`;
  const c = CA.camiaKar(S), K = D.kulupler[kar.kulup], C = CA.camiaHazirla(D, K), B = C.baskan, Z = CA.TARZ[B.tarz];
  const g = Math.round(kar.iliski?.guven ?? 55), tf = Math.round(kar.iliski?.taraftar ?? 55);
  const kurul = CA.kurulDurum(S), bekle = CA.gorusmeBekle(S), V = CA.vizyonDurum(S);
  const sonuc = UI.camiaSonuc; UI.camiaSonuc = null;
  const acikSoz = c.sozler.filter(s => !s.sonuc), eskiSoz = c.sozler.filter(s => s.sonuc).slice(-5).reverse();
  const sozSatir = s => `<li>${s.sonuc ? (s.sonuc === 'tuttu' ? '✅' : '❌') : '⏳'} ${esc(s.metin)}${s.tur === 'puan5' && !s.sonuc ? ` <span class="dim">(${s.puan}/${s.hedef} ${T('puan', 'pts')}, ${s.kalan} ${T('maç kaldı', 'games left')})</span>` : ''}</li>`;
  const sek = UI.camiaSekme || 'baskan', sekme = (k, ad) => `<button class="sp ${sek === k ? 'on' : ''}" data-act="camiaSekme" data-v="${k}">${ad}</button>`;
  const ust = `<div class="ph"><h2>🏛️ ${T('Camia', 'The club')} · <g>${esc(K.ad)}</g></h2></div><div class="row pills cm-sek">${sekme('baskan', T('🏛️ Başkan ve kurul', '🏛️ Chairman & board'))}${sekme('toplanti', T('🗳️ Toplantı ve yatırımlar', '🗳️ Meetings & projects'))}${sekme('tribun', T('📣 Tribünler', '📣 The stands'))}${sekme('gorev', T('🧭 Kim ne yapar', '🧭 Who does what'))}</div>`;
  if (sek === 'toplanti') return ust + toplantiSekmesi(S, UI);
  if (sek === 'gorev') return ust + gorevSekmesi(S);
  const A1 = `<div class="cm">
  <div class="grid g2">
    <div class="pnl"><div class="cap">🏛️ ${T('Başkan', 'Chairman')} <span>${esc(K.ad)}</span></div><div class="bd">
      <div class="cm-kisi"><div class="cm-av">${Z.ikon}</div><div><b>${esc(B.ad)}</b> <span class="dim">· ${B.yas} ${T('yaşında', 'years old')}</span><br><span class="cm-tarz">${Z.ad}</span><div class="dim kucuk-yazi">${Z.aciklama}</div></div></div>
      <div class="kv cm-kv"><div><span>${T('Göreve geliş', 'In office since')}</span><b>${B.bas}</b></div><div><span>${T('Kongre', 'Next election')}</span><b>${B.secim}</b></div></div>
      <div class="cm-sat"><span>${T('Sana güveni', 'Trust in you')}</span><b>${g}</b></div>${yuzde(g)}
    </div></div>
    <div class="pnl"><div class="cap">🤝 ${T('Başkanla görüş', 'Meet the chairman')} <span>${bekle ? T(`${bekle} gün sonra`, `in ${bekle} days`) : T('kapısı açık', 'door open')}</span></div><div class="bd">
      ${sonuc ? `<div class="cm-cevap ${sonuc.ok ? 'ok' : 'red'}">${esc(sonuc.metin).replace(/\n/g, '<br>')}</div>` : ''}
      <div class="cm-istek">${CA.ISTEKLER.map(([k, ad, ac]) => `<button class="btn ${bekle ? '' : 'p'}" data-act="camiaGorus" data-v="${k}" ${bekle ? 'disabled' : ''}><b>${ad}</b><small>${ac}</small></button>`).join('')}</div>
      <div class="dim kucuk-yazi">${T('Başkanla ayda bir görüşebilirsin. İsteğini kabul ederse karşılığında senden söz ister; sözünü tutarsan güveni artar, tutmazsan unutmaz.', 'You can meet the chairman once a month. If he agrees, he asks for a promise in return; keep it and his trust grows, break it and he will not forget.')}</div>
    </div></div>
  </div>
  <div class="grid g2">
    <div class="pnl"><div class="cap">👥 ${T('Yönetim kurulu', 'The board')} <span>${kurul.filter(u => u.durum === 'destek').length}/${kurul.length} ${T('destek', 'for')}</span></div><div class="tw"><table class="lt cm-tb"><tbody>
      ${kurul.map(u => `<tr><td class="ad"><b>${esc(u.ad)}</b><br><span class="dim kucuk-yazi">${u.gorev}</span></td><td class="r">${DUR[u.durum][0]} ${DUR[u.durum][1]}</td></tr>`).join('')}
    </tbody></table></div></div>
    <div class="pnl"><div class="cap">🔭 ${T('Kulüp vizyonu', 'Club vision')} <span>${V.filter(v => v.tamam).length}/${V.length}</span></div><div class="bd"><ul class="cm-liste">
      ${V.map(v => `<li>${v.tamam ? '✅' : '⬜'} ${esc(v.yazi)} <span class="dim">(${v.tur === 'mali' ? (v.deger >= 0 ? T('artıda', 'positive') : T('ekside', 'negative')) : v.tur === 'sira' ? `${T('şu an', 'now')} ${v.deger || '-'}.` : v.tur === 'kupa' ? (v.deger ? T('finalde', 'in a final') : '—') : `${v.deger}/${v.hedef}`})</span></li>`).join('')}
    </ul><div class="dim kucuk-yazi">${T('Başkanın tarzına göre konan hedefler. Sezon sonunda karne çıkar; tutan hedefler güveni artırır.', "Targets set by the chairman's style. They are graded at the end of the season.")}</div></div></div>
  </div>
</div>`;
  const A3 = `<div class="cm"><div class="grid g2">
    <div class="pnl"><div class="cap">📣 ${T('Tribünler', 'The stands')} <span>${T('taraftar', 'fans')} ${tf}</span></div><div class="bd">
      ${CA.TRIBUNLER.map(([k, ad]) => `<div class="cm-sat"><span>${ad}</span><b>${c.tribun[k]}</b></div>${yuzde(c.tribun[k])}`).join('')}
      ${c.pankart.length ? `<div class="cm-pank">${c.pankart.slice(0, 4).map(p => `<div class="${p.tur === 'protesto' || p.tur === 'kotu' ? 'red' : 'ok'}"><span class="dim kucuk-yazi">${tarih(p.gun)} · ${esc(p.grup)}</span><br>🏳️ ${esc(p.yazi)}</div>`).join('')}</div>` : `<div class="dim kucuk-yazi">${T('Tribünler büyük maçlardan, derbilerden ve ağır yenilgilerden sonra pankartla konuşur.', 'The stands speak with banners after big games, derbies and heavy defeats.')}</div>`}
    </div></div>
    <div class="pnl"><div class="cap">📜 ${T('Sözler', 'Promises')} <span>${acikSoz.length} ${T('açık', 'open')}</span></div><div class="bd">
      ${acikSoz.length || eskiSoz.length ? `<ul class="cm-liste">${acikSoz.map(sozSatir).join('')}${eskiSoz.map(sozSatir).join('')}</ul>` : `<div class="dim">${T('Henüz başkana verilmiş bir söz yok.', 'No promises made to the chairman yet.')}</div>`}
    </div></div>
  </div></div>`;
  return ust + (sek === 'tribun' ? A3 : A1);
}

function toplantiSekmesi(S, UI) {
  const D = S.D, K = D.kulupler[S.kariyer.kulup], I = YN.isler(K), bekle = YN.toplantiBekle(S), son = S.kariyer.kurulToplanti, sonuc = UI.toplantiSonuc; UI.toplantiSonuc = null;
  const OY = { evet: '🟢', hayir: '🔴', cekimser: '🟡' };
  const sonHtml = son ? `<div class="cm-cevap ${son.kabul ? 'ok' : 'red'}"><b>${sonuc ? T('Toplantının sonucu', 'Meeting outcome') : T('Son toplantı', 'Last meeting')}</b> <span class="dim">${son.gun.slice(5).split('-').reverse().join('.')}</span><br>${esc(son.metin || '')}${son.oylar?.length && !son.veto ? `<div class="cm-oy">${son.oylar.map(o => `<span>${OY[o.oy]} ${esc(o.ad)} <i class="dim">${o.gorev}</i></span>`).join('')}</div>` : ''}</div>` : '';
  return `<div class="cm"><div class="grid g2">
    <div class="pnl"><div class="cap">🗳️ ${T('Yönetim kurulu toplantısı', 'Board meeting')} <span>${bekle ? T(`${bekle} gün sonra`, `in ${bekle} days`) : T('gündem açık', 'agenda open')}</span></div><div class="bd">
      ${sonHtml}
      <div class="cm-oneri">${YN.oneriler(S).map(o => `<button class="btn ${!bekle && !o.kapali ? '' : ''}" data-act="kurulToplanti" data-v="${o.k}" ${bekle || o.kapali ? 'disabled' : ''}><b>${o.ikon} ${o.ad}</b><small>${esc(o.kapali || o.ac)}</small></button>`).join('')}</div>
      <div class="dim kucuk-yazi">${T('Ayda bir toplantıya bir öneri götürebilirsin. Beş kurul üyesi kendi görevine göre oy verir; başkan veto edebilir. Kasada para yoksa mali işler hayır der.', 'You can take one proposal to the board each month. The five members vote by their own remits; the chairman can veto. Finance says no if the money is not there.')}</div>
    </div></div>
    <div class="pnl"><div class="cap">📒 ${T('Kulübün işleri', 'Club projects')}</div><div class="bd">
      <div class="kv cm-kv"><div><span>${T('Transfer bütçesi', 'Transfer budget')}</span><b>${paraYazi(K.butce)}</b></div><div><span>🏟️ ${T('Stadyum', 'Stadium')}</span><b>${K.stad.kapasite.toLocaleString('tr-TR')}</b></div><div><span>🏪 ${T('Mağaza', 'Stores')}</span><b>${I.magaza}</b></div><div><span>${T('Ticari gelir / sezon', 'Commercial / season')}</span><b>${paraYazi(YN.magazaGeliri(K))}</b></div></div>
      ${I.stadIs ? `<div>🏗️ ${T(`Stadyum inşaatı sürüyor: +${I.stadIs.ek.toLocaleString('tr-TR')} koltuk, ${I.stadIs.sezon} sezonunda açılır.`, `Stadium works under way: +${I.stadIs.ek.toLocaleString('en-GB')} seats, opening in ${I.stadIs.sezon}.`)}</div>` : ''}
      ${S.kariyer.tesisIs ? `<div>🏗️ ${T('Tesis inşaatı sürüyor', 'Facilities works under way')} (${esc(S.kariyer.tesisIs.tur)}), ${S.kariyer.tesisIs.bitis.split('-').reverse().join('.')}</div>` : ''}
      ${I.kredi.length ? I.kredi.map(k => `<div>🏦 ${T(`Kredi: ${paraYazi(k.tutar)}, sezon sonunda ${paraYazi(k.taksit)} taksit, ${k.kalan} taksit kaldı`, `Loan: ${paraYazi(k.tutar)}, ${paraYazi(k.taksit)} due each season end, ${k.kalan} left`)}</div>`).join('') : `<div class="dim">🏦 ${T('Kredi borcu yok.', 'No loans.')}</div>`}
    </div></div>
  </div></div>`;
}
function gorevSekmesi(S) {
  const yon = S.kariyer.sd || {};
  return `<div class="cm"><div class="pnl"><div class="cap">🧭 ${T('Kim neye karar verir', 'Who decides what')}</div><div class="tw"><table class="lt cm-gt"><tbody>
    ${YN.GOREVLER.map(([i, ad, is]) => `<tr><td class="cm-gi">${i}</td><td><b>${ad}</b><div class="dim kucuk-yazi">${is}</div></td></tr>`).join('')}
  </tbody></table></div></div>
  <div class="pnl"><div class="bd dim kucuk-yazi">${T(`Sözleşmeler şu an: ${yon.sozlesme === 'menajer' ? 'sen yönetiyorsun' : 'sportif direktör yeniliyor'} (Sportif Direktör ekranından değişir). Gelen teklifler her zaman sana gelir; 4 gün cevap vermezsen SD reddeder.`, `Contracts are currently ${yon.sozlesme === 'menajer' ? 'managed by you' : 'renewed by the director of football'} (change it on the DoF screen). Bids always come to you; if you do not reply within 4 days, the DoF rejects them.`)}</div></div></div>`;
}
