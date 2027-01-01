/* Oyun kayıtları ekranı ve onay pencereleri (FM2010 menajer çizgisi) */
import { bulutAcik } from '../core/bulut.js';
import { esc, tchip } from './parca.js';
import { T, DILK } from '../core/metin.js';
import { ZORLUK, zorlukAd, zorlukAciklama } from '../core/zorluk.js';
import { OTO_SIKLIK, OTO_SAYI, YUVA_SAYI } from '../core/kayitlar.js';

const tarih = iso => iso ? new Date(iso).toLocaleDateString('tr-TR', { day: 'numeric', month: 'short', year: 'numeric' }) : '—';
const zaman = iso => iso ? new Date(iso).toLocaleString('tr-TR', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : '—';
const chip = m => tchip({ renk1: m.renk1 || '#333333', renk2: m.renk2 || '#ffffff', ad: m.kulupAd || '' });

function satir(m, aktifId) {
  const oto = m.tur === 'oto';
  return `<tr class="${m.id === aktifId ? 'me' : ''}">
    <td>${m.yuva ? `<span class="kyt-no">${m.yuva}</span>` : ''}<b>${esc(m.ad)}</b>${m.id === aktifId ? ' <span class="kyt-rozet">yüklü</span>' : ''}${oto ? ' <span class="kyt-rozet oto">oto</span>' : ''}<div class="dim kyt-k">${esc(m.menajer || '')} · ${m.mod === 'challenge' ? '🏆 Challenge' : '👔 Serbest kariyer'}</div></td>
    <td>${chip(m)}<div class="dim kyt-k">${esc(m.lig || '')}</div></td>
    <td class="gizle-tel">${esc(m.sezon || '')}${m.hafta ? ` · ${m.hafta}. hafta` : ''}${m.sira ? `<div class="dim kyt-k">${m.sira}. sıra · ${m.puan ?? 0} puan</div>` : ''}</td>
    <td class="gizle-tel">${tarih(m.tarih)}</td>
    <td class="r"><span class="dim kyt-k">${zaman(m.zaman)}</span></td>
    <td class="r kyt-is"><button class="btn pri" data-act="kytYukle" data-v="${esc(m.id)}">Yükle</button><button class="btn" data-act="kytDisa" data-v="${esc(m.id)}" title="Kayıt dosyası olarak indir">⤓</button>${oto ? '' : `<button class="btn" data-act="kytAdlandir" data-v="${esc(m.id)}" title="Adını değiştir">✎</button>`}<button class="btn" data-act="kytSil" data-v="${esc(m.id)}" title="Sil">🗑</button></td>
  </tr>`;
}

export function kayitlar(S, UI) {
  const l = UI.kayitlar || [], k = S.kariyer;
  const el = l.filter(m => m.tur !== 'oto' && m.yuva).sort((a, b) => a.yuva - b.yuva);
  const fazla = l.filter(m => m.tur !== 'oto' && !m.yuva).sort((a, b) => b.zaman.localeCompare(a.zaman));
  const bos = n => `<tr class="kyt-bos"><td colspan="5"><span class="kyt-no">${n}</span><span class="dim">Boş yuva</span></td><td class="r kyt-is">${k ? `<button class="btn" data-act="yuvaSec" data-v="${n}">💾 Buraya kaydet</button>` : ''}</td></tr>`;
  const oto = l.filter(m => m.tur === 'oto').sort((a, b) => b.zaman.localeCompare(a.zaman));
  const aktif = k?.slot?.id;
  const sik = k?.ayar?.oto || 'oto';
  const tablo = (rows, bos) => rows.length ? `<div class="tw"><table class="lt kyt"><thead><tr><th>Kayıt</th><th>Kulüp</th><th class="gizle-tel">Sezon</th><th class="gizle-tel">Oyun tarihi</th><th class="r">Kaydedildi</th><th></th></tr></thead><tbody>${rows.map(m => satir(m, aktif)).join('')}</tbody></table></div>` : `<div class="bd dim">${bos}</div>`;
  return `<div class="ph"><h2>💾 Oyun kayıtları</h2><span class="dim">${k ? `Etkin oyun: <b>${esc(k.slot?.ad || 'kaydedilmemiş kariyer')}</b>${k.degisti ? ' · <span class="kyt-kirli">kaydedilmemiş ilerleme var</span>' : ''}` : 'Etkin oyun yok'}</span></div>
  <div class="pnl"><div class="bd kyt-ust">
    ${k ? `<button class="btn pri buyuk" data-act="kaydet">💾 Kaydet <small>Ctrl/⌘ + S</small></button><button class="btn buyuk" data-act="farkli">📝 Farklı kaydet…</button>` : ''}
    ${UI.bulutVar && bulutAcik() ? '<button class="btn buyuk" data-act="bulutElle">☁️ iCloud\'daki kaydı aç</button>' : ''}
    <label class="btn buyuk kyt-dosya">📂 Kayıt dosyası aç…<input type="file" id="kytDosya" accept=".cbm,.json,application/json,application/octet-stream" hidden></label>
    ${k ? `<button class="btn buyuk" data-act="yenidenBaslat">🔄 Yeniden başlat</button>` : ''}
    <button class="btn buyuk" data-act="yeniOyun">🆕 Yeni oyun</button>
    <button class="btn buyuk" data-act="cikis">🚪 Oyundan çık</button>
  </div></div>
  <div class="pnl"><div class="cap">Kayıt yuvaları <span>${el.length} / ${YUVA_SAYI} dolu</span></div><div class="tw"><table class="lt kyt"><thead><tr><th>Kayıt</th><th>Kulüp</th><th class="gizle-tel">Sezon</th><th class="gizle-tel">Oyun tarihi</th><th class="r">Kaydedildi</th><th></th></tr></thead><tbody>${Array.from({ length: YUVA_SAYI }, (_, i) => { const m = el.find(x => x.yuva === i + 1); return m ? satir(m, aktif) : bos(i + 1); }).join('')}</tbody></table></div></div>
  ${fazla.length ? `<div class="pnl"><div class="cap">Yuvaya sığmayan eski kayıtlar <span>${fazla.length} kayıt</span></div><div class="bd dim kyt-k">Eski sürümlerde sınırsız kaydedilebiliyordu. En yeni ${YUVA_SAYI} kayıt yuvalara yerleşti; bunlar burada duruyor. Yükleyip kaydedersen boş bir yuvaya geçer.</div>${tablo(fazla, '')}<div class="bd"><button class="btn kirmizi" data-act="fazlaSil">🗑 Hepsini sil (${fazla.length})</button></div></div>` : ''}
  <div class="pnl"><div class="cap">Otomatik kayıtlar <span>sırayla dönen ${OTO_SAYI} dosya · en eskisinin üstüne yazılır</span></div>${tablo(oto, 'Henüz otomatik kayıt yok.')}
    ${k ? `<div class="bd kyt-ayar"><b>Otomatik kayıt sıklığı</b> ${OTO_SIKLIK.map(([v, a]) => `<button class="sp ${sik === v ? 'on' : ''}" data-act="otoSiklik" data-v="${v}">${a}</button>`).join('')}</div>` : ''}</div>
  ${UI.bulutVar ? bulutAcik() ? '<p class="dim kyt-k kyt-not">iCloud eşitleme açıkken son durumun kendi iCloud hesabına da yazılır; aynı Apple kimliğiyle başka iPhone ya da iPad\'de açınca kaldığın yerden devam edersin.</p>' : '<p class="dim kyt-k kyt-not">iCloud eşitleme kapalı; kayıtların iCloud\'a yazılmaz. Başka iPhone ya da iPad\'de kaldığın yerden devam etmek istersen Ayarlar\'dan aç.</p>' : ''}<p class="dim kyt-k kyt-not">Kayıtlar bu cihazda saklanır. Başka bir cihaza taşımak ya da yedeklemek için ⤓ ile kayıt dosyasını indir, öbür cihazda “Kayıt dosyası aç” ile yükle.</p>`;
}

/* onay / ad pencereleri */
export function pencere(UI) {
  const m = UI.modal; if (!m) return '';
  let ic = '';
  if (m.tip === 'ad') ic = `<h3>${esc(m.baslik)}</h3>${m.metin ? `<p>${esc(m.metin)}</p>` : ''}<label class="alan"><span>${esc(m.etiket || 'Kayıt adı')}</span><input id="kytAd" maxlength="${m.uzunluk || 48}" value="${esc(m.deger || '')}" placeholder="${esc(m.ipucu || '')}" autocomplete="off"></label>
    <div class="row"><button class="btn pri" data-act="mdAdTamam">${esc(m.tamam || 'Kaydet')}</button><button class="btn" data-act="mdKapat">${esc(m.vazgec || 'Vazgeç')}</button></div>`;
  else if (m.tip === 'yuvaSec') { const L = m.liste || [];
    ic = `<h3>💾 Hangi yuvaya kaydedilsin?</h3>${m.metin ? `<p>${esc(m.metin)}</p>` : ''}<div class="kyt-yuvalar">${Array.from({ length: YUVA_SAYI }, (_, i) => { const x = L.find(y => y.tur !== 'oto' && y.yuva === i + 1);
      return `<button class="kyt-y ${x ? 'dolu' : ''}" data-act="yuvaSec" data-v="${i + 1}"><span class="kyt-no">${i + 1}</span><span class="kyt-y-ad">${x ? `<b>${esc(x.ad)}</b><small>${esc(x.kulupAd || '')} · ${zaman(x.zaman)}</small>` : '<span class="dim">Boş yuva</span>'}</span></button>`; }).join('')}</div>
    <div class="row"><button class="btn" data-act="mdKapat">Vazgeç</button></div>`; }
  else if (m.tip === 'ilkKayit') { const L = (m.liste || []).filter(x => x.tur !== 'oto' && x.yuva), sec = L.find(x => x.yuva === m.sec), dolu = L.length >= YUVA_SAYI;   // yeni kariyerin ilk kaydı: aynı on yuva, ayrı liste yok
    const ne = x => new Date(x.zaman).toLocaleDateString(DILK.en ? 'en-GB' : 'tr-TR', { day: 'numeric', month: 'short', year: 'numeric' });
    ic = `<div class="ilk-k" data-ceviri="yok"><h3>${T('💾 Kariyerini kaydet', '💾 Save your career')}</h3><p>${dolu && !m.sec ? T(`${YUVA_SAYI} yuvanın hepsi dolu. Üstüne yazılacak kaydı seç ya da şimdilik kaydetme; hiçbir kayıt kendiliğinden silinmez.`, `All ${YUVA_SAYI} slots are full. Pick the save to overwrite, or skip for now; nothing is deleted on its own.`) : T('Kariyerine bir ad ver. Kaydet dediğinde hep bu yuva güncellenir.', 'Name your career. Save will always update this slot.')}</p>
    ${m.hata ? `<p class="ilk-h" role="alert">⚠️ ${esc(m.hata)}</p>` : ''}
    <label class="alan"><span>${T('Kayıt adı', 'Save name')}</span><input id="ilkAd" maxlength="48" value="${esc(m.deger || '')}" autocomplete="off" ${m.bekle ? 'disabled' : ''}></label>
    <div class="kyt-yuvalar ilk" role="group" aria-label="${T('Kayıt yuvaları', 'Save slots')}">${Array.from({ length: YUVA_SAYI }, (_, i) => { const x = L.find(y => y.yuva === i + 1), on = m.sec === i + 1;
      return `<button class="kyt-y ${x ? 'dolu' : ''} ${on ? 'y-on' : ''}" data-act="ilkSec" data-v="${i + 1}" aria-pressed="${on}" ${m.bekle ? 'disabled' : ''}><span class="kyt-no">${i + 1}</span><span class="kyt-y-ad">${x ? `<b>${esc(x.ad)}</b><small>${esc(x.kulupAd || '')} · ${ne(x)}</small>` : `<span class="dim">${T('Boş yuva', 'Empty slot')}</span>`}</span></button>`; }).join('')}</div></div>
    <div class="row" data-ceviri="yok"><button class="btn pri" data-act="ilkKaydet" ${m.bekle || !m.sec ? 'disabled' : ''}>${m.bekle ? T('Kaydediliyor…', 'Saving…') : sec ? T('Üstüne yaz ve başla', 'Overwrite and start') : T('💾 Kaydet ve başla', '💾 Save and start')}</button><button class="btn" data-act="mdKapat" ${m.bekle ? 'disabled' : ''}>${T('Şimdilik kaydetme', 'Not now')}</button></div>`; }
  else if (m.tip === 'kaydetSor') ic = `<h3>Kaydedilmemiş ilerleme</h3><p>${esc(m.metin || 'Son kayıttan bu yana oynadıkların kaydedilmedi. Devam etmeden önce kaydetmek ister misin?')}</p>
    <div class="row"><button class="btn pri" data-act="mdKaydetDevam">${esc(m.kaydetYazi || '💾 Kaydet ve devam et')}</button><button class="btn" data-act="mdKaydetmeden">${esc(m.kaydetmedenYazi || 'Kaydetmeden devam et')}</button><button class="btn" data-act="mdKapat">Vazgeç</button></div>`;
  else if (m.tip === 'ayarSor') ic = `<h3>Değişiklikler kaydedilmedi</h3><p>Ayarlarda ${m.n} değişiklik yaptın. Kaydedelim mi?</p><div class="row"><button class="btn pri" data-act="aySorKaydet">✔ Kaydet</button><button class="btn" data-act="aySorAt">Kaydetmeden çık</button></div>`;
  else if (m.tip === 'onay') ic = `<h3>${esc(m.baslik)}</h3><p>${esc(m.metin)}</p><div class="row"><button class="btn ${m.tehlike ? 'kirmizi' : 'pri'}" data-act="mdOnay">${esc(m.tamam || 'Tamam')}</button>${m.diger ? `<button class="btn" data-act="mdDiger">${esc(m.digerYazi)}</button>` : ''}${m.vazgec === '' ? '' : `<button class="btn" data-act="mdKapat">${esc(m.vazgec || 'Vazgeç')}</button>`}</div>`;
  else if (m.tip === 'kisayol') ic = `<h3>⌨️ Klavye kısayolları</h3><table class="lt ms-kt"><tbody>${m.liste.map(([k, a]) => `<tr><td><kbd>${esc(k)}</kbd></td><td>${esc(a)}</td></tr>`).join('')}</tbody></table><div class="row"><button class="btn pri" data-act="mdKapat">Tamam</button></div>`;
  else if (m.tip === 'macsec') ic = `<h3>⚽ Maç günü</h3><p>${esc(m.metin || '')}</p>${m.konusmalar ? `<div class="konusma"><div class="dim kucuk-yazi">🗣️ Soyunma odası: maç önü konuşman</div><div class="row">${m.konusmalar.map(([k, a]) => `<button class="sp ${m.secili === k ? 'on' : ''}" data-act="konusma" data-v="${k}" ${m.secili && m.secili !== k ? 'disabled' : ''}>${esc(a)}</button>`).join('')}</div>${m.tepki ? `<p class="konusma-t">“${esc(m.tepki)}”</p>` : ''}</div>` : ''}<div class="row merkez macsec"><button class="btn pri buyuk" data-act="mac" data-v="izle:@${esc(m.sm)}">👁 Maçı izle</button><button class="btn buyuk" data-act="mac" data-v="hizli:@${esc(m.sm)}">⏩ Hızlı sonuç</button></div><div class="row"><button class="btn" data-act="mdKapat">Vazgeç</button></div>`;
  else if (m.tip === 'tam') ic = `<div class="tam-k"><h3>★ Tam Sürüm</h3>${m.ust ? `<p class="tam-ust">${esc(m.ust)}</p>` : ''}
    <p>Kariyerin ilk 38 lig haftası ücretsiz. Tam Sürüm kariyerin devamını, sonraki bütün sezonları ve gerçek sonuçlarla ilerleyen Challenge Modu'nu tek seferlik ödemeyle açar.</p>
    <p class="dim">Reklam yok, abonelik yok. Kariyerin ve kayıtların olduğu gibi kalır.</p>
    ${m.fiyat ? `<p class="tam-fiyat" data-ceviri="yok">${esc(m.fiyat)}</p>` : ''}${m.mesaj ? `<p class="tam-msg">${esc(m.mesaj)}</p>` : ''}
    <div class="row merkez"><button class="btn gold buyuk" data-act="tamAl" ${m.bekle ? 'disabled' : ''}>★ Tam Sürümü al</button></div>
    <div class="row merkez"><button class="btn" data-act="tamGeri" ${m.bekle ? 'disabled' : ''}>Satın alımı geri yükle</button><button class="btn" data-act="mdKapat">Daha sonra</button></div></div>`;
  else if (m.tip === 'puan') ic = `<h3>${esc(m.baslik)}</h3><p>${esc(m.metin)}</p><div class="row merkez"><button class="btn gold" data-act="puanVer">★ ${esc(m.evet)}</button><button class="btn" data-act="puanOneri">✉️ ${esc(m.oneri)}</button><button class="btn" data-act="puanSonra">${esc(m.sonra)}</button></div>`;
  else if (m.tip === 'muzakere') ic = m.html || '';
  else if (m.tip === 'zorlukSor') ic = `<div data-ceviri="yok"><h3>🎚️ ${T('Zorluk', 'Difficulty')}</h3><p>${T('Rakipler de artık senin takımın gibi dinleniyor; maçlar öncekinden zor gelebilir. Gerçekçi mi, Rahat mı?', 'Opponents now rest just like your team, so matches may feel harder than before. Realistic or Relaxed?')}</p>
    <div class="zr-l">${Object.keys(ZORLUK).map(v => `<button class="zr" data-act="zorlukSec" data-v="${v}"><b>${ZORLUK[v][0]} ${zorlukAd(v)}</b><small>${zorlukAciklama(v)}</small></button>`).join('')}</div>
    <p class="dim">${T('Bu kariyer için geçerli. İstediğin zaman Ayarlar\'dan değiştirebilirsin.', 'This applies to this career. You can change it in Settings at any time.')}</p></div>`;
  else if (m.tip === 'bilgi') ic = `<h3>${esc(m.baslik)}</h3><p>${esc(m.metin)}</p><div class="row"><button class="btn pri" data-act="mdKapat">Tamam</button></div>`;
  return `<div class="kyt-perde" data-act="mdPerde"><div class="kyt-kutu pnl" role="dialog" aria-modal="true"><div class="bd">${ic}</div></div></div>`;
}

export function cikisEkrani() {
  return `<div class="anamenu"><div class="pnl kyt-cikis"><div class="bd"><h2>Oyundan çıkıldı</h2><p>İlerlemen güvende. Bu pencereyi kapatabilirsin.</p>
    <div class="row"><button class="btn pri" data-act="nav" data-v="menu">Ana menüye dön</button></div><p class="imza">Bir Mr. Anduv! yapımıdır.</p></div></div></div>`;
}
