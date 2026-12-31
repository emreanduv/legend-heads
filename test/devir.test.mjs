/* Yardımcıya devir (4.34): kadroyu o kurunca oyuncu rolleri kaybolmaz; "İşleri geri al" kişisel antrenman programlarını geri getirir. */
import assert from 'node:assert';
import { dunyaUret } from '../src/core/dunya.js';
import { asistanKur, taktikHazirla, rolDevret, yerRolYenile, rolAyarla, rolBul, DIZILIS } from '../src/core/taktik.js';
import { progAl, progYaz, programlar, yardimciAyarla, programlariSakla, programlariGeri } from '../src/core/gelisim.js';
import { rng } from '../src/core/rng.js';
const D = dunyaUret(7, (await import('../src/data/turetilmis.js')).default), Y = DIZILIS['4-3-3'].map(x => x[0]), ISTE = { DOS: 'b2b', MOS: 'b2b', 'SĞK': 'uc', SLK: 'uc', SF: 'uc' };
let degisen = 0, tutan = 0, yer = 0;
for (const kid of D.ligler.tr.kulupler.slice(0, 6)) {
  const O = D.kulupler[kid].oyuncular.map(i => D.oyuncular[i]), r = rng(kid.length * 97 + O.length); let T = taktikHazirla(D, kid, { ...asistanKur(O, '4-3-3'), dizilis: '4-3-3', rol: {} });
  T.ilk11.forEach((id, i) => { const k = ISTE[Y[i]]; if (k && rolBul(D.oyuncular[id].mevki, k)) T.rol[id] = k; }); T = yerRolYenile(T);
  const ilk = { ...T.rol }, say = T => T.ilk11.filter((id, i) => ISTE[Y[i]] && T.rol[id] === ISTE[Y[i]]).length, olur = T => T.ilk11.filter((id, i) => ISTE[Y[i]] && rolBul(D.oyuncular[id].mevki, ISTE[Y[i]])).length;
  for (let g = 0; g < 30; g++) {                             // form ve sakatlık değişir, yardımcı kadroyu yeniden kurar (main.js asistanSessiz ile aynı sıra)
    for (const o of O) { o.kondisyon = 60 + r() * 40; o.form = [5.5 + r() * 2.5, 5.5 + r() * 2.5]; o.sakat = r() < 0.12 ? { ad: 'x', gun: 5 } : null; }
    const once = T.ilk11; T = taktikHazirla(D, kid, T); const y = asistanKur(O, T.dizilis, undefined, { gunluk: true, yardimci: 14 }); T = taktikHazirla(D, kid, { ...T, ...y, ...rolDevret(D, T, y.ilk11) });
    if (once.some((x, i) => x !== T.ilk11[i])) degisen++; tutan += say(T); yer += olur(T);
    T.ilk11.forEach((id, i) => { if (ISTE[Y[i]] && rolBul(D.oyuncular[id].mevki, ISTE[Y[i]])) assert.ok(T.rol[id], `rol kayboldu: ${kid}, gün ${g}, ${Y[i]}`); });
  }
  for (const id in ilk) assert.equal(T.rol[id], ilk[id], 'eski oyuncunun rolü değişmemeli');
  O.forEach(o => { o.sakat = null; });
}
assert.ok(degisen > 60, 'kadro gerçekten değişmeli'); assert.ok(tutan / yer > 0.9, `istenen rol tutulmalı: ${tutan}/${yer}`);   // kalan pay: iki yerde de oynayan oyuncu kendi rolünü saklar
{ const L = Object.values(D.oyuncular), a = L.find(o => o.mevki === 'MOS'), b = L.find(o => o.mevki === 'MOS' && o !== a), s = L.find(o => o.mevki === 'STP'), rol = { [a.id]: 'b2b' }, T = { dizilis: '4-3-3', ilk11: [a.id], rol };
  assert.equal(rolDevret(D, T, [b.id]).rol[b.id], 'b2b'); assert.equal(rolDevret(D, { ...T, rol: { ...rol, [b.id]: 'kurucu' } }, [b.id]).rol[b.id], 'kurucu'); assert.ok(!rol[b.id]);
  const x = rolDevret(D, T, [s.id]); assert.ok(!x.rol[s.id], 'stoper b2b olamaz'); assert.equal(rolDevret(D, { ...T, ...x, ilk11: [s.id] }, [b.id]).rol[b.id], 'b2b', 'araya giren rolü unutturmaz');
  assert.ok(!rolDevret(D, { ...T, ...x, ilk11: [s.id], dizilis: '4-4-2' }, [b.id]).rol[b.id], 'diziliş değişince yerin rolü taşınmaz'); assert.deepEqual(yerRolYenile({ ...T, ...x, rol: { [a.id]: 'kurucu' } }).yerRol.r, ['kurucu']); }
// menajer verdiği rolü varsayılana döndürürse rol geri gelmez: ne hemen, ne yardımcı kadroyu kurunca, ne araya başkası girip çıkınca
{ const kid = D.ligler.tr.kulupler[3], O = D.kulupler[kid].oyuncular.map(i => D.oyuncular[i]), kur = f => T => taktikHazirla(D, kid, yerRolYenile(f(T))), yar = T => { const t = taktikHazirla(D, kid, T), y = asistanKur(O, t.dizilis); return taktikHazirla(D, kid, { ...t, ...y, ...rolDevret(D, t, y.ilk11) }); };
  let T = kur(t => t)({ ...asistanKur(O, '4-3-3'), dizilis: '4-3-3', rol: {} }); const i = Y.indexOf('MOS'), id = T.ilk11.find((x, j) => Y[j] === 'MOS' && rolBul(D.oyuncular[x].mevki, 'b2b')) ?? T.ilk11[i], yer = T.ilk11.indexOf(id);
  for (let k = 0; k < 3; k++) { T = kur(t => rolAyarla(t, id, 'b2b'))(T); assert.equal(T.rol[id], 'b2b'); T = yar(T); assert.equal(T.rol[id], 'b2b'); T = kur(t => rolAyarla(t, id, ''))(T); assert.ok(!T.rol[id], 'varsayılana dönmeli'); T = yar(T); assert.ok(!T.rol[id], 'yardımcı kurunca geri geldi'); }
  D.oyuncular[id].sakat = { ad: 'x', gun: 5 }; T = yar(T); const yeni = T.ilk11[yer]; assert.notEqual(yeni, id); assert.ok(!T.rol[yeni], 'boşaltılan yer eski rolü vermez');
  T = kur(t => rolAyarla(t, yeni, 'b2b'))(T); D.oyuncular[id].sakat = null; T = kur(t => ({ ...t, ilk11: t.ilk11.map((x, j) => j === yer ? id : x === id ? yeni : x), yedek: t.yedek.map(x => x === id ? yeni : x) }))(T); T = yar(T); assert.ok(!T.rol[id], 'bilerek varsayılan seçilen oyuncu dönünce de varsayılan oynar'); }
// elle yer değişikliği: rolsüz oyuncu, geçtiği yerin rolünü almaz; kulübeden giren alır. Roller oyuncuyla gider
{ const L = Object.values(D.oyuncular), [a, b, c] = L.filter(o => o.mevki === 'MOS').map(o => o.id), T = yerRolYenile({ dizilis: '4-3-3', ilk11: [a, b], rol: { [a]: 'b2b' } }), kur = (ilk11, t = T) => { const n = yerRolYenile({ ...t, ilk11 }, t.ilk11); return { ...n, ...rolDevret(D, n, ilk11) }; };
  const s = kur([b, a]); assert.deepEqual([s.rol[a], s.rol[b] ?? null], ['b2b', null], 'yer değiştiren rolsüz oyuncu b2b olmaz'); assert.deepEqual(s.yerRol.r, [null, 'b2b']); assert.equal(kur([a, b], s).rol[b] ?? null, null, 'geri alınca da');
  assert.equal(kur([c, b]).rol[c], 'b2b', 'kulübeden giren yerin rolünü alır');
  // eski sürümde (yalnız rol kaydını siler, yer kaydını bilmez) bırakılan rol yeni sürümde geri gelmez; dokunulmayan rol durur
  const e = JSON.parse(JSON.stringify(kur([a, b]))); delete e.rol[a]; assert.ok(!rolDevret(D, e, [a, b]).rol[a], 'bırakılan rol geri geldi'); assert.ok(!yerRolYenile(e).yerRol.r[0]); assert.equal(rolDevret(D, kur([a, b]), [a, b]).rol[a], 'b2b'); }
// programlar
{ const kid = D.ligler.tr.kulupler[2], kar = { kulup: kid }, O = D.kulupler[kid].oyuncular.map(i => D.oyuncular[i]).filter(o => o.oz && o.mevki !== 'KL'), [a, b, c, d] = O, oku = o => { const s = progAl(o); return [s.otoO ? 'oto' : s.o, s.otoY ? 'oto' : s.y]; };
  const pa = programlar(a).find(k => k !== progAl(a).o); progYaz(a, pa, 'oto'); progYaz(b, programlar(b)[1]); progYaz(c, programlar(c)[2]); const ea = oku(a), eb = oku(b), ed = oku(d);
  const P = programlariSakla(D, kar); assert.ok(P[a.id] && P[b.id] && P[c.id] && !P[d.id]); yardimciAyarla(D, kar); assert.deepEqual(oku(a), ['oto', 'oto']); progYaz(b, programlar(b)[3]); const yb = oku(b); c.kulup = '-';
  programlariGeri(D, kar, JSON.parse(JSON.stringify(P))); c.kulup = kid; assert.deepEqual(oku(a), ea); assert.notDeepEqual(eb, yb); assert.deepEqual(oku(b), yb, 'sonradan elle verilen program korunur'); assert.deepEqual(oku(d), ed); programlariGeri(D, kar, undefined); }
console.log(`devir testi tamam · ${degisen}/180 kez kadro değişti, istenen rol ${tutan}/${yer}`);
