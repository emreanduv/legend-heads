/* Kayıt yuvaları: 10 elle yuva + 3 otomatik; eski sınırsız kayıtlar en yeni 10'u yuvaya oturur, gerisi silinmeden "fazla" kalır. node test/kayit-yuva.test.mjs */
/* en küçük IndexedDB taklidi (depo.js yazmayı doğrulasın diye) */
const MEM = new Map();
globalThis.indexedDB = { open() { const q = {}; const db = { transaction() { const t = {}; const store = { get: k => { const r = { result: MEM.get(k) }; return r; }, getAllKeys: () => ({ result: [...MEM.keys()] }), put: (v, k) => { MEM.set(k, v); return { result: k }; }, delete: k => { MEM.delete(k); return { result: undefined }; }, clear: () => { MEM.clear(); return {}; } };
  t.objectStore = () => store; setTimeout(() => t.oncomplete?.(), 0); return t; } }; setTimeout(() => { q.result = db; q.onsuccess?.(); }, 0); return q; } };
const KY = await import('../src/core/kayitlar.js');
const { depoYaz } = await import('../src/core/depo.js');
const ok = (k, m) => { if (!k) { console.error('HATA:', m); process.exit(1); } };
const P = { kariyer: { x: 1 } }, meta = { kulupAd: 'Deneme' };
// eski sürüm: yuvasız 14 elle kayıt + 2 otomatik
const eski = Array.from({ length: 14 }, (_, i) => ({ id: 'e' + i, ad: 'Eski ' + i, tur: 'el', zaman: new Date(2026, 0, 1 + i).toISOString() }));
eski.push({ id: 'oto1', ad: 'Otomatik kayıt 1', tur: 'oto', zaman: '2026-02-01T00:00:00Z' }, { id: 'oto2', ad: 'Otomatik kayıt 2', tur: 'oto', zaman: '2026-02-02T00:00:00Z' });
await depoYaz('kayitlar', eski); for (const x of eski) await depoYaz('yuva:' + x.id, { format: 'cbm4-kayit', meta: x });
let l = await KY.kayitListesi();
const el = l.filter(x => x.tur === 'el');
ok(el.filter(x => x.yuva).length === 10, '10 yuva dolmalı');
ok(el.filter(x => x.fazla).length === 4, '4 kayıt fazla kalmalı (silinmez)');
ok(el.find(x => x.id === 'e13').yuva === 1 && el.find(x => x.id === 'e4').yuva === 10, 'en yeni 1. yuvada, 10. en yeni 10. yuvada');
ok(['e0', 'e1', 'e2', 'e3'].every(id => el.find(x => x.id === id).fazla), 'en eski 4 fazla');
ok(l.filter(x => x.tur === 'oto').every(x => x.yuva === undefined), 'otomatik kayıtlar yuvaya girmez');
ok(KY.bosYuva(l) === null, 'boş yuva yok');
// dolu iken yeni kayıt: reddedilir
ok((await KY.yuvaYaz({ ad: 'Yeni', tur: 'el' }, P, meta)).dolu, 'dolu iken yeni yuvasız kayıt reddedilmeli');
// seçilen yuvanın üstüne yaz: 3. yuva
const ucuncu = l.find(x => x.yuva === 3).id;
const m = await KY.yuvaYaz({ ad: 'Üstüne', tur: 'el', yuva: 3 }, P, meta);
l = await KY.kayitListesi();
ok(m.yuva === 3 && !l.find(x => x.id === ucuncu) && l.filter(x => x.yuva === 3).length === 1, '3. yuvanın üstüne yazılmalı, eski kayıt gitmeli');
ok(l.filter(x => x.tur === 'el' && x.yuva).length === 10, 'hâlâ 10 yuva');
// bir yuvayı sil, fazla kaydı yeniden kaydet: boş yuvaya geçer
await KY.yuvaSil(l.find(x => x.yuva === 7).id); l = await KY.kayitListesi();
ok(KY.bosYuva(l) === 7, '7. yuva boş');
ok(l.filter(x => x.fazla).length === 4, 'silme fazlaları yuvaya taşımaz (kendiliğinden değişiklik yok)');
const f = await KY.yuvaYaz({ id: 'e0', ad: 'Eski 0', tur: 'el' }, P, meta);
ok(f.yuva === 7 && !f.fazla, 'fazla kayıt yeniden kaydedilince boş yuvaya geçmeli');
// aynı yuvaya Kaydet: yuva korunur
const g = await KY.yuvaYaz({ id: 'e0', ad: 'Eski 0', tur: 'el' }, P, meta); ok(g.yuva === 7, 'Kaydet aynı yuvada kalmalı');
// otomatik kayıt 3 dosyada döner, yuvalara dokunmaz
for (let i = 0; i < 5; i++) await KY.otoKaydet(P, meta);
l = await KY.kayitListesi(); ok(l.filter(x => x.tur === 'oto').length === 3 && l.filter(x => x.tur === 'el' && x.yuva).length === 10, 'oto 3 dosya, yuvalar 10');
// artık dosyalar (listede olmayan yuva:): okunabilen geri gelir ("sığmayan"), bozuk olan silinir; dosyası olmayan satır düşer
await depoYaz('yuva:kayip', { format: 'cbm4-kayit', meta: { id: 'kayip', ad: 'Kayıp', tur: 'el', yuva: 4, zaman: '2026-03-01T00:00:00Z' }, kariyer: { x: 1 } });
await depoYaz('yuva:bozuk', { yarim: true });
l = await KY.kayitListesi(); l.push({ id: 'hayalet', ad: 'Hayalet', tur: 'el', yuva: null, fazla: true, zaman: '2026-03-02T00:00:00Z' });
ok(await KY.artikTopla(l), 'artık tarama değişiklik bulmalı');
ok(l.find(x => x.id === 'kayip')?.fazla && l.find(x => x.id === 'kayip').yuva === null, 'okunabilen artık kayıt sığmayan olarak geri gelmeli (yuvasını kapmaz)');
ok(!MEM.has('yuva:bozuk'), 'bozuk artık dosya silinmeli');
ok(!l.find(x => x.id === 'hayalet'), 'dosyası olmayan satır düşmeli');
ok(l.filter(x => x.tur === 'el' && x.yuva).length === 10, 'yuvalar değişmez');
ok(!(await KY.artikTopla(l)), 'ikinci tarama değişiklik bulmaz');
console.log('kayıt yuvaları: tamam');
