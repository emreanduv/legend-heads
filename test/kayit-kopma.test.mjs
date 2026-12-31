/* İptal edilen, takılan ya da bağlantısı kapanan yazma (4.36): sonraki kayıtlar beklemez, dünya ile kariyer birbirinden kopmaz, sağlam kayıt silinmez. */
import assert from 'node:assert';
const MEM = new Map(), LS = new Map(); let hal = 'saglam', acilis = 0, secili = null;   // secili(işlem, anahtar): yalnız o işlem iptal olur
globalThis.localStorage = { getItem: k => LS.get(k) ?? null, setItem: (k, v) => LS.set(k, String(v)), removeItem: k => LS.delete(k) };
/* gerçek IndexedDB gibi: yazılanlar işlem bitince görünür, iptalde hiçbiri görünmez; okuma/yazma anında kopyalar */
globalThis.indexedDB = { open() { const q = {}; acilis++; let kapali = false; const db = { transaction() {
  if (hal === 'kapali') { hal = 'saglam'; kapali = true; } if (kapali) throw new Error('InvalidStateError');
  const t = {}, h = hal; let is = [], bitti = false; let vur = false; const son = (ad, f) => setTimeout(() => { if (bitti) return; bitti = true; if (vur) return t.onabort?.(); f?.(); t[ad]?.(); }, 1), bak = (is2, k) => { if (secili?.(is2, k)) vur = true; };
  db.close = () => { kapali = true; }; if (h === 'yer') t.error = { name: 'QuotaExceededError' };
  t.abort = () => { if (!bitti) { bitti = true; setTimeout(() => t.onabort?.(), 0); } };
  t.objectStore = () => ({ get: k => (bak('oku', k), { result: structuredClone(MEM.get(k)) }), getAllKeys: () => ({ result: [...MEM.keys()] }), put: (v, k) => { bak('yaz', k); const c = structuredClone(v); is.push(() => MEM.set(k, c)); return { result: k }; }, delete: k => { is.push(() => MEM.delete(k)); return {}; } });
  if (h === 'iptal' || h === 'yer') son('onabort'); else if (h === 'kesik') { hal = 'saglam'; son('onabort'); } else if (h !== 'asili') son('oncomplete', () => is.forEach(f => f())); return t; } };
  setTimeout(() => { q.result = db; q.onsuccess(); }, 0); return q; } };
const { depoYaz, depoYazCok, depoOku, depoOkuKesin } = await import('../src/core/depo.js');
const K = await import('../src/core/kayit.js'), KY = await import('../src/core/kayitlar.js');
const kar = { surum: 1, tohum: 5, kulup: 'a', sezon: { tur: 'serbest', yil: 2028 } }, D = { tohum: 5, sezon: 2028 };
const depoda = () => [MEM.get('dunya')?.sezon, MEM.get('cbm4.kariyer')?.sezon.yil], ilerle = () => { D.sezon++; kar.sezon.yil++; };
let sira = Promise.resolve(); const kaydet = sure => (sira = K.dunyaSiraya(sira, kar, D, sure));
assert.equal(await kaydet(), true); assert.deepEqual(depoda(), [2028, 2028]);
// iptal: söz sonuçlanır, ikisi de eski kalır; araya giren tek başına kariyer yazımı depoya inmez
hal = 'iptal'; ilerle(); assert.equal(await kaydet(), false); hal = 'saglam';
assert.equal(K.kariyerYaz(kar), false); await new Promise(r => setTimeout(r, 20));
assert.deepEqual(depoda(), [2028, 2028]); assert.equal(LS.size, 0, 'yerel kopya da ilerlememeli');
assert.equal(await kaydet(), true); assert.deepEqual(depoda(), [2029, 2029]); assert.equal(K.dunyaBekler(), false); assert.equal(K.kariyerYaz(kar), true);
// yer yok: yeniden denenmez, söz sonuçlanır, sonraki kayıt iner
{ const a0 = acilis; hal = 'yer'; assert.equal(await kaydet(), false); assert.equal(acilis, a0); hal = 'saglam'; assert.equal(await kaydet(), true); assert.deepEqual(depoda(), [2029, 2029]); }
// bir kez kesilen işlem depo yeniden açılıp kendiliğinden yazılır
hal = 'kesik'; assert.equal(await kaydet(), true); assert.equal(hal, 'saglam');
// büyük kariyerin yereldeki eski kopyası, yenisi depoya inmeden silinmez
{ LS.set('cbm4.kariyer', '{"eski":1}'); const buyuk = { ...kar, dolgu: 'x'.repeat(1.1e6) }; let haber; K.kayitDinle.f = ok => { haber = ok; }; hal = 'yer'; K.kariyerYaz(buyuk); await new Promise(r => setTimeout(r, 20)); assert.ok(LS.has('cbm4.kariyer')); assert.equal(haber, false);
  hal = 'saglam'; K.kariyerYaz(buyuk); await new Promise(r => setTimeout(r, 20)); assert.ok(!LS.has('cbm4.kariyer')); assert.equal(haber, true); K.kayitDinle.f = null; }
// takılan yazma süresi dolunca bırakılır; sıradaki kayıtlar yazılır
hal = 'asili'; ilerle(); const takili = kaydet(30); await new Promise(r => setTimeout(r, 5)); assert.equal(K.dunyaBekler(), true); hal = 'saglam'; const sonraki = kaydet();
assert.deepEqual([await takili, await sonraki], [false, true]); assert.deepEqual(depoda(), [2030, 2030]);
// kapanan bağlantı bir kez yeniden açılır
const once = acilis; hal = 'kapali'; ilerle(); assert.equal(await kaydet(), true); assert.deepEqual([acilis, ...depoda()], [once + 1, 2031, 2031]);
// yazılamayan değer (kopyalanamaz): öteki anahtar da yazılmaz
assert.equal(await depoYazCok([['dunya', { sezon: 9 }], ['cbm4.kariyer', { f() {} }]]), false); assert.equal(MEM.get('dunya').sezon, 2031); assert.equal(await depoYaz('dunya', D), true);
// okunamadı ile yok ayrıdır
assert.equal(await depoOkuKesin('olmayan'), null); hal = 'iptal'; await assert.rejects(depoOkuKesin('dunya')); assert.equal(await depoOku('dunya'), null); await assert.rejects(K.kariyerYukle()); hal = 'saglam';
// yuva: yazma olmazsa üstüne yazılacak eski kayıt durur; okunamayan dosya silinmez, liste ezilmez
const P = { kariyer: { x: 1 } }, m1 = await KY.yuvaYaz({ ad: 'Bir', tur: 'el', yuva: 1 }, P, {}); assert.ok(MEM.has('yuva:' + m1.id));
const liste = await KY.kayitListesi(), asil = MEM.get('kayitlar'); hal = 'iptal'; await assert.rejects(KY.kayitListesi()); hal = 'saglam'; assert.equal(MEM.get('kayitlar'), asil); assert.equal(liste.length, 1);
secili = (is, k) => is === 'yaz' && k.startsWith('yuva:'); assert.equal(await KY.yuvaYaz({ ad: 'İki', tur: 'el', yuva: 1 }, P, {}), null); assert.ok(MEM.has('yuva:' + m1.id), 'eski kayıt durmalı');
MEM.set('yuva:saglam', { format: 'cbm4-kayit', meta: { id: 'saglam', tur: 'el', ad: 'S' }, kariyer: {} });
secili = (is, k) => is === 'oku' && k === 'yuva:saglam'; await KY.artikTopla(await KY.kayitListesi()); assert.ok(MEM.has('yuva:saglam'), 'okunamayan dosya silinmemeli'); secili = null;
console.log('kayıt kopması testi tamam');
