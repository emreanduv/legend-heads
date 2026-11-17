/* ⚖️ Federasyon ve medya: genel kurul (kurallar, gündem, oyumuz), hakemler, disiplin davaları ve itiraz, medya baskısı ve manşetler. */
import { esc } from './parca.js';
import { T, paraYazi } from '../core/metin.js';
import * as DZ from '../core/duzen.js';
import { kuralOf } from '../core/kural.js';

const tarih = g => g ? g.slice(5).split('-').reverse().join('.') : '';
const sekme = (UI, k, ad) => `<button class="sp ${(UI.duzenSekme || 'fed') === k ? 'on' : ''}" data-act="duzenSekme" data-v="${k}">${ad}</button>`;
const bar = v => `<div class="cm-bar"><i style="width:${Math.max(3, v)}%;background:${v >= 70 ? '#c8463c' : v >= 45 ? '#d9a21b' : '#2e9d5b'}"></i></div>`;

export function duzenEkran(S, UI) {
  const D = S.D, kar = S.kariyer;
  if (!kar || kar.issiz) return `<div class="pnl"><div class="bd dim">${T('Bu ekran bir kulübü yönetirken açılır.', 'This screen opens while you manage a club.')}</div></div>`;
  const { Q, Z, K } = DZ.duzenDurum(S), sek = UI.duzenSekme || 'fed';
  const ust = `<div class="ph"><h2>⚖️ ${T('Federasyon ve medya', 'FA and media')}</h2></div>${UI.bildirim ? `<div class="bildirim">${esc(UI.bildirim)}</div>` : ''}
  <div class="row pills cm-sek">${sekme(UI, 'fed', T('🏛️ Federasyon', '🏛️ The FA'))}${sekme(UI, 'disiplin', T('⚖️ Disiplin', '⚖️ Discipline'))}${sekme(UI, 'medya', T('📰 Medya', '📰 Media'))}</div>`;
  UI.bildirim = null;
  if (sek === 'disiplin') return ust + disiplin(S, Q);
  if (sek === 'medya') return ust + medya(S, Q, Z);
  const kn = Z.kanun, k = kuralOf(K), G = Z.gundem ? DZ.GUNDEM.find(g => g.kod === Z.gundem.kod) : null;
  return ust + `<div class="cm"><div class="grid g2">
    <div class="pnl"><div class="cap">🗳️ ${DZ.KURUM.kurul}</div><div class="bd">
      ${G ? `<div class="cm-cevap ${Z.gundem.oy ? 'ok' : ''}"><b>${T('Gündem', 'On the agenda')}:</b> ${G.ad}<br><span class="dim kucuk-yazi">${G.ac}</span><br>${Z.gundem.oy ? T(`Oyumuz: <b>${Z.gundem.oy === 'evet' ? 'evet' : 'hayır'}</b>. Karar yaz başında.`, `Our vote: <b>${Z.gundem.oy === 'evet' ? 'yes' : 'no'}</b>. Decided at the start of summer.`) : `<div class="row" style="margin-top:6px"><button class="btn pri kucuk" data-act="duzenOy" data-v="evet">✅ ${T('Evet', 'Yes')}</button><button class="btn kucuk" data-act="duzenOy" data-v="hayir">❌ ${T('Hayır', 'No')}</button></div>`}</div>` : `<div class="dim kucuk-yazi">${T('Genel kurulun gündemi her yıl 1 Nisan\'da açıklanır; kulübün oyu sana sorulur, karar yaz başında çıkar.', 'The assembly agenda is published every 1 April; you decide the club\'s vote and the result comes at the start of summer.')}</div>`}
      <div class="kv cm-kv">
        ${k ? `<div><span>${esc(k.ad)}</span><b>${k.max}</b></div>` : ''}
        <div><span>${T('Yayın geliri', 'TV income')}</span><b>×${kn.yayinK.toFixed(2)}</b></div>
        <div><span>${T('Ceza katsayısı', 'Fine multiplier')}</span><b>×${kn.cezaK.toFixed(2)}</b></div>
        <div><span>${T('VAR tartışması', 'VAR rows')}</span><b>×${kn.varK.toFixed(2)}</b></div>
      </div>
      ${Z.gecmis.length ? `<ul class="cm-liste">${Z.gecmis.slice(0, 6).map(x => `<li>${x.kabul ? '✅' : '❌'} <b>${x.yil}</b> ${esc(x.ad)} <span class="dim">(%${x.evet} ${T('evet', 'yes')}${x.bizim ? `, ${T('oyumuz', 'our vote')} ${x.bizim === 'evet' ? T('evet', 'yes') : T('hayır', 'no')}` : ''})</span></li>`).join('')}</ul>` : ''}
    </div></div>
    <div class="pnl"><div class="cap">🟨 ${DZ.KURUM.mhk} <span>${Z.hakem.length} ${T('hakem', 'referees')}</span></div><div class="tw"><table class="lt cm-tb"><tbody>
      ${Z.hakem.map(h => `<tr><td class="ad"><b>${esc(h.ad)}</b></td><td class="r">${h.dinlen && h.dinlen >= kar.gun ? `<span class="dim">${T('dinlendiriliyor', 'stood down')}</span>` : { kartci: T('🟨 kartı bol', '🟨 card-happy'), akici: T('⏩ oyunu akıtır', '⏩ lets it flow'), tartismali: T('❓ tartışmalı', '❓ divisive') }[h.tarz]}</td></tr>`).join('')}
    </tbody></table></div><div class="bd dim kucuk-yazi">${T('Büyük maçların hakemi bir gün önce açıklanır. Kıl payı kaybedilen maçlardan sonra VAR tartışması çıkabilir; tavrını sen seçersin.', 'Referees for big games are named the day before. After narrow defeats a VAR row may erupt; you choose how to react.')}</div></div>
  </div></div>`;
}
function disiplin(S, Q) {
  const L = Q.davalar || [], kar = S.kariyer;
  const DUR = { kesin: T('kesinleşmedi · itiraz edilebilir', 'can be appealed'), itiraz: T('tahkimde', 'under appeal'), iptal: T('✅ tahkim kaldırdı', '✅ overturned'), yarim: T('🌓 yarıya indi', '🌓 halved'), onama: T('❌ onandı', '❌ upheld') };
  return `<div class="cm"><div class="pnl"><div class="cap">⚖️ ${DZ.KURUM.pfdk} ${T('ve', '&')} ${DZ.KURUM.tahkim} <span>${L.length}</span></div><div class="bd">
    ${Q.kenar ? `<div class="cm-cevap red">${T(`Saha kenarı cezan sürüyor: ${Q.kenar} maç daha tribünden yöneteceksin.`, `Touchline ban: ${Q.kenar} more match(es) from the stands.`)}</div>` : ''}
    ${L.length ? L.map(d => `<div class="bek"><div><b>${tarih(d.gun)}</b> ${esc(d.metin)}<div class="dim">${[d.para ? paraYazi(d.para) : '', d.mac ? T(`${d.mac} maç men`, `${d.mac}-match ban`) : '', d.seyircisiz ? (d.seyircisiz < 1 ? T('1 maç tribün kapatma', 'one stand closed') : T(`${d.seyircisiz} maç seyircisiz`, `${d.seyircisiz} behind closed doors`)) : ''].filter(Boolean).join(' · ')} · ${d.durum === 'kesin' && kar.gun > d.itirazSon ? T('kesinleşti', 'final') : DUR[d.durum]}</div></div>
      ${d.durum === 'kesin' && kar.gun <= d.itirazSon ? `<div class="row"><button class="btn kucuk" data-act="duzenItiraz" data-v="${d.id}">📜 ${T('İtiraz et', 'Appeal')}</button></div>` : ''}</div>`).join('') : `<div class="dim">${T('Temiz sicil. Hakem eleştirisi, tribün olayları ve kart rekorları disiplin kuruluna sevk edilir.', 'Clean record. Criticising referees, crowd trouble and card records are referred to the disciplinary board.')}</div>`}
  </div></div></div>`;
}
function medya(S, Q, Z) {
  const M = Q.medya, md = k => DZ.MEDYA.find(x => x.k === k);
  return `<div class="cm"><div class="grid g2">
    <div class="pnl"><div class="cap">🌡️ ${T('Medya baskısı', 'Media pressure')} <span>${M.baski}/100</span></div><div class="bd">${bar(M.baski)}
      <div class="dim kucuk-yazi">${M.baski >= 70 ? T('Basın üstüne geliyor; başkanın sabrı her hafta biraz daha azalıyor.', 'The press are on your back; the chairman\'s patience thins every week.') : M.baski <= 30 ? T('Basın arkanda; yönetim rahat.', 'The press are with you; the board is relaxed.') : T('Basın bekle-gör modunda.', 'The press are waiting to see.')}</div>
      ${DZ.MEDYA.map(x => `<div class="cm-sat"><span>${x.ikon} <b>${x.ad}</b> <i class="dim">${x.tur}</i></span><span class="dim">${esc(Z.yazar[x.k])}</span></div>`).join('')}
    </div></div>
    <div class="pnl"><div class="cap">📰 ${T('Manşetler', 'Headlines')}</div><div class="bd">
      ${(M.haftalik || []).length ? M.haftalik.map(w => `<div class="dim kucuk-yazi">${tarih(w.gun)}</div>${w.h.map(h => `<div>${md(h.k)?.ikon || ''} <b>${md(h.k)?.ad || ''}:</b> ${esc(h.b)}</div>`).join('')}`).join('') : `<div class="dim">${T('Sezon başlayınca her pazartesi manşetler burada.', 'Headlines appear here every Monday once the season starts.')}</div>`}
      ${(M.kose || []).length ? `<div class="cap" style="margin-top:8px">✍️ ${T('Köşe yazıları', 'Columns')}</div>${M.kose.map(k => `<div><span class="dim kucuk-yazi">${tarih(k.gun)} · ${md(k.k)?.ad} · ${esc(k.yazar)}</span><br>"${esc(k.yazi)}"</div>`).join('')}` : ''}
    </div></div>
  </div></div>`;
}
