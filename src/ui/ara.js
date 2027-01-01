/* 🔎 Arama (CM/FM'deki "Oyuncu ara" + hızlı arama) ve 🌍 Milli takımlar.
   - Hızlı arama: yazdıkça oyuncu, kulüp, lig, milli takım ve kişiler (Türkçe harf duyarsız, "ı/i", "ş/s" aynı).
   - Ayrıntılı arama: mevki, yaş, uyruk, lig, kulüp, değer üst sınırı, sözleşmesi biten, serbest; sıralama.
   - Milli takımlar: bütün ülkeler güç sırasıyla; ülke sayfasında son kadrolar (ne zaman, hangi ara/turnuva), olası kadro,
     her oyuncunun kulübü, milli maç, milli gol, çağrı sayısı ve son çağrı tarihi. */
import { esc, tchip, para } from './parca.js';
import { MEVKI, MEVKI_SIRA } from '../data/ozellikler.js';
import { T, A, DILK, paraYazi } from '../core/metin.js';
import * as ML from '../core/milli.js';
import * as MT from '../core/millitakim.js';
import { katlaG, birlesik } from '../core/gercekAra.js';
import { kisiler } from '../core/kisiAra.js';
import { OZ, basMaliyet, ekOlur, gelirMi, maasi } from '../core/personelPazari.js';
import KULUP_OZET, { GENEL } from '../data/kulupOzet.js';
import { hash } from '../core/rng.js';

/* gerçek adla arama (core/gercekAra.js): ad soyad ya da yalnız soyad yazınca oyuncu, adı ya da yaygın kısa adı yazınca kulüp oyundaki adıyla bulunur */
const gercekUyar = (o, H) => H.length && Array.isArray(o.ara) && H.every(h => o.ara.includes(h));
const GNL = new Set(GENEL);
export function kulupUyar(k, q) {
  const Z = k.tsdb != null && KULUP_OZET[k.tsdb]; if (!Z) return false;
  const H = katlaG(q).map(hash).filter(h => !GNL.has(h)), b = birlesik(q);
  return (H.length > 0 && H.every(h => Z.includes(h))) || (!!b && Z.includes(hash(b)));
}

const kat = s => String(s || '').toLocaleLowerCase('tr').replace(/[ıi̇]/g, 'i').replace(/ş/g, 's').replace(/ğ/g, 'g').replace(/ü/g, 'u').replace(/ö/g, 'o').replace(/ç/g, 'c').normalize('NFD').replace(/[̀-ͯ]/g, '');
let IDX = null, IDXN = -1;
function indeks(D) {
  const n = Object.keys(D.oyuncular).length + Object.keys(D.kulupler).length;
  if (IDX && IDXN === n && IDX.D === D && IDX.en === DILK.en) return IDX;
  IDX = { D, en: DILK.en, o: Object.values(D.oyuncular).map(o => [kat(`${o.ad} ${o.soyad}`), o]), k: Object.values(D.kulupler).filter(k => !k.hafif || D.ligler[k.lig]).map(k => [kat(`${k.ad} ${DILK.en ? A(k.ad) : ''} ${k.kisa} ${k.sehir || ''}`), k]) };
  IDXN = n; return IDX;
}
const tarihK = g => g ? new Date(g + 'T12:00:00Z').toLocaleDateString('tr-TR', { day: 'numeric', month: 'short', year: 'numeric' }) : '—';
const DAR = () => typeof window !== 'undefined' && window.innerWidth < 600;
const kulupHucre = (D, o) => { const k = D.kulupler[o.kulup]; return k ? `<span class="click" data-act="kulup" data-v="${k.id}" title="${esc(k.ad)}">${tchip(k, DAR())}</span>` : `<span class="dim">${o.durum === 'serbest' ? T('serbest', 'free agent') : o.durum === 'yurtdisi' ? T('yurt dışı', 'abroad') : '—'}</span>`; };
const oySatir = (D, o, ek = '') => `<tr class="click" data-act="oyuncu" data-v="${o.id}"><td>${MEVKI[o.mevki]?.kisa || o.mevki}</td><td class="ad">${MT.ulkeBayrak(o.uyruk)} <b>${esc(`${o.ad} ${o.soyad}`.trim())}</b></td><td class="c">${o.yas}</td><td>${kulupHucre(D, o)}</td><td class="r">${ek || para(o.deger)}</td></tr>`;

/* hızlı arama sonuçları (yazdıkça yalnız bu kısım yenilenir) */
export function araSonuc(S, q) {
  const D = S.D, s = kat(q).trim();
  if (s.replace(/[\s\-'.]/g, '').length < 2) return `<div class="dim">${T('En az iki harf yaz: oyuncu, kulüp, lig, ülke ya da teknik kadrodan biri.', 'Type at least two letters: a player, club, league, country or staff member.')}</div>`;
  const I = indeks(D), P = s.split(/[\s\-'.]+/).filter(Boolean);   // adlar da böyle bölünür: “Sarı-Siyah” tam yazılınca da bulunur
  const uyar = ad => { const W = ad.split(/[\s\-'.]+/); return P.every(p => W.some(w => w.startsWith(p))); };   // kelime başından: "ist" → İstanbul, Macaristan değil
  const H = katlaG(q).map(hash);
  const O = I.o.filter(([ad, o]) => uyar(ad) || gercekUyar(o, H)).map(x => x[1]).sort((a, b) => b.ca - a.ca).slice(0, 40);
  const K = I.k.filter(([ad, k]) => uyar(ad) || kulupUyar(k, q)).map(x => x[1]).sort((a, b) => (b.itibar ?? 0) - (a.itibar ?? 0)).slice(0, 12);
  const L = Object.values(D.ligler).filter(l => uyar(kat(l.ad))).slice(0, 6);
  const U = Object.keys(ML.ulkeler(D)).filter(u => uyar(kat(MT.ulkeAd(u, false))) || uyar(kat(MT.ulkeAd(u, true))) || kat(u) === s).slice(0, 6);
  const KI = kisiler(S).filter(x => uyar(x.k ??= kat(x.ad))).sort((a, b) => a.sira - b.sira), kisiN = KI.length;
  if (!O.length && !K.length && !L.length && !U.length && !kisiN) return `<div class="dim">${T('Sonuç yok. Oyuncu, kulüp, lig, ülke, teknik direktör, başkan ya da teknik ekipten birinin adını yazabilirsin.', 'No results. Try the name of a player, club, league, country, manager, chairman or backroom staff member.')}</div>`;
  return `${U.length ? `<div class="ara-g">${U.map(u => `<button class="btn kucuk" data-act="milliGor" data-v="${u}">${MT.ulkeBayrak(u)} ${esc(MT.ulkeAd(u))} ${T('milli takımı', 'national team')}</button>`).join('')}</div>` : ''}
  ${L.length ? `<div class="ara-g">${L.map(l => `<button class="btn kucuk" data-act="ligGor" data-v="${l.kod}">🏆 ${esc(l.ad)}</button>`).join('')}</div>` : ''}
  ${K.length ? `<div class="cap-k">🛡️ ${T('Kulüpler', 'Clubs')} <span>${K.length}</span></div><div class="ara-g">${K.map(k => `<span class="ara-kl"><span class="click" data-act="kulup" data-v="${k.id}">${tchip(k)}</span>${k.hafif ? '' : `<button class="btn kucuk" data-act="kadroAc" data-v="${k.id}">👕 ${T('Kadrosu', 'Squad')}</button>`}</span>`).join('')}</div>` : ''}
  ${O.length ? `<div class="cap-k">👤 ${T('Oyuncular', 'Players')} <span>${O.length}${O.length === 40 ? '+' : ''}</span></div><div class="tw"><table class="lt ara-tb"><tbody>${O.map(o => oySatir(D, o)).join('')}</tbody></table></div>` : ''}
  ${kisiN ? `<div class="cap-k">👥 ${T('Kişiler', 'People')} <span>${kisiN > 15 ? '15+' : kisiN}</span></div><div class="ara-ks">${KI.slice(0, 15).map(x => kisiSatir(S, x)).join('')}</div>` : ''}`;
}
/* kişi: çalışanda yalnız bilgi; pazardaki adayda göreve getirme kısayolu (teknik ekip ekranındakiyle aynı eylem ve aynı şartlar) */
function kisiSatir(S, x) {
  const D = S.D, K = D.kulupler[x.kulup], a = x.aday;
  const gorev = x.gorev.map(esc).join(' · ');
  if (!a) return `<div class="ara-ki" data-ceviri="yok"><div><b>${esc(x.ad)}</b><div class="dim kucuk-yazi">${gorev}</div></div>${K ? `<span class="click" data-act="kulup" data-v="${K.id}">${tchip({ ...K, ad: A(K.ad) })}</span>` : ''}</div>`;
  const ben = D.kulupler[S.kariyer.kulup], oz = a.as;
  return `<div class="ara-ki" data-ceviri="yok"><div><b>${esc(a.ad)}</b> <span class="dim">${a.yas}</span><div class="dim kucuk-yazi">${T('Boşta', 'Available')} · ${gorev} · ${OZ[oz].ad()} ${a.oz[oz]}/20</div></div>
    ${gelirMi(ben, a) ? `<div class="row"><button class="btn kucuk pri" data-act="pzBas" data-v="${a.id}:${oz}">${T('Göreve getir', 'Put in charge')} · ${paraYazi(basMaliyet(S, a, oz))}</button>${ekOlur(oz) ? `<button class="btn kucuk" data-act="pzEk" data-v="${a.id}:${oz}">${T('Ek eleman', 'Extra staff')} · ${paraYazi(maasi(a) * 52)}</button>` : ''}</div>` : `<div class="kucuk-yazi dim">${T('Daha büyük bir kulüp bekliyor', 'Waiting for a bigger club')}</div>`}</div>`;
}

/* ayrıntılı arama */
function filtreli(S, F) {
  const D = S.D, I = indeks(D);
  let L = I.o.map(x => x[1]).filter(o => (o.kulup || o.durum === 'serbest' || o.durum === 'yurtdisi'));
  if (F.mv) L = L.filter(o => o.mevki === F.mv || (F.mv === 'K' ? o.mevki === 'KL' : MEVKI[o.mevki]?.grup === F.mv));
  if (F.yasA) L = L.filter(o => o.yas >= +F.yasA);
  if (F.yasB) L = L.filter(o => o.yas <= +F.yasB);
  if (F.uy) L = L.filter(o => o.uyruk === F.uy);
  if (F.kulup) L = L.filter(o => o.kulup === F.kulup);              // kulüp seçiliyse lig süzgecine bakılmaz
  else if (F.lig) L = L.filter(o => D.kulupler[o.kulup]?.lig === F.lig);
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
  const ks = new Intl.Collator(DILK.en ? 'en' : 'tr').compare;
  const kulupSec = `<select data-araf="kulup" data-ceviri="yok"><option value="">${T('Hepsi', 'All')}</option>${Object.values(D.ligler).map(l => [l, l.kulupler.map(id => D.kulupler[id]).filter(k => k && !k.hafif).sort((a, b) => ks(A(a.ad), A(b.ad)))]).filter(x => x[1].length).map(([l, L]) => `<optgroup label="${esc(A(l.ad))}">${L.map(k => `<option value="${k.id}" ${F.kulup === k.id ? 'selected' : ''}>${esc(A(k.ad))}</option>`).join('')}</optgroup>`).join('')}</select>`;
  const bildirim = UI.bildirim; UI.bildirim = null;
  const sonuc = UI.araAyrinti ? filtreli(S, F) : null;
  return `<div class="ph"><h2>🔎 ${T('Ara', 'Search')}</h2><span class="r"><button class="btn kucuk" data-act="nav" data-v="milliler">🌍 ${T('Milli takımlar', 'National teams')}</button></span></div>
  ${bildirim ? `<div class="bildirim">${esc(bildirim)}</div>` : ''}
  <div class="pnl"><div class="bd"><input id="araKutu" class="ara-k" type="search" placeholder="${T('Oyuncu, kulüp, ülke, teknik direktör…', 'Player, club, country, manager…')}" value="${esc(q)}" autocomplete="off" autocapitalize="off" spellcheck="false">
    <div id="araSonuc">${araSonuc(S, q)}</div></div></div>
  <div class="pnl"><div class="cap">🧭 ${T('Ayrıntılı oyuncu araması', 'Advanced player search')}</div><div class="bd">
    <div class="ara-f">
      <label>${T('Mevki', 'Position')}${sec('mv', F.mv, [['', T('Hepsi', 'All')], ['K', T('Kaleci', 'Goalkeeper')], ['D', T('Savunma', 'Defence')], ['O', T('Orta saha', 'Midfield')], ['F', T('Hücum', 'Attack')], ...MEVKI_SIRA.map(m => [m, MEVKI[m].ad])])}</label>
      <label>${T('Yaş', 'Age')}<span class="row">${sec('yasA', F.yasA, [['', T('en az', 'min')], ...[16, 18, 20, 21, 23, 25, 28, 30].map(x => [x, x])])}${sec('yasB', F.yasB, [['', T('en çok', 'max')], ...[19, 21, 23, 25, 28, 30, 33, 35].map(x => [x, x])])}</span></label>
      <label>${T('Uyruk', 'Nationality')}${sec('uy', F.uy, [['', T('Hepsi', 'All')], ...uyruklar.map(u => [u, MT.ulkeAd(u)])])}</label>
      <label>${T('Lig', 'League')}${sec('lig', F.lig, [['', T('Hepsi', 'All')], ...Object.values(D.ligler).map(l => [l.kod, l.ad])])}</label>
      <label class="ara-gn">${T('Kulüp', 'Club')}${kulupSec}</label>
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
