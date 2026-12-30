/* Duran top tahtası (G130): çizilen korner / serbest vuruş planı maçta uygulanmalı; plan yoksa motor eskisi gibi */
import { dunyaUret, kulupGucu } from '../src/core/dunya.js';
import { asistanKur, gorevSec } from '../src/core/taktik.js';
import { motorKur } from '../src/mac/motor.js';
import { rng } from '../src/core/rng.js';
const K = (await import('../src/data/turetilmis.js')).default;
const D = dunyaUret(11, K), tr = D.ligler.tr.kulupler;
const sira = tr.map(id => [id, kulupGucu(D, id)]).sort((a, b) => b[1] - a[1]).map(x => x[0]);
const kur = (kid, duran = null) => { const O = D.kulupler[kid].oyuncular.map(id => D.oyuncular[id]); const t = asistanKur(O, '4-3-3'); const xi = t.ilk11.map(id => D.oyuncular[id]);
  return { xi, dizilis: '4-3-3', yedek: t.yedek.map(id => D.oyuncular[id]), gorev: gorevSec(xi), zihniyet: 'hucum', pres: 'orta', duran }; };
const ben = kur(sira[2]), hedef = ben.xi.filter(o => o.mevki !== 'KL' && o.id !== ben.gorev.korner).sort((a, b) => a.oz.kaf - b.oz.kaf)[0];   // bilerek kafası en zayıf: plan olmasa seçilmezdi
const n = +(process.argv[2] || 4);
function oyna(duran) {
  const say = { korner: 0, plan: 0, sahada: 0, hedef: 0, kisa: 0, serbestPlan: 0 };
  for (let i = 0; i < n || (duran?.korner?.hedef && !say.sahada && i < n + 8); i++) {   // hedef oyundan çıkmışsa bir maç daha
    let M; M = motorKur({ rnd: rng(500 + i), takimlar: [{ ...ben, duran }, kur(sira[12])], olay: (m, tip, t) => {
      if (tip === 'korner' && t === 0) say.korner++;
      const s = String(m);
      if (/^Çalışılmış korner/.test(s)) { say.plan++; if (M.players.some(p => p.o?.id === hedef.id && p.atildi == null)) { say.sahada++; if (s.includes(hedef.soyad)) say.hedef++; } if (s.includes('kısa pas')) say.kisa++; }
      if (/^Çalışılmış serbest/.test(s)) say.serbestPlan++;
    } });
    M.adlar('A', 'B'); M.baslat(0); M.sonucaGit();
  }
  return say;
}
const yok = oyna(null), arka = oyna({ korner: { bolge: 'arka', hedef: hedef.id, kosu: 'gec' }, serbest: { tercih: 'orta', bolge: 'nokta' } }), kisa = oyna({ korner: { bolge: 'kisa' } });
console.log('plansız', yok, '\narka direk', arka, '\nkısa', kisa);
if (yok.plan || yok.serbestPlan) throw new Error('plan yokken çalışılmış duran top yazıldı');
if (!arka.korner || arka.plan < arka.korner * 0.8) throw new Error('korner planı uygulanmadı');
if (!arka.sahada || arka.hedef < arka.sahada) throw new Error('hedef oyuncu sahadayken seçilmedi');   // oyundan çıkınca otomatiğe döner
if (!kisa.kisa || kisa.kisa < kisa.korner * 0.8) throw new Error('kısa korner uygulanmadı');
console.log('duran top tahtası testi tamam');
