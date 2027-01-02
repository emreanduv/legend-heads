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
const { depoYaz, depoYazCok, depoOku, depoOkuKesin, sonHata } = await import('../src/core/depo.js');
const K = await import('../src/core/kayit.js'), KY = await import('../src/core/kayitlar.js');
const kar = { surum: 1, tohum: 5, kulup: 'a', sezon: { tur: 'serbest', yil: 2028 } }, D = { tohum: 5, sezon: 2028 };
const depoda = () => [MEM.get('dunya')?.sezon, MEM.get('cbm4.kariyer')?.sezon.yil], ilerle = () => { D.sezon++; kar.sezon.yil++; };
let sira = Promise.resolve(); const kaydet = sure => (sira = K.dunyaSiraya(sira, kar, D, sure));
assert.equal(await kaydet(), true); assert.deepEqual(depoda(), [2028, 2028]);
// iptal: söz sonuçlanır, ikisi de eski kalır; araya giren tek başına kariyer yazımı depoya inmez
hal = 'iptal'; ilerle(); assert.equal(await kaydet(), false); hal = 'saglam';
K.kariyerYaz(kar); await new Promise(r => setTimeout(r, 20));
assert.deepEqual(depoda(), [2028, 2028]); assert.equal(LS.size, 0, 'yerel kopya da ilerlememeli');
assert.equal(await kaydet(), true); assert.deepEqual(depoda(), [2029, 2029]); assert.equal(K.dunyaBekler(), false); assert.equal(K.kariyerYaz(kar), true);
// "kariyerYaz(); dunyaKaydet();" sırası: dünya yazılamazsa kariyer tek başına ileri geçmez; dünya sıraya girmezse kariyer yine yazılır
{ const bekle = () => new Promise(r => setTimeout(r, 25)); LS.clear(); hal = 'iptal'; ilerle(); K.kariyerYaz(kar); assert.equal(await kaydet(), false); hal = 'saglam'; await bekle(); assert.deepEqual(depoda(), [2029, 2029]); assert.equal(LS.size, 0);
  D.sezon--; kar.sezon.yil--; assert.equal(await kaydet(), true); kar.not = 1; K.kariyerYaz(kar); kar.not = 2; K.kariyerYaz(kar); await bekle(); assert.equal(MEM.get('cbm4.kariyer').not, 2);
  secili = (is, k) => is === 'yaz' && k === 'dunya'; kar.not = 3; K.kariyerYaz(kar); assert.equal(await kaydet(), false); await bekle(); secili = null; assert.equal(MEM.get('cbm4.kariyer').not, 2, 'dünyasız kariyer inmemeli'); assert.equal(await kaydet(), true); }
assert.equal(K.kopukMu(kar, { sezon: 1 }), 'sezon'); assert.equal(K.kopukMu(kar, D), ''); assert.equal(K.kopukMu({ sezon: { tur: 'challenge' } }, D), '');
// ortak sıra numarası: diskte ikisi aynı numarayı taşır; tutmayan ve (numarasız eski kayıtta) günü geride kalan yakalanır
{ const a = MEM.get('dunya')._kn; assert.ok(a > 0); assert.equal(MEM.get('cbm4.kariyer')._kn, a); await kaydet(); assert.equal(MEM.get('dunya')._kn, MEM.get('cbm4.kariyer')._kn); assert.ok(MEM.get('dunya')._kn > a);
  const e = (gun, bugun, oynandi, no = []) => K.kopukMu({ _kn: no[0], gun, sezon: { tur: 'serbest', yil: 2028, maclar: oynandi ? [{ benim: true, s: [1, 0] }] : [] } }, { sezon: 2028, bugun, _kn: no[1] });
  assert.deepEqual([e('2028-08-23', '2028-08-22', 1), e('2028-08-23', '2028-06-22', 1), e('2028-06-22', '2028-05-24', 0), e('2028-08-23', '2028-08-22', 1, [5, 4]), e('2028-08-16', '2028-07-05', 0), e('2028-08-23', undefined, 1), e('2028-06-22', '2028-05-01', 0, [7, 7])], ['', 'gun', '', 'gun', 'gun', '', '']); }
// yeni sezonun ilk günü: D.bugun geçen sezonun son gününde kalır; takvim yılı liglerinde (br, sa, mx, de2) ara 45 günü geçer, yanlış alarm olmasın. Dünya gerçekten gerideyse yakalanır
{ const y = (gun, bugun, bas) => K.kopukMu({ gun, sezon: { tur: 'serbest', yil: 2028, maclar: [] } }, { sezon: 2028, bugun, pencere: bas ? { bas } : null });
  assert.deepEqual([y('2028-07-20', '2028-05-24', '2028-07-20'), y('2028-07-22', '2028-05-25', '2028-07-22'), y('2028-07-20', '2028-05-24'), y('2028-07-24', '2028-05-24', '2028-07-20'), y('2028-08-10', '2028-07-05', '2028-06-22'), y('2028-06-22', '2028-07-05', '2028-06-22')], ['', '', '', 'gun', 'gun', 'gun']); }
// eski sürüme dönülüp gelinmiş: numaralar aynı kalır ama gün ilerler; tutuyorsa sorulmaz, dünya geride kaldıysa yakalanır
{ const g = (gun, bugun, kg) => K.kopukMu({ gun, _kn: 9, _kg: kg, sezon: { tur: 'serbest', yil: 2028, maclar: [{ benim: true, s: [1, 0] }] } }, { sezon: 2028, bugun, _kn: 9 }); assert.deepEqual([g('2028-09-10', '2028-09-09', '2028-09-01'), g('2028-09-10', '2028-08-31', '2028-09-01'), g('2028-09-01', '2028-08-31', '2028-09-01')], ['', 'gun', '']); }
// arka arkaya kayıt birikmez: aynı anda en çok bir yazma sürer, bir tanesi bekler; diske son hâl iner
{ let n = 0; const o = MEM.set; MEM.set = function (k, v) { if (k === 'dunya' || k === 'cbm4.kariyer') n++; return o.call(this, k, v); };
  for (let i = 0; i < 60; i++) { kar.not = 'k' + i; K.kariyerYaz(kar); await null; } await new Promise(r => setTimeout(r, 40)); assert.ok(n <= 3, `60 küçük değişiklik ${n} yazma`); assert.equal(MEM.get('cbm4.kariyer').not, 'k59');
  n = 0; for (let i = 0; i < 60; i++) { D.not = i; if (!K.siradaMi(kar, D)) kaydet(); await null; } await sira; assert.ok(n <= 6, `60 dünya kaydı ${n} yazma`); assert.equal(MEM.get('dunya').not, 59); assert.ok(!K.siradaMi(kar, D)); assert.ok(!K.siradaMi({ ...kar }, D)); MEM.set = o; }
// önceki iş hatayla biterse kayıt yine yazılır; otomatik kayıt birikmez, sırası gelince bir kez çalışır
{ D.not = 'hata'; assert.equal(await K.dunyaSiraya(Promise.reject(new Error('x')), kar, D), true); assert.equal(MEM.get('dunya').not, 'hata');
  let s = Promise.reject(new Error('x')), n = 0; for (let i = 0; i < 20; i++) if (!K.otoSirada()) s = K.otoSiraya(s, async () => { n++; await kaydet(); }); assert.ok(K.otoSirada()); await s; assert.equal(n, 1); assert.ok(!K.otoSirada());
  s = K.otoSiraya(s, async () => { n++; throw new Error('x'); }); await s.catch(() => {}); assert.ok(!K.otoSirada(), 'hatalı otomatik kayıt sonrakileri kilitlememeli'); }
// yer yok: yeniden denenmez, söz sonuçlanır, sonraki kayıt iner
{ const a0 = acilis; hal = 'yer'; assert.equal(await kaydet(), false); assert.equal(sonHata.ad, 'QuotaExceededError'); assert.equal(acilis, a0); hal = 'saglam'; assert.equal(await kaydet(), true); assert.deepEqual(depoda(), [2029, 2029]); }
// bir kez kesilen işlem depo yeniden açılıp kendiliğinden yazılır
hal = 'kesik'; assert.equal(await kaydet(), true); assert.equal(hal, 'saglam');
// büyük kariyerin yereldeki eski kopyası, yenisi depoya inmeden silinmez
{ LS.set('cbm4.kariyer', '{"eski":1}'); const buyuk = { ...kar, dolgu: 'x'.repeat(1.1e6) }; let haber; K.kayitDinle.f = ok => { haber = ok; }; hal = 'yer'; K.kariyerYaz(buyuk); await new Promise(r => setTimeout(r, 20)); assert.ok(LS.has('cbm4.kariyer')); assert.equal(haber, false);
  hal = 'saglam'; K.kariyerYaz(buyuk); await new Promise(r => setTimeout(r, 20)); assert.ok(!LS.has('cbm4.kariyer')); assert.equal(haber, true); K.kayitDinle.f = null; }
// takılan yazma süresi dolunca bırakılır; sıradaki kayıtlar yazılır
hal = 'asili'; ilerle(); const takili = kaydet(30); await new Promise(r => setTimeout(r, 5)); assert.equal(K.dunyaBekler(), true); hal = 'saglam'; const sonraki = kaydet();
assert.deepEqual([await takili, await sonraki], [false, true]); assert.deepEqual(depoda(), [2030, 2030]);
// takılan bağlantı bırakılır: sonraki kayıt aynı ölü bağlantıda beklemez, depoyu yeniden açar
{ const a0 = acilis; hal = 'asili'; assert.equal(await kaydet(30), false); hal = 'saglam'; assert.equal(await kaydet(), true); assert.equal(acilis, a0 + 1, 'takılan bağlantı bırakılmadı'); }
// sıradayken silinen kariyer geri gelmez
{ const k2 = structuredClone(kar), D2 = structuredClone(D); let bas; const s2 = new Promise(c => { bas = c; }), y = K.dunyaSiraya(s2, k2, D2); K.kariyerSil(k2); MEM.delete('dunya'); bas(); await y; await new Promise(r => setTimeout(r, 20)); assert.ok(!MEM.has('cbm4.kariyer') && !MEM.has('dunya'), 'silinen kariyer geri geldi'); assert.equal(await kaydet(), true); }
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
// kopuk kariyerin kopyası 10 yuva doluyken de yazılır, hiçbir kaydın üstüne binmez
{ for (let i = 0; i < 12; i++) await KY.yuvaYaz({ ad: 'Y' + i, tur: 'el' }, P, {}); const n = (await KY.kayitListesi()).length; assert.ok((await KY.yuvaYaz({ ad: 'dolu', tur: 'el' }, P, {})).dolu); const m = await KY.yuvaYaz({ ad: 'Kopya', tur: 'el', tasabilir: true }, P, {}); assert.ok(m.fazla && MEM.has('yuva:' + m.id)); assert.equal((await KY.kayitListesi()).length, n + 1); }
// dosya ile liste tek işlemde: liste yazılamazsa dosya da inmez
{ const once = MEM.size; secili = (is, k) => is === 'yaz' && k === 'kayitlar'; assert.equal(await KY.yuvaYaz({ ad: 'L', tur: 'el', tasabilir: true }, P, {}), null); secili = null; assert.equal(MEM.size, once); }
// iCloud cevap vermezse yazma bırakılır, sonraki yazma denenir
{ let cagri = 0; const BL0 = await import('../src/core/bulut.js'); BL0.bulutAyarla(true); const bilgi = btoa(JSON.stringify({ t: 1, z: 0, cihaz: BL0.cihazKimligi(), meta: {} })); globalThis.window = { Capacitor: { getPlatform: () => 'ios', Plugins: { Bulut: { durum: async () => ({ var: true }), oku: async () => ({ veri: bilgi }), yaz: () => { cagri++; return cagri === 1 ? new Promise(() => {}) : Promise.resolve(); } } } } };
  const st = globalThis.setTimeout; const BL = await import('../src/core/bulut.js'); globalThis.setTimeout = (f, ms) => st(f, ms === 30000 ? 20 : ms);
  assert.equal(await BL.bulutYaz({ kariyer: kar }, {}, true), false); assert.equal(await BL.bulutYaz({ kariyer: kar }, {}, true), true); globalThis.setTimeout = st; delete globalThis.window; }
console.log('kayıt kopması testi tamam');
