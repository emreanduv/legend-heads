/* Değişiklik kuralları (4.34): kayıt, kuralın uygulanması, "bana sor", sakatlığa ayrılan hak, yorgunluğun etkisi, iki yönlü orta saha ve ileri uç. */
import assert from 'node:assert';
import { dunyaUret } from '../src/core/dunya.js';
import { rakipTaktik, asistanKur, DIZILIS } from '../src/core/taktik.js';
import { degAl, degMotor, planYaz, DEG_DK } from '../src/core/macPlani.js';
import { dikkat, uygunYedek, kuralAdayi, YORGUN, ETKISIZ } from '../src/mac/degisim.js';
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
{ const M = kur(deg()); adim(M, 58); const n0 = M.degisiklik[0].sayi, dz = M.dz[0]; const os = M.players.filter(p => p.team === 0 && (p.hat === 'O' || p.hat === 'DO') && p.girdi == null); os.forEach((p, i) => { p.kond = i ? 0.8 : 0.5; });
  const hedef = os[0].o; adim(M, 66); assert.ok(!M.players.some(p => p.o === hedef), 'en yorgun orta saha çıktı'); assert.ok(M.degisiklik[0].sayi > n0); assert.equal(M.dz[0], dz);
  M.sonucaGit(); assert.ok(M.kalanHak(0) >= 1, 'sakatlık için bir hak kalır'); }
// "bana sor": oyuncu kendiliğinden çıkmaz, yardımcı kuralı önerir
{ const M = kur(deg(true)); adim(M, 58); M.players.filter(p => p.team === 0 && p.hat === 'O').forEach(p => { p.kond = 0.5; }); const n0 = M.degisiklik[0].sayi; adim(M, 66); assert.equal(M.degisiklik[0].sayi, n0); assert.ok(M.degSoru[0]); assert.ok(oneriler(M, 0)[0].id.startsWith('kural:')); assert.ok(!/[şğıİ]/.test(M.degSoru[0].en.replace(M.degSoru[0].aday.ad, '').replace(M.degSoru[0].giren.soyad, ''))); }
// dikkat listesi ve yedek önerisi
{ const M = kur(null); adim(M, 62); const S = M.players.filter(p => p.team === 0 && !p.gk); S.forEach(p => { p.kond = 0.95; p.sari = 0; }); assert.equal(dikkat(M, 0).yorgun, null, 'dinç takımda yorgun yok'); assert.equal(dikkat(M, 0).kart, null);
  S[4].kond = YORGUN - 0.1; S[1].sari = 1; assert.equal(dikkat(M, 0).yorgun, S[4]); assert.equal(dikkat(M, 0).kart, S[1]); const y = uygunYedek(M, 0, S[4]); assert.ok(y && y.mevki !== 'KL' && M.yedek[0].includes(y));
  const f = kuralAdayi(M, 0, 'etkisiz'); assert.ok(!f || M.not(f.aday) < ETKISIZ); }
// roller: üç iki yönlü orta saha hücumda önde, topsuzken geride; ileri uç kanat hep daha önde
{ const as = asistanKur(D.kulupler[L[1]].oyuncular.map(x => D.oyuncular[x]), '4-3-3'), olc = rol => { const T = { ...A, ...as, dizilis: '4-3-3' }, Y = DIZILIS['4-3-3'].map(x => x[0]); let h = 0, hn = 0, u = 0, un = 0;
    for (const s of [3, 4, 5]) { const M = motorKur({ takimlar: [P(T, { rol: Object.fromEntries(T.ilk11.map((id, i) => [id, rol[Y[i]]]).filter(x => x[1])) }), P(R)], rnd: rng(s) }); M.devreBekle = false; M.adlar('A', 'B'); M.izleyici = true; M.yonetici = 0; M.baslat(0); let i = 0;
      while (M.clock < 1800 && i++ < 1e5) { M.adim(1 / 30); if (i % 15 || M.duran) continue; const yon = M.players.find(p => p.team === 0 && p.gk).x < M.players.find(p => p.team === 1 && p.gk).x; const X = p => yon ? p.x : 105 - p.x;
        for (const p of M.players) if (p.team === 0) { if (p.hat !== 'D' && p.hat !== 'K2' && p.hat !== 'F' && !p.gk && M.poss?.team === 0 && X(M.poss) > 62) { h += X(p); hn++; } if (p.hat === 'K2' && M.poss?.team === 1) { u += X(p); un++; } } } }
    return [h / hn, u / un]; };
  const n = olc({}), r = olc({ MOS: 'b2b', DOS: 'b2b', 'SĞK': 'uc', SLK: 'uc' }); assert.ok(r[0] > n[0] + 2, `iki yönlü orta saha hücumda önde: ${n[0].toFixed(1)} → ${r[0].toFixed(1)}`); assert.ok(r[1] > n[1] + 0.4, `ileri uç topsuzken önde bekler: ${n[1].toFixed(1)} → ${r[1].toFixed(1)}`);
  console.log(`orta saha hücumda ${n[0].toFixed(1)} → ${r[0].toFixed(1)} m · kanat topsuzken ${n[1].toFixed(1)} → ${r[1].toFixed(1)} m`); }
// yazıdaki adlar bağlantı olur, yazı bozulmaz
{ const o = D.oyuncular[A.ilk11[3]], k = D.kulupler[L[2]], m = `Dün ${o.ad} ${o.soyad}'nın <golü> ${k.ad}. Bitti`, h = adBagla(D, m); assert.ok(h.includes(`data-act="oyuncu" data-v="${o.id}"`)); assert.ok(h.includes(`data-act="kulup" data-v="${k.id}"`)); assert.ok(h.includes('&lt;golü&gt;')); }
DILK.en = false; console.log('değişiklik kuralları testi tamam');
