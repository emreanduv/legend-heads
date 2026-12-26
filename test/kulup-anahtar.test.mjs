/* Kadro verisi yenilenip numaralar kayınca: düzenleyici paketleri ve 1923 Yolu aynı kulüpte kalır */
const depo = new Map(); globalThis.localStorage = { getItem: k => depo.get(k) ?? null, setItem: (k, v) => depo.set(k, String(v)), removeItem: k => depo.delete(k) };
const { dunyaUret } = await import('../src/core/dunya.js'), { altLigKur } = await import('../src/core/altlig.js'), PK = await import('../src/core/paket.js'), YOL = await import('../src/core/yol1923.js');
const T = (await import('../src/data/turetilmis.js')).default, iste = (k, m) => { if (!k) throw new Error(m); };
const kur = k => { const D = dunyaUret(5, k); altLigKur(D); return D; };
const K2 = structuredClone(T); for (const l of Object.values(K2.ligler)) { const id = l.kulupler.map(k => k.id); l.kulupler.forEach((k, i) => { k.id = id[(i + 1) % id.length]; }); }
const A = kur(T), B = kur(K2), ben = A.ligler.tr.kulupler[4], t = A.kulupler[ben].tsdb;
iste(B.kulupler[ben].tsdb !== t, 'deneme numarası kaymadı');
/* paket */
iste(PK.kulupDuzenle(A, ben, { ad: 'Deneme Spor', kisa: 'DNM' }) && A.kulupler[ben].ad === 'Deneme Spor', 'düzenleme');
PK.uygula(B); const D2 = Object.values(B.kulupler).filter(k => k.ad === 'Deneme Spor'); iste(D2.length === 1 && D2[0].tsdb === t, 'ad başka kulübe geçti');
const s = PK.suz(JSON.parse(PK.paketDosyasi(PK.paketleriOku()[0]))); iste(s.kulupler[`t${t}`]?.kisa === 'DNM', 'dosyaya yazılmıyor');
iste(PK.kmPaketi(s, B).includes('Deneme Spor'), 'Kaptan Mecit paketi');
/* eski paket: numarayla okunur, düzenlenince taşınır */
{ const L = PK.paketleriOku(), id = A.ligler.tr.kulupler[7]; L.find(p => p.kendi).kulupler[id] = { ad: 'Eski Ad', renk1: '#112233' }; PK.paketleriYaz(L); PK.uygula(A); iste(A.kulupler[id].ad === 'Eski Ad', 'eski paket okunmuyor');
  PK.kulupDuzenle(A, id, { kisa: 'ESK' }); const p = PK.paketleriOku().find(p => p.kendi), x = p.kulupler[PK.kulupAnahtar(A.kulupler[id])]; iste(!p.kulupler[id] && x.ad === 'Eski Ad' && x.kisa === 'ESK' && x.renk1 === '#112233', 'eski anahtar taşınmadı'); }
/* 2. lig kulübünün tsdb'si yok: numarayla */
{ const id = Object.values(A.kulupler).find(k => k.tsdb == null && k.lig !== 'yd')?.id; if (id) iste(PK.kulupDuzenle(A, id, { ad: 'Alt Lig Spor' }) && PK.paketleriOku().find(p => p.kendi).kulupler[id]?.ad === 'Alt Lig Spor', '2. lig'); }
/* 1923 Yolu */
const y = YOL.yeni(ben, t); y.i = 12; iste(YOL.esle(y, B) && B.kulupler[y.ben].tsdb === t && y.i === 12 && YOL.oku().ben === y.ben, 'yol başka kulübe geçti');
const e = { ben, i: 3, son: [], oyn: 3, gal: 3 }; iste(YOL.esle(e, A) && e.t === t && YOL.esle(e, B) && B.kulupler[e.ben].tsdb === t, 'eski yol kaydı');
/* eski kayıt ilk kez kaymış (güncel) veriyle açılırsa da kendi kulübünü bulur: numara önce oyunun kendi verisinde aranır */
{ const e2 = { ben, i: 3, son: [], oyn: 3, gal: 3 }; iste(YOL.esle(e2, B) && e2.t === t && B.kulupler[e2.ben].tsdb === t && e2.i === 3, 'eski yol kaydı güncel veride başka kulübe geçti');
  iste(PK.paketKulup(B, ben)?.tsdb === t, 'eski paket güncel veride başka kulübe geçti');
  const L = PK.paketleriOku(), p = L.find(p => p.kendi), id = A.ligler.tr.kulupler[9], t9 = A.kulupler[id].tsdb; p.kulupler[id] = { renk1: '#445566' }; PK.paketleriYaz(L); const K9 = Object.values(B.kulupler).find(k => k.tsdb === t9);
  PK.kulupDuzenle(B, K9.id, { kisa: 'DKZ' }); const p2 = PK.paketleriOku().find(p => p.kendi); iste(!p2.kulupler[id] && p2.kulupler[`t${t9}`].renk1 === '#445566' && p2.kulupler[`t${t9}`].kisa === 'DKZ', 'eski düzenleme taşınmadı'); }
iste(!YOL.esle({ ben: 'yok', t: -1 }, A) && !YOL.esle(null, A), 'olmayan kulüp');
console.log('kulüp anahtarı tamam');
