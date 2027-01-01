/* Ayarlar (FM gibi): dil, otomatik devam, basın toplantıları, otomatik kayıt. Dil ve otomatik devam cihaza, diğerleri kariyere kaydedilir. */
import { esc, MASCOT } from './parca.js';
import { OTO_SIKLIK } from '../core/kayitlar.js';
import { mobil } from './rehber.js';
import { bulutAcik } from '../core/bulut.js';
import { T as Y_ } from '../core/metin.js';
import { ZORLUK, zorlukAd, zorlukAciklama } from '../core/zorluk.js';

const OTO = 'cbm.otoDevam';
export const OTO_SECENEK = [[0, 'Kapalı'], [3, '3 saniye'], [5, '5 saniye'], [10, '10 saniye']];
export function otoDevamOku() { try { const x = localStorage.getItem(OTO); if (x == null) return 0; const v = +x; return [0, 3, 5, 10].includes(v) ? v : 0; } catch { return 0; } }   // varsayılan: kapalı
export function otoDevamYaz(v) { try { localStorage.setItem(OTO, String(v)); } catch { /* depolama yok */ } }

const TEMA = 'cbm.tema';
/* Tema (G125): Sistem / Aydınlık / Karanlık. Sistem cihazın açık/koyu ayarını izler ve varsayılandır; maç ekranı değişmez. */
const sistemKoyu = () => { try { return matchMedia('(prefers-color-scheme: dark)').matches; } catch { return false; } };
export function temaOku() { try { const v = localStorage.getItem(TEMA); return v === 'koyu' || v === 'acik' ? v : 'sistem'; } catch { return 'sistem'; } }
let temaSecim = 'sistem', temaDinliyor = false;
export function temaUygula(t = temaOku()) {
  if (typeof document === 'undefined') return;
  temaSecim = t;
  document.documentElement.dataset.tema = t === 'sistem' ? (sistemKoyu() ? 'koyu' : 'acik') : t;
  if (!temaDinliyor) {                                       // cihaz gece/gündüz değişince Sistem seçiliyse tema da değişir
    temaDinliyor = true;
    try { matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => { if (temaSecim === 'sistem') temaUygula('sistem'); }); } catch { /* eski tarayıcı */ }
  }
}
/* Ekran ölçeği (PC): FM'deki gibi çözünürlük seç; arayüz o çözünürlükteymiş gibi büyür. Otomatik = ekranın kendi boyu.
   Masaüstü uygulamasında Electron'un yakınlaştırması (pencere boyu ve düzen buna göre), tarayıcıda CSS zoom. */
const OLCEK = 'cbm.olcek';
export const OLCEK_SECENEK = [['oto', 'Otomatik'], ['1600x900', '1600×900'], ['1366x768', '1366×768'], ['1280x720', '1280×720'], ['1024x768', '1024×768'], ['800x600', '800×600']];
export function olcekOku() { try { const v = localStorage.getItem(OLCEK); return OLCEK_SECENEK.some(x => x[0] === v) ? v : 'oto'; } catch { return 'oto'; } }
export const olcekGoster = () => { try { return !!window.cbmMasaustu || (matchMedia('(hover:hover) and (pointer:fine)').matches && screen.width >= 1000); } catch { return false; } };
export function olcekUygula(v = olcekOku()) {
  if (typeof window === 'undefined') return;
  const [w, h] = v === 'oto' ? [0, 0] : v.split('x').map(Number);
  if (window.cbmMasaustu?.olcek) { window.cbmMasaustu.olcek(w, h); window.__cbmZoom = 1; kirilim(1); return; }   // Electron: gerçek yakınlaştırma
  const z = w ? Math.max(1, Math.min(3, Math.min(innerWidth / w, innerHeight / h))) : 1;
  document.documentElement.style.zoom = z === 1 ? '' : String(z); window.__cbmZoom = z; kirilim(z);
}
/* ekran sorguları yakınlaştırmayı ve yazı boyunu bilmez: geniş ekran kırılımları sınıfla da uygulanır. Yazı büyüyünce ekran o kadar daralmış sayılır */
export function kirilim(z = window.__cbmZoom || 1) {
  const x = z * Math.max(1, window.YaziBoyutu?.oran() || 1), ew = innerWidth / x, eh = innerHeight / x, k = (ad, v) => document.documentElement.classList.toggle(ad, x > 1 && v);
  k('o-w1500', ew <= 1500); k('o-w1440', ew <= 1440); k('o-w1180', ew <= 1180); k('o-w1100', ew <= 1100); k('o-nw1700', ew < 1700); k('o-h980', eh <= 980); k('o-h800', eh <= 800);
}
export function olcekYaz(v) { try { localStorage.setItem(OLCEK, v); } catch { /* depolama yok */ } olcekUygula(v); }
if (typeof window !== 'undefined') {
  window.addEventListener?.('resize', () => { if (!window.cbmMasaustu?.olcek && olcekOku() !== 'oto') { document.documentElement.style.zoom = ''; olcekUygula(); } else kirilim(); });
  window.addEventListener?.('mranduv-yazi', () => kirilim());
}

export function temaYaz(t) { try { localStorage.setItem(TEMA, t); } catch { /* depolama yok */ } temaUygula(t); }

/* geçerli ayarlar (taslağın karşılaştırıldığı değerler) */
export function ayarDegerleri(S, dil) {
  const kar = S.kariyer;
  const W = typeof window !== 'undefined' ? window : {}, SA = W.SesAyar, G = W.GrafikAyar, F = W.MrAnduvFM?.hazir?.() ? W.MrAnduvFM : null;
  const fmKademe = v => String([0.3, 0.55, 0.85].reduce((a, x) => Math.abs(x - v) < Math.abs(a - v) ? x : a, 0.55));
  return { dil, tema: temaOku(), oto: String(otoDevamOku()), gorunum: modernDustu() ? 'klasik' : gorunumSecim(), olcek: olcekOku(), bulut: bulutAcik() ? '1' : '0', ...(W.YaziBoyutu ? { yazi: W.YaziBoyutu.secim() } : {}),
    sesm: SA && !SA.muzik() ? '0' : '1', sese: SA && !SA.efekt() ? '0' : '1',   // ses, grafik ve FM sesi de taslağa girer: "Değişiklikleri kaydet" her satırda aynı çalışır
    ...(G ? { grafik: G.secim() } : {}), ...(F ? { fmses: fmKademe(F.ses()) } : {}), ...(kar ? { basin: kar.ayar?.basin || 'oto', kayit: kar.ayar?.oto || 'oto', kadro: kar.otoKadro ? '1' : '0', zorluk: kar.zorluk || '' } : {}) };
}
export function ayarlar(S, UI, dil) {
  const kar = S.kariyer, cur = ayarDegerleri(S, dil), T = UI.ayarTaslak || {};
  const val = k => T[k] ?? cur[k];
  const degisen = Object.keys(T).filter(k => T[k] != null && T[k] !== cur[k]);
  const sat = (k, baslik, aciklama, dugmeler) => `<div class="ay-sat${degisen.includes(k) ? ' degisti' : ''}"><div><b>${baslik}</b><small>${aciklama}</small></div><div class="ay-d">${dugmeler}</div></div>`;
  const b = (k, v, et, yok = false) => `<button class="sp ${val(k) === v ? 'on' : ''}" data-act="ayT" data-v="${k}:${v}"${yok ? ' data-ceviri="yok"' : ''}>${et}</button>`;
  return `<div class="ph"><h2>⚙️ Ayarlar</h2><span class="dim">Seçimlerini yap, sonra uygula</span></div>
  <div class="pnl"><div class="cap">🎮 Oyun</div><div class="bd ay">
    ${sat('dil', '🌐 Dil · Language', 'Arayüz, haberler, gelen kutusu ve maç anlatımı bu dilde yazılır.', b('dil', 'en', '🇬🇧 English', true) + b('dil', 'tr', '🇹🇷 Türkçe', true))}
    ${sat('tema', '🎨 Tema', 'Otomatik: cihazın açık/koyu ayarını izler. Maç ekranı değişmez.', b('tema', 'sistem', '🔁 Otomatik') + b('tema', 'acik', '☀️ Aydınlık') + b('tema', 'koyu', '🌙 Karanlık'))}
    ${window.YaziBoyutu ? (() => { const Y = window.YaziBoyutu, en = dil === 'en';
      return sat('yazi', '🔠 Yazı boyutu', `Yalnız yazıları büyütür ya da küçültür. Orta, oyunun kendi görünümü.</small><small class="yz-ornek" data-ceviri="yok" style="${Y.stil(val('yazi'))}">${en ? '<b>Kick-off 20:45</b> The board expects a top-four finish.' : '<b>Başlama 20.45</b> Yönetim ilk dört bekliyor.'}`, Y.KADEME.map(k => b('yazi', k, Y.etiket(k, en), true)).join('')); })() : ''}
    ${olcekGoster() ? sat('olcek', '🖥 Ekran ölçeği', 'Bütün ekranı büyütür (yazı boyutundan ayrı): seçtiğin çözünürlükteymiş gibi gösterir. 800×600 en büyük, Otomatik ekranının kendi boyu.', OLCEK_SECENEK.map(([v, et]) => b('olcek', v, et, true)).join('')) : ''}
    ${sat('oto', '⏱ Otomatik devam', 'Açıkken Devam, seçtiğin aralıkla kendiliğinden basılır. Oyuncu kartı, taktik, transfer gibi kendi açtığın ekranlarda bekler; Devam\'a basınca ya da genel bakışa dönünce sürer. Maç gününde ve pencere açıkken de durur.', OTO_SECENEK.map(([v, et]) => b('oto', String(v), et)).join(''))}
    ${sat('sesm', '🎵 Müzik', 'Açılış müziği ve Mr. Anduv! FM. Spotify ya da başka bir uygulamada müzik dinlerken kapat; efektler çalmaya devam eder.', b('sesm', '1', 'Açık') + b('sesm', '0', 'Kapalı'))
      + sat('sese', '🔊 Ses efektleri', 'Tribün, düdük, gol sevinci ve maç sesleri.', b('sese', '1', 'Açık') + b('sese', '0', 'Kapalı'))}
    ${window.GrafikAyar ? (() => { const G = window.GrafikAyar;
      return sat('grafik', '🖼 Grafik', 'Otomatik cihaza göre seçer, takılırsa bir kademe iner. Düşük pil ve ısı için hafif çizer; Yüksek en keskin görüntü.', ['oto', 'dusuk', 'orta', 'yuksek'].map(v => b('grafik', v, v === 'oto' ? G.deger('oto') : G.etiket(v))).join('')); })() : ''}
    ${window.MrAnduvFM?.hazir() ? (() => { const F = window.MrAnduvFM, d = F.durum(), on = d.acik && d.mod === 'radyo';
      return sat('fmses', '📻 Mr. Anduv! FM', 'Oynarken arkada Mr. Anduv! şarkıları çalsın (123 şarkı, internet gerekir). Üstteki 📻 FM düğmesiyle de açılır, ⏭︎ ile şarkı geçilir. Aç/kapa hemen çalışır; ses düzeyi Değişiklikleri kaydet ile kaydedilir.', `<button class="sp ${on ? 'on' : ''}" data-act="fm">${on ? 'Açık' : 'Kapalı'}</button>` + (on ? '<button class="sp" data-act="fmSonraki">⏭︎ Sonraki şarkı</button>' : '') + b('fmses', '0.3', 'Kısık') + b('fmses', '0.55', 'Orta') + b('fmses', '0.85', 'Yüksek')); })() : ''}
    ${UI.bulutVar ? sat('bulut', '☁️ iCloud eşitleme', 'Kariyerin kendi iCloud hesabına da kaydedilir; aynı Apple kimliğiyle açtığın başka iPhone ya da iPad\'de kaldığın yerden devam edersin. Bizim sunucumuza hiçbir şey gitmez. Kapalı gelir; kullanmak için burada “Açık” seç.', b('bulut', '1', 'Açık') + b('bulut', '0', 'Kapalı')) : ''}
    ${UI.tamYok ? sat('tam', '★ Tam Sürüm', 'Kariyerin ilk 38 lig haftası ücretsiz; Tam Sürüm kariyerin devamını, sonraki sezonları ve Challenge Modu\'nu açar.', '<button class="sp" data-act="tamAc">Satın al</button><button class="sp" data-act="tamGeri">Geri yükle</button>') : ''}
  </div></div>
  ${kar ? `<div class="pnl"><div class="cap">👔 Kariyer</div><div class="bd ay">
    ${sat('zorluk', `🎚️ ${Y_('Zorluk', 'Difficulty')}`, Object.keys(ZORLUK).map(v => `<b>${zorlukAd(v)}:</b> ${zorlukAciklama(v)}`).join('<br>'), Object.keys(ZORLUK).map(v => b('zorluk', v, `${ZORLUK[v][0]} ${zorlukAd(v)}`, true)).join('')).replace('<div class="ay-sat', '<div data-ceviri="yok" class="ay-sat')}
    ${sat('basin', '🎙️ Basın toplantıları', 'Maç önü ve sonu toplantılarına kim katılsın? Otomatik: derbi, büyük rakip ve kupa maçlarında sen, öbürlerinde yardımcın.', b('basin', 'oto', '🔁 Otomatik') + b('basin', 'ben', 'Ben katılırım') + b('basin', 'yardimci', 'Yardımcım katılsın'))}
    ${sat('kayit', '💾 Otomatik kayıt', 'Sırayla dönen otomatik kayıt dosyalarının sıklığı. Otomatik: haftada bir, büyük maçtan hemen sonra.', OTO_SIKLIK.map(([v, et]) => b('kayit', v, et)).join(''))}
    ${sat('kadro', '🤖 Asistan kadroyu kursun', 'Açıkken yardımcı antrenör her maçtan önce ilk 11\'i form, kondisyon ve morale göre kurar.', b('kadro', '1', 'Açık') + b('kadro', '0', 'Kapalı'))}
  </div></div>` : ''}
  <div class="pnl"><div class="cap">💬 Yardım ve destek</div><div class="bd ay">
    ${sat('rh', '❓ Nasıl Oynanır', 'Bütün ipuçları ve menajer rehberi; istersen rehberi baştan gösterir.', '<button class="sp" data-act="nav" data-v="rehber">Aç</button>')}
    ${sat('pay', '📣 Arkadaşına öner', 'Oyunu telefonunun paylaşım menüsüyle gönder.', '<button class="sp" data-act="paylas">Paylaş</button>')}
    ${window.Vitrin && Vitrin.liste().length ? sat('vitrin', '🎮 ' + Vitrin.yazi('satir'), Vitrin.yazi('alt'), `<button class="sp" data-act="vitrin" data-ceviri="yok">${Vitrin.yazi('git')}</button>`) : ''}
    ${mobil() ? sat('puan', '★ Puan ver', 'Beğendiysen mağazada birkaç saniyede puan verebilirsin.', '<button class="sp" data-act="puanVer">Puan ver</button>') : ''}
    ${sat('yaz', '✉️ Görüş ve öneri', 'Sürüm ve cihaz bilgisi hazır bir e-postayla bize yaz.', '<button class="sp" data-act="bizeYaz">Bize yaz</button>')}
    ${sat('sil', '🗑️ Verilerimi sil', UI.bulutVar ? 'Bu cihazdaki kariyerleri, kayıtları ve ayarları, iCloud\'daki kopyayla birlikte siler. Tam Sürüm satın alımın korunur.' : 'Bu cihazdaki kariyerleri, kayıtları ve ayarları siler. Tam Sürüm satın alımın korunur.', '<button class="sp kirmizi" data-act="verilerimiSil">Sil</button>')}
  </div></div>
  <div class="ay-onay ${degisen.length ? 'var' : ''}"><span>${degisen.length ? `<b>${degisen.length}</b> değişiklik kaydedilmedi` : 'Kaydedilmemiş değişiklik yok'}</span>
    <button class="btn" data-act="ayVazgec" ${degisen.length ? '' : 'disabled'}>Vazgeç</button><button class="btn pri" data-act="ayUygula" ${degisen.length ? '' : 'disabled'}>✔ Değişiklikleri kaydet</button></div>
  <p class="imza">Bir Mr. Anduv! yapımıdır.</p>`;
}

/* ilk açılış: dil seçimi */
/* maç görünümü: Klasik (bildiğin CBM) · Modern (aynı oyun, maçlar Kaptan Mecit 3'ün 3B stadyumunda); her açılışta dilden sonra sorulur */
const GORUNUM = 'cbm.gorunum';
/* G163: Otomatik (yeni oyuncuda varsayılan) cihaza bakar: WebGL2 var, en az 4 GB bellek ve 4 çekirdek, "hareketi azalt" kapalıysa Modern, değilse Klasik */
export function gorunumSecim() { try { const v = localStorage.getItem(GORUNUM); return v === 'modern' || v === 'klasik' ? v : 'oto'; } catch { return 'oto'; } }
export function cihazModern() {
  try {
    if (typeof document === 'undefined') return false;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return false;
    if ((navigator.deviceMemory ?? 4) < 4 || (navigator.hardwareConcurrency ?? 4) < 4) return false;
    return !!document.createElement('canvas').getContext('webgl2');
  } catch { return false; }
}
let _modern = null;
/* 3B (Godot) görünüm açılırken ya da açıkken oyun kapandıysa (iOS belleği yetmeyince web görünümünü kapatır; kara kutu, main.js kesintiSor)
   bu cihazda maçlar Klasik açılır. Oyuncu Ayarlar'dan görünümü yeniden seçince kalkar. */
const DUSTU = 'cbm.3bDustu';
export function modernDustu() { try { return localStorage.getItem(DUSTU) === '1'; } catch { return false; } }
export function modernDustuYaz(v) { try { if (v) localStorage.setItem(DUSTU, '1'); else localStorage.removeItem(DUSTU); } catch { /* */ } }
/* Modern (3B, Kaptan Mecit 3) görünümü kaldırıldı (Emre, 25 Ara 2026: iPhone'da maç sırasında oyun kapanıyordu; "modern seçeneğini kaldıralım,
   klasikteki çizimleri moderndekine benzetelim"). Maçlar hep Klasik açılır; eski 'modern' seçimi okunmaz. */
export function gorunumOku() { return 'klasik'; }
export function gorunumKayitli() { try { return localStorage.getItem(GORUNUM) != null; } catch { return false; } }   // G157: bir kez seçildiyse bir daha sorulmaz
export function gorunumYaz(v) { modernDustuYaz(0); try { localStorage.setItem(GORUNUM, v === 'modern' || v === 'klasik' ? v : 'oto'); } catch { /* */ } }
export function gorunumSecimi(en = false) {
  const g = gorunumOku();
  const b = (v, bas, alt, ik) => `<button class="gor-s ${v}${g === v ? ' on' : ''}" data-act="gorunumSec" data-v="${v}"><i>${ik}</i><strong>${bas}</strong><small>${alt}</small></button>`;
  return `<div class="dil-perde" data-ceviri="yok"><div class="dil-kutu">${MASCOT}<h1>Champion <em>Battle</em> Manager</h1>
    <p>${en ? 'How do you want to watch matches?' : 'Maçları nasıl izleyelim?'}</p>
    <div class="gor-d">${b('klasik', en ? 'Classic' : 'Klasik', en ? 'The CBM you know · classic match view' : 'Bildiğin CBM · klasik maç görünümü', '⚽')}${b('modern', 'Modern', en ? 'Same career · matches in a 3D stadium' : 'Aynı kariyer · maçlar 3B stadyumda', '🏟️')}</div>
    <small>${en ? 'Career, tactics and results are the same in both. You can change it later in Settings.' : 'Kariyer, taktik ve sonuçlar ikisinde de aynı. Daha sonra Ayarlar\'dan değiştirebilirsin.'}</small>
    <div class="imza">${en ? 'A Mr. Anduv! production' : 'Bir Mr. Anduv! yapımıdır.'}</div></div></div>`;
}
export function dilSecimi(secili = null) {
  const b = (v, et) => `<button class="btn ${(secili || 'tr') === v ? 'pri ' : ''}buyuk" data-act="dilSec" data-v="${v}">${et}</button>`;
  return `<div class="dil-perde" data-ceviri="yok"><div class="dil-kutu">${MASCOT}<h1>Champion <em>Battle</em> Manager</h1>
    <p>Choose your language<br><span>Dilini seç</span></p>
    ${typeof window !== 'undefined' && window.YaziBoyutu ? `<div class="dil-y" role="group" aria-label="Text size · Yazı boyutu">${window.YaziBoyutu.KADEME.map(k => `<button class="sp${window.YaziBoyutu.secim() === k ? ' on' : ''}" data-act="yaziSec" data-v="${k}" title="${window.YaziBoyutu.etiket(k, true)} · ${window.YaziBoyutu.etiket(k)}" style="font-size:${Math.round(17 * window.YaziBoyutu.oran(k) ** 1.6)}px">Aa</button>`).join('')}</div>` : ''}
    <div class="dil-d">${b('en', '🇬🇧 English')}${b('tr', '🇹🇷 Türkçe')}</div>
    <small>You can change it later in Settings · Daha sonra Ayarlar'dan değiştirebilirsin</small>
    <div class="imza">A Mr. Anduv! production · Bir Mr. Anduv! yapımıdır.</div></div></div>`;
}
