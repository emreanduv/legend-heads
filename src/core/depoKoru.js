/* localStorage doluluk koruması (Emre, 25 Ara 2026: "Modern seçip kaydediyorum, gene Klasik kalıyor").
   iPhone'da localStorage ~5 MB; kariyer kaydı ve indirilen gerçek veri önbellekleri (transferler, gerçek maçlar) onu doldurunca
   küçük ayar yazımları (maç görünümü, hız, kamera…) sessizce düşüyordu. Bütün bu veriler IndexedDB'de de durur ya da yeniden
   indirilebilir: yazım dolulukla düşerse önce önbellekler, sonra kariyerin localStorage kopyası boşaltılır ve yazım bir kez daha denenir. */
const BOSALT = [/^cbm4\.gm\./, /^cbm4\.avrupa$/, /^cbm4\.transferler$/, /^cbm4\.kariyer$/];
export function depoKoruKur() {
  if (typeof Storage === 'undefined' || Storage.prototype.__cbmKoru) return;
  const asil = Storage.prototype.setItem;
  Storage.prototype.__cbmKoru = 1;
  Storage.prototype.setItem = function (k, v) {
    try { return asil.call(this, k, v); } catch (e) {
      if (this !== globalThis.localStorage) throw e;
      for (const re of BOSALT) {
        for (let i = this.length - 1; i >= 0; i--) { const a = this.key(i); if (a && a !== k && re.test(a)) try { this.removeItem(a); } catch (e2) { /* */ } }
        try { return asil.call(this, k, v); } catch (e3) { /* bir sonraki grubu boşalt */ }
      }
      throw e;
    }
  };
}
depoKoruKur();
