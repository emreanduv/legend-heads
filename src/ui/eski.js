/* iOS 15.0–15.3 karşılıkları: uygulamanın en düşük sürümü iOS 15.0, bu üç işlev 15.4'te geldi. Her şeyden önce yüklenir. */
const ekle = (o, ad, f) => { if (!o[ad]) Object.defineProperty(o, ad, { value: f, writable: true, configurable: true }); };
function at(i) { i = Math.trunc(i) || 0; if (i < 0) i += this.length; return i < 0 || i >= this.length ? undefined : this[i]; }
ekle(Array.prototype, 'at', at); ekle(String.prototype, 'at', at);
ekle(Array.prototype, 'findLastIndex', function (f, t) { for (let i = this.length - 1; i >= 0; i--) if (f.call(t, this[i], i, this)) return i; return -1; });
/* yalnız taktik gibi düz veri kopyalanıyor */
ekle(globalThis, 'structuredClone', x => x === undefined ? x : JSON.parse(JSON.stringify(x)));
