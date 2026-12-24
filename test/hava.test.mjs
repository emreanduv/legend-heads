/* Maç havası (G131): aynı tohumla kuru ve sağanak maç karşılaştırılır; ıslakta pas isabeti düşer, yorgunluk artar.
   Akış değişince maç akışına yazılır; hava verilmezse motor eskisi gibi (aynı tohum aynı skor). */
import { dunyaUret, kulupGucu } from '../src/core/dunya.js';
import { asistanKur, gorevSec } from '../src/core/taktik.js';
import { motorKur } from '../src/mac/motor.js';
import { havaUret } from '../src/core/hava.js';
import { rng } from '../src/core/rng.js';
const K = (await import('../src/data/turetilmis.js')).default;
const D = dunyaUret(11, K), tr = D.ligler.tr.kulupler;
const sira = tr.map(id => [id, kulupGucu(D, id)]).sort((a, b) => b[1] - a[1]).map(x => x[0]);
const kur = kid => { const O = D.kulupler[kid].oyuncular.map(id => D.oyuncular[id]); const t = asistanKur(O, '4-3-3'); const xi = t.ilk11.map(id => D.oyuncular[id]);
  return { xi, dizilis: '4-3-3', yedek: t.yedek.map(id => D.oyuncular[id]), gorev: gorevSec(xi), zihniyet: 'dengeli', pres: 'orta' }; };
const n = +(process.argv[2] || 4), hata = m => { throw new Error(m); };
function oyna(hava) {
  const r = { pas: 0, isabet: 0, kond: 0, olay: [], skor: [], w: 0 };
  for (let i = 0; i < n; i++) {
    const M = motorKur({ rnd: rng(700 + i), takimlar: [kur(sira[1]), kur(sira[5])], hava, olay: (m, tip) => { if (tip === 'hava') r.olay.push(String(m)); } });
    M.adlar('A', 'B'); M.baslat(0); M.sonucaGit(); const S = M.sonuc();
    r.pas += S.pas[0] + S.pas[1]; r.isabet += S.isabetliPas[0] + S.isabetliPas[1]; r.skor.push(S.skor.join('-')); r.w += S.hava.w;
    const k = S.kond.filter(x => x[2] != null); r.kond += k.reduce((a, x) => a + x[2], 0) / k.length;
  }
  return { isabet: Math.round(r.isabet / r.pas * 1000) / 10, kond: Math.round(r.kond / n * 10) / 10, olay: r.olay.length, ilk: r.olay[0], skor: r.skor.join(' '), w: r.w / n };
}
const yok = oyna(null), kuru = oyna({ akis: [{ dk: 0, tur: 'acik' }] }), islak = oyna({ akis: [{ dk: 0, tur: 'saganak' }] }), donen = oyna({ akis: [{ dk: 0, tur: 'acik' }, { dk: 50, tur: 'yagmur' }] });
console.log('hava yok', yok, '\nkuru', kuru, '\nsağanak', islak, '\nyağmura dönen', donen);
if (yok.skor !== kuru.skor) hata('açık hava motoru değiştirdi');
if (!(islak.isabet < kuru.isabet)) hata('ıslakta pas isabeti düşmedi');
if (!(islak.kond < kuru.kond)) hata('ıslakta yorgunluk artmadı');
if (donen.olay < n) hata('yağmur başlayınca yazılmadı');
if (!(donen.w > 0.4)) hata('zemin ıslanmadı');
// üretici: aynı maç aynı hava; mevsim farkı
const a = havaUret('2026-12-20', 'en', 'm1'), b = havaUret('2026-12-20', 'en', 'm1'); if (JSON.stringify(a) !== JSON.stringify(b)) hata('hava kararlı değil');
const yagisli = (ay, u) => { let k = 0; for (let i = 0; i < 2000; i++) if (havaUret(`2026-${ay}-10`, u, 'x' + i).akis.some(x => x.tur !== 'acik' && x.tur !== 'bulut')) k++; return k / 2000; };
const kisEn = yagisli('12', 'en'), yazTr = yagisli('07', 'tr'); console.log('yağışlı maç: İngiltere aralık', kisEn, '· Türkiye temmuz', yazTr);
if (!(kisEn > yazTr * 3)) hata('mevsim etkisi yok');
console.log('hava testi tamam');
