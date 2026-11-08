/* Challenge Modu için gerçek sezonun bütün maçları (fikstür + sonuçlar): emreanduv.github.io/veri/gercek-dunya/v1/maclar-<lig>.json
   İnternet yoksa son kaydedilen veri kullanılır. */
const KOK = 'https://emreanduv.github.io/veri/gercek-dunya/v1/';
export const GM = {
  veri: {}, durum: {}, yenile: () => {},
  oku(lig) {
    if (this.veri[lig]) return this.veri[lig];
    try { const k = JSON.parse(localStorage.getItem('cbm4.gm.' + lig) || 'null'); if (k) { this.veri[lig] = k; return k; } } catch (e) { /* depolama yok */ }
    return null;
  },
  async yukle(lig, zorla = false) {
    if (this.durum[lig] === 'yukleniyor') return this.oku(lig);
    if (!zorla && this.durum[lig] === 'hazir') return this.veri[lig];
    this.durum[lig] = 'yukleniyor';
    try {
      const r = await fetch(KOK + 'maclar-' + lig + '.json?t=' + Math.floor(Date.now() / 600e3), { cache: 'no-store' });
      if (!r.ok) throw new Error('HTTP ' + r.status);
      const d = await r.json(); if (!d || !d.maclar) throw new Error('biçim');
      this.veri[lig] = d; this.durum[lig] = 'hazir';
      try { localStorage.setItem('cbm4.gm.' + lig, JSON.stringify(d)); } catch (e) { /* depolama yok */ }
    } catch (e) { this.durum[lig] = this.oku(lig) ? 'eski' : 'hata'; }
    this.yenile();
    return this.veri[lig] || null;
  },
};
/* Avrupa kupaları lig aşaması (gerçek eşleşme ve tarihler): Serbest Sezon'un ilk yılı için */
export const AV = {
  veri: null, durum: null,
  oku() { if (this.veri) return this.veri; try { this.veri = JSON.parse(localStorage.getItem('cbm4.avrupa') || 'null'); } catch (e) { /* yok */ } return this.veri; },
  async yukle() {
    if (this.durum === 'yukleniyor') return this.oku();
    this.durum = 'yukleniyor';
    try {
      const r = await fetch(KOK + 'avrupa.json?t=' + Math.floor(Date.now() / 3600e3), { cache: 'no-store' });
      if (!r.ok) throw new Error('HTTP ' + r.status);
      const d = await r.json(); if (!d?.kupalar) throw new Error('biçim');
      this.veri = d; this.durum = 'hazir';
      try { localStorage.setItem('cbm4.avrupa', JSON.stringify(d)); } catch (e) { /* dolu */ }
    } catch (e) { this.durum = this.oku() ? 'eski' : 'hata'; }
    return this.veri;
  },
};
