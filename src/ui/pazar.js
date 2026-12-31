/* Transfer masası: 🔍 Oyuncu bul, ⭐ Takip listem, ⚖️ Karşılaştır (core/takip.js) */
import { esc, tchip, para, haftalik, yildizHtml, ozRenk } from './parca.js';
import { MEVKI, MEVKI_SIRA, OZELLIK, OZ_AD } from '../data/ozellikler.js';
import { OZ_EN } from '../core/gelisim.js';
import { oyuncuAdi, yildiz } from '../core/dunya.js';
import { DILK, T } from '../core/metin.js';
import * as ML from '../core/milli.js';
import * as MT from '../core/millitakim.js';
import * as MZ from '../core/muzakere.js';
import * as TK from '../core/takip.js';
import { formOrt } from '../core/taktik.js';
import { YREF } from './ekranlar.js';

const ozAdi = k => DILK.en ? OZ_EN[k] : OZ_AD[k];
const mvEt = m => `<span class="mv g-${MEVKI[m].grup}">${m}</span>`;
export const takipDugme = (S, o, uzun = false) => { if (!S.kariyer || o.kulup === S.kariyer.kulup) return ''; const v = TK.takipte(S.kariyer, o.id);
  const ad = v ? T('Takipten çıkar', 'Remove from shortlist') : T('Takibe al', 'Add to shortlist');
  return `<button class="${uzun ? 'tb' : 'pz-y'}${v ? ' on' : ''}" data-act="takip" data-v="${o.id}" aria-pressed="${v}" aria-label="${esc(`${ad}: ${oyuncuAdi(o)}`)}" title="${ad}" data-ceviri="yok">${v ? '★' : '☆'}${uzun ? ` ${v ? T('Takipte', 'Shortlisted') : ad}` : ''}</button>`; };
const karsDugme = (UI, o) => { const v = (UI.kars || []).includes(o.id); return `<button class="pz-k${v ? ' on' : ''}" data-act="kars" data-v="${o.id}" aria-pressed="${v}" aria-label="${esc(`${T('Karşılaştırmaya ekle', 'Add to comparison')}: ${oyuncuAdi(o)}`)}" title="${T('Karşılaştırmaya ekle', 'Add to comparison')}" data-ceviri="yok">⚖️</button>`; };

function tablo(S, UI, L, bos, takip = false) {
  const D = S.D, a = UI.pzS?.a || 'ca', y = UI.pzS?.y || -1, ozL = (UI.pzF?.oz || []).filter(([k, v]) => k && +v).map(x => x[0]);
  const th = (k, ad, cls = '', ip = '') => `<th class="${cls} srt ${a === k ? (y > 0 ? 'asc' : 'desc') : ''}" data-act="pzSira" data-v="${k}"${ip ? ` title="${esc(ip)}"` : ''}>${ad}</th>`;
  const ozH = (o, k) => { const v = TK.gorulen(S, o, k); return `<td class="c"><b class="rt ${ozRenk(v)}">${MZ.bilinir(S, o) ? v : `~${v}`}</b></td>`; };
  const satir = o => { const k = D.kulupler[o.kulup], bil = MZ.bilinir(S, o), x = S.kariyer.takip?.[o.id];
    return `<tr class="click" data-act="oyuncu" data-v="${o.id}"><td class="pz-d">${takipDugme(S, o)}${karsDugme(UI, o)}</td><td>${mvEt(o.mevki)}</td><td class="adk">${MT.ulkeBayrak(o.uyruk)} <b>${esc(oyuncuAdi(o))}</b></td><td class="c">${o.yas}</td>
      <td>${k ? tchip(k, true) : `<span class="dim">${o.durum === 'yurtdisi' ? T('yurt dışı', 'abroad') : T('serbest', 'free')}</span>`}</td>${ozL.map(z => ozH(o, z)).join('')}<td>${yildizHtml(yildiz(o.ca, YREF))}</td><td class="gizle-tel">${bil ? yildizHtml(yildiz(o.pa, YREF), 'var(--green)') : `<span class="dim" title="${T('Scout gönderince görünür', 'Send a scout to find out')}">?</span>`}</td>
      <td class="r">${para(o.deger)}${takip && x?.d0 && x.d0 !== o.deger ? ` <i class="kd-ok2 ${o.deger > x.d0 ? 'u' : 'd'}">${o.deger > x.d0 ? '▲' : '▼'}</i>` : ''}</td><td class="r gizle-tel">${o.kulup ? haftalik(o.sozlesme.maas) : '—'}</td><td class="c gizle-tel">${o.kulup ? o.sozlesme.bitis : '—'}</td><td class="c gizle-tel dim">%${MZ.bilgiYuzde(S, o)}</td></tr>`; };
  if (!L.length) return `<div class="pnl"><div class="bd dim">${bos}</div></div>`;
  return `<div class="pnl"><div class="tw"><table class="kadro pz-t"><thead><tr><th></th>${th('mevki', T('Mevki', 'Position'))}${th('ad', T('Oyuncu', 'Player'))}${th('yas', T('Yaş', 'Age'), 'c')}<th>${T('Kulüp', 'Club')}</th>${ozL.map(z => th(`oz:${z}`, ozAdi(z), 'c')).join('')}${th('ca', T('Yetenek', 'Ability'))}${th('pa', T('Potansiyel', 'Potential'), 'gizle-tel')}${th('deger', T('Değer', 'Value'), 'r')}${th('maas', T('Maaş', 'Wage'), 'r gizle-tel')}${th('soz', T('Sözleşme', 'Contract'), 'c gizle-tel')}${th('bilgi', T('Bilgi', 'Known'), 'c gizle-tel', T('Scoutlarının bu oyuncuyu ne kadar tanıdığı', 'How well your scouts know this player'))}</tr></thead><tbody>${L.map(satir).join('')}</tbody></table></div></div>`;
}
function karsCubuk(S, UI) {
  const K = (UI.kars || []).map(id => S.D.oyuncular[id]).filter(Boolean); if (!K.length) return '';
  return `<div class="pz-kc" data-ceviri="yok"><span>⚖️ ${K.map(o => `<b>${esc(oyuncuAdi(o))}</b>`).join(` ${T('ile', 'v')} `)}${K.length < 2 ? ` · ${T('bir oyuncu daha seç', 'pick one more player')}` : ''}</span><span class="row">${K.length === 2 ? `<button class="btn pri kucuk" data-act="nav" data-v="karsilastir">${T('Karşılaştır', 'Compare')}</button>` : ''}<button class="btn kucuk" data-act="karsSil">${T('Temizle', 'Clear')}</button></span></div>`;
}
export function oyuncuBul(S, UI) {
  const D = S.D, F = UI.pzF ||= {}, n = UI.pzN || 50;
  const sec = (ad, deger, opts, et) => `<select data-pzf="${ad}"${et ? ` aria-label="${esc(et)}"` : ''}>${opts.map(([v, t]) => `<option value="${v}" ${String(deger ?? '') === String(v) ? 'selected' : ''}>${esc(t)}</option>`).join('')}</select>`;
  const uy = Object.entries(ML.ulkeler(D)).filter(([, L]) => L.length >= 5).map(([u]) => [u, MT.ulkeAd(u)]).sort((a, b) => a[1].localeCompare(b[1], 'tr'));
  const oz = [['', '—'], ...[...OZELLIK.teknik, ...OZELLIK.zihinsel, ...OZELLIK.fiziksel, ...OZELLIK.kaleci].map(([k]) => [k, ozAdi(k)])], h = T('Hepsi', 'All');
  const tum = TK.sirala(S, TK.pazarSuz(S, F), UI.pzS?.a, UI.pzS?.y);
  const kutu = (k, t) => `<label class="ara-c"><input type="checkbox" data-pzf="${k}" ${F[k] ? 'checked' : ''}> ${t}</label>`;
  return `<div class="ph"><h2>🔍 ${T('Oyuncu bul', 'Find players')}</h2><span class="r">${tum.length.toLocaleString(DILK.en ? 'en-GB' : 'tr-TR')} ${T('oyuncu', 'players')} · ${T('bütçen', 'budget')} ${para(D.kulupler[S.kariyer.kulup].butce)}</span></div>
  <div class="pnl"><div class="bd pz-f"><div class="ara-f">
    <label>${T('Mevki', 'Position')}${sec('mv', F.mv, [['', h], ['D', T('Savunma', 'Defence')], ['O', T('Orta saha', 'Midfield')], ['F', T('Hücum', 'Attack')], ...MEVKI_SIRA.map(m => [m, MEVKI[m].ad])])}</label>
    <label>${T('Yaş', 'Age')}<span class="row">${sec('yasA', F.yasA, [['', T('en az', 'min')], ...[16, 18, 20, 21, 23, 25, 28, 30].map(x => [x, x])], T('En küçük yaş', 'Minimum age'))}${sec('yasB', F.yasB, [['', T('en çok', 'max')], ...[19, 21, 23, 25, 28, 30, 33].map(x => [x, x])], T('En büyük yaş', 'Maximum age'))}</span></label>
    <label>${T('Lig', 'League')}${sec('lig', F.lig, [['', h], ...Object.values(D.ligler).map(l => [l.kod, l.ad])])}</label>
    <label>${T('Uyruk', 'Nationality')}${sec('uy', F.uy, [['', h], ...uy])}</label>
    <label>${T('Değer en çok', 'Max value')}${sec('deger', F.deger, [['', T('sınırsız', 'any')], ...[0.5, 1, 2, 5, 10, 20, 50, 100].map(x => [x, T(`${String(x).replace('.', ',')} M €`, x < 1 ? `€${x * 1e3}k` : `€${x}m`)])])}</label>
    ${[0, 1, 2].map(i => `<label>${T(`Özellik ${i + 1}`, `Attribute ${i + 1}`)}<span class="row">${sec(`oz${i}k`, F.oz?.[i]?.[0], oz)}${sec(`oz${i}v`, F.oz?.[i]?.[1], [['', T('en az', 'min')], ...[8, 10, 12, 13, 14, 15, 16, 17, 18].map(x => [x, x])], T(`Özellik ${i + 1} en az`, `Attribute ${i + 1} minimum`))}</span></label>`).join('')}
  </div><div class="row">${kutu('ikinci', T('Yan mevkisi de olabilir', 'Include secondary positions'))}${kutu('butce', T('Bütçeme uygun', 'Within my budget'))}${kutu('biten', T('Sözleşmesi bitiyor', 'Contract expiring'))}${kutu('serbest', T('Yalnız serbest oyuncular', 'Free agents only'))}<button class="btn kucuk" data-act="pzTemizle">✖ ${T('Süzgeci temizle', 'Clear filters')}</button></div></div></div>
  ${karsCubuk(S, UI)}${tablo(S, UI, tum.slice(0, n), T('Bu süzgece uyan oyuncu yok. Bir şartı gevşet.', 'No player matches. Try loosening a filter.'))}
  ${tum.length > n ? `<div class="row pz-daha"><button class="btn" data-act="pzDaha">${T('50 oyuncu daha göster', 'Show 50 more')}</button></div>` : ''}`;
}
export function takipListem(S, UI) {
  const L = Object.keys(S.kariyer.takip || {}).map(id => S.D.oyuncular[id]).filter(Boolean);
  return `<div class="ph"><h2>⭐ ${T('Takip listem', 'My shortlist')}</h2><span class="r">${L.length} / ${TK.TAKIP_EN}</span></div>${karsCubuk(S, UI)}
  ${tablo(S, UI, TK.sirala(S, L, UI.pzS?.a, UI.pzS?.y), T('Listen boş. Oyuncu bul ekranında ya da oyuncunun sayfasında ☆ işaretine bas; kulübü, sözleşmesi ya da değeri değişince haber veririz.', 'Your shortlist is empty. Press ☆ in Find players or on a player page; you will hear when his club, contract or value changes.'), true)}`;
}
export function karsilastir(S, UI) {
  const D = S.D, [A, B] = (UI.kars || []).map(id => D.oyuncular[id]);
  if (!A || !B) return `<div class="pnl"><div class="bd dim">${T('Karşılaştırmak için iki oyuncu seç.', 'Pick two players to compare.')}</div></div>`;
  const kl = A.mevki === 'KL' && B.mevki === 'KL', grup = [[kl ? T('Kalecilik', 'Goalkeeping') : T('Teknik', 'Technical'), kl ? OZELLIK.kaleci : OZELLIK.teknik], [T('Zihinsel', 'Mental'), OZELLIK.zihinsel], [T('Fiziksel', 'Physical'), OZELLIK.fiziksel]];
  const goster = (o, k) => MZ.bilinir(S, o) ? TK.gorulen(S, o, k) : MZ.ozAralik(S, o, k).join('–'); let a = 0, b = 0;
  const sat = ([k]) => { const x = TK.gorulen(S, A, k), z = TK.gorulen(S, B, k); if (x > z) a++; else if (z > x) b++;
    return `<div class="kz-s"><b class="rt ${ozRenk(x)} ${x > z ? 'iyi' : ''}">${goster(A, k)}</b><span class="kz-c a"><i style="width:${x * 5}%"></i></span><span class="kz-ad">${ozAdi(k)}</span><span class="kz-c b"><i style="width:${z * 5}%"></i></span><b class="rt ${ozRenk(z)} ${z > x ? 'iyi' : ''}">${goster(B, k)}</b></div>`; };
  const G = grup.map(([ad, L]) => `<div class="pnl"><div class="cap">${ad}</div><div class="bd">${L.map(sat).join('')}</div></div>`).join('');
  const kim = o => { const k = D.kulupler[o.kulup]; return `<div class="kz-k"><h3 class="click" data-act="oyuncu" data-v="${o.id}">${mvEt(o.mevki)} ${esc(oyuncuAdi(o))}</h3><div>${k ? `<span class="gizle-tel">${tchip(k)}</span><span class="tel">${tchip(k, true)}</span>` : T('Serbest oyuncu', 'Free agent')} ${takipDugme(S, o)}</div></div>`; };
  const bil = [[T('Yaş', 'Age'), o => o.yas], [T('Yetenek', 'Ability'), o => yildizHtml(yildiz(o.ca, YREF))], [T('Potansiyel', 'Potential'), o => MZ.bilinir(S, o) ? yildizHtml(yildiz(o.pa, YREF), 'var(--green)') : '?'], [T('Son form', 'Form'), o => formOrt(o)?.toFixed(1) ?? '—'],
    [T('Boy', 'Height'), o => `${o.boy} cm`], [T('Ayak', 'Foot'), o => o.ayak], [T('Değer', 'Value'), o => para(o.deger)], [T('Maaş', 'Wage'), o => o.kulup ? haftalik(o.sozlesme.maas) : '—'], [T('Sözleşme', 'Contract'), o => o.kulup ? o.sozlesme.bitis : '—']];
  return `<div class="ph"><h2>⚖️ ${T('Karşılaştır', 'Compare')}</h2><span class="r"><button class="btn kucuk" data-act="karsSil">${T('Temizle', 'Clear')}</button></span></div>
  <div class="pnl"><div class="bd kz-ust">${kim(A)}<div class="kz-skor"><b>${a}</b><small>${T('özellikte önde', 'attributes ahead')}</small><b>${b}</b></div>${kim(B)}</div>
    <div class="kz-bil">${bil.map(([ad, f]) => `<div class="kz-b"><b>${f(A)}</b><span>${ad}</span><b>${f(B)}</b></div>`).join('')}</div></div>
  <div class="kz-g">${G}</div>${MZ.bilinir(S, A) && MZ.bilinir(S, B) ? '' : `<p class="dim kd-not">${T('Aralıkla yazılanlar scout tahminidir; scout gönderdikçe netleşir.', 'Ranges are scouting estimates; send a scout for a clearer picture.')}</p>`}`;
}
