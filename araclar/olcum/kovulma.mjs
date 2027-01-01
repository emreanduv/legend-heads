// kovulma.mjs [kariyer]: aynı sezon sonuçlarına eski, kredili ve son uyarılı (4.37) kovulma kuralı uygulanır. Sezonlar hızlı formülle oynanır, menajerin kadro gücü yıldan yıla oynar.
// Yönetim güveni (kötü ay, taraftar) burada yok; yalnız sıra, kupa ve küme düşme sayılır. Kovulan menajer aynı güçte yeni kulüpte baştan başlar.
const u = p => import(new URL('../../src/' + p, import.meta.url));
const DU = await u('core/dunya.js'), { rng } = await u('core/rng.js'), { krediVar } = await u('core/kariyer.js');
const D = DU.dunyaUret(5, (await u('data/turetilmis.js')).default), L = D.ligler.tr.kulupler.map(i => DU.kulupGucu(D, i)).sort((a, b) => b - a), n = L.length, N = +(process.argv[2] || 400), YIL = 15;
const r = rng(11), p = x => { let k = 0, t = Math.exp(-x), s = t, z = r(); while (z > s && k < 9) { k++; t *= x / k; s += t; } return k; };
const sezon = g => { const P = g.map(() => 0); for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) if (i !== j) { const [a, b] = DU.golBeklenti(g[i] - g[j]), x = p(a), y = p(b); P[i] += 3 * (x > y) + (x === y); P[j] += 3 * (y > x) + (x === y); } return P; };
for (const [ad, yer, sap] of [['en güçlü kulüp', 0, 5], ['en güçlü kulüp, savrulan menajer', 0, 12], ['orta sıra', 8, 7], ['zayıf kulüp', 14, 7]]) {
  const T = { eski: 0, yeni: 0, son: 0, uyarisiz: 0, uyari: 0, sampSonra: [0, 0, 0], sezon: 0 };
  for (let c = 0; c < N; c++) { const G = { eski: [], yeni: [], son: [] };
    for (let y = 0; y < YIL; y++) { const g = L.slice(); const plan = g[yer]; g[yer] += r.norm(0, sap); const P = sezon(g), sira = 1 + P.filter((x, i) => i !== yer && x > P[yer]).length, bek = 1 + L.filter(x => x > plan).length, kupa = r() < 0.25 * Math.exp((g[yer] - L[0]) / 25) ? ['tk'] : [], dustu = sira > n - 3; T.sezon++;
      for (const k of ['eski', 'yeni', 'son']) { const H = G[k], ilk = !H.length, kotu = bek - sira <= (ilk ? -7 : -5) && !kupa.length, dusus = dustu && bek <= n - 6, kredi = k !== 'eski' && krediVar({ kulup: 'x', gecmis: H }, y), uyarili = !!H[0]?.uyari, kov = k === 'son' ? uyarili && (dusus || (kotu && !kredi)) : dusus || (kotu && !(!dustu && kredi)), uyari = (dusus || kotu) && !kov;
        if (k === 'son' && kov && !uyarili) T.uyarisiz++;
        if (k !== 'son' && H[0]?.sira === 1 && H[1]?.sira === 1 && kotu) T.sampSonra[k === 'eski' ? 0 : 1] += kov, k === 'yeni' && T.sampSonra[2]++;
        if (uyari && k === 'son') T.uyari++; if (kov) { T[k]++; G[k] = []; } else H.unshift({ kid: 'x', yil: y, lig: 'tr', sira, bek, kupalar: kupa, ...(uyari ? { uyari: 1 } : {}) }); } } }
  console.log(`${ad}: ${T.sezon} sezon, kovulma 100 sezonda eski ${(100 * T.eski / T.sezon).toFixed(1)}, kredili ${(100 * T.yeni / T.sezon).toFixed(1)}, son uyarılı ${(100 * T.son / T.sezon).toFixed(1)} (uyarısız ${T.uyarisiz}), son uyarı ${(100 * T.uyari / T.sezon).toFixed(1)} · iki şampiyonluğun ardından gelen kötü sezon ${T.sampSonra[2]}: kovulan eski ${T.sampSonra[0]}, yeni ${T.sampSonra[1]}`);
}
