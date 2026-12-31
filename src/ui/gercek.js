/* 🌍 Gerçek Dünya: gerçek maç sonuçları, puan durumları ve fikstür.
   Veri hattı: emreanduv.github.io/araclar/gercek_dunya.py → yalnız serbest lisanslı açık kaynaklar
   (openfootball kamu malı, Vikipedi CC BY-SA, Wikidata CC0) → GitHub Pages JSON.
   Dosyada gerçek kulüp/lig adı yoktur: kulüpler anahtarla gelir, burada oyunun türetilmiş adlarıyla gösterilir. */
import { DILK } from '../core/metin.js';
import { esc, tchip } from './parca.js';
import { gercekHaberler } from '../core/haberUret.js';

export const GD = {
  url: 'https://emreanduv.github.io/veri/gercek-dunya/v1/ligler.json',
  kulup: () => null, lig_: () => null, transferler: () => [], dunya: () => null,                        // main.js bağlar: anahtar → oyundaki kulüp, kod → oyundaki lig
  veri: null, durum: 'bos', hata: '', lig: 'tr', gor: 'tablo', son: 0, yenile: () => {},
  init(yenile) {
    this.yenile = yenile;
    try { const k = JSON.parse(localStorage.getItem('cbm.gd') || 'null'); if (k) { this.veri = k.veri || null; this.lig = k.lig || 'tr'; this.gor = k.gor || 'tablo'; if (this.veri) this.durum = 'hazir'; } } catch (e) { /* depolama yok */ }
  },
  kaydet() { try { localStorage.setItem('cbm.gd', JSON.stringify({ veri: this.veri, lig: this.lig, gor: this.gor })); } catch (e) { /* depolama yok */ } },
  async yukle(zorla) {
    if (this.durum === 'yukleniyor' || this.durum === 'yenileniyor') return;
    if (!zorla && Date.now() - this.son < 10 * 60e3) return;      // son denemeden 10 dk geçmeden kendiliğinden tekrar denemez (hata döngüsü olmasın)
    this.durum = this.veri ? 'yenileniyor' : 'yukleniyor'; this.son = Date.now(); queueMicrotask(this.yenile);
    try {
      const r = await fetch(this.url + '?t=' + Math.floor(Date.now() / 300e3), { cache: 'no-store' });
      if (!r.ok) throw new Error('HTTP ' + r.status);
      const d = await r.json(); if (!d || !Array.isArray(d.ligler)) throw new Error('biçim');
      this.veri = d; this.durum = 'hazir'; this.hata = ''; this.kaydet();
    } catch (e) {
      this.hata = this.veri ? 'Bağlantı yok; son kaydedilen veri gösteriliyor.' : 'Veri alınamadı. İnternet bağlantınızı kontrol edip yeniden deneyin.';
      this.durum = this.veri ? 'hazir' : 'hata';
    }
    this.yenile();
  },
  L() { const v = this.veri; if (!v) return null; return v.ligler.find(l => l.kod === this.lig) || v.ligler[0]; },
  saat(z) { if (!z) return '—'; const d = new Date(z); if (isNaN(d)) return '—'; return d.toLocaleDateString('tr-TR', { day: 'numeric', month: 'short', weekday: 'short' }) + ' ' + d.toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' }); },
  gun(z) { const d = new Date(z); return isNaN(d) ? '' : d.toLocaleDateString('tr-TR', { day: 'numeric', month: 'short' }); },
  pills() {
    const v = this.veri; const ligs = v ? v.ligler : [{ kod: 'tr', ad: 'Anadolu Ligi' }];
    return ligs.map(l => `<button class="sp ${this.lig === l.kod ? 'on' : ''}" data-act="gdLig" data-v="${l.kod}">${esc(this.lig_(l.kod)?.ad || l.ad || l.kod)}</button>`).join('') +
      `<span class="sp ayrac">|</span>` + [['haber', '📰 Haberler'], ['tablo', '🏆 Puan durumu'], ['sonuc', '📋 Sonuçlar'], ['fikstur', '📅 Fikstür']].map(x => `<button class="sp ${this.gor === x[0] ? 'on' : ''}" data-act="gdGor" data-v="${x[0]}">${x[1]}</button>`).join('');
  },
  takim(k) { const K = this.kulup(k); return K ? tchip(K) : `<span class="gdt">${typeof k === 'string' ? esc(k) : '—'}</span>`; },
  tablo(L) {
    const n = L.tablo.length, z = p => p === 1 ? 'z-champ' : p <= 4 ? 'z-eu' : p > n - 3 ? 'z-rel' : '';
    const fm = f => `<span class="form">${(f || '').split('').map(x => `<i class="fm ${x}">${x}</i>`).join('') || '<span class="faint">—</span>'}</span>`;
    return `<div class="tw"><table class="lt"><thead><tr><th class="r">Sıra</th><th>Takım</th><th class="c">${DILK.en ? 'P' : 'O'}</th><th class="c">${DILK.en ? 'W' : 'G'}</th><th class="c">${DILK.en ? 'D' : 'B'}</th><th class="c">${DILK.en ? 'L' : 'M'}</th><th class="c">${DILK.en ? 'F' : 'A'}</th><th class="c">${DILK.en ? 'A' : 'Y'}</th><th class="c">Av</th><th class="c">P</th><th class="c">Form</th></tr></thead><tbody>
    ${L.tablo.map(r => `<tr class="${z(r.sira)}"><td class="r pos">${r.sira}.</td><td>${this.takim(r.k ?? r.takim)}</td><td class="c">${r.o}</td><td class="c">${r.g}</td><td class="c">${r.b}</td><td class="c">${r.m}</td><td class="c">${r.a}</td><td class="c">${r.y}</td><td class="c">${r.av > 0 ? '+' : ''}${r.av}</td><td class="c"><b class="pts">${r.p}</b></td><td class="c">${fm(r.form)}</td></tr>`).join('')}</tbody></table></div>`;
  },
  maclar(ms, sonuc) {
    if (!ms.length) return `<div class="bd dim">${sonuc ? 'Bu sezon henüz maç oynanmadı.' : 'Fikstürde oynanacak maç görünmüyor.'}</div>`;
    let son = '', out = '';
    for (const m of ms) {
      const h = m.hafta ? m.hafta + '. hafta' : '';
      if (h !== son) { out += `<tr><td colspan="3" class="hafta">${h || 'Hafta bilinmiyor'}</td></tr>`; son = h; }
      const mid = m.s ? `<span class="scr">${m.s[0]} - ${m.s[1]}</span>` : m.durum === 'canli' ? `<span class="scr canli">CANLI</span>` : `<span class="scr saat">${this.saat(m.zaman)}</span>`;
      out += `<tr><td class="r">${this.takim(m.evk ?? m.ev)}${m.s ? `<div class="dim" style="font-size:max(11px,calc(12px*var(--yazi)))">${this.gun(m.zaman)}</div>` : ''}</td><td class="c">${mid}</td><td>${this.takim(m.depk ?? m.dep)}</td></tr>`;
    }
    return `<div class="tw"><table class="gdm"><tbody>${out}</tbody></table></div>`;
  },
  ekran() {
    this.yukle(false);
    const v = this.veri, L = this.L();
    const not = `<p class="dipnot">Gerçek maç sonuçları ve fikstür; puan durumu bu sonuçlardan hesaplanır, resmî tabloyla anlık farklar olabilir (ertelenen maç, puan silme cezası vb.). Veri: openfootball (kamu malı), Vikipedi (CC BY-SA) ve Wikidata (CC0) açık kaynaklarından, saatte bir güncellenir. Kulüpler oyundaki türetilmiş adlarıyla gösterilir; Champion Battle Manager'ın gerçek ligler, kulüpler ve kişilerle bağlantısı yoktur.</p>`;
    if (!v) return `<div class="ph"><h2>🌍 Gerçek Dünya</h2></div><div class="pnl"><div class="bd">${this.durum === 'hata' ? `<p>${esc(this.hata)}</p><div class="row"><button class="btn pri" data-act="gdYenile">Yeniden dene</button></div>` : '<p class="dim">Gerçek sonuçlar yükleniyor…</p>'}</div></div>${not}`;
    const upd = v.guncel ? 'Güncelleme: ' + this.saat(v.guncel) : '';
    const yen = `<button class="btn kucuk" data-act="gdYenile">${this.durum === 'yenileniyor' ? 'Yenileniyor…' : '↻ Yenile'}</button>`;
    const head = h => `<div class="ph"><h2>${h}</h2><span class="r">${upd} ${yen}</span></div>`;
    const LL = this.lig_(L.kod) || L;
    const ust = `🌍 ${esc(LL.ad || L.kod)} · ${esc(LL.ulke || '')} · ${esc(L.sezon)}`;
    let inner;
    if (this.gor === 'haber') {
      const H = gercekHaberler(v, k => this.kulup(k), kod => this.lig_(kod), this.transferler(), this.dunya());
      const kart = h => `<div class="hb gd-hb ${h.onem >= 2 ? 'onemli' : ''}"><div class="hb-ust"><span class="hb-kat">${esc({ lig: '🏆 Lig', ozet: '📋 Hafta özeti', transfer: '🔁 Transfer' }[h.kat] || 'Haber')}</span>${h.lig ? `<span class="dim">${esc(this.lig_(h.lig)?.ad || h.lig)}</span>` : ''}<span class="dim">${this.gun(h.zaman)}</span></div><h3>${esc(h.baslik)}</h3><p>${esc(h.metin)}${h.detay ? ' ' + esc(h.detay) : ''}</p></div>`;
      inner = head('🌍 Gerçek dünyadan haberler') + `<div class="hb-akis gd-akis">${H.length ? H.map(kart).join('') : '<div class="pnl"><div class="bd dim">Henüz haber yok.</div></div>'}</div><p class="dipnot" style="color:#cfe3d6">Bu haberleri oyun, açık verideki olgulardan (skorlar, puan durumu, kadro değişimleri) kendisi yazar; hiçbir haber sitesinden metin alınmaz. Adlar oyunun türetilmiş adlarıdır.</p>`;
    } else if (this.gor === 'sonuc') inner = head(`${ust} · Son sonuçlar`) + `<div class="pnl">${this.maclar(L.sonuclar, true)}</div>`;
    else if (this.gor === 'fikstur') inner = head(`${ust} · Fikstür`) + `<div class="pnl">${this.maclar(L.fikstur, false)}</div>`;
    else inner = head(`${ust} · Puan durumu${L.hafta ? ' · ' + L.hafta + '. hafta' : ''}`) + (L.tablo.length ? this.tablo(L) + `<div class="legend"><span class="lg"><i style="background:var(--green)"></i>Lider</span><span class="lg"><i style="background:#6f9fc7"></i>İlk dört</span><span class="lg"><i style="background:var(--red)"></i>Son üç</span></div>` : '<div class="pnl"><div class="bd dim">Puan durumu henüz oluşmadı.</div></div>');
    return `${this.hata ? `<div class="pnl" style="margin-bottom:8px"><div class="bd" style="padding:8px 12px">${esc(this.hata)}</div></div>` : ''}<div class="dark"><div class="inner">${inner}</div></div>${not}`;
  },
  eylem(act, v) {
    if (act === 'gdLig') { this.lig = v; this.kaydet(); return true; }
    if (act === 'gdGor') { this.gor = v; this.kaydet(); return true; }
    if (act === 'gdYenile') { this.yukle(true); return true; }
    return false;
  },
};
