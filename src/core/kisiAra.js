/* 👥 Aramadaki kişiler: teknik direktörler, başkanlar, sportif direktörler, teknik ekipler, kendi ekibimiz ve personel pazarındaki adaylar.
   Yalnız okur: adlar oyunun kendi kurallarıyla hesaplanır, kulüplerin kaydına hiçbir şey yazılmaz. */
import { T, C, DILK } from './metin.js';
import { ROLLER, personelAdi } from './ekip.js';
import { UYE, uyeler } from './teknikEkip.js';
import { baskanAdi, KURUL_GOREV } from './camia.js';
import { hocaAl } from './hocalar.js';
import { OZ, adaylar } from './personelPazari.js';

let ONB = null;
/* { ad, gorev: [görevler, oyunun dilinde], kulup, sira, aday? } · sira: önce bizim ekip, sonra adaylar, sonra öbür kulüpler */
export function kisiler(S) {
  const D = S.D, kar = S.kariyer; if (!D || !kar) return [];
  const ben = !kar.issiz && !kar.emekli && D.kulupler[kar.kulup], U = ben?.uyeler || [];
  const an = [D.tohum, D.sezon, kar.gun, kar.kulup, DILK.en, ben ? 1 : 0, (kar.pzAlinan || []).length, U.map(u => u.id).join(), (kar.ekipGecmis || []).length].join('|');
  if (ONB?.D === D && ONB.an === an) return ONB.L;
  const L = []; let bas = 0;                                          // bas: o kulübün ilk satırı; aynı kulüpte aynı ad tek satırda birleşir
  const ekle = (kulup, ad, gorev, sira) => {
    if (!ad) return; const v = L.slice(bas).find(y => y.ad === ad);
    if (!v) L.push({ ad, gorev: [gorev], kulup, sira }); else if (!v.gorev.includes(gorev)) v.gorev.push(gorev);
  };
  const KL = Object.values(D.kulupler).filter(K => K.ekip && !K.hafif).sort((a, b) => (b.itibar ?? 0) - (a.itibar ?? 0));
  for (const [i, K] of KL.entries()) {
    bas = L.length; const biz = K === ben, s = biz ? 0 : 1000 + i;
    if (!biz) ekle(K.id, hocaAl(D, kar, K.id)?.ad, T('Teknik direktör', 'Manager'), s);
    ekle(K.id, baskanAdi(D, K), T('Başkan', 'Chairman'), s);
    if (biz && K.camia) for (const u of K.camia.kurul) ekle(K.id, u.ad, KURUL_GOREV.find(g => g[0] === u.g)?.[1]?.toString() || T('Yönetim kurulu', 'Board'), s);
    for (const rol of Object.keys(ROLLER)) ekle(K.id, personelAdi(D, K, rol), C(ROLLER[rol].ad), s);
    if (biz) for (const u of uyeler(K)) ekle(K.id, u.ad, UYE[u.rol]?.ad() || '', s);
  }
  if (ben) for (const a of adaylar(S)) L.push({ ad: a.ad, gorev: [C(ROLLER[OZ[a.as].rol].ad)], kulup: null, sira: 1, aday: a });
  ONB = { D, an, L }; return L;
}
