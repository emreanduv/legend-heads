/* Yönetim tarzı (4.38): tek kaynak, eski kayıtta hiçbir seçim değişmez, hazır tarz ve geri dönüş, üç tarzla gün gün sezon:
   tam otomatikte yalnız menajerin kararları durdurur, "Bana sor" onaysız iş yapmaz, tam manuelde unutulan iş oyunu kilitlemez. */
import assert from 'node:assert';
const depo = new Map(); globalThis.localStorage = { getItem: k => depo.has(k) ? depo.get(k) : null, setItem: (k, v) => depo.set(k, String(v)), removeItem: k => depo.delete(k) };
const { dunyaUret } = await import('../src/core/dunya.js'), V = (await import('../src/data/turetilmis.js')).default, SZ = await import('../src/core/sezon.js');
const { altLigKur } = await import('../src/core/altlig.js'), { sezonSonu, yeniSezon, kisDonemi, yazKampi } = await import('../src/core/kariyer.js'), { rng, hash } = await import('../src/core/rng.js');
const { kupalariKur } = await import('../src/core/kupa.js'), G = await import('../src/core/gunluk.js'), { zorunluBekleyen, cevapla } = await import('../src/core/posta.js');
const YT = await import('../src/core/yonetimTarzi.js'), { teklifCevap, imzaCevap, sdTeklifKarari } = await import('../src/core/teklif.js'), { onayla, YONERGE_VARSAYILAN } = await import('../src/core/sd.js');
const { opsiyonBirak } = await import('../src/core/opsiyon.js'), { oyVer } = await import('../src/core/duzen.js'), { hazirlikAl } = await import('../src/core/hazirlik.js'), { progYaz, progAl } = await import('../src/core/gelisim.js');
function kur(tarz, sira = 3) {
  const D = dunyaUret(11, V); altLigKur(D); const kid = D.ligler.tr.kulupler[sira];
  const S = { D, kariyer: { kulup: kid, menajer: 'Test', sezon: null, otoKadro: true, ayar: { basin: 'oto', oto: 'oto' }, sd: { ...YONERGE_VARSAYILAN } } };
  S.kariyer.sezon = SZ.serbestKur(D, 'tr', kid, 77); kupalariKur(S.kariyer.sezon, D, { r: rng(5) }); if (tarz) YT.tarzYaz(S, tarz); G.takvimHazirla(S, { yeniKariyer: true }); if (tarz) assert.ok(yazKampi(S), 'yaz kampı'); return S;
}
/* 1) eski kayıt: okumak hiçbir şeyi değiştirmez; her eski seçim doğru satırda görünür */
{ const S = kur(null), kar = S.kariyer, once = JSON.stringify(kar);
  const h = YT.hepsi(S); YT.tarzBul(S); YT.geriVar(S); assert.equal(JSON.stringify(kar), once, 'ekranı açmak kaydı değiştirmez');
  assert.deepEqual(h, { akis: 'ben', basin: 'sor', antrenman: 'yrd', hazirlik: 'yrd', kadro: 'yrd', mac: 'yrd', alim: 'yrd', satis: 'sor', kiralik: 'sor', sozlesme: 'yrd', ekip: 'yrd', oy: 'sor' }, 'eski varsayılanlar');
  kar.ayar = { basin: 'yardimci', oto: 'mac', hepsi: { basin: 'ben', kadro: false, soz: 'menajer', prog: {} } }; kar.sd.sozlesme = 'sd'; depo.set('cbm4.otoDeg', '0');
  assert.equal(YT.isAl(S, 'akis'), 'yrd'); assert.equal(YT.isAl(S, 'mac'), 'ben', 'cihazdaki eski seçim'); assert.ok(YT.geriVar(S));
  assert.ok(YT.tarzGeri(S)); const g = YT.hepsi(S); assert.deepEqual([g.akis, g.basin, g.kadro, g.sozlesme, kar.ayar.oto], ['ben', 'ben', 'ben', 'ben', 'mac'], 'eski "hepsini bırak" geri alınır'); depo.clear(); }
/* 2) hazır tarzlar birebir tanınır, tek satır değişince Karma olur, geri dönüş bütün satırları getirir */
{ const S = kur(null), kar = S.kariyer, o = S.D.oyuncular[S.D.kulupler[kar.kulup].oyuncular[2]]; kar.taktik = { dizilis: '4-3-3' }; progYaz(o, 'pas', 'agir'); YT.isYaz(S, 'satis', 'sor'); YT.isYaz(S, 'mac', 'ben');
  const once = YT.hepsi(S), prog = JSON.stringify([progAl(o).o, progAl(o).y]); assert.equal(once.antrenman, 'ben', 'elle program varsa iş menajerdedir');
  for (const t of ['tam', 'yari', 'elle', 'tam']) { YT.tarzYaz(S, t); assert.equal(YT.tarzBul(S), t, t); }
  assert.equal(kar.taktik.dizilis, '4-3-3', 'diziliş korunur'); YT.isYaz(S, 'basin', 'ben'); assert.equal(YT.tarzBul(S), 'ozel'); YT.isYaz(S, 'basin', 'yrd'); assert.equal(YT.tarzBul(S), 'tam');
  assert.ok(progAl(o).otoO, 'program yardımcıda'); YT.tarzGeri(S); assert.deepEqual(YT.hepsi(S), once, 'seçimler geri geldi'); assert.equal(JSON.stringify([progAl(o).o, progAl(o).y]), prog, 'program geri geldi');
  assert.ok(!YT.isYaz(S, 'satis', 'ben') && !YT.isYaz(S, 'yok', 'yrd'), 'olmayan seçenek yazılmaz'); }
/* 3) maç seçimi kariyere aittir: bir kariyerin maçı ötekinin seçimini değiştirmez; maçta değişen kariyerde kalır */
{ depo.set('cbm4.otoDeg', '0'); const A = kur(null), B = kur('tam'); YT.macBasiEsle(B); assert.equal(depo.get('cbm4.otoDeg'), '1'); assert.equal(YT.isAl(A, 'mac'), 'ben', 'eski kariyerin seçimi durur');
  depo.set('cbm4.otoDeg', '0'); YT.macSonuEsle(B); assert.equal(YT.isAl(B, 'mac'), 'ben'); YT.macBasiEsle(A); assert.equal(depo.get('cbm4.otoDeg'), '0'); depo.clear(); }
/* 3b) maç içi diziliş izni: maç ekranıyla aynı anahtar; baştan kapalı, hazır tarz ve geri dönüş dokunmaz */
{ const S = kur('tam'); assert.equal(YT.isAl(S, 'dizilis'), 'ben'); YT.isYaz(S, 'dizilis', 'yrd'); assert.equal(depo.get('cbm4.otoTaktik'), '1'); assert.equal(YT.tarzBul(S), 'tam', 'izin tarzın adını değiştirmez');
  for (const t of ['elle', 'tam']) { YT.tarzYaz(S, t); assert.equal(YT.isAl(S, 'dizilis'), 'yrd'); } YT.isYaz(S, 'dizilis', 'ben'); YT.isYaz(S, 'basin', 'ben'); YT.tarzYaz(S, 'tam'); YT.tarzGeri(S); assert.equal(depo.get('cbm4.otoTaktik'), '0'); depo.clear(); }
/* 4) hazırlık: Ben seçiliyse program boş başlar */
{ const S = kur('elle'), H = hazirlikAl(S); assert.ok(H && !H.L.length, 'boş program'); YT.isYaz(S, 'hazirlik', 'yrd'); assert.ok(hazirlikAl(S).L.length > 0, 'yardımcı kurar'); assert.ok(hazirlikAl(kur('tam')).L.length > 0); }
/* 4b) yeni kariyerin ilk günü: tarz ne olursa olsun aynı kadroyla başlanır (menajerin yenileme fırsatı olmadı) */
{ const k = t => { const S = kur(t); return S.D.kulupler[S.kariyer.kulup].oyuncular.slice().sort().join(); }; assert.equal(k('elle'), k('tam'), 'ilk gün kadrosu'); assert.equal(k('yari'), k('tam')); }
/* 5) gün gün sezon */
function oyna(tarz, cevap, sezon = 1) {
  const S = kur(tarz), D = S.D, durak = {}, kid = S.kariyer.kulup, say = { gelen: 0, sdCevap: 0, onayAlim: 0, redAlim: 0, imza: 0 };
  for (let s = 0; s < sezon; s++) {
    const kar = S.kariyer, sz = kar.sezon; let guard = 0;
    while (SZ.siradaki(sz)) {
      assert.ok(guard++ < 900, tarz + ': sezon ilerlemiyor');
      for (const p of zorunluBekleyen(kar)) { const t = p.ref?.onay ? 'alim' : p.ref?.imza ? 'imza' : p.teklif ? 'teklif' : p.ref?.opsiyon ? 'opsiyon' : p.gundem ? 'oy' : 'baska'; durak[t] = (durak[t] || 0) + 1;
        if (t === 'alim') { const i = kar.bekleyen.findIndex(b => b.pid === p.ref.onay), b = kar.bekleyen[i], o = D.oyuncular[b.pid]; assert.notEqual(o.kulup, kid, 'onaydan önce alınmaz'); kar.bekleyen.splice(i, 1);
          if (cevap) { const h = onayla(D, b); if (!h) { assert.equal(o.kulup, kid); say.onayAlim++; } } else { assert.notEqual(o.kulup, kid); say.redAlim++; } cevapla(kar, x => x === p); }
        else if (t === 'imza') { const o = D.oyuncular[p.ref.imza], b = o.sozlesme.bitis; imzaCevap(S, o.id, cevap); assert.ok(cevap ? o.sozlesme.bitis > b : o.sozlesme.bitis === b, 'imza yalnız onayla'); say.imza++; }
        else if (t === 'teklif') teklifCevap(S, p.teklif, 'red'); else if (t === 'opsiyon') opsiyonBirak(S, p.ref.opsiyon); else if (t === 'oy') oyVer(S, 'evet'); else cevapla(kar, x => x === p);
      }
      assert.equal(zorunluBekleyen(kar).length, 0, 'cevap mesajı kapatır');
      const d = G.gunDurumu(S);
      if (d.tip === 'mac') { const m = d.sm, r = rng((hash(m.id) ^ 9) >>> 0), sk = SZ.hizliSkor(D, m.ev, m.dep, r); SZ.sonucIsle(sz, D, m.id, sk, [...SZ.golleriDagit(D, m.ev, sk[0], r, 0), ...SZ.golleriDagit(D, m.dep, sk[1], r, 1)]);
        const xi = D.kulupler[kid].oyuncular.slice(0, 11); G.macSonrasi(S, m, { topla: [50, 50], sut: [5, 5] }, { ilk11: xi, oynayan: xi }); kar.iliski.guven = 70; continue; }
      const yeni = G.gunGec(S, { kis: () => kisDonemi(S, [], { canli: true }) });
      for (const p of yeni) { if (/🧑‍💼 .*(kabul ettim|kapandı)/.test(p.baslik)) say.sdCevap++; assert.ok(!/undefined|NaN|\[object|null/.test(p.baslik + p.metin), 'bozuk metin: ' + p.baslik + p.metin); if (p.zorunlu) for (const e of [p.eylem, p.eylem2]) assert.ok(e?.act && e.v, 'düğmesiz soru'); }
    }
    assert.ok(D.kulupler[kid].oyuncular.length >= 18, `${tarz}: kadro ${D.kulupler[kid].oyuncular.length}`);
    say.gelen += (kar.sdRapor?.liste || []).filter(x => x.tur === 'gelen').length;
    const oz = sezonSonu(S); oz.kovuldu = false; const { tr } = yeniSezon(S, oz, { canli: true }); G.yeniSezonTakvim(S, oz, tr);
  }
  return { durak, say, S };
}
const T = oyna('tam', true), Y = oyna('yari', true), R = oyna('yari', false), E = oyna('elle', false, 2);
console.log(JSON.stringify({ tam: [T.durak, T.say], yari: [Y.durak, Y.say], yariRed: [R.durak, R.say], elle: [E.durak, E.say] }));
assert.deepEqual(T.durak, {}, 'tam otomatikte gün akışını hiçbir soru durdurmaz'); assert.ok(T.say.sdCevap > 0, 'teklifleri SD cevaplar ve yazar');
assert.ok(Y.durak.alim > 0 && Y.say.onayAlim > 0 && Y.durak.imza > 0, 'yarı yarıyada alım ve imza sorulur'); assert.equal(R.say.onayAlim, 0); assert.ok(!Y.durak.oy);
assert.ok(!E.durak.alim && !E.durak.imza, 'tam manuelde kendiliğinden alım ve yenileme yok');
assert.equal(YT.tarzBul(T.S), 'tam'); assert.equal(YT.tarzBul(Y.S), 'yari'); assert.equal(YT.tarzBul(E.S), 'elle', 'tarz sezon sonunda da aynı');
/* 6) SD'nin teklif kuralı: önemli oyuncu değerine gitmez */
{ const S = kur('tam'), B = S.D.kulupler[S.kariyer.kulup], O = B.oyuncular.map(i => S.D.oyuncular[i]).sort((a, b) => b.ca - a.ca); const k = (o, x) => sdTeklifKarari(S, { pid: o.id, ucret: 1e6 * x, deger: 1e6, tur: 0 }).k;
  assert.equal(k(O[0], 1.2), 'red'); assert.equal(k(O[0], 1.6), 'kabul'); const y = O.slice(16).find(o => O.filter(x => x.mevki === o.mevki).length > 2); if (O.length > 20 && y) { assert.equal(k(y, 1), 'kabul'); assert.equal(k(y, 0.85), 'pazarlik'); } }
console.log('yönetim tarzı testi tamam');
