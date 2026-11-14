/* Transfer söylentileri (FM'deki gibi): her pazartesi basında "X kulübü Y'yi izliyor" haberleri.
   Söylenti uydurma değil, dünyanın durumundan çıkar: yeteneği kulübünün üstünde kalan bir oyuncu ve o mevkide daha zayıf olan,
   daha güçlü bir kulüp. Transfer dönemlerinde (yaz, ocak) daha sık.
   Bizim oyuncumuzla ilgili söylenti gelince oyuncu tepki verir (hırslıysa aklı karışır) ve menajer basına açıklama yapabilir:
   "Satılık değil" (oyuncu ve taraftar sevinir, hırslı oyuncu biraz kırılabilir) ya da "Teklifleri dinleriz". */
import { kulupGucu, ligItibar } from './dunya.js';
import { rng, hash, clamp } from './rng.js';
import { moralEkle, moralAl } from './iliski.js';
import { T, A, DILK } from './metin.js';

const OT = o => `${o.ad} ${o.soyad}`.trim();
const K = (D, id) => A(D.kulupler[id]?.ad) || '—';
const MV = m => DILK.en ? ({ KL: 'goalkeeper', SĞB: 'right-back', STP: 'centre-back', SLB: 'left-back', DOS: 'defensive midfielder', MOS: 'midfielder', OOS: 'attacking midfielder', SĞO: 'right midfielder', SLO: 'left midfielder', SĞK: 'right winger', SLK: 'left winger', SF: 'striker' })[m] || m
  : ({ KL: 'kaleci', SĞB: 'sağ bek', STP: 'stoper', SLB: 'sol bek', DOS: 'ön libero', MOS: 'orta saha', OOS: 'on numara', SĞO: 'sağ orta saha', SLO: 'sol orta saha', SĞK: 'sağ kanat', SLK: 'sol kanat', SF: 'santrfor' })[m] || m;
const pencereMi = gun => { const a = +gun.slice(5, 7); return a === 1 || (a >= 6 && a <= 8); };
const ust = (D, kid) => kulupGucu(D, kid) * (0.85 + ligItibar(D.kulupler[kid].lig) * 0.25);

/* aday kulüp: daha güçlü, o mevkideki en iyisi bu oyuncudan zayıf */
export function talipBul(D, o, r) {
  const g = ust(D, o.kulup), L = [];
  for (const lk of Object.keys(D.ligler)) for (const kid of D.ligler[lk].kulupler || []) {
    if (kid === o.kulup) continue;
    const Kl = D.kulupler[kid]; if (!Kl?.oyuncular?.length) continue;
    const kg = ust(D, kid); if (kg < g * 1.04) continue;
    const ayni = Kl.oyuncular.map(id => D.oyuncular[id]).filter(x => x && x.mevki === o.mevki);
    const enIyi = ayni.reduce((m, x) => Math.max(m, x.ca), 0);
    if (enIyi >= o.ca + 2) continue;
    L.push([kid, kg]);
  }
  if (!L.length) return null;
  L.sort((a, b) => b[1] - a[1]);
  return L[Math.floor(r() * Math.min(5, L.length))][0];
}

/* dönen: { haberler: [...], posta: m | null } */
export function soylentiHaftalik(D, kar, gun) {
  const r = rng(hash('soylenti' + kar.kulup + gun) >>> 0), cik = { haberler: [], posta: null };
  const pen = pencereMi(gun);
  kar.soylenti ||= {};
  const eski = new Date(Date.parse(gun + 'T12:00:00Z') - 120 * 864e5).toISOString().slice(0, 10);
  for (const [pid, x] of Object.entries(kar.soylenti)) if (x.gun < eski || D.oyuncular[pid]?.kulup !== kar.kulup) delete kar.soylenti[pid];
  // 1) bizim oyuncumuz
  if (r() < (pen ? 0.45 : 0.18)) {
    const B = D.kulupler[kar.kulup], O = B.oyuncular.map(id => D.oyuncular[id]).filter(o => o && !o.kiralik && o.yas <= 31);
    const ilk = [...O].sort((a, b) => b.ca - a.ca).slice(0, 8).filter(o => !kar.soylenti[o.id] || kar.soylenti[o.id].gun < gun.slice(0, 7));
    const o = ilk[Math.floor(r() * ilk.length)], tal = o && talipBul(D, o, r);
    if (o && tal) {
      kar.soylenti[o.id] = { kulup: tal, gun };
      const k = o.kisilik || {}, hirsli = (k.hir ?? 11) >= 14, sadik = (k.sad ?? 11) >= 14;
      moralEkle(kar, o.id, hirsli && !sadik ? -0.8 : 0);
      const kaynak = r() < 0.5 ? T('İddiaya göre', 'According to reports,') : T('Kulübe yakın kaynaklara göre', 'Sources close to the club say');
      cik.haberler.push({ kat: 'soylenti', onem: 2, k: [kar.kulup, tal], anahtar: `soy-${o.id}-${tal}-${gun.slice(0, 7)}`, oyuncu: o.id,
        baslik: T(`Söylenti: ${K(D, tal)}, ${OT(o)} için harekete geçti`, `Rumour: ${K(D, tal)} move for ${OT(o)}`),
        metin: T(`${kaynak} ${K(D, tal)}, ${K(D, kar.kulup)} forması giyen ${MV(o.mevki)} ${OT(o)} (${o.yas}) ile yakından ilgileniyor. Scoutların oyuncuyu son maçlarda izlediği konuşuluyor.`,
          `${kaynak} ${K(D, tal)} are closely tracking ${K(D, kar.kulup)}'s ${MV(o.mevki)} ${OT(o)} (${o.yas}). Their scouts are said to have watched him in recent games.`) });
      cik.posta = { kat: 'basin', onem: 1, ref: { oyuncu: o.id }, anahtar: `soyp-${o.id}-${gun}`,
        baslik: T(`Basın ${OT(o)} söylentisini soruyor`, `The press ask about ${OT(o)}`),
        metin: T(`Hocam, gazeteler ${K(D, tal)} kulübünün ${OT(o)} ile ilgilendiğini yazıyor. ${hirsli && !sadik ? 'Oyuncunun aklının karıştığı söyleniyor.' : sadik ? 'Oyuncu kulübüne bağlı görünüyor.' : 'Oyuncu henüz bir şey söylemedi.'}\n\nBasına bir açıklama yapmak ister misiniz?`,
          `Boss, the papers say ${K(D, tal)} are interested in ${OT(o)}. ${hirsli && !sadik ? 'His head is said to have been turned.' : sadik ? 'He seems committed to the club.' : 'He hasn\'t said anything yet.'}\n\nWould you like to make a statement?`),
        eylem: { act: 'soylentiCevap', v: `${o.id}:degil`, etiket: T('🛑 "Satılık değil"', '🛑 "Not for sale"') },
        eylem2: { act: 'soylentiCevap', v: `${o.id}:dinle`, etiket: T('🤝 "Teklifleri dinleriz"', '🤝 "We\'ll listen to offers"') } };
    }
  }
  // 2) ligin geri kalanından bir-iki söylenti
  const n = pen ? 2 : r() < 0.5 ? 1 : 0, gorulen = new Set();
  for (let i = 0; i < n; i++) {
    const lk = D.kulupler[kar.kulup].lig, kl = (D.ligler[lk]?.kulupler || []).filter(id => id !== kar.kulup);
    const kid = kl[Math.floor(r() * kl.length)]; if (!kid || gorulen.has(kid)) continue; gorulen.add(kid);
    const O = D.kulupler[kid].oyuncular.map(id => D.oyuncular[id]).filter(o => o && o.yas <= 30).sort((a, b) => b.ca - a.ca).slice(0, 4);
    const o = O[Math.floor(r() * O.length)], tal = o && talipBul(D, o, r);
    if (!o || !tal || tal === kar.kulup) continue;
    cik.haberler.push({ kat: 'soylenti', onem: 1, k: [kid, tal], anahtar: `soy-${o.id}-${tal}-${gun.slice(0, 7)}`, oyuncu: o.id,
      baslik: T(`Söylenti: ${K(D, tal)} gözünü ${OT(o)} oyuncusuna dikti`, `Rumour: ${K(D, tal)} eye ${OT(o)}`),
      metin: T(`${K(D, kid)} forması giyen ${MV(o.mevki)} ${OT(o)} (${o.yas}), ${K(D, tal)} kulübünün transfer listesinin üst sıralarında. ${r() < 0.5 ? 'Görüşmelerin başladığı iddia ediliyor.' : 'Kulüp henüz resmî bir teklif yapmadı.'}`,
        `${K(D, kid)}'s ${MV(o.mevki)} ${OT(o)} (${o.yas}) is high on ${K(D, tal)}'s shortlist. ${r() < 0.5 ? 'Talks are said to have started.' : 'No official bid has been made yet.'}`) });
  }
  return cik;
}

/* menajerin basın açıklaması */
export function soylentiCevap(kar, D, pid, tur) {
  const o = D.oyuncular[pid]; if (!o || o.kulup !== kar.kulup) return null;
  const k = o.kisilik || {}, hirsli = (k.hir ?? 11) >= 14, I = kar.iliski;
  if (tur === 'degil') {
    moralEkle(kar, pid, hirsli ? 0.5 : 1.5);
    if (I) I.taraftar = clamp((I.taraftar ?? 50) + 2, 0, 100);
    return T(`Basına "${OT(o)} satılık değil" dediniz. Taraftar açıklamanızı sevdi${hirsli ? '; oyuncu ise kapının tamamen kapanmasından pek hoşlanmadı.' : ', oyuncu da kendisine duyulan güvenden memnun.'}`,
      `You told the press "${OT(o)} is not for sale". The fans loved it${hirsli ? ', though the player was not thrilled to see the door shut completely.' : ', and the player is pleased by your faith in him.'}`);
  }
  moralEkle(kar, pid, hirsli ? 1 : (k.sad ?? 11) >= 14 ? -1.5 : -0.5);
  if (I) I.taraftar = clamp((I.taraftar ?? 50) - 1, 0, 100);
  return T(`Basına "Teklif gelirse dinleriz" dediniz. ${hirsli ? `${OT(o)} bu açıklamadan memnun.` : `${OT(o)} kulüpte istenmediğini düşünmeye başladı.`}`,
    `You told the press "We'll listen to offers". ${hirsli ? `${OT(o)} is happy with that.` : `${OT(o)} is starting to feel unwanted.`}`);
}
