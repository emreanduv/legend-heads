/* Veritabanı editörü (FM2010 çizgisi): kulüp ve oyuncu adları, kulüp renkleri, stat adları. Değişiklikler "Benim paketim"e yazılır;
   paketler dosya olarak paylaşılır (Steam sürümünde Workshop). */
import { esc, tchip } from './parca.js';
import { LIG_SIRASI } from '../data/ligler.js';
import { paketleriOku } from '../core/paket.js';
import { MEVKI } from '../data/ozellikler.js';

const mv = m => `<span class="mv g-${MEVKI[m]?.grup || 'D'}">${esc(m)}</span>`;

export function editor(S, UI) {
  const D = S.D, L = paketleriOku();
  const lig = UI.edLig && D.ligler[UI.edLig] ? UI.edLig : (S.kariyer ? D.kulupler[S.kariyer.kulup].lig : LIG_SIRASI[0]);
  const kid = UI.edKulup && D.kulupler[UI.edKulup]?.lig === lig ? UI.edKulup : S.kariyer && D.kulupler[S.kariyer.kulup]?.lig === lig ? S.kariyer.kulup : D.ligler[lig].kulupler[0];
  const K = D.kulupler[kid];
  const paketler = L.length ? `<div class="tw"><table class="lt"><thead><tr><th>Paket</th><th>Yazar</th><th class="c">Oyuncu</th><th class="c">Kulüp</th><th class="c">Durum</th><th></th></tr></thead><tbody>${L.map((p, i) => `<tr>
      <td><b>${esc(p.ad)}</b>${p.kendi ? ' <span class="kyt-rozet">senin</span>' : ''}${p.aciklama ? `<div class="dim kyt-k">${esc(p.aciklama)}</div>` : ''}</td><td>${esc(p.yazar || '—')}</td>
      <td class="c">${Object.keys(p.oyuncular).length}</td><td class="c">${Object.keys(p.kulupler).length}</td>
      <td class="c"><button class="sp ${p.kapali ? '' : 'on'}" data-act="pkAcKapa" data-v="${i}">${p.kapali ? 'Kapalı' : 'Açık'}</button></td>
      <td class="r kyt-is"><button class="btn" data-act="pkIndir" data-v="${i}" title="Paket dosyası olarak indir">⤓</button><button class="btn" data-act="pkKmIndir" data-v="${i}" title="Kaptan Mecit paketi olarak kopyala ve indir (KMPAKET1)">KM</button><button class="btn" data-act="pkSil" data-v="${i}" title="Paketi kaldır">🗑</button></td></tr>`).join('')}</tbody></table></div>`
    : '<div class="bd dim">Henüz paket yok. Aşağıda bir kulübü ya da oyuncuyu düzenlediğinde “Benim paketim” kendiliğinden oluşur.</div>';
  const kulupler = D.ligler[lig].kulupler.map(id => D.kulupler[id]);
  const oyuncular = K.oyuncular.map(id => D.oyuncular[id]).filter(Boolean).sort((a, b) => (MEVKI[a.mevki]?.y ?? 0) - (MEVKI[b.mevki]?.y ?? 0) || b.ca - a.ca);
  return `<div class="ph"><h2>🛠️ Veritabanı editörü</h2><span class="dim">Değişiklikler “Benim paketim”e yazılır · paketler dosya olarak paylaşılır</span></div>
  <div class="pnl"><div class="cap">📦 Veri paketleri <span>sırayla uygulanır · sonraki öncekini ezer</span></div>${paketler}
    <div class="bd kyt-ust"><label class="btn">📂 Paket dosyası aç…<input type="file" id="paketDosya" accept=".json,.cbmpaket,.txt,application/json,text/plain" hidden></label>
    <span class="dim kyt-k">Yeni paketler yeni başlatılan oyunlara ve yüklenen kayıtlara uygulanır; açık oyunda hemen görünür.</span></div>
    <div class="bd ed-form ed-km"><label class="gen">Kaptan Mecit paketi <span class="dim">(Kaptan Mecit → Düzenle → Paketi paylaş metnini buraya yapıştır)</span><textarea id="edKmMetin" rows="2" maxlength="400000" placeholder="KMPAKET1 {…}"></textarea></label>
    <button class="btn pri" data-act="edKmAl">📥 Kaptan Mecit paketini ekle</button></div></div>
  <div class="pnl"><div class="cap">🏆 Lig adı <span>${esc(D.ligler[lig].ad)}</span></div><div class="bd ed-form ed-lig"><label class="gen">Ad<input id="edLigAd" value="${esc(D.ligler[lig].ad)}" maxlength="50"></label><button class="btn pri" data-act="edLigKaydet" data-v="${lig}">💾 Lig adını kaydet</button></div></div>
  <div class="ed-izgara">
    <div class="pnl"><div class="cap">🛡️ Kulüpler <span>${esc(D.ligler[lig].ad)}</span></div><div class="tw"><table class="lt"><tbody>${kulupler.map(k => `<tr class="click ${k.id === kid ? 'me' : ''}" data-act="edKulup" data-v="${k.id}"><td>${tchip(k)}</td><td class="dim">${esc(k.sehir || '')}</td></tr>`).join('')}</tbody></table></div></div>
    <div>
      <div class="pnl"><div class="cap">✏️ Kulüp <span>${esc(K.ad)}</span></div><div class="bd ed-form">
        <label>Ad<input id="edAd" value="${esc(K.ad)}" maxlength="40"></label>
        <label>Kısaltma<input id="edKisa" value="${esc(K.kisa)}" maxlength="4"></label>
        <label>Ana renk<input id="edR1" type="color" value="${esc(K.renk1)}"></label>
        <label>İkinci renk<input id="edR2" type="color" value="${esc(K.renk2)}"></label>
        <label class="gen">Stat<input id="edStad" value="${esc(K.stad?.ad || '')}" maxlength="60"></label>
        <div class="ed-on">Önizleme ${tchip(K)}</div>
        <button class="btn pri" data-act="edKulupKaydet" data-v="${kid}">💾 Kulübü kaydet</button>
      </div></div>
      <div class="pnl"><div class="cap">👕 Oyuncular <span>${oyuncular.length} oyuncu · adı değiştir, sonra kaydet</span></div><div class="tw"><table class="lt ed-o"><thead><tr><th>Mevki</th><th>Ad</th><th>Soyad</th><th class="c">Yaş</th></tr></thead><tbody>${oyuncular.map(o => `<tr><td>${mv(o.mevki)}</td>
        <td><input class="ed-i" data-o="${o.id}" data-f="ad" value="${esc(o.ad)}" maxlength="40"></td><td><input class="ed-i" data-o="${o.id}" data-f="soyad" value="${esc(o.soyad)}" maxlength="40"></td><td class="c">${o.yas}</td></tr>`).join('')}</tbody></table></div>
        <div class="bd"><button class="btn pri" data-act="edOyuncuKaydet" data-v="${kid}">💾 Oyuncu adlarını kaydet</button></div></div>
    </div>
  </div>`;
}
