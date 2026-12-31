/* Gelen kutusu, Haber Merkezi, basın toplantısı, antrenman; Genel Bakış ve oyuncu sayfası panelleri (FM2010 menajer çizgisi) */
import { T, baskaDilde } from '../core/metin.js';
import { esc, tchip } from './parca.js';
import { adBagla } from './adlar.js';
import { GONDEREN, KATEGORI, okunmamis } from '../core/posta.js';
import { kisiselAntrenman } from './antrenman.js';
import { ANTRENMAN, antrenmanAl, moralAl, moralYazi, moralRenk, takimMorali, seviyeYazi, GORUSME, gorusmeBekle } from '../core/iliski.js';
import { gunYazi, gunKisa } from '../core/takvim.js';
import { etkiYazi } from '../core/basin.js';
import { LIG_SIRASI } from '../data/ligler.js';

const meter = (ad, v, renk) => `<div class="meter"><span>${ad}</span><span class="trk"><i style="width:${Math.round(v)}%;background:${renk}"></i></span><b>${seviyeYazi(v)}</b></div>`;
const seviyeRenk = v => v >= 68 ? 'var(--green)' : v >= 45 ? '#6f9fc7' : v >= 25 ? 'var(--orange)' : 'var(--red)';

/* ---------- Gelen kutusu ---------- */
const postaListe = (kar, UI) => { const P = kar.posta || [], f = UI.postaFiltre || ''; return P.filter(p => !f || (f === 'okunmamis' ? !p.okundu || p.id === UI.postaSec : (p.kat === f || (f === 'mac' && p.kat === 'analiz') || (f === 'yonetim' && (p.kat === 'taraftar' || p.kat === 'kupa'))))); };
export const postaSecili = (kar, UI) => { const L = postaListe(kar, UI); return L.find(p => p.id === UI.postaSec) || L[0] || null; };
/* mesajın altında gezinti: önceki / sonraki mesaj ve Devam (yukarı kaydırıp Devam'a basma döngüsü biter) */
function gezinti(L, sec, n) {
  const i = L.findIndex(p => p.id === sec.id), on = i > 0 ? L[i - 1] : null, so = i >= 0 && i < L.length - 1 ? L[i + 1] : null;
  const bekle = sec.zorunlu && !sec.cevaplandi;
  return `<div class="pst-gez">
    <button class="btn" data-act="postaAc" data-v="${on ? esc(on.id) : ''}" ${on ? '' : 'disabled'} title="${T('Önceki mesaj', 'Previous message')}" aria-label="${T('Önceki mesaj', 'Previous message')}">◀︎</button>
    <button class="btn" data-act="postaAc" data-v="${so ? esc(so.id) : ''}" ${so ? '' : 'disabled'} title="${T('Sonraki mesaj', 'Next message')}" aria-label="${T('Sonraki mesaj', 'Next message')}">▶︎</button>
    <button class="btn pri pst-devam" data-act="devam" ${bekle ? 'disabled' : ''}>${bekle ? '❗ Önce yanıtla' : n ? `Sıradaki mesaj (${n}) ⏵︎` : 'Devam ⏵︎'}</button></div>`;
}
export function posta(S, UI) {
  const kar = S.kariyer, P = kar.posta || [];
  const L = postaListe(kar, UI), sec = postaSecili(kar, UI);
  const n = okunmamis(kar);
  const satir = p => { const g = GONDEREN[p.kat] || GONDEREN.haber; return `<tr class="click pst ${p.okundu ? '' : 'okunmamis'} ${sec?.id === p.id ? 'me' : ''} ${p.onem >= 2 ? 'onemli' : ''}" data-act="postaAc" data-v="${p.id}">
    <td class="c pst-z">${p.okundu ? '📨' : '✉️'}</td><td class="pst-b">${p.zorunlu && !p.cevaplandi ? '<b class="pst-z-r">❗ Yanıt bekliyor</b> ' : ''}${esc(p.baslik)}<span class="pst-alt">${g[1]} ${esc(g[0])}</span></td><td class="gizle-tel pst-g"><i class="pst-k k-${p.kat}">${g[1]} ${esc(g[0])}</i></td><td class="r pst-t">${gunKisa(p.gun)}</td></tr>`; };
  const oku = sec ? (() => { const g = GONDEREN[sec.kat] || GONDEREN.haber; return `<div class="pnl pst-oku"><div class="cap">${g[1]} ${esc(g[0])} <span>${gunYazi(sec.gun, true)}</span></div><div class="bd">
    <h3 class="pst-bas">${esc(sec.baslik)}</h3><div class="pst-metin">${adBagla(S.D, sec.metin).replace(/\n/g, '<br>')}</div>${baskaDilde(sec.metin) ? `<p class="dim kucuk-yazi" data-ceviri="yok">${T('Bu mesaj, oyunun dili İngilizceyken yazıldı. Yeni mesajlar Türkçe gelir.', 'This message was written while the game was in Turkish. New messages will arrive in English.')}</p>` : ''}
    ${sec.zorunlu ? (sec.cevaplandi ? '<div class="pst-cvp ok">✔ Yanıtlandı</div>' : '<div class="pst-cvp">❗ Bu mesaj yanıt bekliyor: devam etmeden önce bir seçim yap.</div>') : ''}
    ${sec.oyuncular?.length ? `<div class="row posta-oy">${sec.oyuncular.map(([id, ad]) => `<button class="btn ${id === sec.oyuncular[0][0] ? 'pri' : ''}" data-act="oyuncu" data-v="${esc(id)}">👤 ${esc(ad)}</button>`).join('')}</div>` : ''}
    ${sec.eylem || sec.ref?.oyuncu ? `<div class="row">${sec.eylem && !((sec.ref?.opsiyon || sec.teklif || sec.gundem || sec.dava || sec.varTart) && sec.cevaplandi) ? `<button class="btn pri" data-act="${esc(sec.eylem.act)}" data-v="${esc(sec.eylem.v)}">${esc(sec.eylem.etiket)}</button>` : ''}${sec.eylem2 && !sec.cevaplandi ? `<button class="btn" data-act="${esc(sec.eylem2.act)}" data-v="${esc(sec.eylem2.v)}">${esc(sec.eylem2.etiket)}</button>` : ''}${sec.eylem3 && !sec.cevaplandi ? `<button class="btn" data-act="${esc(sec.eylem3.act)}" data-v="${esc(sec.eylem3.v)}">${esc(sec.eylem3.etiket)}</button>` : ''}${(sec.teklif || sec.gundem || sec.dava || sec.varTart) && sec.cevaplandi ? '<div class="pst-cvp ok">✔ Yanıtlandı</div>' : ''}${sec.ref?.oyuncu && sec.eylem?.act !== 'oyuncu' ? `<button class="btn" data-act="oyuncu" data-v="${esc(sec.ref.oyuncu)}">👕 Oyuncuyu aç</button>` : ''}</div>` : ''}${gezinti(L, sec, n)}</div></div>`; })() : '';
  return `<div class="ph"><h2>📨 Gelen Kutusu${P.length ? `: <g>${P.length}</g> mesaj · <b class="pst-sayi">${n}</b> okunmamış` : ''}</h2><span class="r">${n ? '<button class="btn kucuk" data-act="postaHepsi">Hepsini okundu say</button>' : ''}</span></div>
  ${P.length ? `<div class="pst-iki"><div class="pnl"><div class="tw pst-tw"><table class="lt pst-t"><thead><tr><th></th><th>Başlık</th><th class="gizle-tel pst-g">Gönderen</th><th class="r">Tarih</th></tr></thead><tbody>${L.map(satir).join('') || '<tr><td colspan="4" class="dim">Bu filtrede mesaj yok.</td></tr>'}</tbody></table></div></div>${oku}</div>`
    : '<div class="pnl"><div class="bd dim">Gelen kutun boş. Devam ettikçe yönetimden, sportif direktörden, sağlık ekibinden ve oyunculardan mesajlar gelecek.</div></div>'}`;
}
export const postaPills = UI => KATEGORI.map(([k, a]) => `<button class="sp ${(UI.postaFiltre || '') === k ? 'on' : ''}" data-act="postaFiltre" data-v="${k}">${a}</button>`).join('');

/* ---------- Haber Merkezi ---------- */
const HABER_KAT = [['', 'Tüm haberler'], ['kulubum', '⭐ Kulübüm'], ['lig', '🏆 Ligler'], ['kupa', '🏅 Kupalar'], ['transfer', '🔁 Transfer'], ['soylenti', '🗞️ Söylenti'], ['rekor', '⚽ Gol ve rekor'], ['saglik', '🩹 Sakatlık'], ['ozet', '📋 Hafta özetleri']];
export const haberPills = UI => HABER_KAT.map(([k, a]) => `<button class="sp ${(UI.haberFiltre || '') === k ? 'on' : ''}" data-act="haberFiltre" data-v="${k}">${a}</button>`).join('');
export function haberler(S, UI) {
  const D = S.D, kar = S.kariyer, f = UI.haberFiltre || '', lg = UI.haberLig || '';
  let H = kar.haberler || [];
  if (f === 'kulubum') H = H.filter(h => (h.k || []).includes(kar.kulup)); else if (f) H = H.filter(h => h.kat === f);
  if (lg) H = H.filter(h => h.lig === lg || (h.k || []).some(id => D.kulupler[id]?.lig === lg));
  H = H.slice(0, 120);
  let son = '';
  const kart = h => {
    const gun = h.gun !== son ? (son = h.gun, `<div class="hb-gun">${gunYazi(h.gun, true)}</div>`) : '';
    const kl = (h.k || []).filter(id => D.kulupler[id]).slice(0, 2);
    return `${gun}<div class="hb ${h.onem >= 3 ? 'manset' : h.onem >= 2 ? 'onemli' : ''} ${(h.k || []).includes(kar.kulup) ? 'benim' : ''}"><div class="hb-ust">${kl.map(id => tchip(D.kulupler[id], true)).join(' ')}<span class="hb-kat">${esc((HABER_KAT.find(x => x[0] === h.kat) || ['', 'Haber'])[1])}</span>${h.lig && D.ligler[h.lig] ? `<span class="dim">${esc(D.ligler[h.lig].ad)}</span>` : ''}</div>
      <h3>${adBagla(D, h.baslik)}</h3><p>${adBagla(D, h.metin)}</p>${h.oyuncu && D.oyuncular[h.oyuncu] ? `<button class="btn kucuk" data-act="oyuncu" data-v="${esc(h.oyuncu)}">Oyuncuyu aç</button>` : ''}</div>`;
  };
  const ligSec = `<div class="hb-lig">${[['', 'Bütün ligler'], ...LIG_SIRASI.map(k => [k, D.ligler[k]?.ad || k])].map(([k, a]) => `<button class="sp ${lg === k ? 'on' : ''}" data-act="haberLig" data-v="${k}">${esc(a)}</button>`).join('')}</div>`;
  const tf = (kar.taraftar || []).slice(0, 8);
  return `<div class="ph"><h2>📰 Haber Merkezi</h2><span class="r dim">Haberler oyun dünyasındaki olaylardan yazılır</span></div>${ligSec}
  <div class="hb-izgara"><div class="hb-akis">${H.length ? H.map(kart).join('') : '<div class="pnl"><div class="bd dim">Henüz haber yok. Maçlar oynandıkça, transferler yapıldıkça haberler burada akacak.</div></div>'}</div>
  <div class="hb-yan">${taraftarPaneli(S, tf)}</div></div>`;
}
export function taraftarPaneli(S, tf = (S.kariyer.taraftar || []).slice(0, 5)) {
  return `<div class="pnl tf"><div class="cap">📣 Taraftar köşesi <span>kurmaca hesaplar</span></div><div class="bd">${tf.length ? tf.map(x => `<div class="tf-p ${x.ton === '+' ? 'iyi' : x.ton === '-' ? 'kotu' : ''}"><b>${esc(x.kim)}</b><span>${adBagla(S.D, x.metin)}</span><small>${gunKisa(x.gun)}</small></div>`).join('') : '<div class="dim">Taraftarlar ilk maçı bekliyor.</div>'}</div></div>`;
}

/* ---------- Basın toplantısı ---------- */
export function basin(S, UI) {
  const B = UI.basin, D = S.D; if (!B) return '<div class="pnl"><div class="bd dim">Şu an basın toplantısı yok.</div></div>';
  const m = S.kariyer.sezon?.maclar.find(x => x.id === B.mac), sec = UI.basinSecim || [];
  const ust = m ? `${tchip(D.kulupler[m.ev])} ${m.s ? `<b>${m.s[0]}-${m.s[1]}</b>` : '–'} ${tchip(D.kulupler[m.dep])}` : '';
  if (UI.basinSonuc) return `<div class="ph"><h2>🎙️ Basın toplantısı · <g>${B.tur === 'once' ? 'maç önü' : 'maç sonu'}</g></h2><span class="r">${ust}</span></div>
    <div class="pnl"><div class="bd"><p><b>Toplantı bitti.</b> ${esc(etkiYazi(UI.basinSonuc))}${UI.basinSonuc.iddia ? ' İddialı sözlerin manşetlere taşındı; maç kazanılmazsa taraftar bunu hatırlayacak.' : ''}</p>
    <div class="row"><button class="btn pri buyuk" data-act="basinKapat">${B.tur === 'once' ? '⚽ Maç önüne geç' : 'Devam'}</button></div></div></div>`;
  return `<div class="ph"><h2>🎙️ Basın toplantısı · <g>${B.tur === 'once' ? 'maç önü' : 'maç sonu'}</g></h2><span class="r">${ust}</span></div>
  <div class="basin">${B.sorular.map((q, i) => `<div class="pnl bsn-s"><div class="cap">${esc(q.kim)} <span>Soru ${i + 1} / ${B.sorular.length}</span></div><div class="bd"><p class="bsn-soru">“${esc(q.s)}”</p>
    <div class="bsn-c">${q.c.map((c, j) => `<button class="btn ${sec[i] === j ? 'pri' : ''}" data-act="basinSec" data-v="${i}:${j}">${esc(c.y)}</button>`).join('')}</div></div></div>`).join('')}
  <div class="row merkez"><button class="btn pri buyuk" data-act="basinBitir" ${sec.filter(x => x != null).length < B.sorular.length ? 'disabled' : ''}>Toplantıyı bitir</button><button class="btn buyuk" data-act="basinAsistan">🧑‍💼 Yardımcım katılsın</button></div>
  <p class="dim merkez kucuk-yazi">Yardımcın ölçülü cevaplar verir. Basın toplantılarını hep yardımcına bırakmak için: Antrenman ekranındaki ayar.</p></div>`;
}

/* ---------- Antrenman ---------- */
export function antrenman(S, UI) {
  const D = S.D, kar = S.kariyer, sec = antrenmanAl(kar), K = D.kulupler[kar.kulup];
  const O = K.oyuncular.map(id => D.oyuncular[id]).filter(Boolean).sort((a, b) => moralAl(kar, a.id) - moralAl(kar, b.id));
  const kart = ([k, A]) => `<button class="ant-k ${sec === k ? 'on' : ''}" data-act="antrenman" data-v="${k}"><b>${A.ikon} ${A.ad}</b><span>${esc(A.aciklama)}</span><small>Kondisyon toparlanması: günde +${A.kond} · sakatlık riski: ${A.risk < 1 ? 'düşük' : A.risk > 1 ? 'biraz yüksek' : 'normal'}</small></button>`;
  const kondO = Math.round(O.filter(o => !o.sakat).reduce((s, o) => s + (o.kondisyon ?? 100), 0) / Math.max(1, O.filter(o => !o.sakat).length));
  const basinAyar = kar.ayar?.basin || 'yardimci';
  return `<div class="ph"><h2>🏋️ Antrenman</h2><span class="r">Haftalık odak · takım morali <b>${moralYazi(takimMorali(kar, D))}</b> · kondisyon ortalaması <b>%${kondO}</b></span></div>
  <div class="ant-izgara">${Object.entries(ANTRENMAN).map(kart).join('')}</div>
  ${kisiselAntrenman(S)}
  <div class="grid2">
    <div class="pnl"><div class="cap">😊 Oyuncu morali <span>düşükten yükseğe</span></div><div class="tw"><table class="lt dar-lt"><tbody>${O.map(o => `<tr class="click" data-act="oyuncu" data-v="${o.id}"><td><b>${esc(o.soyad)}</b> <span class="dim">${o.mevki}</span></td><td class="r"><span class="mrl ${moralRenk(moralAl(kar, o.id))}">${moralYazi(moralAl(kar, o.id))}</span></td><td class="r dim">%${o.sakat ? '—' : Math.round(o.kondisyon ?? 100)}</td></tr>`).join('')}</tbody></table></div></div>
    <div class="pnl"><div class="cap">🎙️ Basın toplantıları</div><div class="bd"><p class="dim">Maç önü ve sonu toplantılarına kim katılsın?</p><div class="row">${[['ben', 'Ben katılırım'], ['asistan', 'Yardımcım katılsın']].map(([v, a]) => `<button class="sp ${basinAyar === v ? 'on' : ''}" data-act="basinAyar" data-v="${v}">${a}</button>`).join('')}</div></div></div>
  </div>`;
}

/* ---------- Genel Bakış panelleri ---------- */
export function iliskiPaneli(S) {
  const kar = S.kariyer, I = kar.iliski || { guven: 60, taraftar: 60 }, tm = takimMorali(kar, S.D), A = ANTRENMAN[antrenmanAl(kar)];
  return `<div class="pnl"><div class="cap">🏛️ Yönetim ve taraftar <span><button class="btn kucuk" data-act="nav" data-v="antrenman">🏋️ ${A.ikon} ${A.ad}</button></span></div><div class="bd">
    ${meter('Yönetim güveni', I.guven, seviyeRenk(I.guven))}${meter('Taraftar nabzı', I.taraftar, seviyeRenk(I.taraftar))}
    <div class="meter"><span>Takım morali</span><span class="trk"><i style="width:${Math.round(tm / 20 * 100)}%;background:${seviyeRenk(tm / 20 * 100)}"></i></span><b>${moralYazi(tm)}</b></div></div></div>`;
}
export function postaPaneli(S) {
  const P = (S.kariyer.posta || []).slice(0, 5), n = okunmamis(S.kariyer);
  return `<div class="pnl"><div class="cap">📨 Gelen kutusu <span>${n ? `<b class="pst-sayi">${n}</b> okunmamış ` : ''}<button class="btn kucuk" data-act="nav" data-v="posta">Aç</button></span></div><div class="tw"><table class="lt dar-lt"><tbody>${P.map(p => `<tr class="click ${p.okundu ? '' : 'okunmamis'}" data-act="postaAc" data-v="${p.id}"><td class="c">${p.okundu ? '📨' : '✉️'}</td><td>${esc(p.baslik)}</td><td class="r dim">${gunKisa(p.gun)}</td></tr>`).join('') || '<tr><td class="dim">Mesaj yok.</td></tr>'}</tbody></table></div></div>`;
}

/* ---------- Oyuncu sayfası: moral ve görüşme ---------- */
export function gorusmePaneli(S, o, UI) {
  const kar = S.kariyer; if (!kar || o.kulup !== kar.kulup) return '';
  const v = moralAl(kar, o.id), bek = gorusmeBekle(kar, o.id, kar.gun || ''), soz = kar.soz?.[o.id];
  const cevap = UI.gorusme?.pid === o.id ? UI.gorusme : null, talep = kar.talep?.[o.id];
  return `<div class="pnl"><div class="cap">💬 Oyuncuyla görüş <span>Moral: <b class="mrl ${moralRenk(v)}">${moralYazi(v)}</b></span></div><div class="bd">
    ${cevap ? `<div class="gr-cevap">${esc(cevap.cevap || cevap.hata)}</div>` : ''}
    ${talep ? `<div class="gr-talep">${talep.kabul ? '📤 Transfer talebini kabul ettin; sportif direktör satış için teklif arıyor.' : '⚠️ Bu oyuncu transfer talebinde bulundu. Kalması için ikna etmeyi deneyebilir ya da talebini kabul edebilirsin.'}${talep.kabul ? '' : ` <button class="btn sm" data-act="talepKabul" data-v="${o.id}">Talebi kabul et</button>`}</div>` : ''}
    ${soz ? `<div class="dim">Forma sözü verdin: önümüzdeki ${soz.kalan} maçta ilk 11'de görmek istiyor.</div>` : ''}
    ${bek ? `<div class="dim">Bu oyuncuyla yakın zamanda görüştün. ${bek} gün sonra yeniden görüşebilirsin.</div>` : `<div class="gr-s">${Object.entries(GORUSME).filter(([, g]) => !g.talep || (talep && !talep.kabul)).map(([k, g]) => `<button class="btn" data-act="gorus" data-v="${o.id}:${k}" title="${esc(g.aciklama)}" ${k === 'soz' && soz ? 'disabled' : ''}>${esc(g.ad)}</button>`).join('')}</div>`}
  </div></div>`;
}
