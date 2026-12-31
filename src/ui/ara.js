/* 🔎 Arama (CM/FM'deki "Oyuncu ara" + hızlı arama) ve 🌍 Milli takımlar.
   - Hızlı arama: yazdıkça oyuncu, kulüp, lig ve milli takım (Türkçe harf duyarsız, "ı/i", "ş/s" aynı).
   - Ayrıntılı arama: mevki, yaş, uyruk, lig, değer üst sınırı, sözleşmesi biten, serbest; sıralama.
   - Milli takımlar: bütün ülkeler güç sırasıyla; ülke sayfasında son kadrolar (ne zaman, hangi ara/turnuva), olası kadro,
     her oyuncunun kulübü, milli maç, milli gol, çağrı sayısı ve son çağrı tarihi. */
import { esc, tchip, para } from './parca.js';
import { MEVKI, MEVKI_SIRA } from '../data/ozellikler.js';
import { T } from '../core/metin.js';
import * as ML from '../core/milli.js';
import * as MT from '../core/millitakim.js';
import { hash } from '../core/rng.js';

/* gerçek adla arama: veride gerçek ad yok, yalnız sözcüklerinin özeti (o.ara). Aynı sadeleştirme ve FNV, kadro_turet.py ile birebir:
   Ad soyad ya da yalnız soyad yazınca oyundaki türetilmiş adıyla bulunur. */
const katlaG = s => String(s || '').replace(/İ/g, 'i').replace(/I/g, 'i').replace(/ı/g, 'i').toLowerCase().replace(/ß/g, 'ss').replace(/ø/g, 'o').replace(/đ/g, 'd').replace(/ł/g, 'l').replace(/æ/g, 'ae').replace(/œ/g, 'oe')
  .normalize('NFD').replace(/[\u0300-\u036f]/g, '').split(/[^a-z0-9]+/).filter(t => t.length >= 2);
const gercekUyar = (o, H) => H.length && Array.isArray(o.ara) && H.every(h => o.ara.includes(h));

const kat = s => String(s || '').toLocaleLowerCase('tr').replace(/[ıi̇]/g, 'i').replace(/ş/g, 's').replace(/ğ/g, 'g').replace(/ü/g, 'u').replace(/ö/g, 'o').replace(/ç/g, 'c').normalize('NFD').replace(/[̀-ͯ]/g, '');
let IDX = null, IDXN = -1;
function indeks(D) {
  const n = Object.keys(D.oyuncular).length + Object.keys(D.kulupler).length;
  if (IDX && IDXN === n && IDX.D === D) return IDX;
  IDX = { D, o: Object.values(D.oyuncular).map(o => [kat(`${o.ad} ${o.soyad}`), o]), k: Object.values(D.kulupler).filter(k => !k.hafif || D.ligler[k.lig]).map(k => [kat(`${k.ad} ${k.kisa} ${k.sehir || ''}`), k]) };
  IDXN = n; return IDX;
}
const tarihK = g => g ? new Date(g + 'T12:00:00Z').toLocaleDateString('tr-TR', { day: 'numeric', month: 'short', year: 'numeric' }) : '—';
const DAR = () => typeof window !== 'undefined' && window.innerWidth < 600;
const kulupHucre = (D, o) => { const k = D.kulupler[o.kulup]; return k ? `<span class="click" data-act="kulup" data-v="${k.id}" title="${esc(k.ad)}">${tchip(k, DAR())}</span>` : `<span class="dim">${o.durum === 'serbest' ? T('serbest', 'free agent') : o.durum === 'yurtdisi' ? T('yurt dışı', 'abroad') : '—'}</span>`; };
const oySatir = (D, o, ek = '') => `<tr class="click" data-act="oyuncu" data-v="${o.id}"><td>${MEVKI[o.mevki]?.kisa || o.mevki}</td><td class="ad">${MT.ulkeBayrak(o.uyruk)} <b>${esc(`${o.ad} ${o.soyad}`.trim())}</b></td><td class="c">${o.yas}</td><td>${kulupHucre(D, o)}</td><td class="r">${ek || para(o.deger)}</td></tr>`;

/* hızlı arama sonuçları (yazdıkça yalnız bu kısım yenilenir) */
export function araSonuc(S, q) {
  const D = S.D, s = kat(q).trim();
  if (s.length < 2) return `<div class="dim">${T('En az iki harf yaz: oyuncu, kulüp, lig ya da ülke.', 'Type at least two letters: a player, club, league or country.')}</div>`;
  const I = indeks(D), P = s.split(/\s+/);
  const uyar = ad => { const W = ad.split(/[\s\-'.]+/); return P.every(p => W.some(w => w.startsWith(p))); };   // kelime başından: "ist" → İstanbul, Macaristan değil
  const H = katlaG(q).map(hash);
  const O = I.o.filter(([ad, o]) => uyar(ad) || gercekUyar(o, H)).map(x => x[1]).sort((a, b) => b.ca - a.ca).slice(0, 40);
  const K = I.k.filter(([ad]) => uyar(ad)).map(x => x[1]).sort((a, b) => (b.itibar ?? 0) - (a.itibar ?? 0)).slice(0, 12);
  const L = Object.values(D.ligler).filter(l => uyar(kat(l.ad))).slice(0, 6);
  const U = Object.keys(ML.ulkeler(D)).filter(u => uyar(kat(MT.ulkeAd(u))) || kat(u) === s).slice(0, 6);
  if (!O.length && !K.length && !L.length && !U.length) return `<div class="dim">${T('Sonuç yok.', 'No results.')}</div>`;
  return `${U.length ? `<div class="ara-g">${U.map(u => `<button class="btn kucuk" data-act="milliGor" data-v="${u}">${MT.ulkeBayrak(u)} ${esc(MT.ulkeAd(u))} ${T('milli takımı', 'national team')}</button>`).join('')}</div>` : ''}
  ${L.length ? `<div class="ara-g">${L.map(l => `<button class="btn kucuk" data-act="ligGor" data-v="${l.kod}">🏆 ${esc(l.ad)}</button>`).join('')}</div>` : ''}
  ${K.length ? `<div class="cap-k">🛡️ ${T('Kulüpler', 'Clubs')} <span>${K.length}</span></div><div class="ara-g">${K.map(k => `<span class="click" data-act="kulup" data-v="${k.id}">${tchip(k)}</span>`).join(' ')}</div>` : ''}
  ${O.length ? `<div class="cap-k">👤 ${T('Oyuncular', 'Players')} <span>${O.length}${O.length === 40 ? '+' : ''}</span></div><div class="tw"><table class="lt ara-tb"><tbody>${O.map(o => oySatir(D, o)).join('')}</tbody></table></div>` : ''}`;
}

/* ayrıntılı arama */
function filtreli(S, F) {
  const D = S.D, I = indeks(D);
  let L = I.o.map(x => x[1]).filter(o => (o.kulup || o.durum === 'serbest' || o.durum === 'yurtdisi'));
  if (F.mv) L = L.filter(o => o.mevki === F.mv || (F.mv === 'K' ? o.mevki === 'KL' : MEVKI[o.mevki]?.grup === F.mv));
  if (F.yasA) L = L.filter(o => o.yas >= +F.yasA);
  if (F.yasB) L = L.filter(o => o.yas <= +F.yasB);
  if (F.uy) L = L.filter(o => o.uyruk === F.uy);
  if (F.lig) L = L.filter(o => D.kulupler[o.kulup]?.lig === F.lig);
  if (F.deger) L = L.filter(o => o.deger <= +F.deger * 1e6);
  if (F.biten) L = L.filter(o => o.kulup && o.sozlesme?.bitis <= D.sezon + 1);
  if (F.serbest) L = L.filter(o => !o.kulup);
  const sir = { ca: (a, b) => b.ca - a.ca, pa: (a, b) => b.pa - a.pa, deger: (a, b) => b.deger - a.deger, yas: (a, b) => a.yas - b.yas, milli: (a, b) => (b.milliMac || 0) - (a.milliMac || 0) }[F.sira || 'ca'];
  return L.sort(sir).slice(0, 100);
}
export function araEkran(S, UI) {
  const D = S.D, F = UI.araF ||= {}, q = UI.araQ || '';
  const uyruklar = Object.entries(ML.ulkeler(D)).filter(([, L]) => L.length >= 5).map(([u]) => u).sort((a, b) => MT.ulkeAd(a).localeCompare(MT.ulkeAd(b), 'tr'));
  const sec = (ad, deger, opts) => `<select data-araf="${ad}">${opts.map(([v, t]) => `<option value="${v}" ${String(deger ?? '') === String(v) ? 'selected' : ''}>${esc(t)}</option>`).join('')}</select>`;
  const sonuc = UI.araAyrinti ? filtreli(S, F) : null;
  return `<div class="ph"><h2>🔎 ${T('Ara', 'Search')}</h2><span class="r"><button class="btn kucuk" data-act="nav" data-v="milliler">🌍 ${T('Milli takımlar', 'National teams')}</button></span></div>
  <div class="pnl"><div class="bd"><input id="araKutu" class="ara-k" type="search" placeholder="${T('Oyuncu, kulüp, lig ya da ülke ara…', 'Search players, clubs, leagues or countries…')}" value="${esc(q)}" autocomplete="off" autocapitalize="off" spellcheck="false">
    <div id="araSonuc">${araSonuc(S, q)}</div></div></div>
  <div class="pnl"><div class="cap">🧭 ${T('Ayrıntılı oyuncu araması', 'Advanced player search')}</div><div class="bd">
    <div class="ara-f">
      <label>${T('Mevki', 'Position')}${sec('mv', F.mv, [['', T('Hepsi', 'All')], ['K', T('Kaleci', 'Goalkeeper')], ['D', T('Savunma', 'Defence')], ['O', T('Orta saha', 'Midfield')], ['F', T('Hücum', 'Attack')], ...MEVKI_SIRA.map(m => [m, MEVKI[m].ad])])}</label>
      <label>${T('Yaş', 'Age')}<span class="row">${sec('yasA', F.yasA, [['', T('en az', 'min')], ...[16, 18, 20, 21, 23, 25, 28, 30].map(x => [x, x])])}${sec('yasB', F.yasB, [['', T('en çok', 'max')], ...[19, 21, 23, 25, 28, 30, 33, 35].map(x => [x, x])])}</span></label>
      <label>${T('Uyruk', 'Nationality')}${sec('uy', F.uy, [['', T('Hepsi', 'All')], ...uyruklar.map(u => [u, MT.ulkeAd(u)])])}</label>
      <label>${T('Lig', 'League')}${sec('lig', F.lig, [['', T('Hepsi', 'All')], ...Object.values(D.ligler).map(l => [l.kod, l.ad])])}</label>
      <label>${T('Değer en çok', 'Max value')}${sec('deger', F.deger, [['', T('sınırsız', 'any')], ...[0.5, 1, 2, 5, 10, 20, 50, 100].map(x => [x, T(`${String(x).replace('.', ',')} M €`, x < 1 ? `€${x * 1e3}k` : `€${x}m`)])])}</label>
      <label>${T('Sırala', 'Sort by')}${sec('sira', F.sira, [['ca', T('Güç', 'Ability')], ['pa', T('Potansiyel', 'Potential')], ['deger', T('Değer', 'Value')], ['yas', T('Yaş', 'Age')], ['milli', T('Milli maç', 'Caps')]])}</label>
    </div>
    <div class="row"><label class="ara-c"><input type="checkbox" data-araf="biten" ${F.biten ? 'checked' : ''}> ${T('Sözleşmesi bu sezon bitenler', 'Contract expiring this season')}</label><label class="ara-c"><input type="checkbox" data-araf="serbest" ${F.serbest ? 'checked' : ''}> ${T('Yalnız serbest oyuncular', 'Free agents only')}</label></div>
    <div class="row"><button class="btn pri" data-act="araAyrinti">🔎 ${T('Ara', 'Search')}</button>${UI.araAyrinti ? `<button class="btn" data-act="araTemizle">✖ ${T('Temizle', 'Clear')}</button>` : ''}</div>
    ${sonuc ? (sonuc.length ? `<div class="cap-k">${sonuc.length}${sonuc.length === 100 ? '+' : ''} ${T('oyuncu', 'players')}</div><div class="tw"><table class="lt ara-tb"><tbody>${sonuc.map(o => oySatir(D, o, F.sira === 'milli' ? `${o.milliMac || 0} ${T('maç', 'caps')}` : F.sira === 'pa' ? `${T('pot.', 'pot.')} ${Math.round(o.pa)}` : '')).join('')}</tbody></table></div>` : `<div class="dim">${T('Bu ölçütlere uyan oyuncu yok.', 'No players match these filters.')}</div>`) : ''}
  </div></div>`;
}

/* 🌍 milli takımlar listesi */
export function millilerEkran(S, UI) {
  const D = S.D, U = ML.ulkeler(D);
  const L = Object.entries(U).filter(([, P]) => P.length >= 11).map(([u, P]) => [u, ML.guc(P), P.length]).sort((a, b) => b[1] - a[1]);
  const H = D.milliKadro || {};
  return `<div class="ph"><h2>🌍 ${T('Milli takımlar', 'National teams')}</h2><span class="r">${L.length} ${T('ülke', 'nations')}</span></div>
  <div class="pnl"><div class="tw"><table class="lt ara-tb"><thead><tr><th>#</th><th>${T('Ülke', 'Nation')}</th><th class="c">${T('Güç', 'Rating')}</th><th class="r">${T('Son kadro', 'Last squad')}</th></tr></thead><tbody>
    ${L.map(([u, g], i) => `<tr class="click" data-act="milliGor" data-v="${u}"><td class="c dim">${i + 1}</td><td class="ad">${MT.ulkeBayrak(u)} <b>${esc(MT.ulkeAd(u))}</b>${S.kariyer?.milli?.uy === u ? ` <span class="pill">${T('senin takımın', 'yours')}</span>` : ''}</td><td class="c">${Math.round(g)}</td><td class="r dim">${H[u]?.[0] ? tarihK(H[u][0].gun) : '—'}</td></tr>`).join('')}
  </tbody></table></div></div>`;
}
/* 🌍 bir ülkenin sayfası: son kadrolar ve olası kadro */
export function milliGorEkran(S, UI, uy) {
  const D = S.D, P = ML.ulkeler(D)[uy] || [], H = (D.milliKadro || {})[uy] || [], kar = S.kariyer;
  const sec = UI.milliGorKadro ?? 0, K = H[sec];
  const olasi = [...ML.cagrilanlar(D, kar?.gun || D.bugun || '', kar?.milli)].map(([id, sira]) => [D.oyuncular[id], sira]).filter(([o]) => o?.uyruk === uy).sort((a, b) => a[1] - b[1]).map(x => x[0]);
  const liste = K ? K.ids.map(id => D.oyuncular[id]).filter(Boolean) : olasi;
  const satir = o => `<tr class="click" data-act="oyuncu" data-v="${o.id}"><td>${MEVKI[o.mevki]?.kisa || o.mevki}</td><td class="ad"><b>${esc(`${o.ad} ${o.soyad}`.trim())}</b> <span class="dim kucuk-yazi">${o.yas}</span></td><td>${kulupHucre(D, o)}</td><td class="c">${o.milliMac || 0}</td><td class="c">${o.milliGol || 0}</td><td class="c dim">${o.milliCagri || 0}</td></tr>`;
  const sirali = [...liste].sort((a, b) => MEVKI_SIRA.indexOf(a.mevki) - MEVKI_SIRA.indexOf(b.mevki) || b.ca - a.ca);
  return `<div class="ph"><h2>${MT.ulkeBayrak(uy)} ${esc(MT.ulkeAd(uy))}</h2><span class="r">${T('güç', 'rating')} ${Math.round(ML.guc(P))} · ${P.length} ${T('oyuncu havuzu', 'player pool')}${kar?.milli?.uy === uy ? ` · <button class="btn kucuk" data-act="nav" data-v="millitakim">🌍 ${T('Takımımı yönet', 'Manage my team')}</button>` : ''}</span></div>
  <div class="pnl"><div class="cap">📋 ${T('Kadrolar', 'Squads')}</div><div class="bd"><div class="row pills">
    ${H.map((k, i) => `<button class="sp ${sec === i ? 'on' : ''}" data-act="milliGorKadro" data-v="${i}">${k.tur === 'turnuva' ? `🏆 ${esc(k.ad)}` : `🌍 ${T('Milli ara', 'Int. break')}`} · ${tarihK(k.gun)}</button>`).join('')}
    <button class="sp ${sec === -1 || !H.length ? 'on' : ''}" data-act="milliGorKadro" data-v="-1">🔮 ${T('Olası kadro (bugün)', 'Likely squad (today)')}</button></div>
    <div class="dim kucuk-yazi">${K ? `${K.tur === 'turnuva' ? esc(K.ad) : T('Milli ara', 'International break')}: ${tarihK(K.gun)} – ${tarihK(K.son)} · ${K.ids.length} ${T('oyuncu çağrıldı', 'players called up')}` : H.length ? T('Bugünkü güçlere göre teknik heyetin çağıracağı kadro.', "The squad the staff would pick on today's form.") : T('Bu ülke henüz kadro açıklamadı; bugünkü güçlere göre olası kadro gösteriliyor.', 'No squad announced yet; showing the likely squad on current form.')}</div></div>
    <div class="tw"><table class="lt mg-tb"><thead><tr><th></th><th>${T('Oyuncu', 'Player')}</th><th>${T('Kulüp', 'Club')}</th><th class="c" title="${T('Milli maç', 'Caps')}">⚽</th><th class="c" title="${T('Milli gol', 'Goals')}">🥅</th><th class="c" title="${T('Çağrı', 'Call-ups')}">📞</th></tr></thead><tbody>${sirali.map(satir).join('') || `<tr><td colspan="6" class="dim">${T('Kadro yok.', 'No squad.')}</td></tr>`}</tbody></table></div></div>`;
}
