/* Gerçek dünyadaki transferlerin türetilmiş kaydı: emreanduv.github.io/veri/cbm/v1/transferler.json
   Her olay: { t: tarih, k: oyuncu anahtarı, e: eski kulüp (tsdb özeti | null = bizim liglerin dışı), y: yeni kulüp, o: türetilmiş oyuncu bilgisi, tip?: 'kira' | 'donus' }.
   Gerçek isim yoktur; anahtar, oyuncuyu haftalar boyunca izlemek için kullanılan bir özettir. */
const URL_ = 'https://emreanduv.github.io/veri/cbm/v1/transferler.json';
const ANAHTAR = 'cbm4.transferler';
export const TV = {
  veri: null, durum: 'yok',
  oku() {
    if (this.veri) return this.veri;
    try { this.veri = JSON.parse(localStorage.getItem(ANAHTAR) || 'null'); } catch (e) { this.veri = null; }
    return this.veri;
  },
  async yukle() {
    if (this.durum === 'yukleniyor') return this.oku();
    this.durum = 'yukleniyor';
    try {
      const r = await fetch(URL_ + '?t=' + Math.floor(Date.now() / 3600e3), { cache: 'no-store' });
      if (!r.ok) throw new Error('HTTP ' + r.status);
      const d = await r.json(); if (!d || !Array.isArray(d.olaylar)) throw new Error('biçim');
      this.veri = d; this.durum = 'hazir';
      try { localStorage.setItem(ANAHTAR, JSON.stringify(d)); } catch (e) { /* depolama dolu */ }
    } catch (e) { this.durum = this.oku() ? 'eski' : 'hata'; }
    return this.veri;
  },
  /* belli bir tarihten sonraki olaylar, oyundaki kulüp kimlikleriyle */
  olaylar(D, sonra = '', once = '9999') {
    const v = this.oku(); if (!v) return [];
    const es = {};
    for (const K of Object.values(D.kulupler)) if (K.tsdb != null) es[K.tsdb] = K.id;
    return v.olaylar.filter(x => x.t > sonra && x.t <= once).sort((a, b) => a.t.localeCompare(b.t))
      .map(x => ({ t: x.t, k: x.k, yeni: x.y != null ? es[x.y] ?? null : null, eski: x.e != null ? es[x.e] ?? null : null, o: x.o, ...(x.tip ? { tip: x.tip } : {}) }));
  },
  sonTarih() { const v = this.oku(); return v?.olaylar?.reduce((m, x) => x.t > m ? x.t : m, '') || ''; },
};
