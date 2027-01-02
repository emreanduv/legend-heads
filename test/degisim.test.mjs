/* Değişiklik kuralları (4.34): kayıt, kuralın uygulanması, "bana sor", sakatlığa ayrılan hak, yorgunluğun etkisi, iki yönlü orta saha ve ileri uç. */
import assert from 'node:assert';
import { dunyaUret } from '../src/core/dunya.js';
import { rakipTaktik, asistanKur, DIZILIS } from '../src/core/taktik.js';
import { degAl, degMotor, planYaz, DEG_DK } from '../src/core/macPlani.js';
import { yorgunluk, dikkat, uygunYedek, kuralAdayi, YORGUN, ETKISIZ } from '../src/mac/degisim.js';
import { oneriler } from '../src/mac/yardimci.js';
import { motorKur } from '../src/mac/motor.js';
import { rng } from '../src/core/rng.js';
import { DILK } from '../src/core/metin.js';
import { adBagla } from '../src/ui/adlar.js';
const D = dunyaUret(7, (await import('../src/data/turetilmis.js')).default), L = D.ligler.tr.kulupler, A = rakipTaktik(D, L[1]), R = rakipTaktik(D, L[6]);
// kayıt: kapalı başlar; açılınca üç kural da açıktır, bozuk dakika düzelir
const kar = {}; assert.equal(degMotor(kar), null); planYaz(kar, A, 'deg:acik'); const g0 = degMotor(kar); assert.ok(g0.kart.on && g0.yorgun.on && g0.etkisiz.on); assert.deepEqual([g0.kart.dk, g0.yorgun.dk, g0.etkisiz.dk], [46, 60, 70]);
planYaz(kar, A, 'deg:yorgun:dk', '7'); assert.ok(DEG_DK.includes(degMotor(kar).yorgun.dk)); planYaz(kar, A, 'deg:sor'); const sorDurum = degMotor(kar).sor; planYaz(kar, A, 'deg:sor'); assert.notEqual(!!degMotor(kar).sor, !!sorDurum);
const P = (t, x) => ({ ...t, xi: t.ilk11.map(k => D.oyuncular[k]), yedek: t.yedek.map(k => D.oyuncular[k]), gorev: {}, ...x });
const kur = (deg, s = 11, x = {}) => { const M = motorKur({ takimlar: [P(A, { deg, ...x }), P(R)], rnd: rng(s) }); M.devreBekle = false; M.adlar('A', 'B'); M.izleyici = true; M.yonetici = 0; M.benim = 0; M.baslat(0); return M; };
const adim = (M, dk) => { let i = 0; while (Math.floor(M.clock / 60) < dk && !M.bitti && i++ < 3e5) { if (M.devreArasi) M.devreDevam(); M.adim(1 / 30); } };
const deg = (sor = false) => ({ sor, kart: { on: true, dk: 46 }, yorgun: { on: true, dk: 60 }, etkisiz: { on: true, dk: 70 } });
// kapalıyken maç birebir aynı
{ const a = kur(undefined), b = kur(null); a.sonucaGit(); b.sonucaGit(); assert.deepEqual(a.sonuc(), b.sonuc()); }
// en yorgun orta saha dakikası gelince çıkar, yerine uyan biri girer, diziliş bozulmaz
{ const M = kur(deg(), 12); adim(M, 58); const n0 = M.degisiklik[0].sayi, dz = M.dz[0]; const os = M.players.filter(p => p.team === 0 && (p.hat === 'O' || p.hat === 'DO') && p.girdi == null); os.forEach((p, i) => { p.kond = i ? 0.8 : 0.5; });
  const hedef = os[0].o; adim(M, 66); assert.ok(!M.players.some(p => p.o === hedef), 'en yorgun orta saha çıktı'); assert.ok(M.degisiklik[0].sayi > n0); assert.equal(M.dz[0], dz);
  M.sonucaGit(); assert.ok(M.kalanHak(0) >= 1, 'sakatlık için bir hak kalır'); }
// "bana sor": oyuncu kendiliğinden çıkmaz, yardımcı kuralı önerir
{ const M = kur(deg(true)); adim(M, 58); M.players.filter(p => p.team === 0 && p.hat === 'O').forEach(p => { p.kond = 0.5; }); const n0 = M.degisiklik[0].sayi; adim(M, 66); assert.equal(M.degisiklik[0].sayi, n0); assert.ok(M.degSoru[0]); assert.ok(oneriler(M, 0)[0].id.startsWith('kural:')); assert.ok(!/[şğıİ]/.test(M.degSoru[0].en.replace(M.degSoru[0].aday.ad, '').replace(M.degSoru[0].giren.soyad, ''))); }
// cevapsız soru on dakikada düşer, "Geç" hemen düşürür: öbür kural sorulabilir; menajer izlemeyi bırakırsa bekleyen soru uygulanır
{ const sorulu = () => { const M = kur(deg(true)); adim(M, 58); M.players.filter(p => p.team === 0 && p.hat === 'O').forEach(p => { p.kond = 0.5; }); adim(M, 62); assert.equal(M.degSoru[0]?.kural, 'yorgun'); return M; };
  { const M = sorulu(), n0 = M.degisiklik[0].sayi, dk = M.degSoru[0].dk; adim(M, dk + 8); assert.equal(M.degSoru[0]?.kural, 'yorgun', 'soru erken düştü'); M.players.filter(p => p.team === 0 && p.hat !== 'D' && !p.gk).forEach(p => { p.pf = -5; });
    const gor = new Set(); for (let i = dk + 9; i < 90; i++) { adim(M, i); if (M.degSoru[0]) gor.add(M.degSoru[0].kural); } assert.ok(gor.has('etkisiz'), 'cevapsız soru öbür kuralı kilitledi'); assert.equal(M.degisiklik[0].sayi, n0); }
  { const M = sorulu(); M.degSoruGec(0); assert.equal(M.degSoru[0], null); }
  { const M = sorulu(), o = M.degSoru[0].o, n0 = M.degisiklik[0].sayi; M.izleyici = false; M.sonucaGit(); assert.ok(M.cikanlar[0].includes(o), 'bekleyen soru uygulanmadı'); assert.ok(M.degisiklik[0].sayi > n0); } }
// giren, kendi rolü yoksa çıkanın rolünü alır; kendi rolü varsa korur, oynayamayacağı rolü almaz
{ const M = kur(null, 11); adim(M, 50); const p = M.players.find(p => p.team === 0 && p.hat === 'O'), g = uygunYedek(M, 0, p), r = M.T[0].rol = { [p.o.id]: 'b2b' }; const id = p.o.id; assert.ok(M.degistir(0, p, g)); assert.equal(M.T[0].rol[g.id], ['DOS', 'MOS', 'OOS'].includes(g.mevki) ? 'b2b' : undefined); assert.equal(M.T[0].rol[id], 'b2b'); assert.ok(!r[g.id], 'kayıttaki roller değişmemeli'); }
{ const M = kur(null, 12); adim(M, 50); const p = M.players.find(p => p.team === 0 && p.hat === 'O'), g = uygunYedek(M, 0, p); M.T[0].rol = { [p.o.id]: 'b2b', [g.id]: 'kurucu' }; assert.ok(M.degistir(0, p, g)); assert.equal(M.T[0].rol[g.id], 'kurucu'); }
{ const M = kur(null, 12); adim(M, 50); const p = M.players.find(p => p.team === 0 && p.hat === 'O'), g = uygunYedek(M, 0, p); M.T[0].rol = { [p.o.id]: 'b2b', [g.id]: '' }; assert.ok(M.degistir(0, p, g)); assert.equal(M.T[0].rol[g.id], '', 'bilerek varsayılan seçilen korunur'); }
// yorgunluk: eşiğin üstünde bedel yok, altında artar; taze giren yarım saat artıda; maçta özelliğe yansır
{ assert.equal(yorgunluk({ kond: 0.9 }, 80), 0); assert.ok(yorgunluk({ kond: 0.6 }, 80) > yorgunluk({ kond: 0.75 }, 80)); assert.ok(yorgunluk({ kond: 0.9, girdi: 60 }, 70) < 0); assert.equal(yorgunluk({ kond: 0.9, girdi: 60 }, 95), 0);
  // izlenen oyuncu tam o dakikada sakatlanırsa (hızı ayrıca yarıya iner) ölçü bozulur: sakatlanmadığı ilk maç kullanılır
  let p, once, y0; for (let s = 11; s < 16; s++) { const M = kur(null, s); adim(M, 60); p = M.players.find(p => p.team === 0 && p.hat === 'O'); p.kond = 0.9; adim(M, 62); once = p.a.hiz; y0 = p.yorA || 0; p.kond = 0.55; adim(M, 64); if (!p.sakat) break; }
  assert.ok(!p.sakat); assert.ok(Math.abs(p.a.hiz - (once - (p.yorA - y0))) < 1e-9 && p.a.hiz < once - 0.3, `yorgun oyuncu yavaşlamalı: ${once} → ${p.a.hiz}`); }
// dikkat listesi ve yedek önerisi
{ const M = kur(null); adim(M, 62); const S = M.players.filter(p => p.team === 0 && !p.gk); S.forEach(p => { p.kond = 0.95; p.sari = 0; p.sakat = false; }); assert.equal(dikkat(M, 0).yorgun, null, 'dinç takımda yorgun yok'); assert.equal(dikkat(M, 0).kart, null);
  S[4].kond = YORGUN - 0.1; S[1].sari = 1; assert.equal(dikkat(M, 0).yorgun, S[4]); assert.equal(dikkat(M, 0).kart, S[1]); const y = uygunYedek(M, 0, S[4]); assert.ok(y && y.mevki !== 'KL' && M.yedek[0].includes(y));
  const f = kuralAdayi(M, 0, 'etkisiz'); assert.ok(!f || M.not(f.aday) < ETKISIZ); }
// roller: üç iki yönlü orta saha hücumda önde, topsuzken geride; ileri uç kanat hep daha önde
{ const as = asistanKur(D.kulupler[L[1]].oyuncular.map(x => D.oyuncular[x]), '4-3-3'), olc = rol => { const T = { ...A, ...as, dizilis: '4-3-3' }, Y = DIZILIS['4-3-3'].map(x => x[0]); let h = 0, hn = 0, u = 0, un = 0, g = 0, gn = 0;
    for (const s of [3, 4, 5, 6, 7, 8, 9]) { const M = motorKur({ takimlar: [P(T, { rol: Object.fromEntries(T.ilk11.map((id, i) => [id, rol[Y[i]]]).filter(x => x[1])) }), P(R)], rnd: rng(s) }); M.devreBekle = false; M.adlar('A', 'B'); M.izleyici = true; M.yonetici = 0; M.baslat(0); let i = 0;
      while (M.clock < 1800 && i++ < 1e5) { M.adim(1 / 30); if (i % 15 || M.duran) continue; const yon = M.players.find(p => p.team === 0 && p.gk).x < M.players.find(p => p.team === 1 && p.gk).x; const X = p => yon ? p.x : 105 - p.x;
        for (const p of M.players) if (p.team === 0) { if (p.hat !== 'D' && p.hat !== 'K2' && p.hat !== 'F' && !p.gk && M.poss?.team === 0 && X(M.poss) > 62) { h += X(p); hn++; } if ((p.hat === 'O' || p.hat === 'DO') && M.poss?.team === 1 && X(M.poss) < 40) { g += X(p); gn++; } if (p.hat === 'K2' && M.poss?.team === 1) { u += X(p) - (yon ? M.poss.x : 105 - M.poss.x); un++; } } } }
    return [h / hn, u / un, g / gn]; };
  const n = olc({}), r = olc({ MOS: 'b2b', DOS: 'b2b', 'SĞK': 'uc', SLK: 'uc' }); assert.ok(r[0] > n[0] + 2, `iki yönlü orta saha hücumda önde: ${n[0].toFixed(1)} → ${r[0].toFixed(1)}`); assert.ok(r[1] > n[1] + 0.4, `ileri uç topsuzken önde bekler: ${n[1].toFixed(1)} → ${r[1].toFixed(1)}`);
  assert.ok(r[2] < 40 && r[2] < n[2] + 2.5, `iki yönlü orta saha rakip hücumunda geri döner: ${n[2].toFixed(1)} → ${r[2].toFixed(1)}`);
  console.log(`rakip hücumda orta saha ${n[2].toFixed(1)} → ${r[2].toFixed(1)} m`);
  console.log(`orta saha hücumda ${n[0].toFixed(1)} → ${r[0].toFixed(1)} m · kanat topsuzken ${n[1].toFixed(1)} → ${r[1].toFixed(1)} m`); }
// top rakipteyken yerinin önünde kalan iki yönlü orta saha deparla döner (4.35'te on üç anın dördünde koşarak dönüyordu: 4,6-4,8 m/sn)
{ const E = []; for (let s = 3; s < 27; s++) { const M = kur(null, s); let i = 0, son = 0; while (i++ < 80000 && M.clock < 2600) { M.adim(1 / 30); if (M.duran || M.poss?.team !== 1 || M.poss.gk || i < son) continue;   // top rakip kalecideyken geri dönülecek atak yoktur
      const yon = M.players.find(p => p.team === 0 && p.gk).x < 52 ? 1 : -1, uzak = q => Math.hypot(q.x - M.poss.x, q.y - M.poss.y), p = M.players.filter(p => p.team === 0 && !p.gk).sort((a, b) => uzak(a) - uzak(b)).slice(3).find(p => p.hat === 'O'); if (!p || (yon > 0 ? p.x : 105 - p.x) < 24) continue;   // zaten kendi ceza sahası önünde olan dönmüş sayılır
      M.T[0].rol = { [p.o.id]: 'b2b' }; p.x += yon * 9; p.vx = p.vy = 0; let en = 0, ok = true; for (let k = 0; k < 30; k++) { M.adim(1 / 30); if (M.poss?.team !== 1) ok = false; en = Math.max(en, -yon * p.vx); } if (ok) E.push(en); son = i + 45; } }
  const hizli = E.filter(v => v > 5.4).length / E.length; console.log(`geri dönüşte depar %${(hizli * 100).toFixed(0)} (${E.length} an)`);
  // topa yakın ya da zaten yerinde olan az sayıda oyuncu depar atmaz (30 tohumda fren düzeltmesinden önce 67 anda 5, şimdi 81 anda 3); 4.35'teki hata %69 verirdi
  assert.ok(E.length >= 40 && hizli >= 0.9, `deparla dönmeli: ${E.map(v => v.toFixed(1))}`); }
// yazıdaki adlar bağlantı olur, yazı bozulmaz
{ const o = D.oyuncular[A.ilk11[3]], k = D.kulupler[L[2]], m = `Dün ${o.ad} ${o.soyad}'nın <golü> ${k.ad}. Bitti`, h = adBagla(D, m); assert.ok(h.includes(`data-act="oyuncu" data-v="${o.id}"`)); assert.ok(h.includes(`data-act="kulup" data-v="${k.id}"`)); assert.ok(h.includes('&lt;golü&gt;')); }
// isabet: şutların yüzde 35 kadarı kaleyi bulur (4.37: ıska payı 2,1'den 2,85'e; gol ortalaması gerçek liglerle eşit kalsın diye)
{ let sut = 0, isb = 0; for (let k = 0; k < 24; k++) { const M = motorKur({ takimlar: [P(rakipTaktik(D, L[k % 18])), P(rakipTaktik(D, L[(k * 5 + 7) % 18]))], rnd: rng(500 + k) }); M.adlar('A', 'B'); M.baslat(0); M.sonucaGit(); for (const t of [0, 1]) { sut += M.istat.sut[t]; isb += M.istat.isabet[t]; } }
  const o = isb / sut; console.log(`isabet %${Math.round(o * 100)} (${sut} şut)`); assert.ok(o > 0.31 && o < 0.43, `isabet oranı ${o.toFixed(3)}`); }
DILK.en = false; console.log('değişiklik kuralları testi tamam');
