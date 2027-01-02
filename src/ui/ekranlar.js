/* Ekranlar: her biri HTML döndürür. Olaylar data-act / data-v ile main.js'te işlenir. */
import { DEG_KURAL } from '../mac/degisim.js';
import { programPaneli, okYazi } from './antrenman.js';
import { sonDegisim, OZ_EN, gelisimAcik } from '../core/gelisim.js';
import { oynayamaz } from '../core/kural.js';
import { acikTeklifler } from '../core/teklif.js';
import * as CAM from '../core/camia.js';
import { duzenDurum } from '../core/duzen.js';
import { esc, tchip, rozet, kartRenk, para, haftalik, yildizHtml, ozRenk, tarih, MASCOT } from './parca.js';
import { OZELLIK, OZ_AD, MEVKI, MEVKI_SIRA, KISILIK } from '../data/ozellikler.js';
import { UYRUK, LIG_UYRUK, uyrukBilgi } from '../data/names/havuz.js';
import { LIG_SIRASI } from '../data/ligler.js';
import { KITALAR, LIG_BAYRAK, GERCEK_LIGLER, kitaOf } from '../data/kitalar.js';
import { oyuncuAdi, kulupGucu, yildiz, ekYer } from '../core/dunya.js';
import { otoDegTercihi, atlaNot } from '../mac/tercih.js';
import { DILK, T as TT, A as cevAd, C, paraYazi } from '../core/metin.js';
import { oyuncuTablo, sutunAciklama, istAc } from '../mac/macIstat.js';
import { GD } from './gercek.js';
import * as SZ from '../core/sezon.js';
import { hash } from '../core/rng.js';
import * as IS from '../core/istatistik.js';
import * as DN from '../core/dinamik.js';
import * as AG from '../core/agabey.js';
import * as HZ from '../core/hazirlik.js';
import { gunYazi } from '../core/takvim.js';
import { alisAl, alYazi } from '../core/aliskanlik.js';
import { moralAl, moralYazi, moralRenk } from '../core/iliski.js';
import * as HC from '../core/hocalar.js';
import { TESIS, tesisSeviye, tesisYazi, yatirimBedeli, tesisEtki } from '../core/tesis.js';
import { masaustuMu } from './masaustu.js';
import { DIZILIS, DIZILIS_SIRA, DIZILIS_GRUP, ZIHNIYET, PRES, uyum, etkinlik, formOrt, TALIMAT, talimatSay, ROL, rolGrubu, rolBul, OYUN, OZEL, oyunAl } from '../core/taktik.js';
import { ROLLER, personelHazirla, ekipGostergeleri, beklenenPuan } from '../core/ekip.js';
import { bosIsleriTazele, isAktif } from '../core/is.js';
import * as ML from '../core/milli.js';
import * as MT from '../core/millitakim.js';
import { taksitOzet } from '../core/opsiyon.js';
import { ihtiyaclar, kulupDizilisi, ONCELIK, POLITIKA, YONERGE_VARSAYILAN, ilkTaksit, taksitPrim, vadeOrani } from '../core/sd.js';
import { TV } from '../core/transferVeri.js';
import { gecmis } from '../core/gecmis.js';
import { donusYazi } from '../core/saglik.js';
import { kuralDurumu } from '../core/kural.js';
import * as MZ from '../core/muzakere.js';
import * as FN from '../core/finans.js';
import { kupaBilgi, asamaAdi, ligAsamasiTablo, ULUSAL, AVRUPA, KITA } from '../core/kupa.js';
import * as PE from './postaEkran.js';
import * as PZ from './pazar.js';
export const yarisma = m => m.kupa ? `<span class="yr ${m.kupa}">${esc(kupaBilgi(m.kupa).kisa)}</span>` : '<span class="yr lig">Lig</span>';
const uzYazi = (m, ters = false) => { if (!m.uz) return ''; const f = x => ters ? `${x[1]}-${x[0]}` : `${x[0]}-${x[1]}`; return m.uz.pen ? ` <span class="dim">(pen ${f(m.uz.pen)})</span>` : ` <span class="dim">(uz. ${f(m.uz.toplam)})</span>`; };
export const kdRozet = o => o?.kadroDisi ? '<span class="kd-r" title="Lig kuralı: kontenjan dışında, oynayamaz">🚫 Kadro dışı</span>' : '';
export const sakatRozet = o => (o?.sakat ? `<span class="sakat-r" title="${esc(o.sakat.tur)} · dönüş ${tarihKisa(o.sakat.bitis)}">🩹 ${donusYazi(o.sakat)}</span>` : '') + (o?.ceza > 0 ? `<span class="sakat-r ceza-r" title="Kart cezalı: oynayamaz">🟥 ${o.ceza} maç ceza</span>` : '') + (o?.sariSay ? `<span class="sari-r" title="Bu sezon gördüğü sarı kart">🟨${o.sariSay}</span>` : '');
const tarihKisa = d => new Date(d + 'T12:00:00Z').toLocaleDateString(DILK.en ? 'en-GB' : 'tr-TR', { day: 'numeric', month: 'short' });

export const YREF = 170;                                   // 5 yıldızın karşılığı olan yetenek
export const bayrak = u => u ? `<span class="bayrak" title="${esc(MT.ulkeAd(u))}">${uyrukBilgi(u).b}</span>` : '';
const mevkiEt = m => `<span class="mv g-${MEVKI[m].grup}">${m}</span>`;
const yasYazi = o => `${o.yas}`;

/* ---------- Beklenti: kulübün ligdeki güç sırasına göre ---------- */
import { uyariSatiri } from '../core/sonUyari.js';
export { sirala, beklenti } from '../core/beklenti.js';
import { sirala, beklenti } from '../core/beklenti.js';
import { macHavasi, havaTahmin } from '../core/hava.js';
import * as RR from '../core/rakipRapor.js';
import { zorlukSecimi } from './zorlukSecim.js';
import * as OT_ from '../core/oturma.js';
import * as MP from '../core/macPlani.js';
import { MEVKI_EN } from './sozluk-en.js';
import { cozumle, raporOku, cozumHtml } from '../mac/cozumleme.js';
import { onlemAl, okumaSatir, okurYazi } from '../core/okuma.js';

/* ---------- Ana menü ---------- */
/* kulüp tesisleri ve yönetimden yatırım isteği */
function tesisPaneli(S, K) {
  const kar = S.kariyer, is_ = kar.tesisIs, sordu = kar.tesisSezon === S.D.sezon;
  const satir = ([tur, X]) => { const s = tesisSeviye(K, tur), b = yatirimBedeli(K, tur);
    return `<div class="ts-s"><div><b>${X.ikon} ${X.ad}</b><div class="dim kucuk-yazi">${X.etki}</div>${s < 20 ? `<div class="kucuk-yazi ts-etki">${TT('Sonraki seviye', 'Next level')}: ${esc(tesisEtki(K, tur, s))}</div>` : `<div class="kucuk-yazi ts-etki">${TT('En üst seviye', 'Top level')} ✓</div>`}</div><div class="ts-sv"><b>${s}</b>/20 <span class="dim">${tesisYazi(s)}</span></div>
      ${is_?.tur === tur ? `<div class="dim kucuk-yazi"><span>🏗️ Yenileniyor</span> · <span>${tarihKisa(is_.bitis)}</span></div>` : is_ || sordu || s >= 20 ? '' : `<button class="btn kucuk" data-act="tesisIste" data-v="${tur}" ${K.butce < b ? 'disabled' : ''}><span>🏗️ Yatırım iste</span> · <span>${para(b)}</span></button>`}</div>`; };
  return `<div class="pnl"><div class="cap">🏟️ Tesisler <span>${is_ ? 'inşaat sürüyor' : sordu ? 'bu sezon konuşuldu' : 'yılda bir yatırım'}</span></div><div class="bd ts">
    ${Object.entries(TESIS).map(satir).join('')}
    ${UI_TESIS.metin && UI_TESIS.sezon === S.D.sezon && UI_TESIS.kulup === K.id ? `<div class="gr-cevap">${esc(UI_TESIS.metin)}</div>` : ''}
    <p class="dim kucuk-yazi">Yatırım transfer bütçesinden ödenir ve yönetimin güvenine bağlıdır. Antrenman tesisi gelişimi, altyapı tesisi her yaz gelen gençleri iyileştirir.</p></div></div>`;
}
export const UI_TESIS = { metin: '' };

/* takım talimatları: tempo, genişlik, savunma hattı, pas tarzı; seçilenin ne yaptığı altında yazar */
const oyunPaneli = (S, T) => { const oto = !T.oyun, o = oyunAl(T, oto ? HC.siradakiFark(S.D, S.kariyer) : 0);
  return `<div class="pnl ot-p"><div class="cap">📋 ${TT('Takım talimatları', 'Team instructions')} <span><button class="sp ${oto ? 'on' : ''}" aria-pressed="${oto}" data-act="oyunTal" data-v="oto:0" title="${TT('Yardımcın sıradaki rakibe göre seçer', 'Your assistant chooses to suit the next opponent')}">🧑‍🏫 ${TT('Otomatik', 'Automatic')}</button></span></div><div class="bd ot" data-ceviri="yok">${OYUN.map(([k, a, b, s, se, n, ne]) => { const v = o[k] || 0;
  return `<div class="ot-s"><b>${TT(a, b)}</b><div class="tl-b">${s.map((x, i) => `<button class="sp ${v !== i - 1 ? '' : oto ? 'sc' : 'on'}" aria-pressed="${!oto && v === i - 1}" data-act="oyunTal" data-v="${k}:${i - 1}">${TT(x, se[i])}</button>`).join('')}</div><small>${TT(n[v + 1], ne[v + 1])}</small></div>`; }).join('')}</div></div>`; };
/* taktik alışkanlığı: diziliş ve oyun tarzı haftalarla oturur */
const otDurum = v => v >= 90 ? TT('oturmuş', 'settled') : v >= 65 ? TT('alışıyor', 'getting there') : TT('yeni', 'new');
const ekolSatir = v => `<div class="oa-s"><span>${TT('Ekol', 'Identity')}</span><div class="oa-c" role="img" aria-label="${TT('Ekol', 'Identity')}: ${v}/100"><i style="width:${v}%"></i></div><b>${v}</b><small>${v >= 80 ? TT('ezbere', 'by heart') : v >= 40 ? TT('tanınıyor', 'known') : TT('kuruluyor', 'forming')}</small></div><p class="dim">${TT('Ekol: oturmuş dizilişte ısrar ettikçe yıllar içinde büyür. Büyüdükçe rakip hocaların önlemi işlemez olur.', 'Identity grows over the years when you stick with a settled formation. As it grows, rival managers’ plans stop working on you.')}</p>`;
const oturmaPaneli = (S, T) => { const kar = S.kariyer; if (!kar?.gun) return '';
  const T0 = RR.macTaktigi(kar, T, null), o = OT_.oturmaAl(kar, T0), p = OT_.oturmaPuan(kar, T0), kap = !!o.kapali;
  const cub = (ad, v) => `<div class="oa-s"><span>${ad}</span><div class="oa-c" role="img" aria-label="${ad}: ${v}/100"><i style="width:${v}%"></i></div><b>${v}</b><small>${otDurum(v)}</small></div>`;
  const bil = Object.entries(o.d || {}).filter(([d, v]) => d !== T.dizilis && v >= 50).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([d, v]) => `<span class="nowrap">${C(d)} (${Math.round(v)})</span>`).join(' · ');
  return `<div class="pnl oa-p" data-ceviri="yok"><div class="cap">🧠 ${TT('Taktik alışkanlığı', 'Tactical familiarity')} <span><button class="sp ${kap ? '' : 'on'}" aria-pressed="${!kap}" data-act="oturmaAc">${kap ? TT('Kapalı', 'Off') : TT('Açık', 'On')}</button></span></div><div class="bd">${kap ? `<p class="dim">${TT('Kapalıyken hangi taktiği seçersen seç takım aynı oynar, rakip hocalar da sana özel önlem almaz. Rakipler için de kapalıdır.', 'While this is off, every tactic is played equally well and rival managers do not prepare for you. It is off for your opponents too.')}</p>`
    : `${cub(TT('Diziliş', 'Formation'), p.d)}${cub(TT('Oyun tarzı', 'Playing style'), p.s)}${o.taze ? '' : ekolSatir(Math.round(OT_.ekolPay(kar, T0) * 100))}<p class="dim">${o.taze ? TT('İlk resmî maça kadar istediğini dene: o maça hangi taktikle çıkarsan takım onu biliyor sayılır.', 'Try anything until your first competitive match: the tactic you start that match with counts as learned.')
      : p.top >= 90 ? TT('Takım bu düzeni biliyor. Yeni bir düzen birkaç haftada oturur; benzer dizilişler daha çabuk.', 'The team knows this system. A new one takes a few weeks to settle; similar formations settle faster.')
      : TT('Takım bu düzene alışıyor. Aynı taktikte kaldıkça her pazartesi biraz daha oturur; o zamana kadar biraz daha tutuk oynar.', 'The team is learning this system. Stick with it and it settles a little more every Monday; until then they play slightly below their best.')}${bil ? ` ${TT('Bildiği başka dizilişler', 'Other formations they know')}: ${bil}.` : ''}</p>`}</div></div>`; };
/* maç planı: skor ve dakika kuralları, kayıtlı ikinci taktik */
const planPaneli = (S, T) => { const kar = S.kariyer, p = MP.planAl(kar, T), sc = (ad, k, L, v) => `<select class="ka-sec" data-mp="${k}" aria-label="${ad}">${L.map(([a, b]) => `<option value="${a}" ${String(a) === String(v) ? 'selected' : ''}>${b}</option>`).join('')}</select>`;
  const ZH = [['savunma', TT('Savunma', 'Defend')], ['dengeli', TT('Dengeli', 'Balanced')], ['hucum', TT('Hücum', 'Attack')]], PR = [['dusuk', TT('Düşük pres', 'Low press')], ['orta', TT('Orta pres', 'Medium press')], ['yuksek', TT('Yüksek pres', 'High press')]];
  const i = p.iki, ot = kar.gun && !kar.oturma?.kapali && !kar.oturma?.taze ? OT_.toplamPuan(OT_.oturmaAl(kar, T), i) : null;
  return `<div class="pnl mp-p" data-ceviri="yok"><div class="cap">🗒️ ${TT('Maç planı', 'Match plan')} <span><button class="sp ${p.acik ? 'on' : ''}" aria-pressed="${p.acik}" data-act="planAc">${p.acik ? TT('Açık', 'On') : TT('Kapalı', 'Off')}</button></span></div><div class="bd">${!p.acik ? `<p class="dim">${TT('Önde ya da gerideyken ne yapılacağını maçtan önce söyle, takım sen dokunmadan uygulasın. Açmazsan maçta kararları eskisi gibi sen verirsin.', 'Decide before the match what to do when you lead or trail, and the team does it without you touching anything. Leave it off and you make the calls yourself, as before.')}</p>`
    : `<div class="mp-k">${MP.PLAN_KURAL.map(([k, a, b]) => `<div class="mp-s"><b>${TT(a, b)}</b><span>${sc(TT('Dakika', 'Minute'), k + ':dk', MP.PLAN_DK.map(d => [d, d === 46 ? TT('2. yarı başında', 'at half-time') : TT(`${d}. dk sonrası`, `after minute ${d}`)]), p[k].dk)}${sc(TT('Ne yapılsın', 'What to do'), k + ':is', MP.PLAN_IS.map(([v, x, y]) => [v, TT(x, y)]), p[k].is)}</span></div>`).join('')}</div>
    <div class="mp-i"><b>${TT('2. taktik', 'Tactic 2')}</b><span>${sc(TT('Diziliş', 'Formation'), 'iki:dizilis', DIZILIS_SIRA.map(d => [d, C(d)]), i.dizilis)}${sc(TT('Zihniyet', 'Mentality'), 'iki:zihniyet', ZH, i.zihniyet)}${sc(TT('Pres', 'Pressing'), 'iki:pres', PR, i.pres)}</span>
      <small>${TT('Takım talimatları', 'Team instructions')}: ${i.oyun ? esc(oyunYazi(i.oyun)) || TT('hepsi normal', 'all normal') : TT('otomatik', 'automatic')}${ot != null ? ` · ${TT('Alışkanlık', 'Familiarity')}: ${ot}/100` : ''}</small>
      <span><button class="btn kucuk" data-act="planAl2">${TT('Şimdiki taktiği buraya kaydet', 'Save current tactic here')}</button><button class="btn kucuk" data-act="planDegis">⇄ ${TT('İki taktiği değiştir', 'Swap the two tactics')}</button></span></div>
    <p class="dim">${TT('Her kural devreye girince ekranda yazar, oradan geri alabilirsin. Skor değişirse yeni skorun kuralına bakılır. Plan bu skoru kapsıyorsa yardımcın ayrıca taktik önermez. 2. taktiği kullanan bir kural varsa takım onu da yarı hızla çalışır.', 'You are told on screen when a rule kicks in, and you can undo it there. If the score changes, the rule for the new score applies. When the plan covers the score, your assistant does not suggest tactics as well. If a rule uses tactic 2, the team also practises it at half speed.')}</p>`}</div></div>`; };
/* oyuncu değişikliği kuralları: maçtan önce söylenir, diziliş ve yerler değişmez */
const degPaneli = S => { const d = MP.degAl(S.kariyer), A = (k, on, ad) => `<button class="sp ${on ? 'on' : ''}" aria-pressed="${on}" data-act="degAc" data-v="${k}">${ad}</button>`;
  return `<div class="pnl mp-p dk-p" data-ceviri="yok"><div class="cap">🔁 ${TT('Değişiklik kuralları', 'Substitution rules')} <span>${A('acik', d.acik, d.acik ? TT('Açık', 'On') : TT('Kapalı', 'Off'))}</span></div><div class="bd">${!d.acik ? `<p class="dim">${TT('Kimin ne zaman çıkacağını maçtan önce söyle, dizilişin ve rollerin hiç değişmesin. Kapalıyken değişiklikler eskisi gibi yapılır.', 'Say before the match who comes off and when, without your formation or roles ever changing. While this is off, substitutions work as before.')}</p>`
    : `<div class="mp-k">${DEG_KURAL.map(([k, a, b]) => `<div class="mp-s"><b>${TT(a, b)}</b><span><select class="ka-sec" data-mp="deg:${k}:dk" aria-label="${TT('Dakika', 'Minute')}: ${TT(a, b)}">${MP.DEG_DK.map(x => `<option value="${x}" ${x === d[k].dk ? 'selected' : ''}>${x === 46 ? TT('2. yarı başında', 'at half-time') : TT(`${x}. dk sonrası`, `after minute ${x}`)}</option>`).join('')}</select>${A(k + ':on', d[k].on, d[k].on ? TT('Uygula', 'Active') : TT('Kapalı', 'Off'))}</span></div>`).join('')}
      <div class="mp-s"><b>${TT('Kararı kim versin', 'Who decides')}</b><span>${A('sor', d.sor, TT('Bana sor', 'Ask me'))}${`<button class="sp ${d.sor ? '' : 'on'}" aria-pressed="${!d.sor}" data-act="degAc" data-v="sor">${TT('Kendin yap', 'Just do it')}</button>`}</span></div></div>
    <p class="dim">${TT('Kural şartı tutunca işler: orta saha yorgun değilse ya da forvetin notu iyiyse kimse çıkmaz. Giren oyuncu çıkanın yerine ve rolüne geçer. Bir değişiklik hakkı her zaman sakatlığa ayrılır; ', 'A rule only acts when it applies: nobody comes off if the midfielder is fresh or the forward is playing well. The substitute takes over the same position and role. One substitution is always kept for an injury; ')}${otoDegTercihi() ? TT('sakatlanan oyuncuyu yardımcın değiştirir.', 'your assistant replaces the injured player.') : TT('izlediğin maçta sakatlanan oyuncuyu sen değiştirirsin.', 'in a match you watch, you replace the injured player yourself.')} ${TT('Maçı izlemeden oynatırsan sorulmadan yapılır.', 'If you play the match without watching, nothing is asked.')}</p>`}</div></div>`; };
/* hocanın takım talimatları kısa yazıyla */
const oyunYazi = o => OYUN.filter(([k]) => o?.[k]).map(([k, a, b, s, se]) => `${TT(a, b).replace(/^\S+ /, '')}: ${TT(s[o[k] + 1], se[o[k] + 1])}`).join(' · ');
/* maç önü: rakibin ilk 11'ine özel talimat */
const ozelPaneli = (D, T, rakT) => `<div class="pnl"><div class="cap">🎯 ${TT('Rakibe özel talimat', 'Opposition instructions')} <span>${TT('beklenen ilk 11', 'expected line-up')}</span></div><div class="bd oz-p">${rakT.ilk11.map((id, i) => [D.oyuncular[id], DIZILIS[rakT.dizilis][i][0]]).filter(([o, y]) => o && y !== 'KL').reverse().map(([o, y]) => { const z = T.ozel?.[o.id] || {};
  return `<div class="oz-s"><span class="mv g-${MEVKI[y].grup}">${y}</span><b class="click" data-act="oyuncu" data-v="${o.id}">${esc(oyuncuAdi(o))}</b><div class="tl-b">${OZEL.map(([k, im, a, b]) => `<button class="sp ${z[k] ? 'on' : ''}" aria-pressed="${!!z[k]}" title="${TT(a, b)}" aria-label="${TT(a, b)}: ${esc(oyuncuAdi(o))}" data-act="ozelTal" data-v="${o.id}:${k}">${im}</button>`).join('')}</div></div>`; }).join('')}
  <p class="dim kucuk-yazi">${OZEL.map(([, im, a, b]) => `${im} ${TT(a, b)}`).join(' · ')}. ${TT('Yakın markaj oyuncunu yerinden koparır, sert giriş daha çok faul ve kart getirir.', 'Tight marking pulls your man out of position; hard tackling brings more fouls and cards.')}</p></div></div>`;
/* bireysel talimatlar: yalnız kendi oyuncumuz için */
function talimatPaneli(S, o) {
  const kar = S.kariyer; if (!kar || o.kulup !== kar.kulup) return '';
  const t = kar.taktik?.talimat?.[o.id] || {}, kl = o.mevki === 'KL';
  const satir = ([k, ad, sec]) => kl && k !== 'pas' ? '' : `<div class="tl-s"><span>${ad}</span><div class="tl-b">${sec.map((y, i) => `<button class="sp ${(t[k] || 0) === i - 1 ? 'on' : ''}" data-act="talimat" data-v="${o.id}:${k}:${i - 1}">${kl && k === 'pas' ? ['Kısa oyna', 'Normal', 'Uzun vur'][i] : y}</button>`).join('')}</div></div>`;
  const R = ROL[rolGrubu(o.mevki)] || [], sec = kar.taktik?.rol?.[o.id] || R[0]?.[0], rb = rolBul(o.mevki, sec);
  const rolSatir = `<div class="tl-rol"><div class="tl-b">${R.map(([k, ad]) => `<button class="sp ${k === sec ? 'on' : ''}" data-act="rol" data-v="${o.id}:${k === R[0][0] ? '' : k}">${ad}</button>`).join('')}</div>${rb ? `<div class="dim kucuk-yazi">${rb[2]}</div>` : ''}</div>`;
  return `<div class="pnl"><div class="cap">🧩 Rol ve talimatlar <span>${Object.values(t).some(Boolean) ? 'talimat roldan önce gelir' : 'maçta uygulanır'}</span></div><div class="bd tl">${rolSatir}${TALIMAT.map(satir).join('')}</div></div>`;
}
export function menu(S, UI) {
  const k = S.kariyer && S.D.kulupler[S.kariyer.kulup];
  return `<div class="anamenu">
    <div class="am-logo">${MASCOT}<div><h1>Champion <em>Battle</em> Manager</h1><p class="sub">${Object.keys(S.D.ligler).length} lig · ${Object.keys(S.D.kulupler).length} kulüp · ${Object.keys(S.D.oyuncular).length.toLocaleString('tr-TR')} oyuncu</p></div></div>
    <div class="am-btn">
      ${k ? `<button class="btn pri buyuk" data-act="devamKariyer">▶︎ Kariyere devam · ${esc(k.ad)}</button>` : ''}
      <button class="btn ${k ? '' : 'pri'} buyuk mod-btn" data-act="yeniMod" data-v="serbest">👔 Serbest Sezon<small>Bugünün kadroları ve gerçek fikstürle sezonu baştan başlat; ligler, kupalar ve Avrupa senin elinde. Sezonlar boyu sürer.</small></button>
      <button class="btn buyuk mod-btn" data-act="yeniMod" data-v="challenge">🏆 Challenge Modu<small>Gerçek sezonun bugünkü noktasından devral: o ana kadarki bütün sonuçlar gerçek. Sonrası Serbest Sezon gibi sezonlar boyu sürer.</small></button>
      <button class="btn buyuk mod-btn" data-act="yeniMod" data-v="milli">🏳️ Milli Takım Kariyeri<small>Kulüpsüz başla, bir ülkenin teknik direktörü ol: elemeler, hazırlık maçları ve Dünya ve Avrupa Milletler Kupası gibi turnuvalar gerçek tarihlerinde.</small></button>
      <button class="btn buyuk mod-btn" data-act="yeniMod" data-v="akademi">🌱 Akademi Kariyeri<small>Kulübünü kendi ülkenin oyuncuları ve kendi altyapınla büyüt: yabancı transferi yok. Her yaz altyapıdan bir genç fazla gelir, gençlerin karakteri eğitimle güçlenir. Sezonlar boyu sürer.</small></button>
      ${UI?.yolKaydi ? '<button class="btn kucuk" data-act="nav" data-v="yol">🛣️ 1923 Yolu kaydına devam</button>' : ''}
      <button class="btn buyuk" data-act="nav" data-v="kayitlar">📂 Oyun yükle${UI?.kayitlar?.length ? ` <small>${UI.kayitlar.length} kayıt</small>` : ''}</button>
      <div class="menu-alt"><button class="btn kucuk" data-act="nav" data-v="rehber">❓ Nasıl Oynanır</button>
      <button class="btn kucuk" data-act="nav" data-v="hakkinda">ℹ️ Hakkında</button>
      <button class="btn kucuk" data-act="paylas">📣 Arkadaşına öner</button>
      ${window.Vitrin && Vitrin.liste().length ? `<button class="btn kucuk" data-act="vitrin" data-ceviri="yok">🎮 ${Vitrin.yazi('dugme')}</button>` : ''}</div>
      ${UI?.tamYok ? '<button class="btn gold buyuk" data-act="tamAc">★ Tam Sürüm</button>' : ''}
    </div>
    <p class="imza">Bir Mr. Anduv! yapımıdır.</p>
  </div>`;
}

/* ---------- Yeni kariyer ---------- */
const baslangicItibari = k => Math.max(10, Math.min(90, Math.round(30 + (k.itibar ?? 50) * 0.4)));
export const milliAcik = (D, k) => MT.teklifListesi(D, null, baslangicItibari(k), yerliKod(k.lig)).acik;   // o kulüple birlikte alınabilecek milli takımlar
export function yeni(S, UI, ch = null) {
  const D = S.D, lig = ch || !D.ligler[UI.yeniLig] ? UI.yeniLig.slice(0, 2) : UI.yeniLig, sec = UI.yeniKulup;
  let sira = sirala(D, lig), tGercek = null;
  if (ch?.veri) {                                             // Challenge: gerçek puan durumu sırası
    const sz = { maclar: Object.values(ch.veri.maclar).map(m => ({ ev: SZ.eslestir(D, lig)[m.evk ?? hash(m.ev)], dep: SZ.eslestir(D, lig)[m.depk ?? hash(m.dep)], gs: m.s, s: m.s, zaman: m.zaman })).filter(m => m.ev && m.dep), kulupler: D.ligler[lig].kulupler };
    tGercek = Object.fromEntries(SZ.tablo(sz).map(r => [r.id, r]));
    sira = SZ.tablo(sz).map(r => ({ id: r.id, g: kulupGucu(D, r.id) }));
  }
  const satir = sira.map((x, i) => {
    const k = D.kulupler[x.id], t = tGercek?.[x.id];
    return `<tr class="click ${sec === x.id ? 'me' : ''}" data-act="yeniKulup" data-v="${x.id}"><td class="r pos">${i + 1}.</td><td>${tchip(k)}</td>${t ? `<td class="c">${t.o}</td><td class="c"><b class="pts">${t.p}</b></td>` : `<td class="gizle-tel">${esc(k.sehir)}</td>`}<td>${yildizHtml(yildiz(x.g, YREF))}</td>${t ? '' : `<td class="r gizle-tel">${para(k.butce)}</td>`}<td class="gizle-tel">${beklenti(D, x.id)[0]}</td></tr>`;
  }).join('');
  if (ch && !ch.veri) return `<div class="ph"><h2>🏆 Challenge Modu</h2></div><div class="pnl"><div class="bd">${ch.durum === 'hata' ? '<p>Gerçek sezon verisi alınamadı. Challenge Modu için internet gerekir; bağlantını kontrol edip yeniden dene ya da Serbest Sezon ile başla.</p><div class="row"><button class="btn pri" data-act="yeniMod" data-v="challenge">Yeniden dene</button><button class="btn" data-act="yeniMod" data-v="serbest">👔 Serbest Sezon</button></div>' : '<p class="dim">Gerçek sezon verisi yükleniyor…</p>'}</div></div>`;
  let sag = `<div class="bd dim">Soldan bir kulüp seçin.</div>`;
  if (sec) {
    const k = D.kulupler[sec], b = beklenti(D, sec);
    const en = k.oyuncular.map(id => D.oyuncular[id]).sort((a, b) => b.ca - a.ca).slice(0, 3);
    const altNot = D.ligler[k.lig]?.altLig ? `<p class="dim kucuk-yazi">⬇️ 2. lig kulübü: küçük bütçe, küçük kadro, büyük hayal. İlk 3'e girersen üst lige çıkarsın. Kadro göreve başladığında kurulur.</p>` : '';
    sag = `<div class="bd"><div class="row">${rozet(k, true)}<div><h3 class="kh">${esc(k.ad)}</h3><div class="dim">${esc(k.sehir)} · ${esc(k.stad.ad)}</div></div></div>
      <div class="kv"><div><span>Yönetimin beklentisi</span><b>${b[0]}</b></div><div><span>Transfer bütçesi</span><b>${para(k.butce)}</b></div><div><span>Maaş bütçesi</span><b>${haftalik(k.maasButcesi)}</b></div><div><span>Stat kapasitesi</span><b>${k.stad.kapasite.toLocaleString('tr-TR')}</b></div></div>
      ${altNot}<div><small class="dim">${en.length ? 'Kadronun yıldızları' : ''}</small>${en.map(o => `<div class="mini">${bayrak(o.uyruk)} <b>${esc(oyuncuAdi(o))}</b> ${mevkiEt(o.mevki)} <span class="dim">${o.yas} yaş</span></div>`).join('')}</div>
      ${ch?.veri ? (() => { const g = SZ.challengeKur(D, lig, sec, ch.veri); return g ? `<div class="challenge-kutu"><b>🏆 Görev</b><span>${g.devralma}. haftadan devralıyorsun · takım şu an <b>${g.baslangic.sira}.</b> sırada, <b>${g.baslangic.puan}</b> puan (${g.baslangic.o} maç)</span><span class="dim">Gerçek kulübün kalan maçlarını sen oynarsın; sezon sonunda gerçekle karşılaştırılırsın.</span></div>` : '<div class="challenge-kutu">Bu kulübün gerçek sezonda oynanacak maçı kalmadı.</div>'; })() : ''}
      <label class="alan${UI.adUyari ? ' hata' : ''}"><span>Menajer adı</span><input id="menajerAd" type="text" maxlength="28" value="${esc(UI.menajerAd)}" placeholder="Adınız ve soyadınız" autocomplete="name">${UI.adUyari ? '<small class="ad-uyari">Göreve başlamadan önce adını yaz: yönetim, basın ve oyuncular seni bu adla tanıyacak.</small>' : ''}</label>
      ${ch ? '' : (() => {                                     // isteğe bağlı: kulüple birlikte bir milli takım
        const it = baslangicItibari(k), L = milliAcik(D, k);
        if (UI.yeniMilli && !L.some(x => x.uy === UI.yeniMilli)) UI.yeniMilli = '';
        const en = DILK.en;
        return `<label class="alan"><span>${en ? '🌍 Also manage a national team' : '🌍 Milli takım da yönet'} <small class="dim">(${en ? `optional · your reputation ${it}` : `isteğe bağlı · itibarın ${it}`})</small></span><select id="yeniMilli"><option value="">${en ? 'No, club only' : 'Yok, yalnız kulüp'}</option>${L.map(x => `<option value="${x.uy}" ${UI.yeniMilli === x.uy ? 'selected' : ''}>${MT.ulkeBayrak(x.uy)} ${esc(MT.ulkeAd(x.uy))} (${en ? 'rank' : 'güç sırası'} ${x.sira}.)</option>`).join('')}</select><small class="dim">${en ? 'Stronger nations make offers as your reputation grows. You can also pick one later under Club → 🌍 National team.' : 'Daha güçlü ülkeler itibarın yükseldikçe teklif eder. Sonradan Kulüp → 🌍 Milli takım ekranından da seçebilirsin.'}</small></label>`; })()}
      ${zorlukSecimi(UI)}
      <button class="btn pri buyuk" data-act="baslat">✔ ${esc(k.kisa)} ile göreve başla</button></div>`;
  }
  return `<div class="ph"><h2>${ch ? '🏆 Challenge Modu' : UI.yeniMod === 'akademi' ? '🌱 Akademi Kariyeri' : '👔 Serbest Sezon'} · <g>kulübünü seç</g></h2><span class="r">${ch ? 'Göreve talibim: bu takımı gerçekten daha iyi yönetirim' : 'Dünya no: ' + D.tohum}</span></div>
    <div class="split"><div class="pnl"><div class="cap">${esc(D.ligler[lig].ad)} <span>${esc(D.ligler[lig].ulke)} · ${ch ? 'gerçek puan durumu' : 'güce göre sıralı'}</span></div><div class="tw"><table class="lt"><thead><tr><th class="r">#</th><th>Kulüp</th>${ch ? '<th class="c">' + (DILK.en ? 'P' : 'O') + '</th><th class="c">P</th>' : '<th class="gizle-tel">Şehir</th>'}<th>Güç</th>${ch ? '' : '<th class="r gizle-tel">Bütçe</th>'}<th class="gizle-tel">Beklenti</th></tr></thead><tbody>${satir}</tbody></table></div></div>
    <div class="pnl"><div class="cap">Kulüp <span>${sec ? '' : 'seçilmedi'}</span></div>${sag}</div></div>`;
}

/* ---------- Genel bakış ---------- */
/* ---------- İş merkezi (FM: iş başvurusu, istifa, emeklilik) ---------- */
export function isMerkezi(S, UI) {
  const D = S.D, kar = S.kariyer;
  if (!isAktif(kar)) return `<div class="ph"><h2>💼 İş merkezi</h2></div><div class="pnl"><div class="bd dim">İş başvurusu ve istifa Serbest Sezon kariyerinde açıktır. Challenge Modu'nda göreve seçtiğin kulübü yönetirsin.</div></div>`;
  const L = bosIsleriTazele(S), B = (kar.basvurular || []).slice().reverse(), it = kar.itibar ?? 40;
  const sans = K => { const p = 0.2 + (it - (K.itibar ?? 50)) / 35 + (L.some(x => x.kulup === K.id) ? 0.3 : -0.2) + (kar.issiz ? 0.06 : 0); return p >= 0.6 ? ['iyi', 'Yüksek'] : p >= 0.3 ? ['', 'Orta'] : ['kotu', 'Düşük']; };
  const bekliyor = id => B.some(b => b.kulup === id && !b.sonuc);
  const satir = (id, neden) => { const K = D.kulupler[id], s = sans(K); return `<tr><td>${tchip(K)}</td><td class="dim gizle-tel">${esc(D.ligler[K.lig]?.ad || '')}</td><td class="dim gizle-tel">${esc(neden || '')}</td><td class="c"><span class="sans ${s[0]}">${s[1]}</span></td><td class="r">${bekliyor(id) ? '<span class="dim">cevap bekleniyor</span>' : `<button class="btn kucuk" data-act="basvur" data-v="${id}">📝 Başvur</button>`}</td></tr>`; };
  const lig = UI.isLig || D.kulupler[kar.kulup].lig;
  const tum = D.ligler[lig]?.kulupler.filter(id => id !== kar.kulup || kar.issiz).sort((a, b) => (D.kulupler[b].itibar ?? 0) - (D.kulupler[a].itibar ?? 0)) || [];
  const adB = b => tchip(D.kulupler[b.kulup]);
  const DUR = { teklif: '<b class="pos">✅ Teklif geldi</b>', red: '<span class="dim">✕ Olumsuz</span>', sure: '<span class="dim">⌛ Süresi doldu</span>', imza: '<b>✍️ İmzalandı</b>' };
  return `<div class="ph"><h2>💼 İş merkezi</h2><span class="r">Menajer itibarın: <b>${it}</b>/100</span></div>
  ${kar.issiz ? `<div class="bildirim">${esc(issizYazi(kar, D))}. ${kar.issiz.neden === 'milli' ? 'Kulübün yok;' : 'Şu an işsizsin;'} dünya akmaya devam ediyor. Boş kulüplere başvur, teklif gelirse imzala. Sezon sonuna kadar iş bulamazsan sezon sonunda gelen tekliflerden birini seçersin.</div>` : ''}
  ${UI.bildirim ? `<div class="bildirim">${esc(UI.bildirim)}</div>` : ''}
  <div class="pnl"><div class="cap">📢 Teknik direktör arayan kulüpler <span>${L.length}</span></div>${L.length ? `<div class="tw"><table><tbody>${L.map(x => satir(x.kulup, x.neden)).join('')}</tbody></table></div>` : '<div class="bd dim">Şu an açık koltuk yok. Ay başında liste yenilenir; dilersen aşağıdan herhangi bir kulübe de başvurabilirsin.</div>'}</div>
  ${B.length ? `<div class="pnl"><div class="cap">📨 Başvuruların</div><div class="tw"><table><tbody>${B.map(b => `<tr><td>${adB(b)}</td><td class="dim">${esc(b.gun)}</td><td>${b.sonuc ? DUR[b.sonuc] || '' : '<span class="dim">⏳ Cevap bekleniyor</span>'}</td><td class="r">${b.sonuc === 'teklif' ? `<button class="btn pri kucuk" data-act="isKabul" data-v="${b.kulup}">✍️ İmzala</button>` : ''}</td></tr>`).join('')}</tbody></table></div></div>` : ''}
  <div class="pnl"><div class="cap">🛡️ Bütün kulüpler <span>koltuğu dolu kulüplerin şansı düşük</span></div><div class="bd"><div class="row">${ligPills(D, lig.slice(0, 2), 'isLig')}</div></div>
    <div class="tw"><table><tbody>${tum.map(id => satir(id, '')).join('')}</tbody></table></div></div>
  <div class="pnl"><div class="cap">👔 Kariyer kararları</div><div class="bd"><div class="row">${kar.issiz ? '' : `<button class="btn" data-act="istifa">🚪 İstifa et</button>`}<button class="btn" data-act="emekli">🏖️ Emekli ol</button></div>
    <p class="dim kucuk-yazi">İstifa edersen kulübün kalan maçlarını yeni teknik direktör oynar, itibarın biraz düşer. Emekli olursan kariyerin burada sona erer; kayıtlı oyunların silinmez.</p></div></div>`;
}
/* ---------- Milli aralar (gerçek takvim, salt bilgi) ---------- */
export function milliEkran(S, UI) {
  const D = S.D, kar = S.kariyer, sz = kar.sezon, yil = sz?.yil ?? D.sezon, K = D.kulupler[kar.kulup];
  const T = ML.milliTakvim(yil).pencereler, tur = [...ML.turnuvalar(yil + 1), ...ML.turnuvalar(yil + 2)].filter(t => t.son >= (kar.gun || ''));
  const gecmis = Object.values(D.milliDurum?.pencere || {}).sort((a, b) => b.bas.localeCompare(a.bas));
  const O = (kar.issiz ? [] : K.oyuncular.map(id => D.oyuncular[id]).filter(Boolean)), cag = ML.cagrilanlar(D, kar.gun || '', kar.milli);
  const milliler = O.filter(o => cag.has(o.id) || o.milliMac).sort((a, b) => (cag.get(a.id) ?? 99) - (cag.get(b.id) ?? 99) || (b.milliMac || 0) - (a.milliMac || 0));
  const ay = g => new Date(g + 'T12:00:00Z').toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' });
  return `<div class="ph"><h2>🌍 Milli aralar ve turnuvalar</h2><span class="r">Milli maç takvimi · ${yil}-${String(yil + 1).slice(2)} sezonu</span></div>
  <div class="grid g2">
    <div class="pnl"><div class="cap">📅 Bu sezonun milli araları <span>ligler durur</span></div><div class="tw"><table><tbody>${T.map(p => `<tr class="${kar.gun >= p.bas && kar.gun <= p.son ? 'me' : ''}"><td><b>${esc(p.ad)}</b></td><td>${ay(p.bas)} – ${ay(p.son)}</td><td class="c">${p.mac} maç</td><td class="dim">${p.tahmini ? 'tahmini' : 'resmî'}</td></tr>`).join('')}</tbody></table></div>
      <div class="bd dim kucuk-yazi">Milli aralarda lig maçı oynanmaz. Oyuncular uyruklarına göre milli takımlarına çağrılır; döndüklerinde kondisyonları düşük olabilir, bazen sakat dönerler. Bir milli takımı yönetmek istersen Kulüp → 🌍 Milli takım.</div></div>
    <div class="pnl"><div class="cap">🏆 Yaklaşan turnuvalar</div><div class="tw"><table><tbody>${tur.map(t => `<tr><td><b>${esc(t.ad)}</b><div class="dim kucuk-yazi">${esc(t.yer)} · ${t.takim} takım</div></td><td>${ay(t.bas)} – ${ay(t.son)}</td><td class="dim">${t.tahmini ? 'tahmini' : 'resmî'}</td></tr>`).join('') || '<tr><td class="dim">Önümüzdeki iki yılda turnuva yok.</td></tr>'}</tbody></table></div>
      <div class="bd dim kucuk-yazi">Asya Milletler Kupası gibi sezon ortasındaki turnuvalarda oyuncu kulübünden ayrılır ve kadroya giremez. Yaz turnuvasına gidenler yeni sezona yorgun başlar.</div></div>
  </div>
  ${kar.issiz ? '' : `<div class="pnl"><div class="cap">👕 Kadromuzun milli oyuncuları <span>${milliler.length}</span></div>${milliler.length ? `<div class="tw"><table><tbody>${milliler.map(o => `<tr><td>${mevkiEt(o.mevki)}</td><td><b class="click" data-act="oyuncu" data-v="${o.id}">${esc(oyuncuAdi(o))}</b> ${sakatRozet(o)}</td><td>${bayrak(o.uyruk)} ${esc(MT.ulkeAd(o.uyruk))}</td><td class="c">${o.milliTurnuva ? `<span class="sakat-r">🏆 ${esc(o.milliTurnuva.ad)}</span>` : o.milliAra ? '<span class="sakat-r">🌍 milli takımda</span>' : cag.has(o.id) ? '<span class="dim">çağrılma adayı</span>' : ''}</td><td class="c dim">${o.milliMac || 0} milli maç (oyunda)</td></tr>`).join('')}</tbody></table></div>` : '<div class="bd dim">Kadronda şu an milli takıma çağrılacak seviyede oyuncu yok.</div>'}</div>`}
  ${gecmis.length ? `<div class="pnl"><div class="cap">📜 Geçmiş aralar</div><div class="tw"><table><tbody>${gecmis.slice(0, 8).map(p => `<tr><td>${ay(p.bas)} – ${ay(p.son)}</td><td class="c">${p.sayi} oyuncu çağrıldı</td><td>${(p.bizim || []).map(id => D.oyuncular[id]).filter(Boolean).map(o => esc(o.soyad)).join(', ') || '<span class="dim">bizden kimse yok</span>'}</td></tr>`).join('')}</tbody></table></div></div>` : ''}`;
}
const issizYazi = (kar, D) => kar.issiz.neden === 'milli' ? `🌍 Kulüpsüz, yalnız milli takımla çalışıyorsun${kar.milli ? ` (${MT.ulkeAd(kar.milli.uy)})` : ''}` : `${kar.issiz.neden === 'istifa' ? '🚪 İstifa ettin' : '❌ Görevden alındın'}: ${D.kulupler[kar.issiz.eski]?.ad || (kar.issiz.milliden ? MT.ulkeAd(kar.issiz.milliden) + ' milli takımı' : '')} (${kar.issiz.gun || ''})`;
export function issizGenel(S) {
  const D = S.D, kar = S.kariyer;
  if (kar.emekli) return `<div class="ph"><h2>🏖️ Emekli menajer</h2><span class="r">${esc(kar.menajer || '')}</span></div><div class="pnl"><div class="bd"><p>${esc(kar.menajer || 'Menajer')} ${esc(kar.emekli.gun)} tarihinde emekliye ayrıldı. Kariyer itibarı: <b>${kar.emekli.itibar ?? kar.itibar ?? '-'}</b>/100 · ${kar.kupalar?.length || 0} kupa.</p><div class="row"><button class="btn pri" data-act="nav" data-v="tarihce">📜 Kariyer tarihçesi</button><button class="btn" data-act="yeniOyun">🆕 Yeni oyun</button></div></div></div>`;
  const m = kar.milli, x = m && MT.siradaki(kar);
  const milliKart = m ? `<div class="pnl"><div class="cap">🌍 ${esc(MT.ulkeAd(m.uy))} <span>federasyon güveni ${m.guven}</span></div><div class="bd"><p>${x ? `Sıradaki maç: <b>${esc(MT.ulkeAd(x.rak))}</b> · ${esc(x.asama ? `${x.ad} · ${x.asama}` : x.ad)} · ${esc(x.gun)}` : 'Planlanmış maç yok.'}</p><div class="row"><button class="btn pri" data-act="nav" data-v="millitakim">🌍 Milli takım</button></div></div></div>` : '';
  return `<div class="ph"><h2>${kar.issiz.neden === 'milli' && m ? `${MT.ulkeBayrak(m.uy)} Milli takım menajeri` : '👔 İşsiz menajer'}</h2><span class="r">${esc(kar.menajer || '')} · itibar ${kar.itibar ?? '-'}</span></div>
  ${milliKart}
  <div class="pnl"><div class="bd"><p>${esc(issizYazi(kar, D))}.${kar.issiz.gerekce ? ` <span class="dim">${esc(kar.issiz.gerekce)}</span>` : ''}</p>
  <p>${kar.issiz.neden === 'milli' ? 'Devam ile günler ilerler; milli maç günlerinde takımın başına geçersin. Kulüp işi istersen iş merkezinden başvur; teklif gelirse kabul edip milli takımla birlikte yürütebilirsin.' : 'Devam ile günler ilerler; diğer maçlar oynanır, haberler gelir. Boş kulüplere başvur; teklif gelirse gelen kutundan ya da iş merkezinden imzala.'}</p>
  <div class="row"><button class="btn pri" data-act="nav" data-v="isler">💼 İş merkezi</button><button class="btn" data-act="nav" data-v="posta">📨 Gelen kutusu</button><button class="btn" data-act="nav" data-v="lig">🏆 Puan durumu</button><button class="btn" data-act="nav" data-v="millitakim">🌍 Milli takım</button><button class="btn" data-act="emekli">🏖️ Emekli ol</button></div></div></div>`;
}
/* 🧑‍🏫 günlük işlerin hepsi yardımcıda: Devam bir sonraki resmî maça kadar gider, yalnız karar isteyen mesajda durur */
function hepsiPaneli(S) {
  const a = !!S.kariyer.ayar?.hepsi;
  return `<div class="pnl hp-p" data-ceviri="yok"><div class="bd"><div><b>🧑‍🏫 ${a ? TT('Günlük işler yardımcında', 'Your assistant runs the day-to-day') : TT('Hepsini yardımcıya bırak', 'Leave it all to your assistant')}</b>
    <small class="dim">${a ? TT('Devam seni sıradaki resmî maça götürür; yalnız senden karar isteyen mesajda durur.', 'Continue takes you to the next competitive match and stops only when a decision is yours.') : TT('Basın, antrenman, sözleşmeler, hazırlık maçları ve ilk 11 onda. Dizilişin ve oyuncu rollerin sende kalır.', 'Press, training, contracts, friendlies and the line-up are handled for you. Your formation and player roles stay as you set them.')}</small></div>
    <div class="row">${a ? `<button class="btn" data-act="hepsiAc">${TT('İşleri geri al', 'Take it back')}</button>` : `<button class="btn" data-act="hepsiAc">${TT('Yalnız bırak', 'Just hand over')}</button><button class="btn pri" data-act="hepsiAc" data-v="git">⏩ ${TT('Bırak ve maça ilerle', 'Hand over and go to the match')}</button>`}</div></div></div>`;
}
export function genel(S, UI, sez = null) {
  if (S.kariyer?.issiz || S.kariyer?.emekli) return issizGenel(S);
  const D = S.D, k = D.kulupler[S.kariyer.kulup], b = beklenti(D, k.id);
  const O = k.oyuncular.map(id => D.oyuncular[id]);
  const yasOrt = (O.reduce((s, o) => s + o.yas, 0) / O.length).toLocaleString('tr-TR', { maximumFractionDigits: 1 });
  const yerli = D.ligler[k.lig] && O.filter(o => o.uyruk === yerliKod(k.lig)).length;
  const deger = O.reduce((s, o) => s + o.deger, 0), maas = O.reduce((s, o) => s + o.sozlesme.maas, 0);
  const yildizlar = [...O].sort((a, b) => b.ca - a.ca).slice(0, 5);
  const gencler = O.filter(o => o.yas <= 21).sort((a, b) => b.pa - a.pa).slice(0, 4);
  const biten = O.filter(o => o.sozlesme.bitis <= D.sezon + 1).sort((a, b) => b.ca - a.ca).slice(0, 5);
  const sira = sirala(D, k.lig), s = sira.findIndex(x => x.id === k.id) + 1;
  const oyRow = (o, ek) => `<tr class="click" data-act="oyuncu" data-v="${o.id}"><td>${mevkiEt(o.mevki)}</td><td class="ad">${bayrak(o.uyruk)} <b>${esc(oyuncuAdi(o))}</b></td><td class="c">${o.yas}</td><td class="r">${ek(o)}</td></tr>`;
  const tb = rows => `<div class="tw"><table class="dar"><colgroup><col style="width:54px"><col><col style="width:34px"><col style="width:96px"></colgroup><tbody>${rows}</tbody></table></div>`;
  return `<div class="ph"><h2>${esc(k.ad)} · <g>Genel bakış</g></h2><span class="r"><span class="click" data-act="menajerAdi" title="Adını değiştir">Menajer: ${esc(S.kariyer.menajer)} ✏️</span> · ${D.sezon}-${String(D.sezon + 1).slice(2)} sezonu</span></div>
  ${uyariBandi(S)}
  ${sez ? hepsiPaneli(S) : ''}
  <div class="grid g3">
    ${sez ? sezonPaneli(S, UI, sez) : ''}
    ${S.kariyer.gun ? PE.postaPaneli(S) + camiaKart(S) : ''}
    ${sez ? '' : macPaneli(S, UI)}
    ${(() => { const S_ = O.filter(o => o.sakat).sort((a, b) => b.sakat.bitis.localeCompare(a.sakat.bitis)); return `<div class="pnl"><div class="cap">🩹 Sağlık ekibi <span>${S_.length ? S_.length + ' sakat' : 'herkes sağlam'}</span></div>${S_.length ? tb(S_.map(o => oyRow(o, o => `<span class="dim" title="${esc(o.sakat.tur)}">${donusYazi(o.sakat)}</span>`)).join('')) : '<div class="bd dim">Sakat oyuncu yok.</div>'}</div>`; })()}
  </div>
  <button class="btn gb-ac" data-act="genelAc">${UI.genelAcik ? '▴ Kulüp ayrıntılarını gizle' : '▾ Kulüp ayrıntıları · yönetim, finans, kadro, yıldızlar, sözleşmeler'}</button>
  <div class="grid g3 gb-ek${UI.genelAcik ? ' acik' : ''}">
    ${S.kariyer.gun ? PE.iliskiPaneli(S) : ''}
    <div class="pnl"><div class="cap">🏛️ Yönetim <span>${esc(D.ligler[k.lig].ad)}</span></div><div class="bd"><div class="row">${rozet(k, true)}<div><div class="beklenti">${b[0]}</div><div class="dim">${b[1]}</div></div></div>
      <div class="kv"><div><span>Sezon öncesi güç sırası</span><b>${s}. / ${sira.length}</b></div><div><span>Kulüp itibarı</span><b>${yildizHtml(k.itibar / 18)}</b></div><div><span>Stat</span><b>${esc(k.stad.ad)}</b></div><div><span>Kapasite</span><b>${k.stad.kapasite.toLocaleString('tr-TR')}</b></div></div></div></div>
    <div class="pnl"><div class="cap">💰 Finans <span>sezon başı</span></div><div class="bd">
      <div class="kv"><div><span>Transfer bütçesi</span><b>${para(k.butce)}</b></div><div><span>Maaş bütçesi</span><b>${haftalik(k.maasButcesi)}</b></div><div><span>Ödenen maaş</span><b>${haftalik(maas)}</b></div><div><span>Kadro değeri</span><b>${para(deger)}</b></div></div>
      ${(() => { const kd = kuralDurumu(D, k); return kd ? `<div class="kural-d ${kd.alt ? (kd.sayi < kd.sinir ? 'kotu' : '') : kd.sayi > kd.sinir ? 'kotu' : ''}" title="${esc(kd.k.aciklama)}"><b>${esc(kd.k.ad)}:</b> ${kd.sayi} / ${kd.alt ? 'en az ' : ''}${kd.sinir}${kd.genc != null ? ` · 2003+ doğumlu ${kd.genc}` : ''}${kd.disarida ? ` · ${kd.disarida} oyuncu kadro dışı` : ''}<div class="dim kucuk-yazi">${esc(kd.k.aciklama)}</div></div>` : ''; })()}
      ${S.kariyer?.sezon?.tur === 'serbest' ? '<div class="row"><button class="btn kucuk" data-act="nav" data-v="finans">📊 Sezon hesapları ve bütçe</button></div>' : ''}
      <div class="meter"><span>Maaş kullanımı</span><span class="trk"><i style="width:${Math.min(100, maas / k.maasButcesi * 100)}%;background:var(--orange)"></i></span><b>%${Math.round(maas / k.maasButcesi * 100)}</b></div></div></div>
    <div class="pnl"><div class="cap">👕 Kadro <span>${O.length} oyuncu</span></div><div class="bd">
      <div class="kv"><div><span>Yaş ortalaması</span><b>${yasOrt}</b></div><div><span>Yerli / yabancı</span><b>${yerli} / ${O.length - yerli}</b></div><div><span>Kulüp gücü</span><b>${yildizHtml(yildiz(kulupGucu(D, k.id), YREF))}</b></div></div>
      <div class="row"><button class="btn" data-act="nav" data-v="kadro">Kadroyu aç</button><button class="btn" data-act="nav" data-v="taktik">📋 Taktik</button></div></div></div>
    <div class="pnl"><div class="cap">⭐ Yıldızlar</div>${tb(yildizlar.map(o => oyRow(o, o => yildizHtml(yildiz(o.ca, YREF)))).join(''))}</div>
    <div class="pnl"><div class="cap">🌱 Gelecek vadedenler <span>21 yaş ve altı</span></div>${tb(gencler.map(o => oyRow(o, o => yildizHtml(yildiz(o.pa, YREF), 'var(--green)'))).join('') || '<tr><td colspan="4" class="dim">Genç oyuncu yok.</td></tr>')}</div>
    ${S.kariyer.gun ? PE.taraftarPaneli(S) : ''}
    <div class="pnl"><div class="cap">✍️ Sözleşmesi bitiyor <span>${D.sezon + 1}'e kadar</span></div>${tb(biten.map(o => oyRow(o, o => `<span class="dim">${o.sozlesme.bitis}</span>`)).join('') || '<tr><td colspan="4" class="dim">Sözleşmesi biten yok.</td></tr>')}</div>
  </div>`;
}
/* genel bakışta camia ve transfer dönemi: başkan, güven, tribün, medya, açık teklifler, dönemin kalan günleri */
function camiaKart(S) {
  const D = S.D, kar = S.kariyer; let c; try { c = CAM.camiaKar(S); } catch { return ''; } if (!c) return '';
  const K = D.kulupler[kar.kulup], B = CAM.baskan(S), Z = CAM.TARZ[B.tarz], g = Math.round(kar.iliski?.guven ?? 55);
  const tr = Math.round(Object.values(c.tribun).reduce((a, v, _, A) => a + v / A.length, 0));
  let medya = null; try { medya = duzenDurum(S).Q.medya.baski; } catch {}
  const tek = acikTeklifler(kar), P = D.pencere, kalan = P ? Math.max(0, Math.round((Date.parse(P.son + 'T12:00:00Z') - Date.parse(kar.gun + 'T12:00:00Z')) / 864e5)) : null;
  const acikSoz = c.sozler.filter(x => !x.sonuc).length;
  const renk = v => v >= 62 ? 'var(--green)' : v >= 40 ? 'var(--orange)' : 'var(--red, #c8463c)';
  const met = (ad, v) => `<div class="meter"><span>${ad}</span><span class="trk"><i style="width:${Math.max(3, v)}%;background:${renk(v)}"></i></span><b>${v}</b></div>`;
  return `<div class="pnl camia-k"><div class="cap">🏛️ Camia <span><button class="btn kucuk" data-act="nav" data-v="camia">Aç</button></span></div><div class="bd">
    <div class="row"><span style="font-size:calc(22px*var(--yazi))">${Z.ikon}</span><div><b>Başkan ${esc(B.ad)}</b><div class="dim kucuk-yazi">${Z.ad} · kongre ${B.secim}</div></div></div>
    ${met('Başkanın güveni', g)}${met('Tribünler', tr)}${medya != null ? `<div class="meter"><span>Medya baskısı</span><span class="trk"><i style="width:${Math.max(3, medya)}%;background:${medya >= 70 ? 'var(--red, #c8463c)' : medya >= 45 ? 'var(--orange)' : 'var(--green)'}"></i></span><b>${medya}</b></div>` : ''}
    ${P ? `<div class="bildirim">☀️ ${P.pencere === 'kis' ? 'Kış' : 'Yaz'} transfer dönemi açık · <b>${kalan} gün</b> kaldı</div>` : ''}
    ${tek.length ? `<div class="bildirim">📩 <b>${tek.length}</b> resmî teklif cevabını bekliyor <button class="btn kucuk" data-act="nav" data-v="sd">Gör</button></div>` : ''}
    ${acikSoz ? `<div class="dim kucuk-yazi">📜 Başkana verilmiş ${acikSoz} açık söz var.</div>` : ''}
    <div class="row"><button class="btn kucuk" data-act="nav" data-v="camia">🤝 Başkanla görüş</button><button class="btn kucuk" data-act="nav" data-v="duzen">⚖️ Federasyon ve medya</button></div>
  </div></div>`;
}
const yerliKod = lig => (LIG_UYRUK[lig] || LIG_UYRUK[String(lig).slice(0, 2)])?.yerli;

/* ---------- Sezon: sıradaki maç, karne, mini puan durumu ---------- */
const tarihSaat = z => { const d = new Date(z); return isNaN(d) ? '' : d.toLocaleDateString('tr-TR', { day: 'numeric', month: 'short', weekday: 'short' }) + ' ' + d.toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' }); };
function sezonPaneli(S, UI, { sm, oynanabilir, bildirim, macGunu = true }) {
  const D = S.D, sz = S.kariyer.sezon, ben = S.kariyer.kulup, son = UI.sonMac;
  const t = SZ.tablo(sz), n = t.length, me = t.findIndex(r => r.id === ben);
  const mini = t.filter((r, i) => i < 3 || Math.abs(i - me) <= 2 || i >= n - 1);
  const z = p => p === 1 ? 'z-champ' : p <= 4 ? 'z-eu' : p > n - 3 ? 'z-rel' : '';
  let mac = sz.tur === 'serbest' && sz.v >= 2 ? '<div class="bd"><b>Sezon tamamlandı.</b><div class="row merkez"><button class="btn pri buyuk" data-act="nav" data-v="sezonsonu">🏁 Sezon sonu ve yeni sezon</button></div></div>' : '<div class="bd"><b>Sezon tamamlandı.</b></div>';
  if (sm) {
    const ev = D.kulupler[sm.ev], dep = D.kulupler[sm.dep];
    mac = `<div class="bd"><div class="fixcard"><div class="side">${rozet(ev, true)}${tchip(ev)}</div><div class="vs">${sm.kupa ? yarisma(sm) + `<small>${esc(asamaAdi(sm))}</small>` : sm.hafta + '. hafta'}<small>${tarihSaat(sm.zaman)}</small></div><div class="side">${rozet(dep, true)}${tchip(dep)}</div></div>
      ${!macGunu ? `<p class="dim merkez">Maç günü: <b>${tarihSaat(sm.zaman)}</b>. ${TT('O güne kadar <b>Devam</b> ile gün gün ilerle ya da <b>⏩ Maça kadar</b> ile atla; bu arada taktiğini ve antrenmanı hazırlayabilirsin.', 'Until then, press <b>Continue</b> to go day by day or <b>⏩ To match day</b> to skip ahead; meanwhile you can set up tactics and training.')}</p><div class="row merkez"><button class="btn pri" data-act="macaKadar">⏩ Maç gününe ilerle</button><button class="btn" data-act="nav" data-v="taktik">📋 Taktik</button><button class="btn" data-act="nav" data-v="antrenman">🏋️ Antrenman</button></div>`
        : oynanabilir ? `<div class="row merkez"><button class="btn pri" data-act="mac" data-v="izle:@${sm.id}">👁 Maçı izle</button><button class="btn" data-act="mac" data-v="hizli:@${sm.id}">⏩ Hızlı sonuç</button><button class="btn" data-act="nav" data-v="taktik">📋 Taktik</button></div>${hizliNot(S.kariyer)}`
        : `<p class="dim merkez">Gerçek dünyada ${SZ.gercekSonHafta(sz) + 1}. hafta oynanınca bu maç açılır. Challenge'da gerçeğin en fazla bir hafta önüne geçebilirsin.</p><div class="row merkez"><button class="btn" data-act="nav" data-v="taktik">📋 Taktiği hazırla</button></div>`}</div>`;
  }
  const sonHtml = son && son.macId ? (() => { const r = D.kulupler[son.rakip]; return `<div class="sonmac"><b>${son.ev ? `${esc(D.kulupler[ben].kisa)} ${son.skor[0]} - ${son.skor[1]} ${esc(r.kisa)}` : `${esc(r.kisa)} ${son.skor[1]} - ${son.skor[0]} ${esc(D.kulupler[ben].kisa)}`}</b><span class="dim">${(son.goller || []).map(g => `${esc(g.ad)} ${g.dk}${g.ek ? '+' + g.ek : ''}'`).join(', ') || 'Golsüz'}</span>${S.kariyer.sezon?.maclar.find(x => x.id === son.macId)?.s ? `<button class="btn kucuk" data-act="macRapor" data-v="${esc(son.macId)}">📋 Maç raporu</button>` : ''}${son.skor[0] > son.skor[1] ? `<button class="btn kucuk" data-act="paylas" data-v="${encodeURIComponent(DILK.en ? `I just beat ${r.ad} ${son.skor[0]}-${son.skor[1]} with ${D.kulupler[ben].ad} in Champion Battle Manager!` : `Champion Battle Manager'da ${D.kulupler[ben].ad} ile ${r.ad}'ı ${son.skor[0]}-${son.skor[1]} yendim!`)}">📣 Zaferi paylaş</button>` : ''}</div>`; })() : '';
  let karne = '';
  if (sz.tur === 'challenge') {
    const k = SZ.karne(sz), fark = k.benAyni - k.gercekPuan;
    karne = `<div class="pnl"><div class="cap">🏆 Challenge karnesi <span>${sz.devralma}. haftada devraldın</span></div><div class="bd"><div class="kv">
      <div><span>Devraldığında</span><b>${k.baslangic.sira}. sıra · ${k.baslangic.puan} puan</b></div>
      <div><span>Senin dönemin</span><b>${k.puan} puan / ${k.mac} maç</b></div>
      <div><span>Aynı maçlarda gerçek takım</span><b>${k.gercekPuan} puan / ${k.ayniMac} maç</b></div>
      <div><span>Şu an</span><b>${k.sira}. sıra · gerçekte ${k.gercekSira}.</b></div></div>
      ${k.ayniMac ? `<div class="karne ${fark > 0 ? 'iyi' : fark < 0 ? 'kotu' : ''}">${fark > 0 ? `Gerçeğin <b>${fark} puan</b> önündesin 👏` : fark < 0 ? `Gerçeğin <b>${-fark} puan</b> gerisindesin` : 'Gerçekle başa baş'}</div>` : '<div class="dim">İlk maçından sonra gerçekle karşılaştırma burada görünür.</div>'}</div></div>`;
  }
  const kupaPnl = sz.kupalar ? (() => { const L = Object.values(sz.kupalar).filter(k => k.katilim.includes(ben)); return L.length ? `<div class="pnl"><div class="cap">🏅 Kupalar <span><button class="btn kucuk" data-act="nav" data-v="kupalar">Aç</button></span></div><div class="bd">${L.map(k => `<div class="kp-d">${yarisma({ kupa: k.kod })} <b>${esc(k.ad)}</b> <span class="dim">${esc(kupaDurum(sz, k, ben))}</span></div>`).join('')}</div></div>` : ''; })() : '';
  if (sz.tur === 'serbest') {
    const bek = S.kariyer.bekleyen || [], r = S.kariyer.sdRapor;
    const gel = r?.liste?.filter(x => x.tur === 'gelen') || [], git = r?.liste?.filter(x => x.tur === 'giden') || [];
    const ad = x => { const o = D.oyuncular[x.pid]; return o ? `<b class="click" data-act="oyuncu" data-v="${o.id}">${esc(o.soyad)}</b>` : esc(x.ad); };
    karne = `<div class="pnl"><div class="cap">🧑‍💼 Sportif direktör <span><button class="btn kucuk" data-act="nav" data-v="sd">Aç</button></span></div><div class="bd">
      ${bek.length ? `<div class="bildirim">${bek.length} transfer onayını bekliyor.</div>` : ''}
      ${r ? `<div><small class="dim">${r.pencere === 'kis' ? `Ocak ${r.yil + 1} kış` : `${r.yil} yaz`} dönemi</small></div><div>🟢 ${gel.map(ad).join(', ') || '<span class="dim">gelen yok</span>'}</div><div>🔴 ${git.map(ad).join(', ') || '<span class="dim">giden yok</span>'}</div>` : `<div class="dim">İlk transfer dönemi: ${sz.yil + 1} Ocak başı (kış).</div>`}
      <div class="dim kucuk-yazi">Yönergeler: ${esc({ oto: 'öncelik otomatik', K: 'öncelik kaleci', D: 'öncelik savunma', O: 'öncelik orta saha', F: 'öncelik hücum' }[S.kariyer.sd?.oncelik || 'oto'])} · ${esc({ dengeli: 'dengeli', genc: 'gençlere yatırım', hemen: 'hemen sonuç' }[S.kariyer.sd?.politika || 'dengeli'])}</div></div></div>`;
  }
  return `<div class="pnl span2 macpnl"><div class="cap">⚽ ${sm ? 'Sıradaki maç' : 'Sezon'} <span>${sz.tur === 'challenge' ? '🏆 Challenge Modu' : S.kariyer?.mod === 'akademi' ? '🌱 Akademi Kariyeri' : '👔 Serbest Sezon'}</span></div>${bildirim ? `<div class="bildirim">${esc(bildirim)}</div>` : ''}${sonHtml ? `<div class="bd">${sonHtml}</div>` : ''}${mac}</div>
    ${karne}${kupaPnl}
    <div class="pnl"><div class="cap">🏆 Puan durumu <span><button class="btn kucuk" data-act="nav" data-v="lig">Tümü</button></span></div><div class="tw"><table class="lt dar-lt"><tbody>${mini.map(r => `<tr class="${z(r.sira)} ${r.id === ben ? 'me' : ''}"><td class="r pos">${r.sira}.</td><td>${tchip(D.kulupler[r.id], true)}</td><td class="c">${r.o}</td><td class="c">${r.av > 0 ? '+' : ''}${r.av}</td><td class="c"><b class="pts">${r.p}</b></td></tr>`).join('')}</tbody></table></div></div>`;
}

/* ---------- Sonuç satırı (lig haftası, kupa, kulüp): oynanmış her maç raporuna açılır ---------- */
function sonucSatir(S, m, tarihli = true) {
  const D = S.D, ben = S.kariyer?.kulup, e = D.kulupler[m.ev], d = D.kulupler[m.dep], me = m.ev === ben || m.dep === ben, acik = m.s && (m.rap || m.goller);
  return `<tr class="${me ? 'me' : ''}${acik ? ' click' : ''}"${acik ? ` data-act="macRapor" data-v="${esc(m.id)}"` : ''}>${tarihli ? `<td class="dim gizle-tel">${tarihSaat(m.zaman).split(' ').slice(0, 2).join(' ')}</td>` : ''}<td class="r">${tchip(e)}</td><td class="c">${m.s ? `<b>${m.s[0]} - ${m.s[1]}</b>${uzYazi(m)}` : '<span class="dim">–</span>'}</td><td>${tchip(d)}</td><td class="c dim">${acik ? '📋' : ''}</td></tr>`;
}
function haftaPaneli(S, UI, sz, lig) {
  const L = sz.maclar.filter(m => m.lig === lig && !m.kupa && m.hafta); if (!L.length) return '';
  const son = Math.max(...L.map(m => m.hafta)), oyn = L.filter(m => m.s).reduce((a, m) => Math.max(a, m.hafta), 0);
  const hf = Math.min(son, Math.max(1, UI.ligHafta?.[lig] ?? (oyn || 1)));
  const H = L.filter(m => m.hafta === hf).sort((a, b) => (a.zaman || '').localeCompare(b.zaman || ''));
  const ok = (h, t) => h >= 1 && h <= son ? `<button class="btn kucuk" data-act="ligHafta" data-v="${lig}:${h}">${t}</button>` : `<button class="btn kucuk" disabled>${t}</button>`;
  return `<div class="pnl"><div class="cap">📋 ${hf}. hafta <span>${ok(hf - 1, '◀︎')} ${ok(hf + 1, '▶︎')}</span></div><div class="tw"><table class="kp-t"><tbody>${H.map(m => sonucSatir(S, m)).join('')}</tbody></table></div><div class="bd dim kucuk-yazi">Oynanmış bir maça dokun: goller, kartlar, oyuncu notları.</div></div>`;
}

/* ---------- Fikstür ---------- */
/* sezon öncesi hazırlık maçları: yalnız ilk resmî maça kadar */
const hizliNot = kar => `<p class="dim merkez kucuk-yazi" data-ceviri="yok">⏩ ${atlaNot(DILK.en, { ad: TT('Hızlı sonuçta', 'Quick result'), kural: MP.degAl(kar).acik })}</p>`;   // hızlı sonuçta değişikliği kim yapar
function hazirlikPaneli(S) {
  const D = S.D, kar = S.kariyer, H = kar.hazirlik; if (!H || H.sezon !== kar.sezon?.sezon || H.kulup !== kar.kulup || !HZ.hazAcik(kar, H)) return '';
  const bugun = HZ.hazBugun(kar, H), K = D.kulupler[kar.kulup], say = [0, 0, 0, 0]; for (const id of K.oyuncular) if (D.oyuncular[id]) say[HZ.hazSeviye(H, id)]++;
  const satir = m => { const R = D.kulupler[m.rak], acik = !m.s && m.gun > kar.gun, c = m.s && (m.s[0] > m.s[1] ? 'G' : m.s[0] < m.s[1] ? 'M' : 'B');
    return `<div class="hz-s"><span class="hz-g" data-ceviri="yok">${gunYazi(m.gun)}</span><span class="hz-r">${tchip(R)}</span>${m.s ? `<span class="hz-d" data-ceviri="yok"><i class="fm ${c}">${TT(c, { G: 'W', B: 'D', M: 'L' }[c])}</i> <b>${m.s[0]} - ${m.s[1]}</b></span>`
      : m === bugun ? `<span class="hz-d" data-ceviri="yok"><span>${m.ev ? `🏟️ ${TT('Ev', 'Home')}` : `✈️ ${TT('Deplasman', 'Away')}`}</span><button class="btn birincil" data-act="mac" data-v="izle:#${m.id}">⚽ ${TT('Maça çık', 'Play match')}</button><button class="btn" data-act="mac" data-v="hizli:#${m.id}">⏩ ${TT('Hızlı sonuç', 'Quick result')}</button></span>`
      : acik ? `<span class="hz-d" data-ceviri="yok">${Object.keys(HZ.HAZ_TUR).map(t => `<button class="sp ${m.tur === t ? 'on' : ''}" data-act="hazTur" data-v="${m.id}:${t}" aria-pressed="${m.tur === t}">${HZ.hazTurYazi(t)}</button>`).join('')}<button class="sp" data-act="hazSaha" data-v="${m.id}">${m.ev ? `🏟️ ${TT('Ev', 'Home')}` : `✈️ ${TT('Deplasman', 'Away')}`}</button><button class="sp" data-act="hazSil" data-v="${m.id}" aria-label="${TT('Maçı iptal et', 'Cancel match')}">✕</button></span>` : ''}</div>`; };
  return `<div class="pnl hz"><div class="cap" data-ceviri="yok">🏕️ ${TT('Sezon öncesi hazırlık', 'Pre-season')}<span class="row"><button class="sp ${H.oto ? 'on' : ''}" data-act="hazOto" aria-pressed="${!!H.oto}">${TT('Otomatik', 'Automatic')}</button>${HZ.hazEklenir(kar, H) ? `<button class="sp" data-act="hazEkle">＋ ${TT('Maç ekle', 'Add match')}</button>` : ''}</span></div>
    <div class="bd"><p class="dim" data-ceviri="yok">${H.oto ? TT('Rakipleri yardımcın seçti. Değiştirmek için bir seçeneğe dokun.', 'Your assistant chose the opponents. Tap an option to change them.') : TT('Programı sen kurdun. Otomatik dersen yardımcın yeniden kurar.', 'You set this programme. Choose Automatic to let your assistant rebuild it.')} ${TT('Güçlü rakip daha çok tempo kazandırır ama ağır yenilgi moral bozar.', 'Stronger sides build more sharpness, but a heavy defeat hurts morale.')}</p>${H.L.map(satir).join('') + (bugun ? hizliNot(kar) : '') || `<p class="dim" data-ceviri="yok">${TT('Hazırlık maçı yok. Oyuncular sezona maç eksiğiyle girer.', 'No friendlies. The players will start the season short of match practice.')}</p>`}
    <div class="hz-t" data-ceviri="yok"><b>${TT('Maç temposu', 'Match sharpness')}</b>${[3, 2, 1, 0].map(i => `<span>${HZ.hazSeviyeYazi(i)}: <b>${say[i]}</b></span>`).join('')}</div></div></div>`;
}
export function fikstur(S, UI) {
  const D = S.D, sz = S.kariyer.sezon, ben = S.kariyer.kulup;
  if (!sz) return `<div class="ph"><h2>📅 Fikstür</h2></div><div class="pnl"><div class="bd dim">Bu kariyerde sezon yok (hazırlık kariyeri). Yeni bir Challenge ya da Serbest Sezon başlat.</div></div>`;
  const sm = SZ.siradaki(sz);
  const satir = m => {
    const evB = m.ev === ben, r = D.kulupler[evB ? m.dep : m.ev], s = m.s;
    const sonuc = s ? (() => { const [a, b] = evB ? s : [s[1], s[0]]; const c = a > b ? 'G' : a < b ? 'M' : 'B'; return `<i class="fm ${c}">${c}</i> <span class="scr kucuk">${a} - ${b}</span>`; })() : m === sm ? '<span class="stat go">Sıradaki</span>' : `<span class="dim">${tarihSaat(m.zaman)}</span>`;
    const gercek = sz.tur === 'challenge' && m.benim && m.gs ? `<span class="dim gizle-tel">gerçekte ${m.gs[0]}-${m.gs[1]}</span>` : sz.tur === 'challenge' && !m.benim ? '<span class="dim gizle-tel">gerçek sonuç</span>' : '';
    const acik = s && (m.rap || m.goller);
    return `<tr class="${m === sm ? 'me' : ''}${acik ? ' click' : ''}"${acik ? ` data-act="macRapor" data-v="${esc(m.id)}"` : ''}><td class="c">${m.kupa ? yarisma(m) : m.hafta}</td><td class="c">${m.notr ? 'Tarafsız' : evB ? 'İç' : 'Dış'}</td><td>${tchip(r)}</td><td>${sonuc}${uzYazi(m, !evB)}</td><td>${m.kupa ? `<span class="dim gizle-tel">${esc(asamaAdi(m))}</span>` : gercek}${acik ? ' <span class="rap-ok">📋</span>' : ''}</td></tr>`;
  };
  return `<div class="ph"><h2>📅 Fikstür · <g>${esc(D.kulupler[ben].ad)}</g></h2><span class="r">${sz.tur === 'challenge' ? `🏆 Challenge · ${sz.devralma}. haftadan itibaren senin` : '👔 Serbest Sezon'}</span></div>
    ${hazirlikPaneli(S)}<div class="dim kucuk-yazi fik-not">📋 Oynanmış bir maça dokun: goller, kartlar, oyuncu notları ve maçın yıldızı.</div>
    <div class="pnl"><div class="tw"><table class="lt"><thead><tr><th class="c">Hf</th><th class="c">Saha</th><th>Rakip</th><th>Sonuç</th><th></th></tr></thead><tbody>${SZ.benimMaclar(sz).map(satir).join('')}</tbody></table></div></div>`;
}

/* ---------- Maç raporu (fikstürden): skor, goller, maçın yıldızı, istatistik, oyuncu notları, olay akışı ---------- */
const notRenk = n => n >= 8 ? 'n-cok' : n >= 7 ? 'n-iyi' : n >= 6 ? 'n-orta' : 'n-kotu';
export function macRapor(S, id) {
  const D = S.D, sz = S.kariyer.sezon, ben = S.kariyer.kulup, m = sz?.maclar.find(x => x.id === id);
  if (!m || !m.s) return `<div class="ph"><h2>📋 Maç raporu</h2></div><div class="pnl"><div class="bd dim">Bu maç henüz oynanmadı.</div></div>`;
  const K = [D.kulupler[m.ev], D.kulupler[m.dep]], R = SZ.raporAc(D, m), G = m.goller || [];
  const ad = pid => { const o = D.oyuncular[pid]; return o ? esc(o.soyad || oyuncuAdi(o)) : '—'; };
  const oyLink = (pid, metin) => D.oyuncular[pid] ? `<a class="gc-link" data-act="oyuncu" data-v="${pid}">${metin}</a>` : metin;
  const dkY = g => `${g.dk}${g.ek ? '+' + g.ek : ''}'`;
  const gol = {}, asist = {}, kart = {}, cik = {}, gir = {};
  for (const g of G) { if (g.id) gol[g.id] = (gol[g.id] || 0) + 1; if (g.aid) asist[g.aid] = (asist[g.aid] || 0) + 1; }
  for (const [, pid, r] of R?.k || []) (kart[pid] ||= []).push(r);
  for (const [, o, i, d] of R?.d || []) { if (o) cik[o] = d; if (i) gir[i] = d; }
  const golcuSat = t => G.filter(g => g.t === t).map(g => `<div class="rg-gol">⚽ ${g.id ? oyLink(g.id, ad(g.id)) : esc(g.ad || '')} <span class="dim">${dkY(g)}${g.pen ? ' (pen)' : ''}${g.aid ? ` · asist ${ad(g.aid)}` : g.asist ? ` · asist ${esc(g.asist)}` : ''}</span></div>`).join('') || '<div class="dim">—</div>';
  const uz = m.uz ? `<div class="dim">${m.uz.pen ? `Uzatmalar ${m.uz.toplam[0]}-${m.uz.toplam[1]} · penaltılar ${m.uz.pen[0]}-${m.uz.pen[1]}` : `Uzatmalar sonunda ${m.uz.toplam[0]}-${m.uz.toplam[1]}`}</div>` : '';
  const ust = `<div class="pnl span2"><div class="cap">${m.kupa ? yarisma(m) + ' ' + esc(asamaAdi(m)) : `${m.hafta}. hafta`} <span>${tarihSaat(m.zaman)}${m.notr ? ' · tarafsız saha' : ''}</span></div><div class="bd">
    <div class="fixcard rapor-skor"><div class="side">${rozet(K[0], true)}${tchip(K[0])}</div><div class="vs"><span class="scr">${m.s[0]} - ${m.s[1]}</span>${uz}</div><div class="side">${rozet(K[1], true)}${tchip(K[1])}</div></div>
    <div class="rapor-goller"><div>${golcuSat(0)}</div><div>${golcuSat(1)}</div></div></div></div>`;
  if (!R) return `<div class="ph"><h2>📋 Maç raporu</h2><span class="r"><button class="btn kucuk" data-act="geri">◀︎ Geri</button></span></div>${ust}
    <div class="pnl"><div class="bd dim">Oyuncu notları, kartlar ve istatistikler bu güncellemeden sonra oynanan maçlarda tutulur. Bu maçın gol bilgisi yukarıda.</div></div>`;
  const N = R.n.map(([t, pid, n]) => ({ t, pid, n, o: D.oyuncular[pid] })).filter(x => x.o);
  const yildizO = N.slice().sort((a, b) => b.n - a.n || (gol[b.pid] || 0) - (gol[a.pid] || 0))[0];
  const yil = yildizO ? `<div class="pnl"><div class="cap">⭐ Maçın yıldızı</div><div class="bd rapor-yildiz">${rozet(K[yildizO.t], true)}<div><div class="ry-ad">${oyLink(yildizO.pid, esc(oyuncuAdi(yildizO.o)))}</div><div class="dim">${mevkiEt(yildizO.o.mevki)} ${esc(K[yildizO.t].ad)}${gol[yildizO.pid] ? ` · ${gol[yildizO.pid]} gol` : ''}${asist[yildizO.pid] ? ` · ${asist[yildizO.pid]} asist` : ''}</div></div><span class="mnot ${notRenk(yildizO.n)}">${yildizO.n.toFixed(1)}</span></div></div>` : '';
  const I = R.i || {}, iki = (ad_, v, f = x => x) => v ? `<tr><td class="r"><b>${f(v[0])}</b></td><td class="c dim">${ad_}</td><td><b>${f(v[1])}</b></td></tr>` : '';
  const sari = [0, 1].map(t => (R.k || []).filter(k => k[0] === t && k[2] === 'S').length), kirm = [0, 1].map(t => (R.k || []).filter(k => k[0] === t && k[2] === 'K').length);
  const ist = `<div class="pnl"><div class="cap">📊 İstatistik</div><div class="tw"><table class="lt rapor-ist"><tbody>
    ${iki('Topla oynama', I.topla, x => '%' + x)}${iki('Şut', I.sut)}${iki('İsabetli şut', I.isabet)}${iki('Gol beklentisi (xG)', I.xg, x => (+x).toFixed(2))}${iki('Net fırsat', I.net)}${iki('Kilit pas', I.kilit)}${iki('Pas', I.pas)}${iki('Kapılan top', I.topk)}${iki('Araya girme', I.ara)}${iki('Korner', I.korner)}${iki('Faul', I.faul)}${iki('Ofsayt', I.ofsayt)}${iki('Sarı kart', sari)}${iki('Kırmızı kart', kirm)}</tbody></table></div></div>`;
  const ms = o => MEVKI_SIRA.indexOf(o.mevki);
  const takimTablo = t => { const L = N.filter(x => x.t === t).sort((a, b) => (gir[a.pid] != null) - (gir[b.pid] != null) || ms(a.o) - ms(b.o));
    return `<div class="pnl"><div class="cap">${tchip(K[t], true)} <span>Oyuncu notları</span></div><div class="tw"><table class="lt rapor-not"><tbody>${L.map(x => `<tr class="${K[t].id === ben ? '' : ''}"><td>${mevkiEt(x.o.mevki)}</td><td>${oyLink(x.pid, `<b>${esc(oyuncuAdi(x.o))}</b>`)} ${'⚽'.repeat(gol[x.pid] || 0)}${'🅰️'.repeat(asist[x.pid] || 0)}${(kart[x.pid] || []).map(r => r === 'K' ? '🟥' : '🟨').join('')}${gir[x.pid] != null ? ` <span class="dim">↑${gir[x.pid]}'</span>` : ''}${cik[x.pid] != null ? ` <span class="dim">↓${cik[x.pid]}'</span>` : ''}${x === yildizO ? ' ⭐' : ''}</td><td class="r"><span class="mnot ${notRenk(x.n)}">${x.n.toFixed(1)}</span></td></tr>`).join('')}</tbody></table></div></div>`; };
  const oi = new Map((R.o || []).map(istAc).map(x => [x.id, x]));
  const istTablo = t => { const L = N.filter(x => x.t === t && oi.has(x.pid)).sort((a, b) => (gir[a.pid] != null) - (gir[b.pid] != null) || ms(a.o) - ms(b.o)).map(x => ({ ...x, ist: oi.get(x.pid).ist })); if (!L.length) return '';
    return `<div class="pnl span2"><div class="cap">${tchip(K[t], true)} <span>${TT('Oyuncu istatistikleri', 'Player stats')}</span></div><div class="tw">${oyuncuTablo(L, { en: DILK.en, mevki: x => mevkiEt(x.o.mevki), ad: x => oyLink(x.pid, `<b>${esc(oyuncuAdi(x.o))}</b>`), not: x => `<span class="mnot ${notRenk(x.n)}">${x.n.toFixed(1)}</span>` }).replace('class="oi"', 'class="lt oi"')}</div><div class="bd dim kucuk-yazi">${sutunAciklama(DILK.en)}</div></div>`; };
  const olay = [...G.map(g => ({ dk: g.dk + (g.ek || 0) / 100, t: g.t, h: `⚽ <b>${g.id ? ad(g.id) : esc(g.ad || '')}</b>${g.aid ? ` <span class="dim">(${ad(g.aid)})</span>` : ''}`, y: dkY(g) })),
    ...(R.k || []).map(([t, pid, r, d]) => ({ dk: d, t, h: `${r === 'K' ? '🟥' : '🟨'} ${ad(pid)}`, y: `${d}'` })),
    ...(R.d || []).map(([t, o, i, d]) => ({ dk: d + 0.001, t, h: `🔁 <span class="dim">↓</span> ${ad(o)} <span class="dim">↑</span> ${ad(i)}`, y: `${d}'` }))].sort((a, b) => a.dk - b.dk);
  const akis = `<div class="pnl span2"><div class="cap">⏱ Maçın akışı</div><div class="bd rapor-akis">${olay.map(e => `<div class="ra-sat ${e.t ? 'dep' : 'ev'}"><span class="ra-dk">${e.y}</span><span class="ra-h">${e.h}</span></div>`).join('') || '<div class="dim">Kayda değer olay yok.</div>'}</div></div>`;
  return `<div class="ph"><h2>📋 Maç raporu</h2><span class="r"><button class="btn kucuk" data-act="geri">◀︎ Geri</button></span></div>
    <div class="grid rapor">${ust}${analizPaneli(m, R, K, ben)}${yil}${ist}${takimTablo(0)}${takimTablo(1)}${istTablo(0)}${istTablo(1)}${akis}</div>`;
}

/* maç analizi: xG, şut haritası ve analistin yorumu */
function analizPaneli(m, R, K, ben) {
  const xg = R?.i?.xg || m.xg; if (!xg) return '';
  const sh = R?.sh || [], f = x => (+x).toFixed(2), s = m.s, kendi = R?.i?.xg ? K.findIndex(k => k.id === ben) : -1;
  const W = 210, H = 136, sx = x => 5 + x / 105 * (W - 10), sy = y => 5 + y / 68 * (H - 10);
  const nokta = ([t, rx, ry, g, son, kafa, dk]) => { const x = t ? 105 - rx : rx, y = t ? 68 - ry : ry, r = 2.2 + Math.sqrt(g) * 7;
    return `<circle cx="${sx(x).toFixed(1)}" cy="${sy(y).toFixed(1)}" r="${r.toFixed(1)}" class="sh t${t} s${son}"><title>${dk}' · xG ${f(g)}${kafa ? ' · kafa' : ''}${son === 2 ? ' · GOL' : son === 1 ? ' · isabetli' : ''}</title></circle>`; };
  const harita = sh.length ? `<svg viewBox="0 0 ${W} ${H}" class="sh-harita" role="img" aria-label="Şut haritası">
    <rect x="5" y="5" width="${W - 10}" height="${H - 10}" class="sh-saha"/><line x1="${W / 2}" y1="5" x2="${W / 2}" y2="${H - 5}" class="sh-cz"/><circle cx="${W / 2}" cy="${H / 2}" r="${9.15 / 105 * (W - 10)}" class="sh-cz"/>
    <rect x="5" y="${sy(13.85)}" width="${16.5 / 105 * (W - 10)}" height="${40.3 / 68 * (H - 10)}" class="sh-cz"/><rect x="${sx(105 - 16.5)}" y="${sy(13.85)}" width="${16.5 / 105 * (W - 10)}" height="${40.3 / 68 * (H - 10)}" class="sh-cz"/>
    ${sh.filter(z => z[0] === 0).map(nokta).join('')}${sh.filter(z => z[0] === 1).map(nokta).join('')}</svg>
    <div class="sh-acik dim kucuk-yazi"><span><i class="sh-o t0"></i> ${esc(K[0].kisa || '')} → </span><span>← <i class="sh-o t1"></i> ${esc(K[1].kisa || '')}</span><span>● büyüklük = xG · dolu = isabetli · halkalı = gol</span></div>` : '';
  return `<div class="pnl span2"><div class="cap">🔬 Maç analizi <span>xG ${f(xg[0])} – ${f(xg[1])}</span></div><div class="bd analiz">${harita}${kendi >= 0 ? `<h4 class="coz-b">🧑‍🏫 ${TT('Neden böyle oldu?', 'Why did it go this way?')}</h4>${cozumHtml(cozumle(raporOku(m, R), kendi), DILK.en, esc)}` : `<p class="analist">🧑‍💼 ${analistYorumu(s, xg, K)}</p>`}</div></div>`;
}
function analistYorumu(s, xg, K) {
  const [a, b] = xg.map(Number), fark = a - b, A = esc(K[0].ad), B = esc(K[1].ad);
  const kazanan = s[0] > s[1] ? 0 : s[1] > s[0] ? 1 : -1, xgUstun = Math.abs(fark) < 0.35 ? -1 : fark > 0 ? 0 : 1;
  const bitir = t => s[t] - xg[t];
  if (kazanan >= 0 && xgUstun === kazanan) return `${[A, B][kazanan]} hak ederek kazandı: pozisyon kalitesinde de üstündü (xG ${(kazanan ? b : a).toFixed(2)} – ${(kazanan ? a : b).toFixed(2)}).`;
  if (kazanan >= 0 && xgUstun === 1 - kazanan) return `${[A, B][1 - kazanan]} daha iyi pozisyonlar buldu ama bitiremedi; ${[A, B][kazanan]} az fırsatı iyi değerlendirdi${bitir(kazanan) > 1 ? ' (bitiricilik farkı yarattı)' : ''}.`;
  if (kazanan >= 0) return `Pozisyon kalitesi dengeliydi; farkı ${[A, B][kazanan]} bitiriciliği yarattı.`;
  if (xgUstun >= 0) return `${[A, B][xgUstun]} kazanmaya daha yakındı (xG ${Math.max(a, b).toFixed(2)} – ${Math.min(a, b).toFixed(2)}), beraberlik onun için kayıp sayılır.`;
  return a + b < 1.2 ? 'Az pozisyonlu, kapalı bir maç; iki takım da net fırsat bulamadı.' : 'Dengeli bir maç: iki takım da benzer kalitede pozisyonlar buldu, beraberlik adil.';
}

/* ---------- Hazırlık maçı ---------- */
function macPaneli(S, UI) {
  const D = S.D, ben = S.kariyer.kulup, son = UI.sonMac;
  const sec = LIG_SIRASI.map(l => `<optgroup label="${esc(D.ligler[l].ad)}">${D.ligler[l].kulupler.filter(id => id !== ben).map(id => `<option value="${id}" ${UI.rakip === id ? 'selected' : ''}>${esc(D.kulupler[id].ad)}</option>`).join('')}</optgroup>`).join('');
  const maclar = (S.kariyer.maclar || []).slice(-4).reverse();
  const sat = m => { const r = D.kulupler[m.rakip], s = m.skor, sn = s[0] > s[1] ? 'G' : s[0] < s[1] ? 'M' : 'B';
    return `<div class="mini"><i class="fm ${sn}">${sn}</i> <span class="scr kucuk">${s[0]} - ${s[1]}</span> ${tchip(r)} <span class="dim">${m.mod === 'oyna' ? '🎮' : '👁'}</span></div>`; };
  return `<div class="pnl span2 macpnl"><div class="cap">⚽ Hazırlık maçı <span>evimizde · eğik yayın kamerası</span></div><div class="bd">
    ${son ? `<div class="sonmac">${(() => { const r = D.kulupler[son.rakip]; return `<b>${esc(D.kulupler[ben].kisa)} ${son.skor[0]} - ${son.skor[1]} ${esc(r.kisa)}</b><span class="dim">${son.goller.map(g => `${esc(g.ad)} ${g.dk}${g.ek ? '+' + g.ek : ''}'`).join(', ') || 'Golsüz'}${son.mod === 'oyna' ? ' · 🎮 senin maçın' : ` · Topla oynama %${son.topla[0]} · Şut ${son.sut[0]}-${son.sut[1]}`}</span>`; })()}</div>` : ''}
    <label class="alan"><span>Rakip</span><select id="rakip">${sec}</select></label>
    <div class="row"><button class="btn pri" data-act="mac" data-v="izle">👁 Maçı izle</button><button class="btn" data-act="nav" data-v="taktik">📋 Taktik</button></div>
    ${maclar.length ? `<div><small class="dim">Son maçlar</small>${maclar.map(sat).join('')}</div>` : ''}
  </div></div>`;
}

/* ---------- Kadro ---------- */
const GRUP = [['tum', 'Tümü'], ['K', 'Kaleci'], ['D', 'Defans'], ['O', 'Orta saha'], ['F', 'Hücum']];
export const kadroPills = (UI) => GRUP.map(([k, a]) => `<button class="sp ${UI.grup === k ? 'on' : ''}" data-act="grup" data-v="${k}">${a}</button>`).join('');
const formYazi = o => { const f = formOrt(o); return f == null ? '<span class="faint">—</span>' : f.toFixed(1); };
export function kadro(S, UI, kid) {
  const D = S.D, k = D.kulupler[kid], benim = S.kariyer && S.kariyer.kulup === kid;
  let O = k.oyuncular.map(id => D.oyuncular[id]).filter(o => UI.grup === 'tum' || MEVKI[o.mevki].grup === UI.grup);
  let { a, y } = UI.sira;
  const mm = benim && masaustuMu();
  const gor = mm ? UI.kadroG || 'genel' : 'genel';
  const deg = { form: o => formOrt(o) ?? 0, no: o => o.no, ad: o => o.soyad, mevki: o => MEVKI_SIRA.indexOf(o.mevki) * 1000 - o.ca, yas: o => o.yas, uyruk: o => MT.ulkeAd(o.uyruk), ca: o => o.ca, pa: o => o.pa, deger: o => o.deger, maas: o => o.sozlesme.maas, soz: o => o.sozlesme.bitis, kond: o => o.kondisyon ?? 100, moral: o => moralAl(S.kariyer, o.id) };
  if (gor !== 'genel') return kadroGorunum(S, UI, k, O, gor, deg);
  if (!deg[a]) { a = 'mevki'; y = 1; }                                    // başka görünümde seçilen sıralama bu tabloda yok
  O.sort((p, q) => { const x = deg[a](p), z = deg[a](q); return (x < z ? -1 : x > z ? 1 : 0) * y; });
  const th = (key, ad, cls = '') => `<th class="${cls} srt ${a === key ? (y > 0 ? 'asc' : 'desc') : ''}" data-act="sirala" data-v="${key}">${ad}</th>`;
  const rows = O.map(o => `<tr class="click" data-act="oyuncu" data-v="${o.id}"><td class="c num">${o.no}</td><td>${mevkiEt(o.mevki)}${o.ikinci.length ? `<span class="faint ikinci gizle-tel"> ${o.ikinci.join(' ')}</span>` : ''}</td><td class="adk"><span class="tel-bayrak">${bayrak(o.uyruk)} </span><b>${esc(oyuncuAdi(o))}</b> ${sakatRozet(o)}${kdRozet(o)}</td><td class="c${benim ? ' gizle-tel' : ''}">${yasYazi(o)}</td>${benim ? `<td class="c">${o.kondisyon ?? 100}%</td><td class="c"><span class="mrl ${moralRenk(moralAl(S.kariyer, o.id))}">${moralYazi(moralAl(S.kariyer, o.id))}</span></td>` : ''}${mm ? `<td class="c num">${formYazi(o)}</td>` : ''}<td class="gizle-tel">${bayrak(o.uyruk)}</td><td>${yildizHtml(yildiz(o.ca, YREF))}</td><td class="gizle-tel">${yildizHtml(yildiz(o.pa, YREF), 'var(--green)')}</td><td class="r gizle-tel">${para(o.deger)}</td><td class="r gizle-tel">${haftalik(o.sozlesme.maas)}</td><td class="c gizle-tel">${o.sozlesme.bitis}</td></tr>`).join('');
  return `<div class="ph"><h2>${benim ? '👕 Kadrom' : '👕 Kadro'} · <g>${esc(k.ad)}</g></h2><span class="r">${mm ? kadroSekme('genel') : `${O.length} oyuncu · başlığa dokunarak sıralayın`}</span></div>
   <div class="pnl"><div class="tw"><table class="kadro"><thead><tr>${th('no', 'No', 'c')}${th('mevki', 'Mevki')}${th('ad', 'Oyuncu')}${th('yas', 'Yaş', benim ? 'c gizle-tel' : 'c')}${benim ? th('kond', 'Kond.', 'c') + th('moral', 'Moral', 'c') : ''}${mm ? th('form', 'Form', 'c') : ''}${th('uyruk', 'Uyr.', 'gizle-tel')}${th('ca', 'Yetenek')}${th('pa', 'Potansiyel', 'gizle-tel')}${th('deger', 'Değer', 'r gizle-tel')}${th('maas', 'Maaş', 'r gizle-tel')}${th('soz', 'Sözleşme', 'c gizle-tel')}</tr></thead><tbody>${rows}</tbody></table></div></div>`;
}

/* Kadro tablosunun masaüstü görünümleri: aynı oyuncular özelliklerine, istatistiklerine ya da sözleşmelerine göre yan yana */
const KADRO_GOR = [['genel', 'Genel'], ['ozellik', 'Özellikler'], ['istat', 'İstatistik'], ['sozlesme', 'Sözleşme']];
const kadroSekme = g => `<span class="kd-sek" role="group">${KADRO_GOR.map(([k, a]) => `<button class="sp ${g === k ? 'on' : ''}" aria-pressed="${g === k}" data-act="kadroG" data-v="${k}">${a}</button>`).join('')}</span>`;
/* sütun başlığı kısaltmaları [Türkçe, İngilizce]; üstüne gelince tam adı çıkar */
const OZ_KISA = { bit: ['Bit', 'Fin'], uzs: ['Uzş', 'Lon'], pas: ['Pas', 'Pas'], ort: ['Ort', 'Cro'], srm: ['Sür', 'Dri'], ilk: ['İlk', 'Fir'], tek: ['Tek', 'Tec'], kaf: ['Kaf', 'Hea'], mrk: ['Mar', 'Mar'], kap: ['Kap', 'Tck'], dur: ['Dur', 'Set'],
  krr: ['Kar', 'Dec'], ons: ['Öns', 'Ant'], poz: ['Poz', 'Pos'], tsz: ['Tsz', 'OtB'], viz: ['Viz', 'Vis'], sgk: ['Soğ', 'Cmp'], cls: ['Çal', 'Wor'], tko: ['Tkm', 'Tea'], lid: ['Lid', 'Ldr'], agr: ['Agr', 'Agg'],
  hiz: ['Hız', 'Pac'], hzl: ['Hzl', 'Acc'], day: ['Day', 'Sta'], guc: ['Güç', 'Str'], cev: ['Çev', 'Agi'], den: ['Den', 'Bal'], zip: ['Zıp', 'Jum'], ref: ['Ref', 'Ref'], elk: ['Elk', 'Han'], bir: ['Bir', '1v1'], hav: ['Hav', 'Aer'], cik: ['Çık', 'Rus'], ayk: ['Ayk', 'Kic'] };
function kadroGorunum(S, UI, k, O, gor, deg) {
  const sz = S.kariyer?.sezon, gun = S.kariyer?.gun, en = DILK.en ? 1 : 0;
  const kart = sz && gor === 'istat' ? IS.kartSay(sz) : { sari: {}, kirmizi: {} };
  const say = (h, o) => h?.[o.id] || 0, sf = v => v || '<span class="faint">0</span>';
  const ozC = kk => ({ k: `oz:${kk}`, ad: OZ_KISA[kk][en], ip: en ? OZ_EN[kk] : OZ_AD[kk], v: o => o.oz[kk] ?? 0, h: (o, dg) => o.oz[kk] == null ? '—' : `<b class="rt ${ozRenk(o.oz[kk])}">${o.oz[kk]}</b>${dg[kk] ? `<i class="kd-ok ${dg[kk] > 0 ? 'u' : 'd'}">${dg[kk] > 0 ? '▲' : '▼'}</i>` : ''}` });
  const st = {
    mac: { k: 'mac', ad: 'Maç', v: o => say(sz?.mac, o), h: o => sf(say(sz?.mac, o)) },
    gol: { k: 'gol', ad: 'Gol', v: o => say(sz?.gol, o), h: o => sf(say(sz?.gol, o)) },
    asist: { k: 'asist', ad: 'Asist', v: o => say(sz?.asist, o), h: o => sf(say(sz?.asist, o)) },
    sari: { k: 'sari', ad: 'Sarı kart', v: o => say(kart.sari, o), h: o => sf(say(kart.sari, o)) },
    kir: { k: 'kir', ad: 'Kırmızı kart', v: o => say(kart.kirmizi, o), h: o => sf(say(kart.kirmizi, o)) },
    form: { k: 'form', ad: 'Form', v: deg.form, h: formYazi },
    kond: { k: 'kond', ad: 'Kond.', v: deg.kond, h: o => `${o.kondisyon ?? 100}%` },
    moral: { k: 'moral', ad: 'Moral', v: deg.moral, h: o => `<span class="mrl ${moralRenk(moralAl(S.kariyer, o.id))}">${moralYazi(moralAl(S.kariyer, o.id))}</span>` },
    milli: { k: 'milli', ad: 'Milli maç', v: o => o.milliMac || 0, h: o => sf(o.milliMac || 0) },
    deger: { k: 'deger', ad: 'Değer', r: 1, v: deg.deger, h: o => para(o.deger) },
    maas: { k: 'maas', ad: 'Maaş', r: 1, v: deg.maas, h: o => haftalik(o.sozlesme.maas) },
    soz: { k: 'soz', ad: 'Bitiş', v: deg.soz, h: o => o.sozlesme.bitis <= S.D.sezon + 1 ? `<b class="kd-bit">${o.sozlesme.bitis}</b>` : o.sozlesme.bitis },
    sk: { k: 'sk', ad: 'Serbest kalma bedeli', r: 1, v: o => o.sozlesme.sk || 0, h: o => o.sozlesme.sk ? para(o.sozlesme.sk) : '<span class="faint">—</span>' },
    ca: { k: 'ca', ad: 'Yetenek', v: deg.ca, h: o => yildizHtml(yildiz(o.ca, YREF)) },
    pa: { k: 'pa', ad: 'Potansiyel', v: deg.pa, h: o => yildizHtml(yildiz(o.pa, YREF), 'var(--green)') },
  };
  const kaleci = UI.grup === 'K';
  const C = gor === 'ozellik' ? [...(kaleci ? OZELLIK.kaleci : OZELLIK.teknik), ...OZELLIK.zihinsel, ...OZELLIK.fiziksel].map(x => ozC(x[0]))
    : (gor === 'istat' ? ['mac', 'gol', 'asist', 'sari', 'kir', 'form', 'kond', 'moral', 'milli'] : ['ca', 'pa', 'deger', 'maas', 'soz', 'sk']).map(x => st[x]);
  const T = { no: deg.no, mevki: deg.mevki, ad: deg.ad, yas: deg.yas, ...Object.fromEntries(C.map(c => [c.k, c.v])) };
  const a = T[UI.sira.a] ? UI.sira.a : 'mevki', y = T[UI.sira.a] ? UI.sira.y : 1;
  O.sort((p, q) => { const x = T[a](p), z = T[a](q); return (x < z ? -1 : x > z ? 1 : 0) * y || deg.mevki(p) - deg.mevki(q); });
  const th = (key, ad, cls = '', ip = '') => `<th class="${cls} srt ${a === key ? (y > 0 ? 'asc' : 'desc') : ''}" data-act="sirala" data-v="${key}"${ip ? ` title="${esc(ip)}" data-ceviri="yok"` : ''}>${ad}</th>`;
  const satir = o => { const dg = gor === 'ozellik' && gun ? sonDegisim(o, gun) : {};
    return `<tr class="click" data-act="oyuncu" data-v="${o.id}"><td class="c num">${o.no}</td><td>${mevkiEt(o.mevki)}</td><td class="adk"><b title="${esc(oyuncuAdi(o))}">${esc(gor === 'ozellik' ? o.soyad || o.ad : oyuncuAdi(o))}</b> ${sakatRozet(o)}${kdRozet(o)}</td><td class="c">${yasYazi(o)}</td>${C.map(c => `<td class="${c.r ? 'r' : 'c'}">${c.h(o, dg)}</td>`).join('')}</tr>`; };
  return `<div class="ph"><h2>👕 Kadrom · <g>${esc(k.ad)}</g></h2><span class="r">${kadroSekme(gor)}</span></div>
   <div class="pnl"><div class="tw"><table class="kadro kd-${gor}"><thead><tr>${th('no', 'No', 'c')}${th('mevki', 'Mevki')}${th('ad', 'Oyuncu')}${th('yas', 'Yaş', 'c')}${C.map(c => th(c.k, c.ad, c.r ? 'r' : 'c', c.ip)).join('')}</tr></thead><tbody>${O.map(satir).join('')}</tbody></table></div></div>
   ${gor === 'ozellik' ? `<p class="dim kd-not">${TT('Başlığın üstüne gelince özelliğin adı çıkar, tıklayınca ona göre sıralanır. ▲ ▼ son iki ayda gelişen ve gerileyen özellikler.', 'Hover over a heading to see the attribute, click to sort by it. ▲ ▼ mark attributes that rose or fell in the last two months.')}</p>` : ''}`;
}

/* ---------- Oyuncu kartı ---------- */
function kisilikYorum(p) {
  if (p.pro >= 16 && p.hir >= 15) return 'Örnek profesyonel';
  if (p.pro >= 15) return 'Profesyonel';
  if (p.hir >= 16) return 'Hırslı';
  if (p.sad >= 16) return 'Kulübüne sadık';
  if (p.bsk >= 16 && p.ozg >= 14) return 'Büyük maç oyuncusu';
  if (p.bsk <= 6) return 'Baskı altında zorlanır';
  if (p.pro <= 6) return 'Rahat';
  if (p.ozg >= 16) return 'Kendinden emin';
  return 'Dengeli';
}
function sahaMini(o) {
  const nokta = (m, cls) => { const P = MEVKI[m]; return `<circle cx="${(1 - P.x) * 64 + 8}" cy="${(1 - P.y) * 96 + 6}" r="${cls === 'ana' ? 6 : 4.5}" class="${cls}"/>`; };
  return `<svg class="sahamini" viewBox="0 0 80 108" aria-label="Mevkiler"><rect x="2" y="2" width="76" height="104" rx="3" class="cim"/><g class="cizgi"><rect x="2" y="2" width="76" height="104" rx="3"/><line x1="2" y1="54" x2="78" y2="54"/><circle cx="40" cy="54" r="10"/><rect x="22" y="2" width="36" height="16"/><rect x="22" y="90" width="36" height="16"/></g>${o.ikinci.map(m => nokta(m, 'ikinci')).join('')}${nokta(o.mevki, 'ana')}</svg>`;
}
export function oyuncu(S, id, UI = {}) {
  const D = S.D, o = D.oyuncular[id];
  if (!o) return `<div class="pnl"><div class="bd dim">Bu oyuncu artık futbol oynamıyor.</div></div>`;
  const k = D.kulupler[o.kulup] || { ad: o.durum === 'serbest' ? 'Serbest oyuncu' : 'Yurt dışı', kisa: '—', renk1: '#5b6770', renk2: '#d9d2c0', oyuncular: [o.id] };
  const gruplar = o.mevki === 'KL' ? [['Kalecilik', OZELLIK.kaleci], ['Zihinsel', OZELLIK.zihinsel], ['Fiziksel', OZELLIK.fiziksel]] : [['Teknik', OZELLIK.teknik], ['Zihinsel', OZELLIK.zihinsel], ['Fiziksel', OZELLIK.fiziksel]];
  const bil = MZ.bilinir(S, o);
  const dg = bil && S.kariyer?.gun ? sonDegisim(o, S.kariyer.gun) : {};   // son iki ayda antrenmanda değişen özellikler
  const ozGos = kk => { if (bil) return `<b class="rt ${ozRenk(o.oz[kk])}">${o.oz[kk]}</b>`; const [a, b] = MZ.ozAralik(S, o, kk); return `<b class="rt aralik ${ozRenk(Math.round((a + b) / 2))}">${a}–${b}</b>`; };
  const kol = ([b, L]) => `<div class="ozk"><div class="ozb">${b}</div>${L.map(([kk, ad]) => `<div class="oz"><span>${ad}${dg[kk] ? okYazi(dg[kk]) : ''}</span>${ozGos(kk)}</div>`).join('')}</div>`;
  const ky = kisilikYorum(o.kisilik);
  const kom = k.oyuncular.map(x => D.oyuncular[x]).filter(Boolean).sort((p, q) => MEVKI_SIRA.indexOf(p.mevki) - MEVKI_SIRA.indexOf(q.mevki) || q.ca - p.ca);
  const i = kom.findIndex(x => x.id === id), onceki = kom[(i - 1 + kom.length) % kom.length], sonraki = kom[(i + 1) % kom.length];
  return `<div class="okart-ust" style="${kartRenk(k)}">
      <div class="no">${o.no}</div>
      <div class="ad"><h2>${esc(o.ad)} <b>${esc(o.soyad)}</b>${D.kulupler[o.kulup] ? ` <button class="btn kucuk ed-hizli" data-act="duzenle" data-v="${o.kulup}" title="Adı editörde değiştir">✏️</button>` : ''}</h2><div>${tchip(k)} · ${MEVKI[o.mevki].ad} · ${o.yas} yaş · ${bayrak(o.uyruk)} <span class="click" data-act="milliGor" data-v="${o.uyruk}">${esc(MT.ulkeAd(o.uyruk))}</span>${o.milliMac || o.milliCagri ? ` · 🌍 ${o.milliMac || 0} ${TT('milli maç', o.milliMac === 1 ? 'cap' : 'caps')}${o.milliGol ? `, ${o.milliGol} ${TT('gol', o.milliGol === 1 ? 'goal' : 'goals')}` : ''}${o.milliSon ? ` · ${TT('son çağrı', 'last call-up')} ${tarihKisa(o.milliSon)}` : ''}` : ''}</div>${o.sakat ? `<div class="okart-sakat">🩹 Sakat: ${esc(o.sakat.tur)} · tahmini dönüş ${tarihKisa(o.sakat.bitis)} (${donusYazi(o.sakat)})</div>` : ''}</div>
      <div class="gezin">${S.kariyer && !S.kariyer.issiz && o.kulup !== S.kariyer.kulup ? `${PZ.takipDugme(S, o, true)}<button class="tb" data-act="karsKadro" data-v="${o.id}" data-ceviri="yok">⚖️ ${TT('Kadromla karşılaştır', 'Compare with my squad')}</button>` : ''}<button class="tb" data-act="oyuncu" data-v="${onceki.id}" aria-label="Önceki oyuncu">◀︎</button><button class="tb" data-act="oyuncu" data-v="${sonraki.id}" aria-label="Sonraki oyuncu">▶︎</button></div>
    </div>
    <div class="okart">
      <div class="pnl ozler"><div class="cap">Özellikler <span>${S.kariyer && o.kulup !== S.kariyer.kulup ? `<b class="bilgi b${Math.min(4, Math.floor(MZ.bilgiYuzde(S, o) / 25))}">Bilgi %${MZ.bilgiYuzde(S, o)}</b> · ` : ''}${bil ? '1–20' : 'tahmini'}</span></div>${bil ? scoutPaneli(S, o) : ''}<div class="ozg">${gruplar.map(kol).join('')}</div>${bil ? '' : gozlemSatiri(S, o)}</div>
      <div class="okart-sag">
        <div class="pnl"><div class="cap">Değerlendirme</div><div class="bd">
          <div class="kv"><div><span>Mevcut yetenek</span><b>${yildizHtml(yildiz(o.ca, YREF))}</b></div><div><span>Potansiyel</span><b>${bil ? yildizHtml(yildiz(o.pa, YREF), 'var(--green)') : '<span class="dim">bilinmiyor</span>'}</b></div><div><span>Kişilik</span><b>${ky}</b></div>${bil && o.mevki !== 'KL' && !(S.kariyer && o.kulup === S.kariyer.kulup && gelisimAcik(S.kariyer)) && alisAl(o).length ? `<div data-ceviri="yok"><span>${TT('Alışkanlıklar', 'Habits')}</span><b>${alisAl(o).map(alYazi).join(' · ')}</b></div>` : ''}</div>
          <div class="row mevkiler">${sahaMini(o)}<div><div><b>${MEVKI[o.mevki].ad}</b></div>${o.ikinci.map(m => `<div class="dim">${MEVKI[m].ad}</div>`).join('')}<div class="dim" style="margin-top:6px">Ayak: <b>${o.ayak}</b></div></div></div>
        </div></div>
        <div class="pnl"><div class="cap">Kişisel bilgiler</div><div class="bd"><div class="kv">
          <div><span>Doğum tarihi</span><b>${tarih(o.dogum)}</b></div><div><span>Uyruk</span><b>${bayrak(o.uyruk)} ${esc(MT.ulkeAd(o.uyruk))}</b></div>
          <div><span>Boy / kilo</span><b>${o.boy} cm · ${o.kilo} kg</b></div></div></div></div>
        <div class="pnl"><div class="cap">Sözleşme</div><div class="bd"><div class="kv">
          <div><span>Piyasa değeri</span><b>${para(o.deger)}</b></div>${o.kulup ? `<div><span>Maaş</span><b>${haftalik(o.sozlesme.maas)}</b></div><div><span>Bitiş</span><b>30 Haziran ${o.sozlesme.bitis}</b></div>${o.sozlesme.sk ? `<div><span>Serbest kalma bedeli</span><b>${para(o.sozlesme.sk)}</b></div>` : ''}${o.sozlesme.prim ? `<div><span>Maç primi</span><b>${para(Math.round(o.sozlesme.maas * o.sozlesme.prim))}</b></div>` : ''}${o.satisPay && S.D.kulupler[o.satisPay.kulup] ? `<div><span>Sonraki satıştan pay</span><b>%${Math.round(o.satisPay.oran * 100)} · ${esc(S.D.kulupler[o.satisPay.kulup].kisa)}</b></div>` : ''}` : `<div><span>Durum</span><b>${o.durum === 'serbest' ? 'Sözleşmesi yok' : 'Bizim liglerin dışında'}</b></div>`}</div></div></div>
        ${programPaneli(S, o)}
        ${gelisPaneli(S, o)}
        ${PE.gorusmePaneli(S, o, UI)}
        ${talimatPaneli(S, o)}
        ${muzakerePaneli(S, o)}
        ${tavsiyePaneli(S, o)}
        ${gecmisPaneli(S, o)}
        ${(() => { const sz = S.kariyer?.sezon, g = sz?.gol?.[o.id] || 0, a = sz?.asist?.[o.id] || 0; const kr = o.kariyer || [];
          return g || a || kr.length || sz?.mac?.[o.id] ? `<div class="pnl"><div class="cap">İstatistik</div><div class="tw"><table><tbody>${g || a || sz?.mac?.[o.id] ? `<tr><td><b>${sz.sezon}</b></td><td>${o.kulup ? tchip(k, true) : ''}</td><td class="c">${sz.mac?.[o.id] ?? 0} maç</td><td class="c">${g} gol</td><td class="c">${a} asist</td></tr>` : ''}${[...kr].reverse().map(x => `<tr><td>${x.s}-${String(x.s + 1).slice(2)}</td><td>${D.kulupler[x.k] ? tchip(D.kulupler[x.k], true) : ''}</td><td class="c">${x.m != null ? `${x.m} maç` : ''}</td><td class="c">${x.g} gol</td><td class="c">${x.a} asist</td></tr>`).join('')}</tbody></table></div></div>` : ''; })()}
      </div>
    </div>`;
}

/* ---------- Kulübe geliş (Emre, 25 Ara 2026: "kaça alınmış, bonservisine ne ödenmiş belli değil"): nereden, ne zaman, kaça,
   taksitler ve sonraki satıştan pay. Oyunda yapılan transferde bedel kesin bilinir (o.defter); gerçek dünyadan gelen transferde
   açık veride bedel yoktur, uydurulmaz: "bedel açıklanmadı" yazılır. */
function gelisPaneli(S, o) {
  const D = S.D; if (!o.kulup || !D) return '';
  const ad = id => { const K = D.kulupler[id]; return K ? `<a class="gc-link" data-act="kulup" data-v="${K.id}">${esc(K.ad)}</a>` : ''; };
  const sat = [];
  let nereden = '', ne = '', bedel = null, gercek = false;
  if (o.onceki) {
    nereden = o.onceki.kulup ? ad(o.onceki.kulup) : o.onceki.durum === 'yurtdisi' ? TT('yurt dışından', 'from abroad') : TT('serbest oyuncu olarak', 'as a free agent');
    ne = o.onceki.sezon ? TT(`${o.onceki.sezon} sezonu`, `${o.onceki.sezon} season`) : '';
    bedel = o.defter && o.defter.bas === (o.geldi ?? o.onceki.sezon) ? o.defter.bedel : 0;
  } else {
    const ev = o.anahtar != null ? TV.olaylar(D).filter(x => x.k === o.anahtar && x.yeni === o.kulup).pop() : null;
    const gs = gecmis(D, o).satir.filter(x => !x.oyun), son = gs[gs.length - 1];
    if (ev) { gercek = true; nereden = ev.eski ? ad(ev.eski) : (son && son.kulup?.id !== o.kulup ? (son.kulup.id ? ad(son.kulup.id) : esc(son.kulup.ad)) : ''); ne = tarih(ev.t.slice(0, 10)); }
    else if (son && son.kulup && son.kulup.id !== o.kulup) { gercek = true; nereden = son.kulup.id ? ad(son.kulup.id) : esc(son.kulup.ad); ne = ''; }
  }
  if (!nereden && !ne && bedel == null) return '';
  if (nereden) sat.push(`<div><span>${ne || o.onceki ? TT('Nereden', 'From') : TT('Önceki kulübü', 'Previous club')}</span><b>${nereden}</b></div>`);
  if (ne) sat.push(`<div><span>${TT('Ne zaman', 'When')}</span><b>${ne}</b></div>`);
  if (bedel != null) sat.push(`<div><span>${TT('Bonservis', 'Transfer fee')}</span><b>${bedel > 0 ? para(bedel) : TT('bedelsiz', 'free transfer')}</b></div>`);
  else if (gercek) sat.push(`<div><span>${TT('Bonservis', 'Transfer fee')}</span><b class="dim">${TT('açık veride yok (gerçek transfer, bedel açıklanmadı)', 'not in open data (real transfer, fee undisclosed)')}</b></div>`);
  const tk = (D.taksitler || []).filter(x => x.pid === o.id && x.alici === o.kulup);
  if (tk.length) sat.push(`<div><span>${TT('Kalan taksitler', 'Remaining instalments')}</span><b>${tk.map(x => `${x.sezon}: ${para(x.tutar)}`).join(' · ')}</b></div>`);
  if (o.defter && o.defter.bedel > 0) sat.push(`<div><span>${TT('Defter değeri', 'Book value')}</span><b>${para(Math.round(o.defter.bedel * Math.max(0, o.defter.bas + o.defter.yil - (D.sezon || o.defter.bas)) / o.defter.yil))} <small class="dim">${TT(`(bedel ${o.defter.yil} yıla bölünür)`, `(fee spread over ${o.defter.yil} years)`)}</small></b></div>`);
  if (o.satisPay && D.kulupler[o.satisPay.kulup]) sat.push(`<div><span>${TT('Sonraki satıştan pay', 'Sell-on clause')}</span><b>%${Math.round(o.satisPay.oran * 100)} · ${ad(o.satisPay.kulup)}</b></div>`);
  return `<div class="pnl"><div class="cap">🔁 ${TT('Kulübe geliş', 'How he joined')}</div><div class="bd"><div class="kv">${sat.join('')}</div></div></div>`;
}

/* ---------- Oyuncu geçmişi: transferden önce nerelerde oynadı, neler yaptı (FM'deki "Geçmiş") ---------- */
function gecmisPaneli(S, o) {
  const { satir, milli } = gecmis(S.D, o);
  if (!satir.length && !milli) return '';
  const chip = k => `<span class="gc-chip" style="--k1:${k.renk1};--k2:${k.renk2}"></span>${k.ulke ? bayrak(k.ulke) + ' ' : ''}${k.id ? `<a class="gc-link" data-act="kulup" data-v="${k.id}">${esc(k.ad)}</a>` : esc(k.ad)}`;
  const top = satir.reduce((t, x) => [t[0] + (x.mac || 0), t[1] + (x.gol || 0)], [0, 0]);
  return `<div class="pnl"><div class="cap">📜 Kariyer geçmişi <span>${satir.length} kayıt</span></div><div class="tw"><table class="gecmis"><thead><tr><th>Sezon</th><th>Kulüp</th><th class="c">Maç</th><th class="c">Gol</th></tr></thead><tbody>
    ${[...satir].reverse().map(x => `<tr class="${x.oyun ? 'oyunda' : ''}"><td>${esc(x.yil)}</td><td>${chip(x.kulup)}${x.kiralik ? ' <span class="dim">(kiralık)</span>' : ''}${x.oyun ? ' <span class="rozet-k">oyunda</span>' : ''}</td><td class="c">${x.mac ?? '–'}</td><td class="c">${x.gol ?? '–'}</td></tr>`).join('')}
    <tr class="toplam"><td colspan="2"><b>Kulüp kariyeri toplamı</b></td><td class="c"><b>${top[0]}</b></td><td class="c"><b>${top[1]}</b></td></tr>
    ${milli?.[0] ? `<tr><td colspan="2">${bayrak(o.uyruk)} <b>A Milli Takım</b></td><td class="c">${milli[0]}</td><td class="c">${milli[1]}</td></tr>` : ''}
  </tbody></table></div><div class="bd dim kucuk">Lig maçları · gerçek kariyer verisinden; kulüp adları oyunun dünyasına göre.</div></div>`;
}

/* ---------- Kulüpler ve kulüp ---------- */
/* lig seçimi: kıtalara göre gruplu, bayraklı (yalnız dünyada olan ligler; gercek: yalnız gerçek fikstürlü ligler) */
export const ligPills = (D, secili, act, gercek = false, altVar = () => true) => {
  const var_ = l => D?.ligler?.[l] && LIG_SIRASI.includes(l) && (!gercek || GERCEK_LIGLER.includes(l));
  const gruplar = KITALAR.map(k => [k, k.ligler.filter(var_)]).filter(([, L]) => L.length);
  const ust = String(secili || '').slice(0, 2), ak = ust + '2';
  const btn = l => `<button class="sp ${ust === l ? 'on' : ''}" data-act="${act}" data-v="${l}">${LIG_BAYRAK[l] || ''} ${esc(D.ligler[l].ad)}</button>`;
  const kat = !gercek && D?.ligler?.[ak] && altVar(ak) ? `<span class="kat-sec"><button class="sp ${secili === ust ? 'on' : ''}" data-act="${act}" data-v="${ust}">🏆 1. lig</button><button class="sp ${secili === ak ? 'on' : ''}" data-act="${act}" data-v="${ak}">⬇️ ${esc(D.ligler[ak].ad)}</button></span>` : '';
  return kat + (gruplar.length > 1 ? gruplar.map(([k, L]) => `<span class="kita-et">${k.simge} ${esc(k.ad)}</span>${L.map(btn).join('')}`).join('') : gruplar.flatMap(([, L]) => L.map(btn)).join(''));
};
export function kulupler(S, UI) {
  const D = S.D, lig = UI.kLig, sira = sirala(D, lig);
  return `<div class="ph"><h2>🛡️ Kulüpler · <g>${esc(D.ligler[lig].ad)}</g></h2><span class="r">${esc(D.ligler[lig].ulke)} · 20 kulüp</span></div>
   <div class="grid g3">${sira.map(x => { const k = D.kulupler[x.id]; return `<button class="pnl kkart ${S.kariyer && S.kariyer.kulup === x.id ? 'benim' : ''}" data-act="kulup" data-v="${x.id}"><div class="bd"><div class="row">${rozet(k)}<div class="kk-ad"><b>${esc(k.ad)}</b><div class="dim">${esc(k.sehir)} · ${k.stad.kapasite.toLocaleString('tr-TR')} kişilik</div></div></div><div class="row kk-alt">${yildizHtml(yildiz(x.g, YREF))}<span class="dim">${para(k.butce)}</span></div></div></button>`; }).join('')}</div>`;
}
/* ⚠️ son uyarı: Genel bakış ve kendi kulübünün sayfası */
const uyariBandi = S => { const y = S.kariyer && uyariSatiri(S.kariyer); return y ? `<div class="son-uyari" data-ceviri="yok" role="status"><b>⚠️ ${TT('Son uyarı', 'Final warning')}</b> ${esc(y)}</div>` : ''; };
export function kulup(S, id) {
  const D = S.D, k = D.kulupler[id], b = beklenti(D, id);
  if (k.hafif) return `<div class="okart-ust" style="${kartRenk(k)}">${rozet(k, true)}<div class="ad"><h2>${esc(k.ad)}</h2><div>${esc(D.ligler[k.lig].ad)} · ${esc(k.sehir)}</div></div></div><div class="pnl"><div class="bd dim">Bu kulüp 2. ligde arka planda oynuyor. Üst lige çıkarsa kadrosu oluşur.</div></div>`;
  const O = k.oyuncular.map(x => D.oyuncular[x]);
  const yildizlar = [...O].sort((p, q) => q.ca - p.ca).slice(0, 6);
  return `<div class="okart-ust" style="${kartRenk(k)}">${rozet(k, true)}<div class="ad"><h2>${esc(k.ad)}</h2><div>${esc(D.ligler[k.lig].ad)} · ${esc(k.sehir)}</div></div></div>
   ${S.kariyer?.kulup === id ? uyariBandi(S) : ''}<div class="grid g3">
    <div class="pnl"><div class="cap">Kulüp</div><div class="bd"><div class="kv"><div><span>Stat</span><b>${esc(k.stad.ad)}</b></div><div><span>Kapasite</span><b>${k.stad.kapasite.toLocaleString('tr-TR')}</b></div><div><span>Beklenti</span><b>${b[0]}</b></div><div><span>Transfer bütçesi</span><b>${para(k.butce)}</b></div><div><span>Güç</span><b>${yildizHtml(yildiz(kulupGucu(D, id), YREF))}</b></div></div>${(h => h ? hocaKv(h) : '')(S.kariyer && HC.hocaAl(D, S.kariyer, id))}
      <div class="row"><button class="btn" data-act="kadroAc" data-v="${id}">👕 Kadroyu aç</button><button class="btn" data-act="duzenle" data-v="${id}" title="Kulübün ve oyuncularının adlarını editörde değiştir">✏️ Adları düzenle</button>${S.kariyer && S.kariyer.kulup !== id ? `<button class="btn" data-act="mac" data-v="izle:${id}">👁 Maç izle</button>` : ''}</div></div></div>
    ${kulupSonMaclar(S, id)}<div class="pnl span2"><div class="cap">⭐ Öne çıkan oyuncular</div><div class="tw"><table><tbody>${yildizlar.map(o => `<tr class="click" data-act="oyuncu" data-v="${o.id}"><td>${mevkiEt(o.mevki)}</td><td>${bayrak(o.uyruk)} <b>${esc(oyuncuAdi(o))}</b></td><td class="c">${o.yas}</td><td>${yildizHtml(yildiz(o.ca, YREF))}</td><td class="r">${para(o.deger)}</td></tr>`).join('')}</tbody></table></div></div>
   </div>`;
}

function kulupSonMaclar(S, id) {
  const sz = S.kariyer?.sezon; if (!sz) return '';
  const L = sz.maclar.filter(m => m.s && (m.ev === id || m.dep === id)).sort((a, b) => (b.zaman || '').localeCompare(a.zaman || '')).slice(0, 6);
  return L.length ? `<div class="pnl span3"><div class="cap">📋 Son maçlar <span>dokun: maç raporu</span></div><div class="tw"><table class="kp-t"><tbody>${L.map(m => sonucSatir(S, m)).join('')}</tbody></table></div></div>` : '';
}

/* ---------- Sezon tahmini ---------- */
export function lig(S, UI) {
  const sz = S.kariyer?.sezon;
  if (sz && (UI.kLig === sz.lig || sz.ligler?.[UI.kLig])) return ligSezon(S, UI, sz, UI.kLig);
  const D = S.D, l = UI.kLig, sira = sirala(D, l), n = sira.length;
  const z = p => p === 1 ? 'z-champ' : p <= 4 ? 'z-eu' : p > n - 3 ? 'z-rel' : '';
  return `<div class="ph"><h2>🏆 ${esc(D.ligler[l].ad)} · <g>sezon öncesi tahmin</g></h2><span class="r">Kadro gücüne göre</span></div>
   <div class="pnl"><div class="tw"><table class="lt"><thead><tr><th class="r">Sıra</th><th>Kulüp</th><th>Güç</th><th>Beklenti</th><th class="r">Bütçe</th></tr></thead><tbody>
   ${sira.map((x, i) => { const k = D.kulupler[x.id]; return `<tr class="click ${z(i + 1)} ${S.kariyer && S.kariyer.kulup === x.id ? 'me' : ''}" data-act="kulup" data-v="${x.id}"><td class="r pos">${i + 1}.</td><td>${tchip(k)}</td><td>${yildizHtml(yildiz(x.g, YREF))}</td><td>${beklenti(D, x.id)[0]}</td><td class="r">${para(k.butce)}</td></tr>`; }).join('')}
   </tbody></table></div></div>`;
}

function ligSezon(S, UI, sz, lig = sz.lig) {
  const D = S.D, gercek = sz.tur === 'challenge' && UI.tabloGercek, t = SZ.tablo(sz, gercek, lig), n = t.length, ben = S.kariyer.kulup;
  const z = p => p === 1 ? 'z-champ' : p <= 4 ? 'z-eu' : p > n - 3 ? 'z-rel' : '';
  const fm = f => `<span class="form">${(f || '').split('').map(x => `<i class="fm ${x}">${x}</i>`).join('')}</span>`;
  const kral = (tur, baslik) => { const L = SZ.krallik(sz, D, tur, sz.ligler ? lig : null, 10); return L.length ? `<div class="pnl"><div class="cap">${baslik}</div><div class="tw"><table><tbody>${L.map((x, i) => `<tr class="click" data-act="oyuncu" data-v="${x.id}"><td class="r pos">${i + 1}.</td><td>${bayrak(x.o.uyruk)} <b>${esc(oyuncuAdi(x.o))}</b></td><td>${x.o.kulup ? tchip(D.kulupler[x.o.kulup], true) : ''}</td><td class="c"><b>${x.x}</b></td></tr>`).join('')}</tbody></table></div></div>` : ''; };
  const krallar = sz.gol && !gercek ? `<div class="grid g2 kral">${kral('gol', '⚽ Gol krallığı')}${kral('asist', '🎯 Asist krallığı')}</div>` : '';
  return `<div class="ph"><h2>🏆 ${esc(D.ligler[lig].ad)} · <g>${gercek ? 'gerçek puan durumu' : sz.tur === 'challenge' ? 'Challenge puan durumu' : 'puan durumu'}</g></h2><span class="r">${sz.tur === 'challenge' ? (gercek ? 'Gerçek dünyada olanlar' : 'Gerçek sonuçlar + senin maçların') : sz.sezon}</span></div>
   <div class="tw"><table class="lt lig-t"><thead><tr><th class="r">Sıra</th><th>Kulüp</th><th class="c">${DILK.en ? 'P' : 'O'}</th><th class="c">${DILK.en ? 'W' : 'G'}</th><th class="c">${DILK.en ? 'D' : 'B'}</th><th class="c">${DILK.en ? 'L' : 'M'}</th><th class="c gizle-tel">${DILK.en ? 'F' : 'A'}</th><th class="c gizle-tel">${DILK.en ? 'A' : 'Y'}</th><th class="c">Av</th><th class="c">P</th><th class="c gizle-tel">Form</th></tr></thead><tbody>
   ${t.map(r => `<tr class="click ${z(r.sira)} ${r.id === ben ? 'me' : ''}" data-act="kulup" data-v="${r.id}"><td class="r pos">${r.sira}.</td><td>${tchip(D.kulupler[r.id])}</td><td class="c">${r.o}</td><td class="c">${r.g}</td><td class="c">${r.b}</td><td class="c">${r.m}</td><td class="c gizle-tel">${r.a}</td><td class="c gizle-tel">${r.y}</td><td class="c">${r.av > 0 ? '+' : ''}${r.av}</td><td class="c"><b class="pts">${r.p}</b></td><td class="c gizle-tel">${fm(r.form)}</td></tr>`).join('')}
   </tbody></table></div><div class="legend"><span class="lg"><i style="background:var(--green)"></i>Lider</span><span class="lg"><i style="background:#6f9fc7"></i>İlk dört</span><span class="lg"><i style="background:var(--red)"></i>Son üç</span></div>${krallar}${haftaPaneli(S, UI, sz, lig)}`;
}

/* ---------- Hakkında ---------- */
export function hakkinda() {
  if (DILK.en) return `<div class="ph"><h2>ℹ️ About</h2></div><div class="pnl"><div class="bd metin" data-ceviri="yok">
   <p><b>Champion Battle Manager</b> is a football management game. Its leagues, clubs and players are fictional: their names and colours are derived from, and inspired by, the real football world, with no connection to real people or organisations. Player ability ratings are the game's own estimates.</p>
   <p>General squad details such as year of birth, nationality, position and height are derived from open sources (Wikidata – CC0, Wikipedia – CC BY-SA). Real results and fixtures are facts and come only from freely licensed sources: openfootball (public domain), Wikipedia (CC BY-SA) and Wikidata (CC0). No paid or restricted data service is used; no real club, league or brand names, badges, logos or photos appear in the game.</p>
   <p><b>Free Season</b> starts from the beginning of the season with the real fixture list; <b>Challenge Mode</b> starts from today's point in the real season (every result so far is real). In both, the world lives on and your career runs season after season: players age and develop, youngsters come through the academies, clubs' directors of football make transfers and loans, and real-world transfers, loans and departures go onto their agendas.</p>
   <p>In matches the referee and linesmen award fouls, cards, offsides, corners and penalties at close to real-world rates; <b>VAR</b> checks goals and penalties. A side shown a red card plays with ten; suspensions carry over in your career. Goal replays run at half your viewing speed, marked with a red <b class="r-ornek">R</b>.</p>
   <p>The chairman, the board and the director of football change the club's backroom staff (assistant manager, coach, fitness coach, physio, chief scout, director of football) based on results, budget and how the club is doing in the real world. From the <b>Job centre</b> you can apply to other clubs, resign or retire.</p>
   <p><b>International breaks</b> follow the official international calendar; players are called up by their national teams. Summer tournaments and the Asian Nations Cup run as news on their real dates. International scores are never invented.</p>
   <p>The <b>Real World</b> tab shows real results and tables with the game's derived club names.</p>
   <p>Your career moves day by day: <b>Continue</b> goes to the next event, <b>⏩ To match day</b> to match day. Messages arrive in your inbox from the board, the director of football, the medical team and players. The game writes the stories in the <b>News Centre</b> itself from events in the world (scores, runs, transfers, injuries); Real World news is produced from facts in open data. No text is taken from any news site. Accounts in the fans' corner are fictional.</p>
   <p><b>Substitutions</b> follow current rules: 5 in 90 minutes, in at most 3 windows (half time doesn't count); if a knockout tie goes to extra time each side gets +1 substitution and +1 window, and if it is still level there is a penalty shoot-out on the pitch. The optional <b>🤖 assistant substitutions</b> make changes based on fatigue, injury, match rating and score, both when watching and when playing with Kaptan Mecit.</p>
   <p>Stadium boards show only the Mr. Anduv! brand, games, apps and social media accounts.</p>
   <p>Fonts: Barlow Condensed, Nunito, Pacifico (SIL Open Font License).</p>
   <p class="imza">A Mr. Anduv! production.</p></div></div>`;
  return `<div class="ph"><h2>ℹ️ Hakkında</h2></div><div class="pnl"><div class="bd metin">
   <p><b>Champion Battle Manager</b> bir futbol menajerlik oyunudur. Oyundaki ligler, kulüpler ve oyuncular kurmacadır: adları ve renkleri gerçek futbol dünyasından esinlenerek türetilmiştir, gerçek kişi ve kurumlarla bağlantısı yoktur. Oyuncu yetenek puanları oyunun kendi tahminidir.</p>
   <p>Kadroların doğum yılı, uyruk, mevki ve boy gibi genel bilgileri açık kaynaklardan (Wikidata – CC0, Vikipedi – CC BY-SA) türetilmiştir. Gerçek maç sonuçları ve fikstürler olgudur ve yalnız serbest lisanslı kaynaklardan gelir: openfootball (kamu malı), Vikipedi (CC BY-SA) ve Wikidata (CC0). Ücretli ya da kullanımı kısıtlı bir veri servisi kullanılmaz; oyuna gerçek kulüp, lig ya da marka adı, arma, logo, fotoğraf girmez.</p>
   <p><b>Serbest Sezon</b> gerçek fikstürle sezonun başından, <b>Challenge Modu</b> gerçek sezonun bugünkü noktasından (o ana kadarki bütün sonuçlar gerçek) başlar. İkisinde de dünya kendi yaşar ve kariyer sezonlar boyu sürer: oyuncular yaşlanır ve gelişir, altyapıdan gençler çıkar, transferleri ve kiralamaları kulüplerin sportif direktörleri yapar; gerçek dünyadaki transferler, kiralamalar ve ayrılıklar sportif direktörlerin gündemine girer.</p>
   <p>Maçlarda hakem ve yan hakemler faul, kart, ofsayt, korner ve penaltıyı gerçek maçlara yakın sıklıkta verir; <b>VAR</b> gol ve penaltı pozisyonlarını inceler. Kırmızı kart gören takım eksik kalır; kart cezaları kariyerde işler. Gol tekrarları izlediğin hızın yarısında, ekranda kırmızı <b>R</b> ile oynar.</p>
   <p>Kulübün teknik ekibini (yardımcı antrenör, antrenör, kondisyoner, fizyoterapist, baş scout, sportif direktör) başkan, yönetim ve sportif direktör; sonuçlara, bütçeye ve kulübün gerçek dünyadaki gidişatına göre değiştirir. <b>İş merkezi</b>nden başka kulüplere başvurabilir, istifa edebilir ya da emekli olabilirsin.</p>
   <p><b>Milli aralar</b> uluslararası resmî takvime göre fikstüre işlenir; oyuncular milli takımlarına çağrılır. Yaz turnuvaları ve Asya Milletler Kupası gerçek tarihleriyle haber olarak akar. Milli maç skorları uydurulmaz.</p>
   <p><b>Gerçek Dünya</b> sekmesi gerçek sonuçları ve puan durumlarını oyundaki türetilmiş kulüp adlarıyla gösterir.</p>
   <p>Kariyer gün gün ilerler: <b>Devam</b> bir sonraki olaya kadar, <b>⏩ Maça kadar</b> maç gününe kadar götürür. Gelen kutusuna yönetimden, sportif direktörden, sağlık ekibinden ve oyunculardan mesajlar düşer. <b>Haber Merkezi</b>'ndeki haberleri oyun, dünyadaki olaylardan (skorlar, seriler, transferler, sakatlıklar) kendisi yazar; Gerçek Dünya haberleri de açık verideki olgulardan üretilir. Hiçbir haber sitesinden metin alınmaz. Taraftar köşesindeki hesaplar kurmacadır.</p>
   <p><b>Oyuncu değişikliği</b> güncel kurallarla işler: 90 dakikada 5 hak, en fazla 3 arada (devre arası sayılmaz); eleme maçı uzatmaya giderse her takıma +1 hak ve +1 ara, eşitlik sürerse penaltılar sahada atılır. Yardımcına iki ayrı izin verirsin: <b>🤖 oyuncu değişikliği</b> (açık gelir; hızlı sonuçta değişikliği hep yardımcın yapar) ve <b>📐 dizilişi de değiştirebilir</b> (kapalı gelir; kapalıyken yardımcın dizilişi ve zihniyeti yalnız önerir).</p>
   <p>Stat panolarında yalnız Mr. Anduv! markası, oyunları, uygulamaları ve sosyal medya hesapları yer alır.</p>
   <p>Yazı tipleri: Barlow Condensed, Nunito, Pacifico (SIL Open Font License).</p>
   <p class="imza">Bir Mr. Anduv! yapımıdır.</p></div></div>`;
}

export { GD };

/* ---------- Taktik: ilk 11, yedekler, diziliş, görevler ---------- */
/* alt şerit: savunma grubu seç (üçlü / dörtlü / beşli), o grubun dizilişleri */
export const taktikPills = (T, UI = {}) => {
  if (masaustuMu()) return '';                                // bilgisayarda diziliş taktik ekranındaki listeden seçilir
  const g = UI.dzGrup || String(T.dizilis)[0];
  return DIZILIS_GRUP.map(([ad, l]) => `<button class="sp ${l[0][0] === g ? 'on' : ''}" data-act="dzGrup" data-v="${l[0][0]}">${ad}</button>`).join('') + '<span class="sp ayrac">|</span>'
    + (DIZILIS_GRUP.find(([, l]) => l[0][0] === g)?.[1] || []).map(d => `<button class="sp ${T.dizilis === d ? 'on' : ''}" data-act="dizilis" data-v="${d}">${d}</button>`).join('');
};
/* taktik ekranı: bütün dizilişler, savunma sayısına göre üç grupta */
const dizilisPaneli = T => `<div class="pnl tk-dz"><div class="cap">📐 Diziliş <span>${DIZILIS_SIRA.length} diziliş · seçince asistan oyuncuları yeni yerlere dağıtır</span></div><div class="bd">
  ${DIZILIS_GRUP.map(([ad, l]) => `<div class="tk-dz-g"><span class="dim">${ad}</span><div>${l.map(d => `<button class="sp ${T.dizilis === d ? 'on' : ''}" data-act="dizilis" data-v="${d}">${d}</button>`).join('')}</div></div>`).join('')}</div></div>`;
/* Menajer masası (bilgisayar): diziliş tek listede, hatların gücü sahanın yanında */
const dizilisListe = T => `<label class="mm-dz"><span class="dim">Diziliş</span><select data-tkdz="1">${DIZILIS_GRUP.map(([ad, l]) => `<optgroup label="${ad}">${l.map(d => `<option value="${d}" ${T.dizilis === d ? 'selected' : ''}>${d}</option>`).join('')}</optgroup>`).join('')}</select></label>`;
const HAT = [['Savunma', ['KL', 'SĞB', 'SLB', 'STP']], ['Orta saha', ['DOS', 'MOS', 'SĞO', 'SLO', 'OOS']], ['Hücum', ['SĞK', 'SLK', 'SF']]];
const hatGucu = (D, T, DZ) => `<div class="mm-hat">${HAT.map(([ad, M]) => {
  const L = DZ.map(([yer], i) => M.includes(yer) ? (T.ilk11[i] ? etkinlik(D.oyuncular[T.ilk11[i]], yer) : 0) : null).filter(v => v != null);
  return `<div><span>${ad}</span>${L.length ? yildizHtml(yildiz(Math.round(L.reduce((a, b) => a + b, 0) / L.length), YREF)) : '<span class="faint">—</span>'}</div>`; }).join('')}</div>`;
const kondCubuk = o => { const k = o.kondisyon ?? 100; return `<span class="mm-k" title="Kondisyon ${k}%"><i class="${k >= 85 ? 'iyi' : k >= 70 ? 'orta' : 'kotu'}" style="width:${k}%"></i></span>`; };
const uyumRenk = u => u >= 0.99 ? 'u4' : u >= 0.85 ? 'u3' : u >= 0.7 ? 'u2' : 'u1';
/* Taktik tahtasındaki yerler (yüzde). Bir etiket sahanın 19'a 15'i kadar yer kaplar (.tk-yer): yakın düşen ikililer, araları açılana dek kısa yoldan itilir. */
const TAHTA_EN = 19.4, TAHTA_BOY = 14.8;
export function tahtaYerleri(DZ) {
  const P = DZ.map(([, ileri, yan]) => [50 + (34 - yan) * 1.6, 92 - (ileri / 50) * 84]);
  const sinirla = () => P.forEach(p => { p[0] = Math.max(9.8, Math.min(90.2, p[0])); p[1] = Math.max(8, Math.min(92, p[1])); });
  sinirla();
  for (let tur = 0, oynadi = true; oynadi && tur < 200; tur++) {
    oynadi = false;
    for (let i = 0; i < P.length; i++) for (let j = i + 1; j < P.length; j++) {
      const dx = P[j][0] - P[i][0], dy = P[j][1] - P[i][1], ex = TAHTA_EN - Math.abs(dx), ey = TAHTA_BOY - Math.abs(dy);
      if (ex < 0.05 || ey < 0.05) continue;
      const e = ex <= ey ? 0 : 1, pay = (e ? ey : ex) / 2 * ((e ? dy : dx) < 0 ? -1 : 1);
      P[i][e] -= pay; P[j][e] += pay; oynadi = true;
    }
    sinirla();
  }
  return P;
}
export function taktik(S, UI, T) {
  const D = S.D, k = D.kulupler[S.kariyer.kulup], DZ = DIZILIS[T.dizilis], mm = masaustuMu();
  const O = k.oyuncular.map(id => D.oyuncular[id]);
  const yerOf = id => T.ilk11.indexOf(id), yedekMi = id => T.yedek.includes(id);
  const sec = UI.slot, tut = UI.tut;                          // seçili yer (0–10 / 'y3') ya da önce seçilen oyuncu
  const secYer = Number.isInteger(sec) ? DZ[sec][0] : null;
  const YER = tahtaYerleri(DZ);
  const chip = (id, i) => {
    const o = D.oyuncular[id], yer = DZ[i][0], u = o ? uyum(o, yer) : 0, [x, y] = YER[i];
    const isaret = o ? `${T.kaptan === id ? '©' : ''}${T.rol?.[id] ? '🧩' : ''}${talimatSay(T, id) ? '🎯' : ''}` : '';   // kaptan, rol, talimat: mevkinin yanında; yıldız satırı dar kalır
    return `<button class="tk-yer ${sec === i || (tut && tut === id) ? 'on' : ''} ${tut && tut !== id ? 'hedef' : ''}" style="left:${x}%;top:${y}%" data-act="slot" data-v="${i}" type="button">
      <i class="${uyumRenk(u)}">${yer}${isaret ? `<span class="tk-im"> ${isaret}</span>` : ''}</i><b>${o ? esc(o.soyad) : '—'}</b>${o ? mm ? kondCubuk(o) : `<small>${o.no} ${yildizHtml(yildiz(o.ca, YREF))}</small>` : ''}</button>`;
  };
  const sat = o => {
    const y = yerOf(o.id), ye = yedekMi(o.id), u = secYer ? uyum(o, secYer) : y >= 0 ? uyum(o, DZ[y][0]) : null;
    return `<tr class="click ${y >= 0 ? 'ilk' : ye ? 'yed' : ''} ${tut === o.id ? 'tut' : ''}" data-act="tkOyuncu" data-v="${o.id}">
      <td class="c">${y >= 0 ? `<span class="tk-d ilk">${DZ[y][0]}</span>` : ye ? '<span class="tk-d yed">Y</span>' : ''}</td>
      <td>${mevkiEt(o.mevki)}</td><td class="ad"><b>${esc(oyuncuAdi(o))}</b> ${sakatRozet(o)}${kdRozet(o)}</td>${mm ? '' : `<td class="c gizle-tel">${o.yas}</td>`}
      <td>${yildizHtml(yildiz(o.ca, YREF))}</td>
      <td class="c gizle-tel">${u == null ? '<span class="faint">—</span>' : `<span class="tk-u ${uyumRenk(u)}">${Math.round(u * 100)}</span>`}</td>
      <td class="c">${o.kondisyon ?? 100}%</td>${mm ? `<td class="c"><span class="mrl ${moralRenk(moralAl(S.kariyer, o.id))}">${moralYazi(moralAl(S.kariyer, o.id))}</span></td><td class="c num">${formYazi(o)}</td>` : ''}</tr>`;
  };
  const sirali = [...O].sort((a, b) => (yerOf(b.id) >= 0) - (yerOf(a.id) >= 0) || yedekMi(b.id) - yedekMi(a.id) || MEVKI_SIRA.indexOf(a.mevki) - MEVKI_SIRA.indexOf(b.mevki) || b.ca - a.ca);
  const ilk = T.ilk11.map(id => D.oyuncular[id]).filter(Boolean);
  const secim = (ad, alan) => `<label class="tk-g"><span>${ad}</span><select data-tk="${alan}">${ilk.filter(o => alan === 'kaptan' || o.mevki !== 'KL').map(o => `<option value="${o.id}" ${T[alan] === o.id ? 'selected' : ''}>${esc(oyuncuAdi(o))}</option>`).join('')}</select></label>`;
  const guc = Math.round(T.ilk11.reduce((s, id, i) => s + (id ? etkinlik(D.oyuncular[id], DZ[i][0]) : 0), 0) / 11);
  const tutO = tut && D.oyuncular[tut];
  const ipucu = tutO ? `${tutO.soyad} seçili · sahada ya da yedekte bir yere dokun` : 'Değiştirmek istediğin oyuncuya dokun';
  const secici = sec == null ? '' : (() => {                   // seçili yer için oyuncu listesi (alttan açılan pencere)
    const yer = secYer, mevcut = Number.isInteger(sec) ? T.ilk11[sec] : T.yedek[+sec.slice(1)];
    const ss = UI.secSira || 'uygun';
    const SIRA = { uygun: (a, b) => yer ? etkinlik(b, yer) - etkinlik(a, yer) : b.ca - a.ca, mevki: (a, b) => MEVKI_SIRA.indexOf(a.mevki) - MEVKI_SIRA.indexOf(b.mevki) || b.ca - a.ca,
      yetenek: (a, b) => b.ca - a.ca, uyum: (a, b) => (yer ? uyum(b, yer) - uyum(a, yer) : 0) || b.ca - a.ca, kond: (a, b) => (b.kondisyon ?? 100) - (a.kondisyon ?? 100) || b.ca - a.ca, yas: (a, b) => a.yas - b.yas || b.ca - a.ca };
    const adaylar = O.filter(o => o.id !== mevcut && !o.sakat && !oynayamaz(o) && !(o.ceza > 0) && !o.milliTurnuva).sort(SIRA[ss] || SIRA.uygun);
    const siraBtn = [['uygun', 'En uygun'], ['mevki', 'Mevki'], ['yetenek', 'Yetenek ★'], ...(yer ? [['uyum', 'Uyum']] : []), ['kond', 'Kondisyon'], ['yas', 'Yaş']].map(([k, a]) => `<button class="sp ${ss === k ? 'on' : ''}" data-act="secSira" data-v="${k}">${a}</button>`).join('');
    const mo = mevcut && D.oyuncular[mevcut];
    const satir = o => { const y = yerOf(o.id), ye = yedekMi(o.id), u = yer ? uyum(o, yer) : null;
      return `<button class="tk-aday" data-act="tkOyuncu" data-v="${o.id}">${mevkiEt(o.mevki)}<b>${esc(oyuncuAdi(o))}</b>
        <span class="tk-ne">${y >= 0 ? `<span class="tk-d ilk">${DZ[y][0]}</span>` : ye ? '<span class="tk-d yed">Y</span>' : ''}</span>
        ${u == null ? '' : `<span class="tk-u ${uyumRenk(u)}">${Math.round(u * 100)}</span>`}<span class="kd">${o.kondisyon ?? 100}%</span>${formOrt(o) != null ? `<span class="fo ${formOrt(o) >= 7.2 ? 'iyi' : formOrt(o) < 6.4 ? 'kotu' : ''}" title="Son maçlardaki not ortalaması">${formOrt(o).toFixed(1)}</span>` : ''}${yildizHtml(yildiz(o.ca, YREF))}</button>`; };
    return `<div class="tk-perde" data-act="slot" data-v="${sec}"></div><div class="tk-sec"><div class="tk-sec-b"><div><b>${yer ? `${yer} için oyuncu seç` : 'Yedek kulübesi'}</b><small>${mo ? `Şu an: ${esc(oyuncuAdi(mo))} · ` : ''}${yer ? 'yeşil kutu: o yerdeki uyum · %: kondisyon' : 'en yetenekliler üstte'}</small></div><button class="btn kucuk" data-act="slot" data-v="${sec}">✕ Kapat</button></div>
      <div class="tk-sec-s"><span class="dim">Sırala</span>${siraBtn}</div>
      <div class="tk-sec-l">${adaylar.map(satir).join('')}</div></div>`;
  })();
  return `<div class="ph"><h2>📋 Taktik · <g>${T.dizilis}</g></h2><span class="r"><button class="btn pri" data-act="asistan" title="Form, kondisyon ve morale göre">🧑‍💼 Asistan kursun</button><button class="btn ${S.kariyer?.otoKadro ? 'on' : ''}" data-act="otoKadro" title="Açıkken yardımcı antrenör her maçtan önce ilk 11'i kurar">${S.kariyer?.otoKadro ? '✅' : '⬜'} Her maç asistan kursun</button></span></div>
  <div class="tk-ust">${mm ? dizilisListe(T) : ''}<div class="row tk-z"><span class="dim">Zihniyet</span>${ZIHNIYET.map(([v, a]) => `<button class="sp ${T.zihniyet === v ? 'on' : ''}" data-act="zihniyet" data-v="${v}">${a}</button>`).join('')}</div>
    <div class="row tk-z"><span class="dim">Pres</span>${PRES.map(([v, a]) => `<button class="sp ${T.pres === v ? 'on' : ''}" data-act="pres" data-v="${v}">${a}</button>`).join('')}</div>
    <div class="tk-guc">İlk 11 gücü ${yildizHtml(yildiz(guc, YREF))}</div></div>
  ${mm ? oyunPaneli(S, T) : dizilisPaneli(T)}
  <div class="tk${mm ? ' mm' : ''}">
    <div class="tk-sol">
      <div class="pnl"><div class="cap">Saha <span>${esc(ipucu)}${tutO ? ` <button class="btn kucuk" data-act="oyuncu" data-v="${tutO.id}" data-ceviri="yok">👤 ${TT('Profili', 'Profile')}</button>` : ''}</span></div>
        <div class="tk-saha"><div class="tk-cim"><i class="o1"></i><i class="o2"></i><i class="ceza"></i><i class="ceza ust"></i></div>${T.ilk11.map(chip).join('')}</div>${mm ? hatGucu(D, T, DZ) : ''}</div>
      <div class="pnl"><div class="cap">Yedekler <span>${T.yedek.length} / 9 · maçta 5 değişiklik (uzatmada +1)</span></div><div class="tk-yedek">
        ${Array.from({ length: 9 }, (_, j) => { const o = D.oyuncular[T.yedek[j]]; return `<button class="tk-yd ${sec === 'y' + j ? 'on' : ''}" data-act="slot" data-v="y${j}" type="button">${o ? `${mevkiEt(o.mevki)} <b>${esc(o.soyad)}</b>` : '<span class="faint">boş</span>'}</button>`; }).join('')}
      </div></div>
      <div class="pnl"><div class="cap">Görevler</div><div class="bd tk-gor">${secim('© Kaptan', 'kaptan')}${secim('Penaltı', 'penalti')}${secim('Korner', 'korner')}${secim('Serbest vuruş', 'serbest')}</div></div>
      ${duranTahtasi(S, UI, T, ilk)}
    </div>
    <div class="pnl tk-sag"><div class="cap">Kadro <span>${O.length} oyuncu</span></div><div class="tw"><table class="kadro tk-tab"><thead><tr><th class="c">Görev</th><th>Mevki</th><th>Oyuncu</th>${mm ? '' : '<th class="c gizle-tel">Yaş</th>'}<th>Yetenek</th><th class="c gizle-tel">Uyum</th><th class="c">Kond.</th>${mm ? '<th class="c">Moral</th><th class="c">Form</th>' : ''}</tr></thead><tbody>${sirali.map(sat).join('')}</tbody></table></div></div>
  </div>${mm ? '' : oyunPaneli(S, T)}<div class="oa-g">${oturmaPaneli(S, T)}${planPaneli(S, T)}${degPaneli(S)}</div>${secici}`;
}

/* ---------- Duran top tahtası (G130): korner ve serbest vuruş planı, maçta uygulanır ---------- */
const DT_BOLGE = [['on', 'Ön direk', 38, 7, 'ön direğe'], ['nokta', 'Penaltı noktası', 50, 16, 'penaltı noktasına'], ['arka', 'Arka direk', 63, 8, 'arka direğe'], ['yay', 'Ceza yayı', 50, 31, 'ceza yayına'], ['kisa', 'Kısa', 17, 6, 'kısa']];
const dtX = x => (x - 10) / 80 * 100, dtY = y => y / 48 * 100;   // tahta birimi → % (ceza sahası çevresi: 80 × 48 birim, 1 birim ≈ 0,68 m)
function duranTahtasi(S, UI, T, ilk) {
  const tip = UI.dtTip === 'serbest' ? 'serbest' : 'korner', P = T.duran?.[tip] || {};
  const D = S.D, uyg = D.oyuncular[T[tip]];
  const tercih = tip === 'serbest' ? P.tercih || 'oto' : P.bolge ? 'cizili' : 'oto';
  const bolgeAcik = tip === 'korner' || tercih === 'orta';
  const bolge = tip === 'serbest' ? (tercih === 'kisa' ? 'kisa' : tercih === 'orta' ? P.bolge || null : null) : P.bolge || null;   // otomatik / doğrudan şutta eski ok ve koşu çizilmez
  const h = P.hedef && D.oyuncular[P.hedef];
  const sp = (act, v, on, a, title = '') => `<button class="sp ${on ? 'on' : ''}" data-act="${act}" data-v="${v}" ${title ? `title="${title}"` : ''} type="button">${a}</button>`;
  const sekme = sp('dtTip', 'korner', tip === 'korner', '⛳ Korner') + sp('dtTip', 'serbest', tip === 'serbest', '🎯 Serbest vuruş');
  const tercihSat = tip === 'serbest' ? `<div class="row tk-z"><span class="dim">Vuruş</span>${[['oto', 'Otomatik'], ['sut', 'Doğrudan kaleye'], ['orta', 'Ceza sahasına orta'], ['kisa', 'Kısa pas']].map(([v, a]) => sp('dtTercih', v, tercih === v, a)).join('')}</div>` : '';
  const ux = tip === 'korner' ? 11 : 50, uy = tip === 'korner' ? 1 : 44;                          // tahtada top: korner sol köşe, serbest vuruş yayın 13 m gerisi
  const hedefNok = bolge && (tip === 'serbest' && bolge === 'kisa' ? ['kisa', 'Kısa', 60, 41] : DT_BOLGE.find(b => b[0] === bolge));
  const ok = hedefNok ? `<line x1="${ux}" y1="${uy}" x2="${hedefNok[2]}" y2="${hedefNok[3]}" class="dt-ok${tercih === 'kisa' || bolge === 'kisa' ? ' kisa' : ''}" marker-end="url(#dtUc)"/>` : '';
  const kosu = hedefNok && P.kosu === 'gec' && bolge !== 'kisa' && bolge !== 'yay' && h ? `<path d="M50 31 Q${(50 + hedefNok[2]) / 2 + 7} ${(31 + hedefNok[3]) / 2 + 3} ${hedefNok[2]} ${hedefNok[3] + 2.5}" class="dt-kosu" marker-end="url(#dtUc2)"/>` : '';
  const noktalar = bolgeAcik || tercih === 'kisa' ? DT_BOLGE.filter(b => tip === 'korner' || b[0] !== 'kisa').map(([v, a, x, y]) =>
    `<button class="dt-n ${bolge === v ? 'on' : ''}" style="left:${dtX(x)}%;top:${dtY(y)}%" data-act="dtBolge" data-v="${v}" type="button" ${tip === 'serbest' && tercih !== 'orta' ? 'disabled' : ''}><i></i><span>${a}</span></button>`).join('') : '';
  const tahta = `<div class="dt-saha"><svg viewBox="10 0 80 48" preserveAspectRatio="none" aria-hidden="true">
      <defs><marker id="dtUc" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0L10 5L0 10z" fill="#fff"/></marker><marker id="dtUc2" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0L10 5L0 10z" fill="#f3d35a"/></marker></defs>
      <rect x="20.4" y="0" width="59.2" height="24.3" class="dt-c"/><rect x="36.5" y="0" width="27" height="8.1" class="dt-c"/><circle cx="50" cy="16.2" r=".7" class="dt-k"/><path d="M39.2 24.3 A13.5 13.5 0 0 0 60.8 24.3" class="dt-c"/><rect x="44.6" y="-1" width="10.8" height="2" class="dt-k"/><path d="M10 3 A2 2 0 0 0 12 1" class="dt-c"/>
      <circle cx="${ux}" cy="${uy}" r="2.6" class="dt-top"/>${ok}${kosu}</svg>${noktalar}
      ${hedefNok && h ? `<span class="dt-ad" style="left:${dtX(hedefNok[2])}%;top:${dtY(hedefNok[3]) + (hedefNok[3] > 34 ? -15 : 15)}%">${esc(h.soyad)}</span>` : ''}</div>`;
  const adaylar = ilk.filter(o => o.mevki !== 'KL' && o.id !== T[tip]);
  const hedefSec = `<label class="tk-g"><span>Hedef oyuncu</span><select data-dt="hedef"><option value="">${TT('Otomatik (kafası en iyi)', 'Automatic (best header)')}</option>${adaylar.map(o => `<option value="${o.id}" ${P.hedef === o.id ? 'selected' : ''}>${esc(oyuncuAdi(o))} · ${TT('kafa', 'heading')} ${o.oz?.kaf ?? '—'}</option>`).join('')}</select></label>`;
  const kosuSat = h && bolge && bolge !== 'kisa' && bolge !== 'yay' ? `<div class="row tk-z"><span class="dim">Koşu</span>${sp('dtKosu', 'yerinde', P.kosu !== 'gec', 'Bölgede bekler')}${sp('dtKosu', 'gec', P.kosu === 'gec', 'Geç koşu (yaydan)', 'Hedef oyuncu ceza yayında bekler, vuruştan hemen önce bölgeye koşar')}</div>` : '';
  const ozet = tip === 'korner'
    ? (bolge ? `${uyg ? esc(uyg.soyad) : 'Kullanan'} ${bolge === 'kisa' ? 'kısa oynar' : 'topu ' + DT_BOLGE.find(b => b[0] === bolge)[4] + ' gönderir'}${h ? ` · hedef ${esc(h.soyad)}` : ''}` : 'Otomatik: kullanan kafası en iyi oyuncuya ortalar.')
    : ({ oto: 'Otomatik: kaleye yakınsa şut, uzaksa pas.', sut: `${uyg ? esc(uyg.soyad) : 'Kullanan'} 35 metre içinden doğrudan kaleye vurur.`, orta: `${uyg ? esc(uyg.soyad) : 'Kullanan'} ${(DT_BOLGE.find(b => b[0] === (bolge || 'nokta')) || [])[4]} ortalar, kafası iyi dört oyuncu ceza sahasına girer${h ? ` · hedef ${esc(h.soyad)}` : ''}.`, kisa: `Kısa pas${h ? ` · ${esc(h.soyad)}` : ' yandaki oyuncuya'}; rakip yerleşmeden oyun kurulur.` })[tercih];
  return `<div class="pnl dt"><div class="cap">📐 Duran top tahtası <span>Kullanan: ${uyg ? esc(uyg.soyad) : '—'} · Görevler'den değişir</span></div><div class="bd">
    <div class="row tk-z">${sekme}${T.duran?.[tip] ? sp('dtSifirla', tip, false, '↺\uFE0E Otomatiğe dön') : ''}</div>${tercihSat}
    <div class="dt-gov">${tahta}<div class="dt-yan">${bolgeAcik ? `<p class="dim">Topun gideceği yere dokun.</p>` : ''}${tercih !== 'oto' && tercih !== 'sut' ? hedefSec : ''}${kosuSat}<p class="dt-ozet">${ozet}</p></div></div>
  </div></div>`;
}

/* ---------- Rakip hoca ---------- */
const hocaKv = h => `<div class="kv"><div><span>${TT('Hoca', 'Manager')}</span><b>${esc(h.ad)} (${h.yas})</b></div><div><span>${TT('Oyun anlayışı', 'Style')}</span><b>${esc(HC.anlayisYazi(h))}</b></div><div><span>${TT('Rakip okuması', 'Reading opponents')}</span><b>${esc(okurYazi(h))}</b></div><div><span>${TT('Huyu', 'Temper')}</span><b>${esc(HC.huyYazi(h))}</b></div><div><span>${TT('Aranız', 'Your relationship')}</span><b>${esc(HC.araYazi(h))}</b></div></div>`;
function hocaPanel(S, sm, rakip) {
  const kar = S.kariyer, h = HC.hocaAl(S.D, kar, rakip.id); if (!h) return '';
  const a = HC.aramizdaki(kar.sezon, kar.kulup, rakip.id), c = HC.cevapVerildi(kar, sm), soz = c?.soz || HC.hocaSozu(S.D, kar, sm);
  return `<div class="pnl hoca"><div class="cap">🧑‍💼 ${TT('Rakip hoca', 'Rival manager')} <span>${a.G + a.B + a.M ? TT(`Bu sezon: ${a.G}G ${a.B}B ${a.M}M`, `This season: W${a.G} D${a.B} L${a.M}`) : TT('Bu sezon ilk maç', 'First meeting this season')}</span></div><div class="bd">${hocaKv(h)}
    <blockquote>“${esc(soz)}”</blockquote>${c ? `<p class="hoca-c">${esc(c.metin)}</p>` : `<div class="row">${HC.CEVAP.map(([k, i, t, e]) => `<button class="btn" data-act="hocaCevap" data-v="${esc(sm.id)}:${k}">${i} ${TT(t, e)}</button>`).join('')}</div>`}</div></div>`;
}

/* ---------- Rakip raporu (yardımcı antrenör) ---------- */
const mvEt = m => `<span class="mv g-${MEVKI[m].grup}">${DILK.en ? MEVKI_EN[m] : m}</span>`;   // çeviri dışı panelde mevki kodu burada çevrilir
function raporPaneli(S, sm, benT, rakT, rakip) {
  const D = S.D, kar = S.kariyer, fark = kulupGucu(D, rakip.id, true) - kulupGucu(D, kar.kulup, true), R = RR.rakipRapor(D, kar, RR.karsilikVar(kar, sm.id) ? { ...benT, ...kar.karsilik.once } : benT, rakT, fark, SZ.rakipOrt(D, kar, rakip.id, rakT.ilk11, sm.zaman)); if (!R) return '';
  const o = id => D.oyuncular[id], v = RR.karsilikVar(kar, sm.id), y = b => TT(RR.YAN[b][0], RR.YAN[b][1]);
  const yer = b => b === 1 ? TT('Orta', 'Centre') : TT(`${RR.YAN[b][0][0].toUpperCase()}${RR.YAN[b][0].slice(1)} kanat`, `${RR.YAN[b][1][0].toUpperCase()}${RR.YAN[b][1].slice(1)} flank`);
  const T0 = RR.macTaktigi(kar, benT, null), al = kar.gun && !OT_.oturmaAl(kar, T0).kapali ? [OT_.oturmaPuan(kar, T0).top, OT_.toplamPuan(OT_.rakipOturma(D, rakip.id, rakT, { hocaGun: HC.hocaAl(D, kar, rakip.id)?.gun, gun: kar.gun }), rakT)] : null;
  return `<div class="pnl rkr" data-ceviri="yok"><div class="cap">🔎 ${TT('Rakip raporu', 'Opponent report')} <span>${TT('Yardımcı antrenör', 'Assistant coach')}</span></div><div class="bd">
    ${al ? `<p>🧠 ${TT('Taktik alışkanlığı', 'Tactical familiarity')}: ${TT('biz', 'us')} <b>${al[0]}</b> · ${esc(rakip.kisa || rakip.ad)} <b>${al[1]}</b></p>` : ''}
    ${kar.gun ? okumaSatir(onlemAl(D, kar, rakip.id, benT, fark), benT, fark).map(([i, t]) => `<p class="rkr-ok ${i === '+' ? 'arti' : 'eksi'}">👁\uFE0F ${esc(t)}</p>`).join('') : ''}
    <div class="rkr-g"><div><h4>${TT('Zayıf ve güçlü yanı', 'Weak and strong side')}</h4>${R.zayif ? `<p class="arti">▲ ${TT('Savunmasının zayıf yeri', 'Weakest in defence')}: <b>${yer(R.zayif.b)}</b></p>` : ''}${R.guclu ? `<p class="eksi">▼ ${TT('En çok buradan zorlar', 'Most dangerous from')}: <b>${yer(R.guclu.b)}</b></p>` : ''}${R.not.map(([i, t]) => `<p class="${i === '+' ? 'arti' : 'eksi'}">${i === '+' ? '▲' : '▼'} ${esc(t)}</p>`).join('')}<p class="dim kucuk-yazi">${TT('Yönler rakibin kendi hücum yönüne göredir.', 'Sides are from their own point of view.')}</p></div>
    <div><h4>${TT('Tehlikeli oyuncular', 'Danger men')}</h4>${R.tehlike.map(x => `<button class="rkr-o" data-act="oyuncu" data-v="${x.id}">${mvEt(x.yer)} <b>${esc(oyuncuAdi(o(x.id)))}</b><small>${esc(x.neden.join(' · '))}</small></button>`).join('') || `<p class="dim">${TT('Öne çıkan bir oyuncu görünmüyor.', 'Nobody stands out.')}</p>`}</div>
    <div><h4>${TT('Önerilen karşılık', 'Suggested response')}</h4>${R.oneri.neden.length ? `<ul>${R.oneri.neden.map(x => `<li>${esc(x)}</li>`).join('')}</ul>${v ? `<p class="arti">✔ ${TT('Uygulandı. Maçtan sonra kendi talimatların geri gelir.', 'Applied. Your own orders return after the match.')}</p><button class="btn" data-act="karsilikGeri">↩︎ ${TT('Geri al', 'Undo')}</button>` : `<button class="btn pri" data-act="karsilik" data-v="${esc(sm.id)}">✔ ${TT('Bu maç için uygula', 'Apply for this match')}</button>`}` : `<p class="dim">${TT('Denk bir rakip: kendi oyunumuzu oynayalım.', 'An even opponent: let us play our own game.')}</p>`}</div></div></div></div>`;
}

/* ---------- Maç önü (Devam ile gelinir) ---------- */
export function macOnu(S, UI, sm, benT, rakT, macGunu = true) {
  const D = S.D, sz = S.kariyer.sezon, ben = S.kariyer.kulup, t = SZ.tablo(sz);
  const ev = D.kulupler[sm.ev], dep = D.kulupler[sm.dep];
  const T = id => id === ben ? benT : rakT;
  const satir = id => t.find(r => r.id === id) || {};
  const fm = f => `<span class="form">${(f || '').split('').map(x => `<i class="fm ${x}">${x}</i>`).join('') || '<span class="faint">—</span>'}</span>`;
  const guc = tk => Math.round(tk.ilk11.reduce((s, id, i) => s + (id ? etkinlik(D.oyuncular[id], DIZILIS[tk.dizilis][i][0]) : 0), 0) / 11);
  const liste = (k) => { const tk = T(k.id); return `<div class="pnl"><div class="cap">${tchip(k, true)} <span>${tk.dizilis}${k.id === ben ? ' · senin kadron' : ''}</span></div><div class="tw"><table class="kadro mo-tab"><tbody>
    ${tk.ilk11.map((id, i) => { const o = D.oyuncular[id]; return o ? `<tr class="click" data-act="oyuncu" data-v="${o.id}"><td><span class="mv g-${MEVKI[DIZILIS[tk.dizilis][i][0]].grup}">${DIZILIS[tk.dizilis][i][0]}</span></td><td class="ad"><b>${esc(oyuncuAdi(o))}</b>${tk.kaptan === id ? ' ©' : ''}</td><td>${yildizHtml(yildiz(o.ca, YREF))}</td><td class="c dim">${o.kondisyon ?? 100}%</td></tr>` : ''; }).join('')}
    </tbody></table></div></div>`; };
  const bilgi = (k) => { const r = satir(k.id); return `<div class="mo-b"><span>${r.sira ?? '-'}. sıra · ${r.p ?? 0} puan</span>${fm(r.form)}<span>İlk 11 ${yildizHtml(yildiz(guc(T(k.id)), YREF))}</span></div>`; };
  const rakip = sm.ev === ben ? dep : ev;
  return `<div class="ph"><h2>⚽ Maç önü · <g>${sm.kupa ? esc(asamaAdi(sm)) : sm.hafta + '. hafta'}</g></h2><span class="r">${sm.kupa ? yarisma(sm) + ' ' + esc(kupaBilgi(sm.kupa).ad) : esc(D.ligler[sz.lig].ad)}</span></div>
  ${sm.kupa && sm.ayak === 2 ? (() => { const ilk = sz.maclar.find(x => x.kupa === sm.kupa && x.esle === sm.esle && x.ayak === 1); return ilk?.s ? `<div class="bildirim">İlk maç: ${esc(D.kulupler[ilk.ev].kisa)} ${ilk.s[0]}-${ilk.s[1]} ${esc(D.kulupler[ilk.dep].kisa)}. Toplam skorda eşitlik olursa uzatma ve penaltılar.</div>` : ''; })() : sm.kupa && sm.tek ? '<div class="bildirim">Tek maç eleme: beraberlikte uzatma ve penaltılar.</div>' : ''}
  <div class="pnl macpnl"><div class="bd"><div class="fixcard mo-kart"><div class="side">${rozet(ev, true)}${tchip(ev)}${bilgi(ev)}</div><div class="vs">VS<small>${tarihSaat(sm.zaman)}</small><small>${esc(ev.stad?.ad || '')}</small><small class="mo-hava" title="${TT('Hava tahmini', 'Forecast')}">${esc(havaTahmin(macHavasi(D, sm, ev.id, dep.id), DILK.en))}</small></div><div class="side">${rozet(dep, true)}${tchip(dep)}${bilgi(dep)}</div></div>
    ${(() => { const L = D.kulupler[ben].oyuncular.map(id => D.oyuncular[id]).filter(o => o.sakat); return L.length ? `<p class="merkez mo-sakat">🩹 Oynayamayacaklar: ${L.map(o => `<b>${esc(o.soyad)}</b> <span class="dim">(${esc(o.sakat.tur)}, ${donusYazi(o.sakat)})</span>`).join(', ')}</p>` : ''; })()}
    <p class="merkez mo-son">Son kontrol: ilk 11'ini, yedeklerini ve görevleri aşağıdan gözden geçir. İstersen asistanın kadrosuyla çık.</p>
    ${macGunu ? '' : `<div class="bildirim">Maç günü ${esc(tarihSaat(sm.zaman))}. Kadronu ve taktiğini şimdiden hazırlayabilirsin; maç günü <b>Devam</b> seni buraya getirir.</div>`}
    <div class="row merkez" ${macGunu ? '' : 'hidden'}><button class="btn pri" data-act="mac" data-v="izle:@${sm.id}">👁 Maça çık · izle</button><button class="btn" data-act="mac" data-v="hizli:@${sm.id}">⏩ Hızlı sonuç</button></div>${macGunu ? hizliNot(S.kariyer) : ''}</div></div>
  ${raporPaneli(S, sm, benT, rakT, rakip)}
  ${hocaPanel(S, sm, rakip)}
  <div class="mo-taktik">${taktik(S, UI, benT)}</div>
  <div class="grid2">${liste(rakip)}<div class="pnl"><div class="cap">Rakip analizi</div><div class="bd"><div class="kv"><div><span>Diziliş</span><b>${rakT.dizilis}</b></div>${oyunYazi(rakT.oyun) ? `<div><span>${TT('Oyun tarzı', 'Style')}</span><b>${oyunYazi(rakT.oyun)}</b></div>` : ''}<div><span>İlk 11 gücü</span><b>${yildizHtml(yildiz(guc(rakT), YREF))}</b></div><div><span>Form</span><b>${fm(satir(rakip.id).form)}</b></div><div><span>Sıra</span><b>${satir(rakip.id).sira ?? '-'}.</b></div></div></div></div>${ozelPaneli(D, benT, rakT)}</div>
  <div class="row merkez mo-alt" ${macGunu ? '' : 'hidden'}><button class="btn pri" data-act="mac" data-v="izle:@${sm.id}">👁 Maça çık · izle</button><button class="btn" data-act="mac" data-v="hizli:@${sm.id}">⏩ Hızlı sonuç</button></div>${macGunu ? hizliNot(S.kariyer) : ''}`;
}

/* ---------- Sezon sonu ---------- */
export function sezonSonuEkran(S, oz) {
  const D = S.D, K = id => D.kulupler[id], b = oz.benim;
  const kulupAd = id => K(id) ? tchip(K(id)) : '';
  const ligKart = ([lk, l]) => `<div class="pnl"><div class="cap">${esc(D.ligler[lk].ad)} <span>${oz.sezon}</span></div><div class="bd ss-lig">
      <div><span class="dim">🏆 Şampiyon</span> ${kulupAd(l.sampiyon)}</div>
      ${l.golKrali ? `<div><span class="dim">⚽ Gol kralı</span> <b class="click" data-act="oyuncu" data-v="${l.golKrali.id}">${esc(l.golKrali.ad)}</b> <span class="dim">${l.golKrali.n} gol</span></div>` : ''}
      ${l.asistKrali ? `<div><span class="dim">🎯 Asist kralı</span> <b class="click" data-act="oyuncu" data-v="${l.asistKrali.id}">${esc(l.asistKrali.ad)}</b> <span class="dim">${l.asistKrali.n} asist</span></div>` : ''}
      <div><span class="dim">⬇️ Düşen</span> ${l.dusen.map(kulupAd).join(' ')}</div>
      <div><span class="dim">⬆️ Çıkan</span> ${l.cikan.map(kulupAd).join(' ')}</div></div></div>`;
  const teklif = id => { const k = K(id), borc = (D.taksitler || []).filter(t => t.alici === id && t.sezon > D.sezon + 1).reduce((s, t) => s + t.tutar, 0); return `<button class="btn teklif sezon-dugme" data-act="sezonBitir" data-v="${id}">${rozet(k)}<span><b>${esc(k.ad)}</b><small>${esc(D.ligler[k.lig].ad)} · itibar ${k.itibar}</small>${borc ? `<small data-ceviri="yok">💳 ${TT(`Sonraki yazlara kalan taksit: ${para(borc)}`, `Instalments left for later summers: ${para(borc)}`)}</small>` : ''}</span></button>`; };
  return `<div class="ph"><h2>🏁 Sezon sonu · <g>${oz.sezon}</g></h2><span class="r">Menajer itibarı ${oz.itibar}</span></div>
  <div class="pnl span2 ss-ozet ${oz.kovuldu || oz.uyari ? 'kotu' : b.sira === 1 ? 'iyi' : ''}"><div class="bd">
    ${oz.milliYalniz && S.kariyer.milli ? `<div class="ss-buyuk"><span class="bayrak" style="font-size:calc(54px*var(--yazi-b))">${MT.ulkeBayrak(S.kariyer.milli.uy)}</span><div><div class="ss-sira" style="font-size:calc(26px*var(--yazi-b))">${esc(MT.ulkeAd(S.kariyer.milli.uy))}</div><div class="dim">federasyon güveni ${S.kariyer.milli.guven} · ${S.kariyer.milli.maclar.filter(x => x.s).length} maç${S.kariyer.milli.gecmis.length ? ' · ' + esc(S.kariyer.milli.gecmis.at(-1).ad + ': ' + S.kariyer.milli.gecmis.at(-1).sonuc) : ''}</div></div></div>` : `<div class="ss-buyuk">${rozet(K(b.kulup), true)}<div><div class="ss-sira">${b.sira}.</div><div class="dim">${esc(D.ligler[b.lig].ad)} · ${b.puan} puan · beklenti ${b.beklenti}.</div></div></div>`}
    <p class="ss-karar">${esc(oz.karar)}</p>
    ${oz.teklifler.length ? `<div class="dim" style="margin:6px 0">${oz.kovuldu ? 'Seni isteyen kulüpler:' : 'Gelen iş teklifleri:'}</div><div class="ss-teklif">${oz.teklifler.map(teklif).join('')}</div>` : ''}
    <div class="row merkez">${oz.milliYalniz ? `<button class="btn pri buyuk sezon-dugme" data-act="sezonBitir" data-v="-">🌍 Kulüpsüz, milli takımla devam et</button>` : oz.kovuldu ? '' : `<button class="btn pri buyuk sezon-dugme" data-act="sezonBitir" data-v="">✔ ${esc(K(b.kulup).ad)} ile yeni sezona başla</button>`}<button class="btn buyuk" data-act="paylas" data-v="${encodeURIComponent(DILK.en ? `${K(b.kulup).ad} finished ${b.sira}. in the ${D.ligler[b.lig].ad} (${oz.sezon}) under my management in Champion Battle Manager!` : `Champion Battle Manager'da ${K(b.kulup).ad} ile ${D.ligler[b.lig].ad}'ni ${oz.sezon} sezonunda ${b.sira}. bitirdim!`)}">📣 Paylaş</button></div>
    <p class="dim merkez kucuk-yazi">Yeni sezonda oyuncular bir yaş büyür, gençler gelişir, yaşlılar emekli olur, altyapıdan gençler çıkar ve sportif direktörler yaz transfer dönemine girer.</p>
  </div></div>
  ${oz.kupalar ? `<div class="pnl"><div class="cap">🏅 Kupa şampiyonları</div><div class="bd ss-lig">${Object.entries(oz.kupalar).filter(([, id]) => id).map(([k, id]) => `<div>${yarisma({ kupa: k })} <span class="dim">${esc(kupaBilgi(k).ad)}</span> ${kulupAd(id)}${id === b.kulup ? ' 🏆' : ''}</div>`).join('')}</div></div>` : ''}
  <div class="grid g3">${Object.entries(oz.ligler).map(ligKart).join('')}</div>`;
}

/* ---------- Sportif Direktör ---------- */
const trSatir = (D, x) => {
  const o = D.oyuncular[x.pid];
  const ad = o ? `<b class="click" data-act="oyuncu" data-v="${o.id}">${esc(oyuncuAdi(o))}</b>` : `<b>${esc(x.ad)}</b>`;
  const ikon = { gelen: '🟢 Geldi', giden: '🔴 Ayrıldı', yeniledi: '✍️ Sözleşme uzadı', olmadi: '⚪ Olmadı', kaldi: '🟡 Kaldı', kiralik: '🔁 Kiralık gitti', dondu: '↩️ Kiralıktan döndü' }[x.tur] || x.tur;
  return `<tr><td>${ikon}</td><td>${x.mevki ? mevkiEt(x.mevki) : ''} ${ad} ${x.gercek ? '<span class="gd-rozet" title="Gerçek dünyadaki transferden">🌍</span>' : ''}</td><td class="r">${x.ucret ? para(x.ucret) : ''}</td><td class="dim gizle-tel">${esc(x.neden || x.ihtiyac || '')}</td></tr>`;
};
function ekipPaneli(S) {
  const D = S.D, kar = S.kariyer, K = D.kulupler[kar.kulup], P = personelHazirla(D, K);
  let G = null; try { G = ekipGostergeleri(S); } catch (e) { /* sezon yok */ }
  const sat = rol => { const x = P[rol], R = ROLLER[rol]; return `<tr><td>${R.ikon} ${R.ad}</td><td><b>${esc(x.ad)}</b> <span class="dim gizle-tel">${x.yas} yaş · ${x.bas}'den beri</span></td><td class="c"><b class="rt ${ozRenk(x.puan)}">${x.puan}</b></td><td class="r gizle-tel">${haftalik(x.maas)}</td></tr>`; };
  const H = (kar.ekipGecmis || []).slice(-4).reverse();
  return `<div class="pnl"><div class="cap">👥 Teknik ekip <span>kararları başkan, yönetim ve SD verir</span></div>
    <div class="tw"><table><tbody>${Object.keys(ROLLER).map(sat).join('')}</tbody></table></div><div class="bd">
    ${G && G.mac ? `<div class="kv tv-kv"><div><span>Sakatlıkta kaybedilen</span><b>${Math.round(G.sakatGun)} oyuncu-günü</b></div><div><span>76'+ yenilen gol</span><b>${G.gec} / ${G.yenilen}</b></div><div><span>Kadro kondisyonu</span><b>%${Math.round(G.kond)}</b></div><div><span>Kulübün normali</span><b>~${beklenenPuan(K)}/20</b></div></div>` : ''}
    <p class="dim kucuk-yazi">Yardımcı antrenör maç günü kadroyu ve oyun içi müdahaleleri, antrenörler oyuncu gelişimini, kondisyoner toparlanmayı ve sakatlık riskini, fizyoterapist sakatlık sürelerini, baş scout raporların isabetini, sportif direktör pazarlıkları belirler. Yönetim ve sportif direktör (SD'yi başkan ve yönetim) hedeflere, bütçeye, sezon içi gidişata ve kulübün gerçek dünyadaki durumuna bakarak ekibi değiştirir.</p>
    ${H.length ? `<small class="dim">Son kararlar</small>${H.map(k => `<div class="mini">${ROLLER[k.rol].ikon} <b>${esc(k.yeni.ad)}</b> (${k.yeni.puan}) geldi, ${esc(k.eski.ad)} (${k.eski.puan}) gitti <span class="dim">· ${esc(k.gerekce)}</span></div>`).join('')}` : ''}
  </div></div>`;
}
export function sdEkran(S, UI) {
  const D = S.D, kar = S.kariyer, K = D.kulupler[kar.kulup], sz = kar.sezon;
  if (sz?.tur === 'challenge') return `<div class="ph"><h2>🧑‍💼 Sportif Direktör</h2></div><div class="pnl"><div class="bd"><p>Challenge Modu'nda transfer yapılmaz: kadron gerçek dünyayı izler. Gerçekte kulübe gelen oyuncu türetilmiş adıyla kadrona katılır, giden ayrılır.</p><button class="btn" data-act="nav" data-v="transferler">🔁 Gerçek dünyadan yansıyan transferler</button></div></div>`;
  const yon = kar.sd || YONERGE_VARSAYILAN;
  const ih = ihtiyaclar(D, K, yon, kar.taktik?.dizilis || kulupDizilisi(D, K));
  const maas = K.oyuncular.reduce((s, id) => s + D.oyuncular[id].sozlesme.maas, 0);
  const bek = kar.bekleyen || [];
  const bekSatir = (b, i) => {
    const o = D.oyuncular[b.pid]; if (!o) return '';
    const kar_ = b.tur === 'satis' ? (b.alici ? D.kulupler[b.alici] : null) : (b.satan ? D.kulupler[b.satan] : null);
    const nereden = b.tur === 'satis' ? (kar_ ? `→ ${tchip(kar_)}` : '→ yurt dışı') : (kar_ ? `${tchip(kar_)} →` : o.durum === 'serbest' ? 'serbest oyuncu →' : 'yurt dışı →');
    return `<div class="bek"><div>${b.gercek ? '<span class="gd-rozet">🌍 gerçek dünyada oldu</span> ' : ''}<b>${b.tur === 'satis' ? 'Satış' : 'Alış'}:</b> ${mevkiEt(o.mevki)} <b class="click" data-act="oyuncu" data-v="${o.id}">${esc(oyuncuAdi(o))}</b> <span class="dim">${o.yas} yaş</span> ${yildizHtml(yildiz(o.ca, YREF))}</div>
      <div class="dim">${nereden} · bonservis <b>${para(b.ucret)}</b>${b.maas ? ` · maaş ${haftalik(b.maas)}` : ''}</div>
      <div class="row"><button class="btn pri kucuk" data-act="onay" data-v="evet:${i}">✔ Onayla</button><button class="btn kucuk" data-act="onay" data-v="hayir:${i}">✕ Reddet</button></div></div>`;
  };
  const pencere = !sz ? '' : !sz.kis ? `Kış transfer dönemi: ${sz.yil + 1} Ocak başı` : `Yaz transfer dönemi: ${sz.yil + 1} sezon sonunda`;
  const rapor = kar.sdRapor;
  return `<div class="ph"><h2>🧑‍💼 Sportif Direktör · <g>${esc(K.ad)}</g></h2><span class="r">${esc(pencere)}</span></div>${UI.bildirim ? `<div class="bildirim">${esc(UI.bildirim)}</div>` : ''}
  <div class="grid g3">
    <div class="pnl"><div class="cap">Yönergelerin <span>kararı o verir</span></div><div class="bd">
      <div class="sd-y"><span class="dim">Öncelik</span><div class="row">${ONCELIK.map(([v, a]) => `<button class="sp ${yon.oncelik === v ? 'on' : ''}" data-act="sdYon" data-v="oncelik:${v}">${a}</button>`).join('')}</div></div>
      <div class="sd-y"><span class="dim">Politika</span><div class="row">${POLITIKA.map(([v, a]) => `<button class="sp ${yon.politika === v ? 'on' : ''}" data-act="sdYon" data-v="politika:${v}">${a}</button>`).join('')}</div></div>
      <div class="sd-y"><span class="dim">Sözleşmeler</span><div class="row">${[['sd', 'Sportif direktör yeniler'], ['menajer', 'Ben yönetirim']].map(([v, a]) => `<button class="sp ${(yon.sozlesme || 'sd') === v ? 'on' : ''}" data-act="sdYon" data-v="sozlesme:${v}">${a}</button>`).join('')}</div></div>
      <p class="dim kucuk-yazi">Sen teknik direktörsün: saha, kadro ve taktik senin. Transferleri, sözleşmeleri ve bütçeyi kulüp adına sportif direktör ve yönetim yönetir. Yönergelerin ve oyuncu tavsiyelerin onun için birer öneridir. Gerçek dünyada kulübün bir oyuncu aldıysa, sattıysa, kiraya verdiyse ya da biriyle yollarını ayırdıysa bu SD'nin gündemine girer (🌍): mantıklıysa oyunda da aynısını ilk iş olarak dener; oyundaki koşullar farklıysa olmayabilir, olmazsa sonraki dönem yine dener.</p>
    </div></div>
    <div class="pnl"><div class="cap">Bütçe ve ekip</div><div class="bd"><div class="kv">
      <div><span>Transfer bütçesi</span><b>${para(K.butce)}</b></div><div><span>Maaş bütçesi</span><b>${haftalik(K.maasButcesi)}</b></div><div><span>Ödenen maaş</span><b>${haftalik(maas)}</b></div>
      <div><span>Scout ağı</span><b class="rt ${ozRenk(K.ekip?.scout ?? 8)}">${K.ekip?.scout ?? '-'}</b></div><div><span>Antrenörler</span><b class="rt ${ozRenk(K.ekip?.antrenor ?? 8)}">${K.ekip?.antrenor ?? '-'}</b></div><div><span>Sportif direktör</span><b class="rt ${ozRenk(K.ekip?.sd ?? 8)}">${K.ekip?.sd ?? '-'}</b></div></div>
      ${(() => { const kd = kuralDurumu(D, K); return kd ? `<div class="kural-d ${kd.alt ? (kd.sayi < kd.sinir ? 'kotu' : '') : kd.sayi > kd.sinir ? 'kotu' : ''}" title="${esc(kd.k.aciklama)}"><b>${esc(kd.k.ad)}:</b> ${kd.sayi} / ${kd.alt ? 'en az ' : ''}${kd.sinir}${kd.genc != null ? ` · 2003+ doğumlu ${kd.genc}` : ''}${kd.disarida ? ` · ${kd.disarida} oyuncu kadro dışı` : ''}<div class="dim kucuk-yazi">${esc(kd.k.aciklama)}</div></div>` : ''; })()}
      <div class="meter"><span>Maaş kullanımı</span><span class="trk"><i style="width:${Math.min(100, maas / K.maasButcesi * 100)}%;background:var(--orange)"></i></span><b>%${Math.round(maas / K.maasButcesi * 100)}</b></div></div></div>
    <div class="pnl"><div class="cap">İhtiyaç analizi <span>${esc(kar.taktik?.dizilis || kulupDizilisi(D, K))}</span></div>${ih.length ? `<div class="tw"><table><tbody>${ih.slice(0, 6).map(x => `<tr><td>${mevkiEt(x.m)}</td><td>${x.tip === 'derinlik' ? 'Yedek' : 'İlk 11'}</td><td class="dim">${esc(x.neden.join(', '))}</td></tr>`).join('')}</tbody></table></div>` : '<div class="bd dim">Kadro dengeli, acil ihtiyaç yok.</div>'}</div>
  </div>
  ${ekipPaneli(S)}
  ${tavsiyeListesi(S, UI)}
  ${(() => { const L = acikTeklifler(kar); return L.length ? `<div class="pnl sd-bek"><div class="cap">📩 ${TT('Gelen teklifler', 'Incoming bids')} <span>${L.length}</span></div><div class="bd">${L.map(t => { const o = D.oyuncular[t.pid]; return o ? `<div class="bek"><div>${mevkiEt(o.mevki)} <b class="click" data-act="oyuncu" data-v="${o.id}">${esc(oyuncuAdi(o))}</b> → ${tchip(D.kulupler[t.kulup])}<div class="dim">${TT('teklif', 'bid')} <b>${para(t.ucret)}</b> · ${TT('değer', 'value')} ${para(t.deger)}${t.donemDisi ? ` · ${TT('dönem açılınca', 'when the window opens')}` : ''} · ${TT('son gün', 'deadline')} ${t.son.slice(5).split('-').reverse().join('.')}</div></div>
      <div class="row"><button class="btn pri kucuk" data-act="teklif" data-v="${t.id}:kabul">✅ ${TT('Kabul', 'Accept')}</button><button class="btn kucuk" data-act="teklif" data-v="${t.id}:pazarlik">💬 ${TT('Pazarlık', 'Negotiate')}</button><button class="btn kucuk" data-act="teklif" data-v="${t.id}:red">❌ ${TT('Reddet', 'Reject')}</button></div></div>` : ''; }).join('')}</div></div>` : ''; })()}
  ${bek.length ? `<div class="pnl sd-bek"><div class="cap">⏳ Onayını bekleyen transferler <span>${bek.length}</span></div><div class="bd">${bek.map(bekSatir).join('')}</div></div>` : ''}
  <div class="pnl"><div class="cap">📋 Son dönem raporu <span>${rapor ? (rapor.pencere === 'kis' ? `Ocak ${rapor.yil + 1} kış dönemi` : `${rapor.yil} yaz dönemi`) : 'henüz transfer dönemi olmadı'}</span></div>${rapor?.liste?.length ? `<div class="tw"><table><tbody>${rapor.liste.map(x => trSatir(D, x)).join('')}</tbody></table></div>` : '<div class="bd dim">Bu dönemde kadronda değişiklik olmadı.</div>'}
    ${rapor?.genc?.length ? `<div class="bd"><small class="dim">Altyapıdan yükselenler</small> ${rapor.genc.map(id => D.oyuncular[id]).filter(Boolean).map(o => `<span class="click" data-act="oyuncu" data-v="${o.id}">${mevkiEt(o.mevki)} <b>${esc(o.soyad)}</b> ${yildizHtml(yildiz(o.pa, YREF), 'var(--green)')}</span>`).join(' · ')}</div>` : ''}</div>`;
}

/* ---------- Transferler ve haberler ---------- */
const trSekme = (UI, S) => UI.trSekme || (S.kariyer?.sezon?.tur === 'challenge' ? 'kulubum' : 'bul');
export const trPills = (UI, S) => [['bul', TT('🔍 Oyuncu bul', '🔍 Find players')], ['takip', TT('⭐ Takip listem', '⭐ My shortlist')], ['kulubum', 'Kulübüm'], ['lig', 'Lig'], ['tum', 'Tüm dünya'], ['gercek', '🌍 Gerçekten yansıyan']].map(([k, a]) => `<button class="sp ${trSekme(UI, S) === k ? 'on' : ''}" data-act="trSekme" data-v="${k}">${a}</button>`).join('');
export function transferler(S, UI) {
  const sek = trSekme(UI, S);
  if (sek === 'bul') return PZ.oyuncuBul(S, UI);
  if (sek === 'takip') return PZ.takipListem(S, UI);
  const D = S.D, kar = S.kariyer, ben = kar.kulup, lig = D.kulupler[ben].lig;
  const yer = id => id === 'yurtdisi' ? '<span class="dim">🌐 Yurt dışı</span>' : id === 'serbest' ? '<span class="dim">Serbest</span>' : D.kulupler[id] ? `<span class="gizle-tel">${tchip(D.kulupler[id])}</span><span class="tel">${tchip(D.kulupler[id], true)}</span>` : '';
  const challenge = kar.sezon?.tur === 'challenge';
  let H = (D.haberler || []).filter(h => h.tur === 'transfer' || h.tur === 'serbest');
  if (challenge) {
    const bas = String(S.kariyer.kaynak || '').slice(0, 10);
    H = TV.olaylar(D, bas).reverse().map(t => { const o = D.oyuncular[D.anahtar?.[t.k]]; return { tur: 'transfer', g: true, t: t.t, o: o ? { id: o.id, ad: o.ad, soyad: o.soyad, mevki: o.mevki, uyruk: o.uyruk, yas: o.yas } : { ad: t.o?.ad, soyad: t.o?.soyad, mevki: null }, from: t.eski || 'yurtdisi', to: t.yeni || 'yurtdisi', ucret: 0 }; });
  }
  const benimMi = h => h.from === ben || h.to === ben;
  const ligMi = h => [h.from, h.to].some(id => D.kulupler[id]?.lig === lig);
  H = H.filter(h => sek === 'kulubum' ? benimMi(h) : sek === 'lig' ? ligMi(h) : sek === 'gercek' ? h.g : true).slice(0, 200);
  const satir = h => `<tr><td class="dim c gizle-tel">${h.t ? esc(h.t.slice(5)) : `${h.s}${h.d === 'kis' ? ' kış' : h.d === 'yaz' ? ' yaz' : ''}`}</td><td>${h.o.mevki ? mevkiEt(h.o.mevki) : ''} ${h.o.id && D.oyuncular[h.o.id] ? `<b class="click" data-act="oyuncu" data-v="${h.o.id}">${esc(`${h.o.ad} ${h.o.soyad}`.trim())}</b>` : `<b>${esc(`${h.o.ad || ''} ${h.o.soyad || ''}`.trim())}</b>`} ${h.g ? '<span class="gd-rozet" title="Gerçek dünyadaki transferden">🌍</span>' : ''}</td>
    <td>${yer(h.from)}</td><td>${h.tur === 'serbest' ? '<span class="dim">serbest kaldı</span>' : yer(h.to)}</td><td class="r">${h.tur === 'serbest' ? '' : h.ucret ? para(h.ucret) : '<span class="dim">bedelsiz</span>'}</td></tr>`;
  return `<div class="row"><button class="sp" data-act="nav" data-v="arsiv">📚 Transfer arşivi: sezonlar, en pahalılar, harcamalar</button></div><div class="ph"><h2>🔁 Transferler · <g>${challenge ? 'gerçek dünyadan' : sek === 'kulubum' ? esc(D.kulupler[ben].ad) : sek === 'lig' ? esc(D.ligler[lig].ad) : sek === 'gercek' ? 'gerçekten yansıyan' : 'tüm dünya'}</g></h2><span class="r">${challenge ? 'Challenge: kadrolar gerçek transferleri birebir izler' : '🌍 = gerçek dünyadaki bir transferden esinlendi'}</span></div>
   <div class="pnl"><div class="tw"><table class="lt"><thead><tr><th class="c gizle-tel">Dönem</th><th>Oyuncu</th><th>Nereden</th><th>Nereye</th><th class="r">Bedel</th></tr></thead><tbody>${H.map(satir).join('') || '<tr><td colspan="5" class="dim">Henüz transfer yok. Transfer dönemleri: kış (ocak başı) ve yaz (sezon arası).</td></tr>'}</tbody></table></div></div>`;
}

/* ---------- Tarihçe ---------- */
/* menajer kariyerinin toplamı: sezon, maç, galibiyet yüzdesi, kupalar, ödüller */
function kariyerOzet(G, kar) {
  const k = G.reduce((t, g) => g.karne ? { g: t.g + g.karne.g, b: t.b + g.karne.b, m: t.m + g.karne.m } : t, { g: 0, b: 0, m: 0 }), n = k.g + k.b + k.m;
  const kulupler = new Set(G.map(g => g.kid)).size, kupa = kar.kupalar?.length || 0, odul = (kar.oduller || []).filter(x => x.tur === 'menajer').length;
  return `<div class="bd"><div class="kv"><div><span>Sezon</span><b>${G.length}</b></div><div><span>Kulüp</span><b>${kulupler}</b></div>${n ? `<div><span>Maç (G-B-M)</span><b>${n} <span class="dim">${k.g}-${k.b}-${k.m}</span></b></div><div><span>Galibiyet yüzdesi</span><b>%${Math.round(k.g / n * 100)}</b></div>` : ''}<div><span>Şampiyonluk / kupa</span><b>${kupa}</b></div><div><span>Yılın menajeri</span><b>${odul}</b></div></div></div>`;
}
/* sezon ödülleri: menajerin ligi (yoksa birinci lig), son sezonlar + son sezonun 11'i */
function odulPaneli(D, T, kar) {
  const lk = kar ? D.kulupler[kar.kulup]?.lig || LIG_SIRASI[0] : LIG_SIRASI[0];
  const S = T.filter(t => t.ligler?.[lk]?.odul).slice(0, 12); if (!S.length) return '';
  const o = x => x ? `<b>${esc(x.ad)}</b> <span class="dim">${esc(x.kulup)}</span>` : '—';
  const son = S[0].ligler[lk].odul;
  return `<div class="pnl"><div class="cap">🏅 Sezon ödülleri <span>${esc(D.ligler[lk]?.ad || '')}</span></div><div class="tw"><table class="lt"><thead><tr><th>Sezon</th><th>Yılın oyuncusu</th><th>En iyi genç</th><th>Yılın menajeri</th><th class="gizle-tel">Gol kralı</th></tr></thead><tbody>
    ${S.map(t => { const x = t.ligler[lk].odul, gk = t.ligler[lk].golKrali; return `<tr><td>${t.sezon}</td><td>${o(x.oyuncu)}</td><td>${o(x.genc)}</td><td>${x.menajer?.ben ? `<b>👔 ${esc(x.menajer.ad || 'Sen')}</b>` : ''} <span class="dim">${esc(x.menajer?.kulup || '')}</span></td><td class="gizle-tel">${gk ? `${esc(gk.ad)} <span class="dim">${gk.n}</span>` : ''}</td></tr>`; }).join('')}</tbody></table></div>
    ${son.onbir?.length ? `<div class="bd"><small class="dim">Sezonun 11'i · ${S[0].sezon}</small><div class="od-11">${son.onbir.map(x => `<span>${mevkiEt(x.mevki)} ${esc(x.ad)} <i class="dim">${esc(x.kulup)}</i></span>`).join('')}</div></div>` : ''}</div>`;
}

export function tarihce(S) {
  const D = S.D, kar = S.kariyer, T = D.tarihce || [];
  const benim = kar?.gecmis || [];
  return `<div class="ph"><h2>📜 Tarihçe</h2><span class="r">${T.length} sezon · <button class="sp kucuk" data-act="nav" data-v="arsiv">📚 Arşiv: tablolar, transferler, karşılaştırma</button></span></div>
  ${benim.length ? `<div class="pnl"><div class="cap">👔 Menajerlik kariyerin <span>itibar ${kar.itibar ?? '-'} · ${kar.kupalar?.length || 0} şampiyonluk</span></div><div class="tw"><table><tbody>${benim.map(g => `<tr><td>${g.yil}-${String(g.yil + 1).slice(2)}</td><td><b>${esc(g.kulup)}</b></td><td>${esc(D.ligler[g.lig]?.ad || '')}</td><td class="c"><b>${g.sira}.</b> / ${g.n}</td><td class="c">${g.puan} p</td><td>${g.ayrilis === 'istifa' ? `🚪 istifa (${g.mac || 0}. maçta)` : g.ayrilis === 'kovuldu' ? `❌ sezon ortasında görevden alındı (${g.mac || 0}. maç)` : g.ayrilis === 'ayrildi' ? `↪ başka kulübe geçti (${g.mac || 0}. maç)` : g.ayrilis === 'emekli' ? '🏖️ emekliye ayrıldı' : g.sira === 1 ? '🏆' : g.kovuldu ? '❌ görevden alındı' : ''}${g.menajerOdul ? ' <span title="Yılın menajeri">👔🏅</span>' : ''}</td><td class="c dim gizle-tel">${g.karne ? `${g.karne.g}G ${g.karne.b}B ${g.karne.m}M` : ''}</td></tr>`).join('')}</tbody></table></div>${kariyerOzet(benim, kar)}</div>` : ''}
  ${odulPaneli(D, T, kar)}
  <div class="pnl"><div class="cap">🏆 Şampiyonlar</div><div class="tw"><table class="lt"><thead><tr><th>Sezon</th>${LIG_SIRASI.map(l => `<th>${esc(D.ligler[l].ad)}</th>`).join('')}</tr></thead><tbody>
    ${T.map(t => `<tr><td>${t.sezon}</td>${LIG_SIRASI.map(l => `<td><b>${esc(t.ligler[l]?.sampiyon || '')}</b>${t.ligler[l]?.golKrali ? `<div class="dim kucuk-yazi">⚽ ${esc(t.ligler[l].golKrali.ad)} ${t.ligler[l].golKrali.n}</div>` : ''}${t.ligler[l]?.kupa ? `<div class="dim kucuk-yazi">🏅 ${esc(t.ligler[l].kupa)}</div>` : ''}</td>`).join('')}</tr>`).join('') || `<tr><td colspan="7" class="dim">İlk sezon bitince burada görünecek.</td></tr>`}</tbody></table></div></div>
  ${T.some(t => t.avrupa) ? `<div class="pnl"><div class="cap">🌍 Avrupa kupaları</div><div class="tw"><table class="lt"><thead><tr><th>Sezon</th><th>Yıldızlar Ligi</th><th>Kıta Ligi</th><th>Köprü Ligi</th></tr></thead><tbody>${T.filter(t => t.avrupa).map(t => `<tr><td>${t.sezon}</td><td><b>${esc(t.avrupa.ucl || '')}</b></td><td>${esc(t.avrupa.uel || '')}</td><td>${esc(t.avrupa.uecl || '')}</td></tr>`).join('')}</tbody></table></div></div>` : ''}
  ${T.some(t => t.kita) ? `<div class="pnl"><div class="cap">🌐 Kıta kupaları</div><div class="tw"><table class="lt"><thead><tr><th>Sezon</th>${Object.values(KITA).map(k => `<th>${esc(k.ad)}</th>`).join('')}</tr></thead><tbody>${T.filter(t => t.kita).map(t => `<tr><td>${t.sezon}</td>${Object.keys(KITA).map(k => `<td><b>${esc(t.kita[k] || '')}</b></td>`).join('')}</tr>`).join('')}</tbody></table></div></div>` : ''}
  ${D.efsaneler?.length ? `<div class="pnl"><div class="cap">⭐ Emekli efsaneler</div><div class="tw"><table><tbody>${D.efsaneler.slice(0, 40).map(e => `<tr><td>${bayrak(e.uyruk)} <b>${esc(`${e.ad} ${e.soyad}`.trim())}</b></td><td>${mevkiEt(e.mevki)}</td><td>${yildizHtml(yildiz(e.zirve, YREF))}</td><td class="dim">${esc(e.kulup)}</td><td class="dim">${e.sezon}</td></tr>`).join('')}</tbody></table></div></div>` : ''}`;
}

/* ---------- teknik direktörün tavsiyesi ---------- */
const GERE_IKON = { '+': '✅', '-': '⚠️', '!': '🔍', '·': '•' };
export function raporHtml(D, x, kisa = false) {
  const o = D.oyuncular[x.pid];
  const durum = x.sonuc === 'geldi' ? '<span class="tv-d geldi">✅ Kadroya katıldı</span>' : x.sonuc === 'olmadi' ? '<span class="tv-d red">✕ Olmadı</span>' : x.karar === 'liste' ? '<span class="tv-d liste">📋 Takip listesinde</span>' : '<span class="tv-d red">✕ Listeye alınmadı</span>';
  return `<div class="tv">${kisa && o ? `<div class="tv-ust">${mevkiEt(o.mevki)} <b class="click" data-act="oyuncu" data-v="${o.id}">${esc(oyuncuAdi(o))}</b> <span class="dim">${o.yas} yaş</span> ${o.kulup ? tchip(D.kulupler[o.kulup], true) : ''} ${durum}${x.scout ? ' <span class="tv-d" title="Scout raporundan kendiliğinden geldi">🔭 Scout</span>' : ''}${x.gercek ? ' <span class="gd-rozet">🌍 gerçek gündem</span>' : ''}</div>` : `<div class="tv-ust">${durum}${x.gercek ? ' <span class="gd-rozet">🌍 gerçek gündem</span>' : ''}</div>`}
    <div class="tv-ozet">“${esc(x.sonucNeden || x.ozet)}”${x.sonNeden && !x.sonuc ? `<div class="dim">Son transfer döneminde: ${esc(x.sonNeden)}</div>` : ''}</div>
    ${kisa ? '' : `<div class="kv tv-kv"><div><span>Scout'un gördüğü</span><b>${yildizHtml(yildiz(x.algi, YREF))}</b></div><div><span>İstenen bonservis</span><b>${x.ucret ? para(x.ucret) : 'bedelsiz'}</b></div><div><span>Maaş beklentisi</span><b>${haftalik(x.maas)}</b></div><div><span>Gelme ihtimali</span><b>%${x.ihtimal}</b></div></div>
    <ul class="tv-g">${x.gerekce.map(g => `<li><span>${GERE_IKON[g.t] || '•'}</span>${esc(g.m)}</li>`).join('')}</ul>`}
    <div class="row">${x.sonuc ? '' : `<button class="btn kucuk" data-act="tavsiye" data-v="${x.pid}">↻ Yeniden değerlendir</button>`}<button class="btn kucuk" data-act="tavsiyeSil" data-v="${x.pid}">Listeden kaldır</button></div></div>`;
}
function cikisHtml(D, x, kisa = false) {
  const o = D.oyuncular[x.pid], sat = x.tur === 'sat';
  const durum = x.sonuc === 'tamam' ? `<span class="tv-d geldi">✅ ${sat ? 'Satıldı' : 'Kiralandı'}</span>` : x.sonuc === 'olmadi' ? '<span class="tv-d red">✕ Olmadı</span>' : `<span class="tv-d liste">${sat ? '💰 Satış listesinde' : '🔁 Kiralık listesinde'}</span>`;
  return `<div class="tv">${kisa && o ? `<div class="tv-ust">${mevkiEt(o.mevki)} <b class="click" data-act="oyuncu" data-v="${o.id}">${esc(oyuncuAdi(o))}</b> <span class="dim">${o.yas} yaş</span> ${durum}${x.gercek ? ' <span class="gd-rozet">🌍 gerçek gündem</span>' : ''}</div>` : `<div class="tv-ust">${durum}${x.gercek ? ' <span class="gd-rozet">🌍 gerçek gündem</span>' : ''}</div>`}
    <div class="tv-ozet">“${esc(x.sonucNeden || x.ozet)}”${x.sonNeden && !x.sonuc ? `<div class="dim">Son transfer döneminde: ${esc(x.sonNeden)}</div>` : ''}</div>
    ${kisa ? '' : `${x.fiyat ? `<div class="kv tv-kv"><div><span>Hedef satış bedeli</span><b>${para(x.fiyat)}</b></div></div>` : ''}<ul class="tv-g">${x.gerekce.map(g => `<li><span>${GERE_IKON[g.t] || '•'}</span>${esc(g.m)}</li>`).join('')}</ul>`}
    <div class="row">${x.sonuc ? '' : `<button class="btn kucuk" data-act="cikisOner" data-v="${x.pid}:${sat ? 'kirala' : 'sat'}">${sat ? '🔁 Kiralığa çevir' : '💰 Satışa çevir'}</button>`}<button class="btn kucuk" data-act="cikisSil" data-v="${x.pid}">${x.sonuc ? 'Listeden kaldır' : 'Vazgeç'}</button></div></div>`;
}
/* ---------- Bilet fiyatı (G132): doluluk ↔ fiyat ↔ taraftar ---------- */
function biletPanel(D, kar, K) {
  const N = FN.biletDurum(D, K, kar, 'normal'), B = FN.biletDurum(D, K, kar);
  const isaret = v => (v > 0 ? '+' : v < 0 ? '−' : '±') + Math.abs(v).toLocaleString('tr-TR', { maximumFractionDigits: 1 });
  const satir = FN.BILET.map(([k]) => { const x = FN.biletDurum(D, K, kar, k), fark = x.gelir - N.gelir;
    return `<tr class="click ${B.kademe === k ? 'on' : ''}" data-act="biletSec" data-v="${k}"><td><b>${FN.biletAd(k)}</b></td><td class="r">${para(x.fiyat)}</td><td class="r">%${Math.round(x.doluluk * 100)}</td><td class="r">${para(x.gelir)}${fark ? `<div class="dim kucuk-yazi">${fark > 0 ? '+' : '−'}${para(Math.abs(fark))}</div>` : ''}</td><td class="r ${x.taraftar < 0 ? 'kirmizi-y' : x.taraftar > 0 ? 'yesil-y' : ''}">${isaret(x.taraftar)}</td></tr>`; }).join('');
  return `<div class="pnl bilet"><div class="cap">${TT('🎟️ Bilet fiyatı', '🎟️ Ticket price')} <span>${esc(K.stad.ad)} · ${K.stad.kapasite.toLocaleString('tr-TR')} ${TT('koltuk', 'seats')}</span></div><div class="tw"><table class="lt bilet-t"><thead><tr><th>${TT('Kademe', 'Tier')}</th><th class="r">${TT('Bilet', 'Ticket')}</th><th class="r">${TT('Doluluk', 'Attendance')}</th><th class="r">${TT('Maç geliri', 'Per match')}</th><th class="r" title="${TT('Her iç saha maçından sonra taraftar nabzına etkisi', 'Effect on fan mood after each home match')}">${TT('Taraftar', 'Fans')}</th></tr></thead><tbody>${satir}</tbody></table></div>
    <div class="bd"><p class="dim kucuk-yazi">${TT(`Seçili: ${FN.biletAd(B.kademe)} · beklenen seyirci ${B.seyirci.toLocaleString('tr-TR')}. Her iç saha maçında normal fiyata göre gelir farkı transfer bütçesine işlenir; taraftar fiyata tepki verir, yarısı boş tribün de nabzı düşürür. Büyük kulübün taraftarı fiyata daha az duyarlıdır; taraftar nabzı yüksekken talep artar.`, `Selected: ${FN.biletAd(B.kademe)} · expected crowd ${B.seyirci.toLocaleString('en-GB')}. After each home match the difference from the standard price goes to the transfer budget; fans react to the price, and a half-empty stadium also lowers their mood. Big clubs' fans are less price-sensitive; a happy fan base buys more tickets.`)}</p></div></div>`;
}
/* ---------- Finans: sezon hesapları, bütçe aktarımı, yönetimle görüşme ---------- */
export function finans(S) {
  const D = S.D, kar = S.kariyer, K = D.kulupler[kar.kulup], h = FN.sezonHesap(S), g = FN.gorusmeDurumu(S);
  const sat = (a, v, eksi) => `<tr><td>${a}</td><td class="r ${eksi ? 'kirmizi-y' : ''}">${eksi && v ? '−' : ''}${para(v)}</td></tr>`;
  const top = o => Object.values(o).reduce((a, b) => a + b, 0);
  return `<div class="ph"><h2>📊 ${esc(K.ad)} · <g>Finans</g></h2><span class="r">${D.sezon}-${String(D.sezon + 1).slice(2)} sezonu · bugüne kadar</span></div>
  <div class="grid g3">
    <div class="pnl"><div class="cap">Gelirler</div><div class="tw"><table class="lt fin-t"><colgroup><col><col style="width:96px"></colgroup><tbody>
      ${sat(`Bilet (${h.ev} iç saha maçı · %${Math.round(h.doluluk * 100)} doluluk · ${para(h.fiyat)})`, h.gelir.bilet)}${sat('Yayın hakları', h.gelir.yayin)}${h.gelir.ticari ? sat('Sponsorluk ve ticari gelir', h.gelir.ticari) : ''}${sat('Kupa ödülleri', h.gelir.odul)}${sat('Transfer satışları', h.gelir.satis)}
      <tr class="toplam"><td><b>Toplam</b></td><td class="r"><b>${para(top(h.gelir))}</b></td></tr></tbody></table></div></div>
    ${biletPanel(D, kar, K)}
    <div class="pnl"><div class="cap">Giderler</div><div class="tw"><table class="lt fin-t"><colgroup><col><col style="width:96px"></colgroup><tbody>
      ${sat(`Maaşlar (${h.hafta} hafta × ${haftalik(h.haftalik)})`, h.gider.maas, true)}${h.gider.prim ? sat('Maç primleri', h.gider.prim, true) : ''}${sat('Transfer alımları ve imza paraları', h.gider.alim, true)}${h.gider.ceza ? sat('Disiplin cezaları', h.gider.ceza, true) : ''}
      <tr class="toplam"><td><b>Toplam</b></td><td class="r"><b>−${para(top(h.gider))}</b></td></tr></tbody></table></div>
      <div class="bd"><div class="kv"><div><span>Sezon dengesi</span><b style="color:${h.net >= 0 ? 'var(--green)' : 'var(--red)'}">${h.net < 0 ? '−' : ''}${para(Math.abs(h.net))}</b></div></div>
      <p class="dim kucuk-yazi">Transfer satışları ve kupa ödülleri transfer bütçesine eklenir; bilet ve yayın gelirleri maaşları karşılar. Yönetim gelecek sezonun bütçesini lig sırasına ve kalan bütçeye göre belirler.</p></div></div>
    <div class="pnl"><div class="cap">Bütçe aktarımı</div><div class="bd">
      <div class="kv"><div><span>Transfer bütçesi</span><b>${para(K.butce)}</b></div><div><span>Maaş bütçesi</span><b>${haftalik(K.maasButcesi)}</b></div><div><span>Ödenen maaş</span><b>${haftalik(h.haftalik)}</b></div>${S.kariyer?.ffp != null ? `<div><span>${TT('Kadro maliyeti (kıta sınırı %70)', 'Squad cost (continental limit 70%)')}</span><b style="color:${S.kariyer.ffp > 80 ? 'var(--red)' : S.kariyer.ffp > 70 ? 'var(--orange)' : 'var(--green)'}">%${S.kariyer.ffp}</b></div>` : ''}</div>
      <p class="dim kucuk-yazi">Transfer bütçesinden 1 M €, maaş bütçesine haftalık ~19 bin € olarak geçer (yıllık karşılık).</p>
      <div class="row"><button class="btn kucuk" data-act="butceAktar" data-v="1000000">💶 1 M → maaşa</button><button class="btn kucuk" data-act="butceAktar" data-v="-1000000">💶 maaştan → 1 M</button></div></div></div>
    <div class="pnl"><div class="cap">🏛️ Yönetimle görüşme <span>${g.acik ? 'sezon öncesi' : 'kapalı'}</span></div><div class="bd">
      ${g.acik ? `<p>Yönetimin hedefi: <b>${g.hedef}. sıra</b>. Daha iddialı bir hedef koyarsan bütçe artar; hedefi düşürürsen bütçe kısılır. Sezon sonunda bu hedefle değerlendirilirsin.</p>
        <div class="row">${FN.gorusmeTutar(K, 'yukari') >= 1e5 ? `<button class="btn pri kucuk" data-act="yonetimGorus" data-v="yukari">📈 Hedef ${Math.max(1, g.hedef - 2)}. sıra · bütçe +${paraYazi(FN.gorusmeTutar(K, 'yukari'))}</button>` : `<button class="btn kucuk" disabled data-ceviri="yok">${ekYer(K) < 1e5 ? TT('📈 Kasa dolu · ek bütçe yok', '📈 Coffers full · no extra budget') : TT('📈 Şu an ek bütçe yok', '📈 No extra budget right now')}</button>`}<button class="btn kucuk" data-act="yonetimGorus" data-v="asagi">📉 Hedef ${Math.min(g.n - 3, g.hedef + 2)}. sıra · bütçe −${paraYazi(FN.gorusmeTutar(K, 'asagi'))}</button></div>`
        : g.yapildi ? `<p class="dim">Bu sezon yönetimle görüştün (${g.yapildi === 'yukari' ? 'hedef yükseltildi' : 'hedef düşürüldü'}).</p>` : '<p class="dim">Görüşme sezon öncesinde, ilk lig maçına kadar yapılabilir.</p>'}
    </div></div>
    ${taksitPaneli(S, K)}${tesisPaneli(S, K)}
  </div>`;
}
/* 💳 bonservis taksitleri: ödeyeceklerimiz ve alacaklarımız */
function taksitPaneli(S, K) {
  const D = S.D, L = (D.taksitler || []).filter(t => t.alici === K.id || t.satan === K.id); if (!L.length) return '';
  const ver = L.filter(t => t.alici === K.id && !t.miras), once = L.filter(t => t.alici === K.id && t.miras), al = L.filter(t => t.satan === K.id), top = a => a.reduce((s, t) => s + t.tutar, 0);
  const sat = t => `<tr><td>${esc(t.ad)}</td><td>${tchip(D.kulupler[t.alici === K.id ? t.satan : t.alici])}</td><td class="c">${t.sezon}-${String(t.sezon + 1).slice(2)}</td><td class="r">${para(t.tutar)}</td></tr>`;
  const tb = (b, a, eksi) => a.length ? `<tr class="toplam"><td colspan="3"><b>${b}</b></td><td class="r ${eksi ? 'kirmizi-y' : ''}"><b>${eksi ? '−' : ''}${para(top(a))}</b></td></tr>${a.sort((x, y) => x.sezon - y.sezon).map(sat).join('')}` : '';
  return `<div class="pnl"><div class="cap">💳 Bonservis taksitleri <span>sezon başlarında ödenir</span></div><div class="tw"><table class="lt"><thead><tr><th>Oyuncu</th><th>Kulüp</th><th class="c">Vade</th><th class="r">Tutar</th></tr></thead><tbody>
    ${tb('Ödeyeceklerimiz', ver, true)}${tb(`<span data-ceviri="yok">${TT('Senden önceki alımlar', 'Signed before you arrived')}</span>`, once, true)}${tb('Alacaklarımız', al)}</tbody></table></div>${once.length ? `<div class="bd"><p class="dim kucuk-yazi" data-ceviri="yok">${TT('Senden önceki alımların taksiti bütçeyi eksiye düşürürse farkı kulüp karşılar.', 'If instalments on signings made before you arrived push the budget below zero, the club covers the difference.')}</p></div>` : ''}</div>`;
}
/* scout gönder satırı (özellikleri bilinmeyen oyuncu) */
function scoutPaneli(S, o) {
  const R = S.kariyer && !S.kariyer.issiz ? MZ.scoutRaporu(S, o) : null; if (!R) return '';
  const [ik, tr] = MZ.ONERI[R.oneri], yer = { ilk: 'İlk 11\'e girer', rotasyon: 'Rotasyon oyuncusu', yedek: 'Bizde yedek kalır' }[R.yer];
  return `<div class="bd scout-r"><div class="sr-ust"><span class="sr-oneri o-${R.oneri}">${ik} ${tr}</span><span class="dim">${yer}${R.umut ? ' · <b>büyük potansiyel</b>' : ''}${R.pahali ? ' · bütçe üstü' : ''}</span></div>
    <div class="sr-ae"><div><small class="dim">Artılar</small> ${R.arti.map(([a, v]) => `<span class="sr-c arti">${a} <b>${v}</b></span>`).join('')}</div><div><small class="dim">Eksiler</small> ${R.eksi.map(([a, v]) => `<span class="sr-c eksi">${a} <b>${v}</b></span>`).join('')}</div></div></div>`;
}
function gozlemSatiri(S, o) {
  const kar = S.kariyer; if (!kar || kar.issiz) return '';
  const g = kar.gozlemIstek?.[o.id];
  return `<div class="bd gozlem-s">${g ? `<span class="dim">🔍 Scout yolda · rapor ${tarihKisa(g)}</span>` : `<button class="btn kucuk" data-act="gozlem" data-v="${o.id}">🔍 Scout gönder</button> <span class="dim kucuk-yazi">bir haftada tam rapor</span>`}</div>`;
}
/* menajerin kendi görüşmeleri: transfer teklifi, kiralık, sozleşme uzatma */
function muzakerePaneli(S, o) {
  const kar = S.kariyer;
  if (!kar || kar.issiz || kar.sezon?.tur !== 'serbest') return '';
  const D = S.D, K = D.kulupler[kar.kulup], acik = MZ.pencereAcik(kar.gun), ne = MZ.sonrakiPencere(kar.gun);
  const donem = acik ? '<span class="tv-d geldi">transfer dönemi açık</span>' : `<span class="dim">dönem ${tarihKisa(ne)}'de açılır</span>`;
  const bekl = (kar.anlasmalar || []).find(a => a.pid === o.id);
  if (bekl) return `<div class="pnl tv-pnl"><div class="cap">🤝 Görüşmeler</div><div class="bd"><p>✅ Anlaşma tamam: ${esc(o.soyad)} ${tarihKisa(bekl.gun)} günü ${bekl.kiralik ? 'kiralık olarak ' : ''}kadrona katılacak.</p></div></div>`;
  if (o.kulup === K.id) {
    if (o.kiralik) {
      const b = o.kiralik.opsiyon; if (b == null) return ''; const tk = taksitOzet(D, K, b);
      return `<div class="pnl tv-pnl"><div class="cap">🔁 ${TT('Kiralık · satın alma opsiyonu', 'Loan · option to buy')}</div><div class="bd" data-ceviri="yok">
      <div class="kv tv-kv"><div><span>${TT('Opsiyon bedeli', 'Option fee')}</span><b>${para(b)}</b></div><div><span>${TT('Piyasa değeri', 'Market value')}</span><b>${para(o.deger)}</b></div><div><span>${TT('Bütçen', 'Your budget')}</span><b>${para(K.butce)}</b></div></div>
      <p class="dim kucuk-yazi">${TT('Bedel sezon sonuna kadar değişmez. Kullanmazsan oyuncu kulübüne döner; sezonun son üç maçında sportif direktör ayrıca sorar.', 'The fee does not change before the end of the season. If you do not use it he returns to his club; the director of football will ask you during the last three matches.')}</p>
      <p class="dim kucuk-yazi">💳 ${TT(`3 taksit: şimdi ${para(tk.pesin)}, iki yaz boyunca kalanı; toplam ${para(tk.toplam)}.`, `3 instalments: ${para(tk.pesin)} now, the rest over the next two summers; ${para(tk.toplam)} in total.`)}</p>
      <div class="row"><button class="btn pri" data-act="opsiyon" data-v="${o.id}:1">${TT('Satın al, peşin', 'Buy, pay now')}</button><button class="btn" data-act="opsiyon" data-v="${o.id}:3">${TT('Satın al, 3 taksit', 'Buy, 3 instalments')}</button></div></div></div>`;
    }
    const kalan = o.sozlesme.bitis - D.sezon;
    return `<div class="pnl tv-pnl"><div class="cap">✍️ Sözleşme <span>${kalan <= 0 ? 'bu yaz bitiyor' : kalan === 1 ? 'son yılı' : `${kalan} yıl kaldı`}</span></div><div class="bd">
      <div class="kv tv-kv"><div><span>Maaş</span><b>${para(o.sozlesme.maas)}/hf</b></div><div><span>Bitiş</span><b>${o.sozlesme.bitis} yazı</b></div></div>
      ${kalan <= 1 ? '<p class="dim kucuk-yazi">Sözleşmesi yenilenmezse sezon sonunda bedelsiz ayrılabilir.</p>' : ''}
      <button class="btn pri" data-act="mzkAc" data-v="${o.id}:uzat">✍️ Sözleşme uzatmayı görüş</button></div></div>`;
  }
  if (o.kiralik) return '';
  const kapali = MZ.gorusmeDurumu(kar, o.id, kar.gun);
  return `<div class="pnl tv-pnl"><div class="cap">🤝 Transfer teklifi ${donem}</div><div class="bd">
    <div class="kv tv-kv"><div><span>Piyasa değeri</span><b>${para(o.deger)}</b></div><div><span>Bütçen</span><b>${para(K.butce)}</b></div></div>
    ${kapali ? `<p class="dim">Kulübü ${tarihKisa(kapali)} tarihine kadar bu oyuncu için görüşmüyor.</p>` : `<div class="row"><button class="btn pri" data-act="mzkAc" data-v="${o.id}:teklif">💶 ${o.durum === 'serbest' ? 'Sözleşme teklif et' : 'Teklif yap'}</button>${o.kulup ? `<button class="btn" data-act="mzkAc" data-v="${o.id}:kiralik">🔁 Kiralık iste</button>` : ''}</div>`}
    <p class="dim kucuk-yazi">Transferi kendin yürütebilir ya da aşağıdan sportif direktöre bırakabilirsin.</p></div></div>`;
}
/* görüşme penceresi */
export function muzakereHtml(S, m) {
  const D = S.D, kar = S.kariyer, o = D.oyuncular[m.pid], K = D.kulupler[kar.kulup];
  if (!o) return '<p>Oyuncu bulunamadı.</p><div class="row"><button class="btn" data-act="mdKapat">Kapat</button></div>';
  const sat = D.kulupler[o.kulup];
  const ust = `<h3>${m.asama === 'uzat' ? '✍️ Sözleşme uzatma' : m.asama === 'sozlesme' ? '✍️ Sözleşme görüşmesi' : m.kiralik ? '🔁 Kiralık teklifi' : '💶 Transfer teklifi'}</h3>
    <p><b>${esc(o.ad)} ${esc(o.soyad)}</b> · ${MEVKI[o.mevki].ad} · ${o.yas} yaş${sat && m.asama !== 'uzat' ? ` · ${tchip(sat)}` : ''}</p>`;
  const msj = m.mesaj ? `<p class="mzk-msj mzk-${m.sonuc || 'bilgi'}">${esc(m.mesaj)}</p>` : '';
  const adim = (alan, deger, adimlar, yaz) => `<div class="mzk-satir"><span>${alan}</span><div class="mzk-adim">${adimlar.map(([e, t]) => `<button class="sp" data-act="mzk" data-v="${e}">${t}</button>`).join('')}<b>${yaz(deger)}</b></div></div>`;
  if (m.bitti) return `${ust}${msj}<div class="row"><button class="btn pri" data-act="mdKapat">Tamam</button></div>`;
  if (m.asama === 'teklif') {
    return `${ust}<div class="kv tv-kv"><div><span>Piyasa değeri</span><b>${para(o.deger)}</b></div><div><span>Bütçen</span><b>${para(K.butce)}</b></div></div>
      ${adim('Bonservis teklifi', m.ucret, [['ucret:-10', '−10%'], ['ucret:-2', '−2%'], ['ucret:2', '+2%'], ['ucret:10', '+10%']], para)}
      <div class="mzk-satir"><span>Ödeme</span><div class="mzk-rol">${[[1, 'Peşin'], [2, '2 taksit'], [3, '3 taksit'], [4, '4 taksit']].map(([k, ad]) => `<button class="sp ${(m.taksit || 1) === k ? 'on' : ''}" data-act="mzk" data-v="taksit:${k}">${ad}</button>`).join('')}</div></div>
      ${(m.taksit || 1) > 1 ? (() => { const r = vadeOrani(S.D, S.D.kulupler[S.kariyer.kulup]), top = Math.round(m.ucret * taksitPrim(m.taksit, r)); return `<p class="dim kucuk-yazi" data-ceviri="yok">${TT(`💳 Şimdi ${para(ilkTaksit(m.ucret, m.taksit))}, kalan ${m.taksit - 1} taksit sonraki sezonların başında. Toplam ${para(top)}: vade farkı yıllık %${(r * 100).toFixed(2).replace('.', ',')} (12 aylık Euribor + kulübümüzün kredi marjı).`, `💳 ${para(ilkTaksit(m.ucret, m.taksit))} now, ${m.taksit === 2 ? 'the other instalment at the start of next season' : `the other ${m.taksit - 1} instalments at the start of the following seasons`}. ${para(top)} in total: ${(r * 100).toFixed(2)}% interest a year (12-month Euribor + our club's credit margin).`)}</p>`; })() : ''}
      ${msj}<div class="row"><button class="btn pri" data-act="mzk" data-v="gonder">📨 Teklifi gönder</button><button class="btn" data-act="mdKapat">Vazgeç</button></div>`;
  }
  const ister = m.asama === 'uzat' ? Math.max(o.sozlesme.maas, 0) : MZ.istenenMaas(D, o, K);
  return `${ust}${m.asama === 'sozlesme' ? `<p class="dim kucuk-yazi" data-ceviri="yok">${m.kiralik ? TT('Kiralık: sezon sonuna kadar, maaşını sen ödersin.', 'Loan: until the end of the season, you pay his wages.') : TT(`Bonservis: ${para(m.ucret)}${(m.taksit || 1) > 1 ? ` · ${m.taksit} taksit, peşinat ${para(ilkTaksit(m.ucret, m.taksit))}` : ''} (kulübüyle anlaşıldı)`, `Fee: ${para(m.ucret)}${(m.taksit || 1) > 1 ? ` · ${m.taksit} instalments, ${para(ilkTaksit(m.ucret, m.taksit))} now` : ''} (agreed with his club)`)} · ${TT('Beklediği rol', 'Role he expects')}: ${esc(cevAd(MZ.ROLLER.find(r => r[0] === MZ.beklenenRol(D, o, K))[1]))}</p>` : `<p class="dim kucuk-yazi" data-ceviri="yok">${TT(`Şu anki maaşı ${para(o.sozlesme.maas)}/hf · sözleşmesi ${o.sozlesme.bitis} yazında bitiyor.`, `Current wage ${para(o.sozlesme.maas)}/wk · contract ends in summer ${o.sozlesme.bitis}.`)}</p>`}
    ${adim('Haftalık maaş', m.maas, [['maas:-10', '−10%'], ['maas:-2', '−2%'], ['maas:2', '+2%'], ['maas:10', '+10%']], v => para(v) + '/hf')}
    ${m.kiralik && m.ops ? (m.ops.bedel != null ? `<div class="mzk-satir" data-ceviri="yok"><span>${TT('Satın alma opsiyonu', 'Option to buy')}</span><div class="mzk-rol"><button class="sp ${m.opsiyon ? '' : 'on'}" data-act="mzk" data-v="opsiyon:0">${TT('Yok', 'None')}</button><button class="sp ${m.opsiyon ? 'on' : ''}" data-act="mzk" data-v="opsiyon:1">${para(m.ops.bedel)}</button></div></div>
    <p class="dim kucuk-yazi" data-ceviri="yok">${m.opsiyon ? TT(`Şimdi ${para(m.ops.kira)} kiralama bedeli ödersin; sezon sonuna kadar ${para(m.ops.bedel)} karşılığında satın alabilirsin.`, `You pay a ${para(m.ops.kira)} loan fee now and can buy him for ${para(m.ops.bedel)} until the end of the season.`) : TT('Opsiyonsuz kiralıkta oyuncu sezon sonunda kulübüne döner.', 'Without an option he returns to his club at the end of the season.')}</p>` : m.ops.neden ? `<p class="dim kucuk-yazi" data-ceviri="yok">🔁 ${esc(m.ops.neden)}</p>` : '') : ''}
    ${m.kiralik ? '' : adim('Süre', m.yil, [['yil:-1', '−'], ['yil:1', '+']], v => `${v} yıl`)}
    ${m.kiralik ? '' : `${adim('İmza parası', m.imza || 0, [['imza:-1', '−'], ['imza:1', '+']], v => v ? para(v) : 'Yok')}
    <div class="mzk-satir"><span>Serbest kalma bedeli</span><div class="mzk-rol">${MZ.SK_SEC.map(([k, ad]) => `<button class="sp ${(m.sk || 0) === k ? 'on' : ''}" data-act="mzk" data-v="sk:${k}">${ad}</button>`).join('')}</div></div>
    <div class="mzk-satir"><span>Maç primi</span><div class="mzk-rol">${MZ.PRIM_SEC.map(([k, ad]) => `<button class="sp ${(m.prim || 0) === k ? 'on' : ''}" data-act="mzk" data-v="prim:${k}">${ad}</button>`).join('')}</div></div>`}
    ${m.asama === 'sozlesme' ? `<div class="mzk-satir"><span>Rol</span><div class="mzk-rol">${MZ.ROLLER.map(([k, ad]) => `<button class="sp ${m.rol === k ? 'on' : ''}" data-act="mzk" data-v="rol:${k}">${ad}</button>`).join('')}</div></div>` : ''}
    <p class="dim kucuk-yazi" data-ceviri="yok">${TT(`Menajerinin ilk isteği: ${para(ister)}/hf civarı.`, `His agent's first demand: about ${para(ister)}/wk.`)}</p>
    ${msj}<div class="row"><button class="btn pri" data-act="mzk" data-v="gonder">📨 Sözleşmeyi teklif et</button><button class="btn" data-act="mdKapat">Vazgeç</button></div>`;
}
function tavsiyePaneli(S, o) {
  const kar = S.kariyer;
  if (!kar || kar.sezon?.tur !== 'serbest') return '';
  if (o.kiralik?.sahip === kar.kulup) return `<div class="pnl tv-pnl"><div class="cap">🧑‍💼 Sportif direktör <span>kiralıkta</span></div><div class="bd"><p data-ceviri="yok">${o.kulup ? TT(`${esc(o.soyad)} bu sezon ${tchip({ ...S.D.kulupler[o.kulup], ad: cevAd(S.D.kulupler[o.kulup].ad) })} kulübünde kiralık oynuyor.`, `${esc(o.soyad)} is on loan at ${tchip({ ...S.D.kulupler[o.kulup], ad: cevAd(S.D.kulupler[o.kulup].ad) })} this season.`) : TT(`${esc(o.soyad)} bu sezon yurt dışında kiralık oynuyor.`, `${esc(o.soyad)} is on loan abroad this season.`)} ${TT('Sezon sonunda kadromuza döner.', 'He returns to our squad at the end of the season.')}</p></div></div>`;
  if (o.kulup === kar.kulup) {
    const x = (kar.cikis || []).find(y => y.pid === o.id && !y.sonuc);
    return `<div class="pnl tv-pnl"><div class="cap">🧑‍💼 Sportif direktör <span>satış ve kiralığı o yapar</span></div><div class="bd">
      ${x ? cikisHtml(S.D, x) : `<p class="dim">Bu oyuncuyu kadroda istemiyorsan sportif direktöre öner: transfer döneminde alıcı arar ya da forma bulacağı bir kulübe kiralık gönderir.</p><div class="row"><button class="btn pri" data-act="cikisOner" data-v="${o.id}:sat">💰 Satılmasını öner</button><button class="btn" data-act="cikisOner" data-v="${o.id}:kirala">🔁 Kiralanmasını öner</button></div>`}
    </div></div>`;
  }
  if (o.kiralik) return '';
  const x = (kar.liste || []).find(y => y.pid === o.id);
  return `<div class="pnl tv-pnl"><div class="cap">🧑‍💼 Sportif direktör <span>transferi o yapar</span></div><div class="bd">
    ${x ? raporHtml(S.D, x) : `<p class="dim">Bu oyuncuyu istiyorsan sportif direktöre öner. Scout raporuna, fiyata, sağlık durumuna ve karakterine bakıp takip listesine alır ya da gerekçesiyle reddeder.</p><button class="btn pri" data-act="tavsiye" data-v="${o.id}">📝 Sportif direktöre öner</button>`}
  </div></div>`;
}
function cikisListesiHtml(S) {
  const D = S.D, kar = S.kariyer, L = kar.cikis || [];
  const kiralikta = Object.values(D.oyuncular).filter(o => o.kiralik?.sahip === kar.kulup);
  return `<div class="pnl"><div class="cap">💼 Satış ve kiralık listen <span>${L.filter(x => !x.sonuc).length} oyuncu</span></div><div class="bd">
    <p class="dim kucuk-yazi">Kadrondan bir oyuncunun kartına girip "Satılmasını öner" ya da "Kiralanmasını öner"e bas. Sportif direktör transfer döneminde alıcı ya da forma verecek kulüp arar; olmazsa nedenini yazar.</p>
    ${L.length ? L.slice().reverse().map(x => cikisHtml(D, x, true)).join('') : '<div class="dim">Listede oyuncu yok.</div>'}
    ${kiralikta.length ? `<div class="kiralikta"><small class="dim">Kiralıkta oynayanlar</small> ${kiralikta.map(o => `<span class="click" data-act="oyuncu" data-v="${o.id}">${mevkiEt(o.mevki)} <b>${esc(o.soyad)}</b> ${tchip(D.kulupler[o.kulup], true)}</span>`).join(' · ')}</div>` : ''}
  </div></div>`;
}
export function tavsiyeListesi(S, UI) {
  const D = S.D, L = S.kariyer.liste || [];
  const sonuc = UI.arama ? Object.values(D.oyuncular).filter(o => o.kulup !== S.kariyer.kulup && `${o.ad} ${o.soyad}`.toLocaleLowerCase('tr').includes(UI.arama.toLocaleLowerCase('tr'))).sort((a, b) => b.ca - a.ca).slice(0, 12) : [];
  return `<div class="pnl"><div class="cap">📝 Tavsiye listen <span>${L.filter(x => x.karar === 'liste' && !x.sonuc).length} oyuncu takipte</span></div><div class="bd">
    <p class="dim kucuk-yazi">Transferi sen yapmazsın: oyuncuyu önerirsin, sportif direktör değerlendirir. Takibe aldıklarıyla transfer döneminde önce o ilgilenir; olmazsa nedenini yazar. Scoutların imza önerdiği ve gelecek vaat eden gençler listeye kendiliğinden girer (🔭).</p>
    <div class="ara"><input id="oyuncuAra" type="search" placeholder="Oyuncu ara (ör. soyadı)" value="${esc(UI.arama || '')}" autocomplete="off"><button class="btn" data-act="ara">Ara</button></div>
    ${UI.arama ? `<div class="ara-sonuc">${sonuc.map(o => `<div class="click ara-s" data-act="oyuncu" data-v="${o.id}">${mevkiEt(o.mevki)} ${bayrak(o.uyruk)} <b>${esc(oyuncuAdi(o))}</b> <span class="dim">${o.yas}</span> ${o.kulup ? tchip(D.kulupler[o.kulup], true) : `<span class="dim">${o.durum === 'serbest' ? 'serbest' : 'yurt dışı'}</span>`}</div>`).join('') || '<div class="dim">Bulunamadı.</div>'}</div>` : ''}
    ${L.length ? L.slice().reverse().map(x => raporHtml(D, x, true)).join('') : '<div class="dim">Henüz kimseyi önermedin. Bir oyuncunun kartına girip "Sportif direktöre öner"e bas.</div>'}
  </div></div>
  ${cikisListesiHtml(S)}`;
}

/* ---------- Kupalar ---------- */
function kupaDurum(sz, k, ben) {
  if (k.sampiyon === ben) return '🏆 Şampiyon';
  const M = sz.maclar.filter(m => m.kupa === k.kod && (m.ev === ben || m.dep === ben));
  const kalan = M.filter(m => !m.s);
  if (kalan.length) return 'Sıradaki: ' + asamaAdi(kalan.sort((a, b) => a.zaman.localeCompare(b.zaman))[0]);
  const son = M.sort((a, b) => b.zaman.localeCompare(a.zaman))[0];
  if (!son) return '';
  if (son.asama === 'lig') { const t = ligAsamasiTablo(sz, k.kod), x = t.find(r => r.id === ben); const bitti = t.every(r => r.o === (AVRUPA[k.kod]?.md || 8)); return `Lig aşaması ${x.sira}.${bitti ? (x.sira > 24 ? ' · elendi' : '') : ''}`; }
  return `${asamaAdi(son)} · ${k.sampiyon ? 'elendi' : 'bekliyor'}`;
}
/* kulübün kendi kupası: ulusal kupa, yoksa katıldığı kıta/Avrupa kupası, yoksa ilk kupa */
function varsayilanKupa(S) { const sz = S.kariyer.sezon, ben = S.kariyer.kulup, lk = S.D.kulupler[ben].lig.slice(0, 2);
  if (sz.kupalar[ULUSAL[lk]?.kod]) return ULUSAL[lk].kod;
  return Object.values(sz.kupalar).find(k => k.katilim?.includes(ben))?.kod || Object.keys(sz.kupalar)[0]; }
export const kupaPills = (S, UI) => { const sz = S.kariyer?.sezon; if (!sz?.kupalar) return ''; const ben = S.kariyer.kulup, lk = S.D.kulupler[ben].lig.slice(0, 2), sec = UI.kupa && sz.kupalar[UI.kupa] ? UI.kupa : varsayilanKupa(S);
  const avr = ['ucl', 'uel', 'uecl', 'kik'], kt = kitaOf(lk), amr = Object.keys(KITA).sort((a, b) => (KITA[b].kita === kt) - (KITA[a].kita === kt)), L = [ULUSAL[lk]?.kod, ...(kt === 'avrupa' ? [...avr, ...amr] : [...amr, ...avr]), ...Object.values(ULUSAL).map(u => u.kod).filter(k => k !== ULUSAL[lk]?.kod)].filter(k => k && sz.kupalar[k]);
  return L.map(k => `<button class="sp ${sec === k ? 'on' : ''}" data-act="kupaSec" data-v="${k}">${esc(kupaBilgi(k).ad)}</button>`).join(''); };
export function kupalar(S, UI) {
  const D = S.D, sz = S.kariyer.sezon, ben = S.kariyer.kulup;
  if (!sz?.kupalar) return `<div class="ph"><h2>🏅 Kupalar</h2></div><div class="pnl"><div class="bd dim">${sz?.tur === 'challenge' ? 'Challenge Modu şimdilik yalnız lig maçlarını kapsar.' : 'Bu kariyerde kupalar yeni sezonla başlar.'}</div></div>`;
  const kod = UI.kupa && sz.kupalar[UI.kupa] ? UI.kupa : varsayilanKupa(S), k = sz.kupalar[kod];
  if (!k) return '';
  const maclar = sz.maclar.filter(m => m.kupa === kod);
  const satir = m => sonucSatir(S, m);
  let ust = '';
  if (k.tip === 'avrupa') {
    const t = ligAsamasiTablo(sz, kod);
    const z = i => i < 8 ? 'z-champ' : i < 24 ? 'z-eu' : 'z-rel';
    ust = `<div class="pnl"><div class="cap">Lig aşaması <span>${k.gercek ? 'gerçek 2026-27 eşleşmeleri' : 'kura oyunda çekildi'} · ilk 8 son 16'ya, 9–24 play-off'a</span></div><div class="tw"><table class="lt"><thead><tr><th class="r">Sıra</th><th>Kulüp</th><th class="c">${DILK.en ? 'P' : 'O'}</th><th class="c">${DILK.en ? 'W' : 'G'}</th><th class="c">${DILK.en ? 'D' : 'B'}</th><th class="c">${DILK.en ? 'L' : 'M'}</th><th class="c">Av</th><th class="c">P</th></tr></thead><tbody>
      ${t.map((r, i) => `<tr class="${z(i)} ${r.id === ben ? 'me' : ''} click" data-act="kulup" data-v="${r.id}"><td class="r pos">${r.sira}.</td><td>${tchip(D.kulupler[r.id])} <span class="dim kucuk-yazi">${D.kulupler[r.id].lig === 'yd' ? `${bayrak(D.kulupler[r.id].ulke)} ${esc(MT.ulkeAd(D.kulupler[r.id].ulke))}` : esc(D.ligler[D.kulupler[r.id].lig]?.ulke || '')}</span></td><td class="c">${r.o}</td><td class="c">${r.g}</td><td class="c">${r.b}</td><td class="c">${r.m}</td><td class="c">${r.av > 0 ? '+' : ''}${r.av}</td><td class="c"><b class="pts">${r.p}</b></td></tr>`).join('')}</tbody></table></div></div>`;
  }
  const asamalar = [...new Set(maclar.map(m => m.asama))].filter(a => a !== 'lig');
  const turlar = asamalar.reverse().map(a => `<div class="pnl"><div class="cap">${esc(asamaAdi(maclar.find(m => m.asama === a)))}</div><div class="tw"><table class="kp-t"><tbody>${maclar.filter(m => m.asama === a).sort((x, y) => (x.esle || '').localeCompare(y.esle || '') || (x.ayak || 1) - (y.ayak || 1)).map(satir).join('')}</tbody></table></div></div>`).join('');
  const benimLig = k.tip === 'avrupa' ? `<div class="pnl"><div class="cap">Lig aşaması maçların</div><div class="tw"><table class="kp-t"><tbody>${maclar.filter(m => m.asama === 'lig' && (m.ev === ben || m.dep === ben)).sort((a, b) => a.zaman.localeCompare(b.zaman)).map(satir).join('') || '<tr><td class="dim">Bu kupada değilsin.</td></tr>'}</tbody></table></div></div>` : '';
  return `<div class="ph"><h2>🏅 ${esc(k.ad)}</h2><span class="r">${k.sampiyon ? `🏆 Şampiyon: ${esc(D.kulupler[k.sampiyon].ad)}` : k.katilim.includes(ben) ? esc(kupaDurum(sz, k, ben)) : 'Bu kupada değilsin'}</span></div>
   ${turlar}${benimLig}${ust}`;
}

/* ---------- 📊 İstatistikler: lig ve kulüp ---------- */
export function istatistik(S, UI) {
  const D = S.D, kar = S.kariyer, sz = kar?.sezon; if (!sz) return '<div class="dim">Sezon yok.</div>';
  const sek = UI.istSek || 'lig', lig = UI.istLig && sz.ligler?.[UI.istLig] ? UI.istLig : (D.kulupler[kar.kulup]?.lig || sz.lig);
  const sekme = [['lig', '🏆 Lig'], ['kulup', '⭐ Kulübüm']].map(([k, a]) => `<button class="sp ${sek === k ? 'on' : ''}" data-act="istSek" data-v="${k}">${a}</button>`).join('');
  const ust = `<div class="ph"><h2>📊 İstatistikler · <g>${sek === 'lig' ? esc(D.ligler[lig]?.ad || '') : esc(D.kulupler[kar.kulup].ad)}</g></h2><span class="r">${sz.sezon}</span></div><div class="row pills">${sekme}</div>`;
  if (sek === 'kulup') return ust + kulupIstEkran(S, UI, sz);
  const L = IS.ligIstatistik(sz, D, lig);
  const ligSec = sz.ligler ? `<div class="row pills">${LIG_SIRASI.filter(l => sz.ligler[l]).map(l => `<button class="sp ${l === lig ? 'on' : ''}" data-act="istLig" data-v="${l}">${esc(D.ligler[l].ad)}</button>`).join('')}</div>` : '';
  const oy = (baslik, X, birim = '') => `<div class="pnl"><div class="cap">${baslik}</div><div class="tw"><table><tbody>${X.length ? X.map((x, i) => `<tr class="click" data-act="oyuncu" data-v="${x.id}"><td class="r pos">${i + 1}.</td><td>${mevkiEt(x.o.mevki)} <b>${esc(oyuncuAdi(x.o))}</b></td><td>${x.o.kulup ? tchip(D.kulupler[x.o.kulup], true) : ''}</td><td class="r"><b>${x.x}</b>${birim}</td></tr>`).join('') : '<tr><td class="dim">Henüz yok</td></tr>'}</tbody></table></div></div>`;
  const tk = (baslik, X, f) => `<div class="pnl"><div class="cap">${baslik}</div><div class="tw"><table><tbody>${X.map((x, i) => `<tr class="click ${x.id === kar.kulup || x[0] === kar.kulup ? 'me' : ''}" data-act="kulup" data-v="${x.id || x[0]}"><td class="r pos">${i + 1}.</td><td>${tchip(D.kulupler[x.id || x[0]])}</td><td class="r"><b>${f(x)}</b></td></tr>`).join('')}</tbody></table></div></div>`;
  const tablo = (baslik, X) => `<div class="pnl"><div class="cap">${baslik}</div><div class="tw"><table class="lt"><thead><tr><th class="r">#</th><th>Kulüp</th><th class="c">${DILK.en ? 'P' : 'O'}</th><th class="c">${DILK.en ? 'W' : 'G'}</th><th class="c">${DILK.en ? 'D' : 'B'}</th><th class="c">${DILK.en ? 'L' : 'M'}</th><th class="c gizle-tel">Av</th><th class="c">P</th></tr></thead><tbody>${X.map((r, i) => `<tr class="click ${r.id === kar.kulup ? 'me' : ''}" data-act="kulup" data-v="${r.id}"><td class="r pos">${i + 1}.</td><td>${tchip(D.kulupler[r.id], true)}</td><td class="c">${r.o}</td><td class="c">${r.g}</td><td class="c">${r.b}</td><td class="c">${r.m}</td><td class="c gizle-tel">${r.a - r.y > 0 ? '+' : ''}${r.a - r.y}</td><td class="c"><b>${r.p}</b></td></tr>`).join('')}</tbody></table></div></div>`;
  const sr = (ad, x, k) => x && x[k] ? `<div><span>${ad}</span><b>${tchip(D.kulupler[x.id], true)} ${x[k]} maç</b></div>` : '';
  return ust + ligSec + `
  <div class="pnl"><div class="cap">🔥 Süren seriler</div><div class="bd"><div class="kv">${sr('Yenilmezlik', L.seri.yenilmez, 'Y')}${sr('Galibiyet serisi', L.seri.galibiyet, 'G')}${sr('Kazanamama', L.seri.kazanamayan, 'K')}</div></div></div>
  <div class="grid g2 kral">${oy('⚽ Gol krallığı', L.gol)}${oy('🎯 Asist krallığı', L.asist)}${oy('⭐ Gol + asist', L.golAsist)}${oy('👟 En çok maç', L.mac)}${oy('🟨 Sarı kart', L.sari)}${oy('🟥 Kırmızı kart', L.kirmizi)}</div>
  <div class="grid g3">${tk('⚽ En golcü takım', L.golcu, x => x.a)}${tk('🧱 En az gol yiyen', L.savunma, x => x.y)}${tk('🟨 En sert takım', L.sertlik, x => x[1])}</div>
  ${L.xg.length ? `<div class="pnl"><div class="cap">🔬 Gol beklentisi (xG) <span>pozisyon kalitesi · gerçek skorla fark</span></div><div class="tw"><table class="lt"><thead><tr><th class="r">#</th><th>Kulüp</th><th class="c">xG</th><th class="c">xGA</th><th class="c">Fark</th><th class="c gizle-tel">Gol − xG</th><th class="c gizle-tel">Yenen − xGA</th></tr></thead><tbody>${L.xg.map((r, i) => { const f = v => (v > 0 ? '+' : '') + v.toFixed(1); return `<tr class="click ${r.id === kar.kulup ? 'me' : ''}" data-act="kulup" data-v="${r.id}"><td class="r pos">${i + 1}.</td><td>${tchip(D.kulupler[r.id], true)}</td><td class="c">${r.xg.toFixed(1)}</td><td class="c">${r.xga.toFixed(1)}</td><td class="c"><b>${f(r.fark)}</b></td><td class="c gizle-tel ${r.a - r.xg > 2 ? 'iyi' : r.a - r.xg < -2 ? 'kotu' : ''}">${f(r.a - r.xg)}</td><td class="c gizle-tel ${r.y - r.xga < -2 ? 'iyi' : r.y - r.xga > 2 ? 'kotu' : ''}">${f(r.y - r.xga)}</td></tr>`; }).join('')}</tbody></table></div></div>` : ''}
  <div class="grid g2">${tablo('🏠 İç saha tablosu', L.ev)}${tablo('✈️ Deplasman tablosu', L.dep)}</div>`;
}
function kulupIstEkran(S, UI, sz) {
  const D = S.D, X = IS.kulupIstatistik(sz, D, S.kariyer.kulup);
  const [k, y] = (UI.istSira || 'mac:-1').split(':'), yon = +y || -1;
  const deger = x => k === 'ad' ? oyuncuAdi(x.o) : k === 'mevki' ? MEVKI_SIRA.indexOf(x.o.mevki) : k === 'ort' ? (x.mac ? (x.gol + x.asist) / x.mac : 0) : x[k];
  X.sort((a, b) => { const p = deger(a), q = deger(b); return (typeof p === 'string' ? p.localeCompare(q) : p - q) * yon || b.mac - a.mac; });
  const top = X.reduce((t, x) => ({ mac: Math.max(t.mac, x.mac), gol: t.gol + x.gol, asist: t.asist + x.asist, sari: t.sari + x.sari, kirmizi: t.kirmizi + x.kirmizi }), { mac: 0, gol: 0, asist: 0, sari: 0, kirmizi: 0 });
  const th = (key, ad, cls = 'c') => `<th class="${cls} click" data-act="istSira" data-v="${key}:${k === key ? -yon : (key === 'ad' || key === 'mevki' ? 1 : -1)}">${ad}${k === key ? (yon > 0 ? ' ▲&#xFE0E;' : ' ▼&#xFE0E;') : ''}</th>`;
  return `<div class="pnl"><div class="cap">👕 Oyuncular <span>başlığa dokun: sırala</span></div><div class="tw"><table class="lt ist-t"><thead><tr>${th('mevki', 'Mevki')}${th('ad', 'Oyuncu', '')}${th('mac', 'Maç')}${th('gol', 'Gol')}${th('asist', 'Asist')}${th('ort', 'G+A/maç', 'c gizle-tel')}${th('sari', '🟨')}${th('kirmizi', '🟥')}</tr></thead><tbody>
    ${X.map(x => `<tr class="click" data-act="oyuncu" data-v="${x.id}"><td class="c">${mevkiEt(x.o.mevki)}</td><td><b>${esc(oyuncuAdi(x.o))}</b>${x.o.sakat ? ' 🩹' : ''}</td><td class="c">${x.mac}</td><td class="c">${x.gol || ''}</td><td class="c">${x.asist || ''}</td><td class="c gizle-tel">${x.mac ? ((x.gol + x.asist) / x.mac).toFixed(2) : ''}</td><td class="c">${x.sari || ''}</td><td class="c">${x.kirmizi || ''}</td></tr>`).join('')}
    <tr class="toplam"><td></td><td><b>Toplam</b></td><td></td><td class="c"><b>${top.gol}</b></td><td class="c"><b>${top.asist}</b></td><td class="gizle-tel"></td><td class="c"><b>${top.sari}</b></td><td class="c"><b>${top.kirmizi}</b></td></tr></tbody></table></div></div>`;
}

/* ---------- 🔎 Veri analisti: sezonun verisiyle oyuncu araması (FM'deki veri analisti) ---------- */
export function analist(S, UI) {
  const D = S.D, kar = S.kariyer, sz = kar?.sezon; if (!sz) return '<div class="dim">Sezon yok.</div>';
  const F = { grup: 'F', yas: 99, butce: 0, sira: 'g', min: 5, ...(UI.an || {}) }, K = D.kulupler[kar.kulup];
  const GR = [['F', 'Forvet'], ['O', 'Orta saha'], ['D', 'Defans'], ['K', 'Kaleci']], YAS = [[99, 'Hepsi'], [23, '≤23'], [21, '≤21'], [19, '≤19']];
  const SIRA = [['g', 'Gol/maç'], ['a', 'Asist/maç'], ['ga', 'G+A/maç'], ['m', 'Maç'], ['d', 'Değer']];
  const sec = (k, L) => L.map(([v, ad]) => `<button class="sp ${String(F[k]) === String(v) ? 'on' : ''}" data-act="anFiltre" data-v="${k}:${v}">${ad}</button>`).join('');
  const L = [];
  for (const [id, m] of Object.entries(sz.mac || {})) {
    if (m < F.min) continue; const o = D.oyuncular[id]; if (!o || o.kulup === kar.kulup || !o.kulup) continue;
    if ((MEVKI[o.mevki]?.grup || 'O') !== F.grup || o.yas > F.yas) continue;
    if (F.butce && o.deger > K.butce) continue;
    const g = sz.gol?.[id] || 0, a = sz.asist?.[id] || 0;
    L.push({ o, m, g, a, gm: g / m, am: a / m, gam: (g + a) / m });
  }
  const anahtar = { g: x => x.gm, a: x => x.am, ga: x => x.gam, m: x => x.m, d: x => x.o.deger }[F.sira];
  L.sort((x, y) => anahtar(y) - anahtar(x) || y.m - x.m);
  const f2 = v => v.toFixed(2);
  return `<div class="ph"><h2>🔎 Veri analisti</h2><span class="r">${sz.sezon} · ${L.length} oyuncu</span></div>
  <div class="pnl"><div class="bd an-f"><div class="row pills">${sec('grup', GR)}</div><div class="row pills">${sec('yas', YAS)}<button class="sp ${F.butce ? 'on' : ''}" data-act="anFiltre" data-v="butce:${F.butce ? 0 : 1}">💶 Bütçeme uygun</button></div><div class="row pills"><span class="dim kucuk-yazi">Sırala:</span> ${sec('sira', SIRA)}</div>
  <p class="dim kucuk-yazi">Bu sezon en az ${F.min} maça çıkmış, başka kulüplerdeki oyuncular. Bilgi yüzdesi düşük olana scout gönder: gerçek özellikleri ve önerisi gelsin.</p></div></div>
  <div class="pnl"><div class="tw"><table class="lt an-t"><thead><tr><th>Mevki</th><th>Oyuncu</th><th class="gizle-tel">Kulüp</th><th class="c">Yaş</th><th class="c gizle-tel">Maç</th><th class="c gizle-tel">Gol</th><th class="c gizle-tel">Asist</th><th class="c">${{ g: 'Gol/maç', a: 'Asist/maç', ga: 'G+A/maç', m: 'G+A/maç', d: 'G+A/maç' }[F.sira]}</th><th class="r gizle-tel">Değer</th><th class="c">Bilgi</th></tr></thead><tbody>
    ${L.slice(0, 40).map(x => { const b = MZ.bilgiYuzde(S, x.o), oran = F.sira === 'g' ? x.gm : F.sira === 'a' ? x.am : x.gam; return `<tr class="click" data-act="oyuncu" data-v="${x.o.id}"><td>${mevkiEt(x.o.mevki)}</td><td><b>${esc(oyuncuAdi(x.o))}</b><div class="dim kucuk-yazi goster-tel">${esc(D.kulupler[x.o.kulup]?.kisa || '')} · ${x.m} maç · ${x.g}G ${x.a}A</div></td><td class="gizle-tel">${tchip(D.kulupler[x.o.kulup], true)}</td><td class="c">${x.o.yas}</td><td class="c gizle-tel">${x.m}</td><td class="c gizle-tel">${x.g}</td><td class="c gizle-tel">${x.a}</td><td class="c"><b>${f2(oran)}</b></td><td class="r gizle-tel">${para(x.o.deger)}</td><td class="c"><span class="bilgi b${Math.min(4, Math.floor(b / 25))}">%${b}</span></td></tr>`; }).join('') || '<tr><td class="dim">Bu filtrelere uyan oyuncu yok.</td></tr>'}</tbody></table></div></div>`;
}

/* ağabeylik: süren çiftler, boştaki gençler; gence dokununca ağabey adayları yardımcının görüşüyle açılır */
function agabeyPaneli(S, UI, H) {
  const D = S.D, kar = S.kariyer, A = AG.agabeyAl(kar), Y = AG.adaylar(kar, D), dolu = A.L.length >= AG.EN_COK, x = id => H.find(y => y.o.id === id) || { o: D.oyuncular[id] };
  const gr = ([c, t]) => `<span class="mrl ${c}">${t}</span>`, huy = o => `<span>${kisilikYorum(o.kisilik || {})}</span>`, kisi = o => `${mevkiEt(o.mevki)}<span class="ag-ad"><b>${esc(oyuncuAdi(o))}</b><small>${o.yas} · ${huy(o)}</small></span>`;
  const cift = c => { const b = D.oyuncular[c.b], g = D.oyuncular[c.g]; if (!b || !g) return ''; const dy = AG.degisimYazi(c);
    return `<div class="ag-c"><div class="ag-k">${kisi(b)}</div><span class="ag-o" aria-hidden="true">→</span><div class="ag-k">${kisi(g)}</div><div class="ag-d">${gr(AG.gorusu(D, x(c.b), g))}<small>${TT(`${c.h}. hafta / ${AG.SURE}`, `week ${c.h} of ${AG.SURE}`)}${dy ? ` · ${dy}` : ''}</small></div><button class="btn kucuk" data-act="agAyir" data-v="${c.g}">${TT('Bitir', 'End')}</button></div>`; };
  const genc = g => { const acik = UI.agGenc === g.id;
    return `<button class="ag-g ${acik ? 'on' : ''}" aria-expanded="${acik}" data-act="agGenc" data-v="${g.id}">${kisi(g)}${yildizHtml(yildiz(g.ca, YREF))}</button>${acik ? `<div class="ag-l">${Y.buyuk.map(b => ({ b, p: AG.katki(b.o, g) * 10 + AG.anlasma(D, b, g) * 0.3 })).sort((a, b) => b.p - a.p).slice(0, 6).map(({ b }) => `<button class="ag-g" data-act="agEsle" data-v="${b.o.id}|${g.id}">${kisi(b.o)}${gr(AG.gorusu(D, b, g))}</button>`).join('') || `<p class="dim">${TT('Uygun ağabey yok: 27 yaşını geçmiş, takımda sözü geçen biri gerekir.', 'No suitable mentor: he must be 27 or older and carry weight in the squad.')}</p>`}</div>` : ''}`; };
  return `<div class="pnl"><div class="cap">🧭 ${TT('Ağabeylik', 'Mentoring')} <span><button class="sp ${A.oto ? 'on' : ''}" aria-pressed="${A.oto}" data-act="agOto" title="${TT('Çiftleri yardımcın kurar', 'Your assistant pairs the players')}">🧑‍🏫 ${TT('Otomatik', 'Automatic')}</button></span></div><div class="bd ag">
    <p class="dim kucuk-yazi">${TT('Tecrübeli oyuncu gence yol gösterir. Gencin kişiliği zamanla ağabeyine benzer: iyi örnek geliştirir, kötü örnek bozar. Aynı anda en çok üç çift.', 'A senior player guides a youngster, whose personality slowly comes to resemble his: a good example helps, a bad one harms. Three pairs at most.')}</p>
    ${A.L.map(cift).join('')}${dolu ? '' : Y.genc.length ? `<div class="ag-b">${TT('Boştaki gençler', 'Youngsters without a mentor')}</div>${Y.genc.slice(0, 8).map(genc).join('')}` : A.L.length ? '' : `<p class="dim">${TT('Kadroda 21 yaş ve altında oyuncu yok.', 'There are no players aged 21 or under in the squad.')}</p>`}</div></div>`;
}
/* ---------- 🤝 Soyunma odası dinamikleri ---------- */
export function dinamikEkran(S, UI) {
  const D = S.D, kar = S.kariyer, d = DN.dinamik(kar, D), gun = kar.gun || '';
  const bek = DN.toplantiBekle(kar, gun);
  const satir = x => `<tr class="click" data-act="oyuncu" data-v="${x.o.id}"><td>${mevkiEt(x.o.mevki)}</td><td><b>${esc(oyuncuAdi(x.o))}</b>${x.o.id === kar.taktik?.kaptan ? ' ©' : ''}</td><td class="c">${x.o.yas}</td><td class="c gizle-tel">${x.kd} ${DILK.en ? "yr" : "yıl"}</td><td class="r"><span class="mrl ${moralRenk(moralAl(kar, x.o.id))}">${moralYazi(moralAl(kar, x.o.id))}</span></td></tr>`;
  const kat = (b, s, L) => L.length ? `<tr class="dn-kat"><td colspan="5">${b} <span class="dim">${s}</span></td></tr>${L.map(satir).join('')}` : '';
  const lid = d.H.filter(x => x.seviye === 'lider'), etk = d.H.filter(x => x.seviye === 'etkili'), dig = d.H.filter(x => x.seviye === 'diger');
  const grup = g => `<div class="dn-g"><div class="dn-gb"><b>${g.bayrak ? bayrak(g.bayrak) + ' ' : ''}${esc(g.tur === 'uyruk' ? MT.ulkeAd(g.bayrak) : g.ad)}</b> <span class="mrl ${moralRenk(g.moral)}">${moralYazi(g.moral)}</span></div><div class="dim kucuk-yazi">${g.L.slice(0, 8).map(x => esc(x.o.soyad)).join(', ')}${g.L.length > 8 ? ` +${g.L.length - 8}` : ''}</div></div>`;
  const cevap = UI.toplantiCevap;
  return `<div class="ph"><h2>🤝 Soyunma odası</h2><span class="r">${esc(D.kulupler[kar.kulup].ad)}</span></div>
  <div class="grid g2">
    <div class="pnl"><div class="cap">Takım uyumu</div><div class="bd"><div class="dn-uyum"><div class="dn-bar"><i style="width:${d.uyum}%"></i></div><b>${DN.uyumYazi(d.uyum)}</b></div>
      <p class="dim kucuk-yazi">Uyum; oyuncuların kulüpte geçirdiği süreden, yeni gelenlerin sayısından, liderlerin moralinden ve gruplar arasındaki moral farkından oluşur. Sıkı bir takım sahada biraz daha iyi oynar.</p></div></div>
    <div class="pnl"><div class="cap">🗣️ Takım toplantısı <span>${bek ? `${bek} gün sonra` : 'hazır'}</span></div><div class="bd"><div class="row pills">${DN.TOPLANTI.map(([k, a]) => `<button class="btn kucuk" data-act="toplanti" data-v="${k}" ${bek ? 'disabled' : ''}>${a}</button>`).join('')}</div>
      ${cevap ? `<div class="gr-cevap">${esc(cevap)}</div>` : '<p class="dim kucuk-yazi">Oyuncular sözlerinize son maçlara ve kişiliklerine göre tepki verir: kötü giden bir dönemde övgü boş görünebilir, iyi giderken eleştiri kırabilir.</p>'}</div></div>
  </div>
  ${gelisimAcik(kar) ? agabeyPaneli(S, UI, d.H) : ''}
  <div class="pnl"><div class="cap">👥 Sosyal gruplar</div><div class="bd dn-gl">${d.G.map(grup).join('') || '<span class="dim">Belirgin bir grup yok.</span>'}</div></div>
  <div class="pnl"><div class="cap">🏛️ Hiyerarşi <span>kıdem, kaptanlık, yetenek ve liderlikten</span></div><div class="tw"><table class="lt"><tbody>
    ${kat('👑 Takım liderleri', 'morali takıma yayılır', lid)}${kat('⭐ Etkili oyuncular', '', etk)}${kat('Diğerleri', '', dig)}</tbody></table></div></div>`;
}
