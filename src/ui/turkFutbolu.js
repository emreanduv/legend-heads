/* 🇹🇷 Türk futbolu (4.35): ülke puanı, milli takım ve yurt dışındaki oyuncular tek ekranda. */
import { esc, tchip } from './parca.js';
import { MEVKI } from '../data/ozellikler.js';
import { T, A, C, paraYazi, gunAy } from '../core/metin.js';
import * as MT from '../core/millitakim.js';
import * as ML from '../core/milli.js';
import { kupaBilgi } from '../core/kupa.js';
import { ulkeSirala, kulupPuanlari, yurtDisindakiler } from '../core/ulkePuani.js';

const UY = 'TR', LIG = 'tr', mevkiEt = m => `<span class="mv g-${MEVKI[m]?.grup || 'O'}">${m}</span>`;
const say = (v, h = 3) => v == null ? '–' : v.toFixed(h).replace('.', T(',', '.'));
const kulup = K => tchip({ ...K, ad: A(K.ad) }, true);
const adi = o => `${o.ad} ${o.soyad}`.trim();

function puanPaneli(D, sz) {
  const { yillar, L } = ulkeSirala(D, sz), ben = L.find(x => x.lig === LIG); if (!ben) return '';
  const ust = L[ben.sira - 2], alt = L[ben.sira], K = kulupPuanlari(sz, D).filter(x => x.lig === LIG), ulke = lk => MT.ulkeAd(lk.toUpperCase());
  const yil = y => `${String(y).slice(2)}/${String(y + 1).slice(2)}`;
  return `<div class="pnl"><div class="cap">🇪🇺 ${T('Ülke puanı', 'Country points')} <span>${T(`${ben.sira}. sıra`, `rank ${ben.sira}`)} · ${say(ben.top)}</span></div>
    <div class="bd"><p>${[ust ? T(`Bir üstteki ${ulke(ust.lig)} ile fark ${say(ust.top - ben.top)}.`, `${ulke(ust.lig)} above are ${say(ust.top - ben.top)} ahead.`) : T('Listenin başındayız.', 'We lead the table.'), alt ? T(`Bir alttaki ${ulke(alt.lig)} ${say(ben.top - alt.top)} geride.`, `${ulke(alt.lig)} below are ${say(ben.top - alt.top)} behind.`) : ''].join(' ')}</p></div>
    <div class="tw"><table class="lt"><thead><tr><th class="c">#</th><th>${T('Ülke', 'Country')}</th>${yillar.map((y, i) => `<th class="r${i < 4 ? ' gizle-tel' : ''}">${yil(y)}</th>`).join('')}<th class="r">${T('Toplam', 'Total')}</th></tr></thead><tbody>
    ${L.map(x => `<tr class="${x.lig === LIG ? 'me' : ''}"><td class="c">${x.sira}</td><td class="ad">${MT.ulkeBayrak(x.lig.toUpperCase())} ${esc(ulke(x.lig))}</td>${x.y.map((v, i) => `<td class="r${i < 4 ? ' gizle-tel' : ''}">${say(v)}</td>`).join('')}<td class="r"><b>${say(x.top)}</b></td></tr>`).join('')}</tbody></table></div>
    <div class="cap">${T('Kulüplerimiz bu sezon', 'Our clubs this season')} <span>${K.length}</span></div><div class="tw"><table class="lt"><tbody>
    ${K.map(x => `<tr><td class="ad">${kulup(D.kulupler[x.id])}<div class="dim kucuk-yazi">${esc(A(kupaBilgi(x.kupa).ad))}</div></td><td class="c">${T(`${x.g}G ${x.b}B ${x.m}M`, `${x.g}W ${x.b}D ${x.m}L`)}</td><td class="r"><b>${say(x.puan, 1)}</b></td></tr>`).join('') || `<tr><td class="dim">${T('Bu sezon Avrupa kupalarında kulübümüz yok.', 'We have no club in Europe this season.')}</td></tr>`}</tbody></table></div>
    <div class="bd dim kucuk-yazi">${T('Kulüplerin puanı katılan kulüp sayısına bölünür; sıralama son beş sezonun toplamıdır. 2025-26 ve öncesi gerçek puanlar (kaynak: Bert Kassies, kassiesa.net), oyundaki sezonlar sadeleştirilmiş hesap. Yalnız ligi oyunda olan ülkeler listelenir; sıralama Avrupa kontenjanını değiştirmez.', 'Club points are divided by the number of clubs taking part; the ranking adds up the last five seasons. Seasons up to 2025-26 are real (source: Bert Kassies, kassiesa.net), seasons played in the game use a simplified formula. Only countries with a league in the game are listed; the ranking does not change European places.')}</div></div>`;
}
function milliPaneli(D, kar) {
  const S = MT.ulkeSirasi(D), sira = S.findIndex(x => x[0] === UY) + 1; if (!sira) return '';
  const gun = kar.gun || D.bugun || '', kadro = [...ML.cagrilanlar(D, gun, kar.milli)].map(([id, n]) => [D.oyuncular[id], n]).filter(([o]) => o?.uyruk === UY).sort((a, b) => a[1] - b[1]).map(x => x[0]);
  const dis = kadro.filter(o => D.kulupler[o.kulup]?.lig.slice(0, 2) !== LIG).length, yas = kadro.length ? kadro.reduce((a, o) => a + o.yas, 0) / kadro.length : 0;
  const ben = kar.milli?.uy === UY, x = ben ? MT.siradaki(kar) : null, t = MT.yaklasan(UY, gun)[0];
  const satir = (a, b) => `<div><span>${a}</span><b>${b}</b></div>`;
  return `<div class="pnl"><div class="cap">${MT.ulkeBayrak(UY)} ${T('Milli takım', 'National team')} <span>${T(`dünya güç sırası ${sira}.`, `world strength rank ${sira}`)}</span></div><div class="bd">
    <div class="kv tv-kv">${satir(T('Çağrılacak oyuncu', 'Likely call-ups'), kadro.length)}${satir(T('Yurt dışından', 'Based abroad'), dis)}${satir(T('Yaş ortalaması', 'Average age'), say(yas, 1))}${t ? satir(T('Önümüzdeki turnuva', 'Next tournament'), esc(C(t.ad))) : ''}${x ? satir(T('Sıradaki maç', 'Next match'), `${esc(MT.ulkeAd(x.rak))} · ${esc(gunAy(x.gun))}`) : ''}</div>
    <div class="row"><button class="btn pri" data-act="milliGor" data-v="${UY}">📋 ${T('Kadroyu gör', 'See the squad')}</button><button class="btn" data-act="nav" data-v="millitakim">🌍 ${ben ? T('Takımımı yönet', 'Manage my team') : T('Milli takım görevi', 'National team job')}</button></div></div></div>`;
}
function gurbetPaneli(S, UI) {
  const D = S.D, sz = S.kariyer.sezon, tum = yurtDisindakiler(D, UY, LIG), f = UI.tfYas === '21' ? '21' : '', L = f ? tum.filter(o => o.yas <= 21) : tum, n = UI.tfHepsi ? L.length : 20;
  return `<div class="pnl"><div class="cap">✈️ ${T('Yurt dışındaki Türkler', 'Turkish players abroad')} <span>${L.length}</span></div>
    <div class="bd"><div class="row pills"><button class="sp ${f ? '' : 'on'}" data-act="tfYas" data-v="">${T('Hepsi', 'All')}</button><button class="sp ${f ? 'on' : ''}" data-act="tfYas" data-v="21">${T('21 yaş ve altı', '21 and under')}</button></div></div>
    <div class="tw"><table class="lt"><thead><tr><th></th><th>${T('Oyuncu', 'Player')}</th><th class="c">${T('Maç', 'Apps')}</th><th class="c">${T('Gol', 'Goals')}</th><th class="c gizle-tel">${T('Asist', 'Assists')}</th><th class="r">${T('Değer', 'Value')}</th></tr></thead><tbody>
    ${L.slice(0, n).map(o => `<tr class="click" data-act="oyuncu" data-v="${o.id}"><td>${mevkiEt(o.mevki)}</td><td class="ad"><b>${esc(adi(o))}</b> <span class="dim kucuk-yazi">${o.yas}</span><div class="kucuk-yazi">${kulup(D.kulupler[o.kulup])}</div></td><td class="c">${sz?.mac?.[o.id] || 0}</td><td class="c">${sz?.gol?.[o.id] || 0}</td><td class="c gizle-tel">${sz?.asist?.[o.id] || 0}</td><td class="r">${paraYazi(o.deger)}</td></tr>`).join('') || `<tr><td class="dim">${T('Oyuncu yok.', 'No players.')}</td></tr>`}</tbody></table></div>
    ${L.length > n ? `<div class="bd"><button class="btn" data-act="tfHepsi">${T(`Hepsini göster (${L.length})`, `Show all (${L.length})`)}</button></div>` : ''}</div>`;
}
export function turkFutboluEkran(S, UI) {
  const D = S.D, kar = S.kariyer;
  return `<div data-ceviri="yok"><div class="ph"><h2>${MT.ulkeBayrak(UY)} ${T('Türk futbolu', 'Turkish football')}</h2></div>
    ${milliPaneli(D, kar)}${puanPaneli(D, kar.sezon)}${gurbetPaneli(S, UI)}</div>`;
}
