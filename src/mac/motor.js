/* CBM maç motoru — ekrandan bağımsız (aynı motor hem izlenen maçta hem ekransız simülasyonda çalışır).
   Takım şekli (4-4-2): savunma hattı, orta saha, hücum hattı topun yerine göre kayar.
   Topla: bekler bindirir, kanatlar açılır, forvet son adamın omzunda koşu atar, ikinci forvet hatlar arasına düşer,
          orta saha ceza sahasına dalar; top sahibi seçenekleri değerine göre seçer (pas, ara pası, orta, çalım, şut).
   Topsuz: en yakın baskı yapar, ikincisi arkayı kapatır, savunmacılar bölgesindeki forvete yapışır.
   Duran toplar: taç, aut, korner, serbest vuruş, penaltı; ofsayt; faul. */

export const L = 105, WD = 68, KALE_Y0 = 30.34, KALE_Y1 = 37.66, KALE_H = 2.44;
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const hyp = Math.hypot;

/* Özellik → -0.9 … +1 */
const st = (o, k) => ((o?.oz?.[k] ?? 10) - 10) / 10;
const OZ = ['hiz', 'hzl', 'srm', 'pas', 'bit', 'uzs', 'kap', 'mrk', 'kaf', 'ref', 'elk', 'bir', 'hav', 'krr', 'viz', 'tsz', 'poz', 'ons', 'day', 'guc', 'ort', 'tek', 'ilk', 'dur', 'agr', 'sgk', 'cls', 'tko', 'lid', 'cik', 'ayk', 'zip', 'den', 'cev'];

/* 4-4-2 yerleri (göreli: rx kendi kalesinden uzaklık, ry 0 sağ – 68 sol) */
const YER = [[4, 34], [17, 10], [15, 26], [15, 42], [17, 58], [32, 12], [30, 29], [30, 39], [32, 56], [45, 31], [46, 39]];
const ROL442 = ['KL', 'SĞB', 'STP', 'STP', 'SLB', 'SĞO', 'MOS', 'MOS', 'SLO', 'SF', 'SF'];
import { rolBul } from '../core/taktik.js';
import { DEG_KURAL, kuralAdayi, kuralNedeni, yorgunluk } from './degisim.js';
import { alisEtki } from '../core/aliskanlik.js';
import { T as TR_EN, A as TA, C as TC } from '../core/metin.js';
import { DIZILIS, uyum, arkaSayisi } from '../core/taktik.js';
import { macRiski } from '../core/saglik.js';
import { kuralBul, planiVar, PLAN_KURAL, PLAN_IS } from '../core/macPlani.js';
import { ISLAK, HAVA_IKON } from '../core/hava.js';

export function motorKur({ xi, takimlar = null, olay = () => {}, rnd = Math.random, hiz = 11, uzatmaFark = null, hava = null }) {
  /* uzatmaFark: eleme maçı — 90 dakika sonunda (ev − deplasman) bu farksa uzatma (2×15) oynanır, yine eşitse penaltılar.
     tek maçta 0; rövanşta ilk maçın farkı. null: uzatma yok */
  /* takimlar: [{ xi:[11], dizilis, yedek:[oyuncu], gorev:{kaptan,penalti,korner,serbest}, zihniyet, pres }] — yoksa 4-4-2 */
  const T = takimlar || xi.map(l => ({ xi: l, dizilis: '4-4-2', yedek: [], gorev: {}, zihniyet: 'dengeli', pres: 'orta' }));
  const R = (a, b) => a + rnd() * (b - a);
  let ters = false;                                          // ikinci yarıda takımlar taraf değiştirir
  const sagaMi = t => (t === 0) !== ters;                    // t takımı sağdaki kaleye (x = L) mi hücum ediyor
  const dirOf = t => sagaMi(t) ? 1 : -1;
  const goalX = t => sagaMi(t) ? L : 0;                      // t takımının hücum ettiği kale
  const rel = (t, x, y) => sagaMi(t) ? [x, y] : [L - x, WD - y];
  const wld = rel;                                           // dönüşüm kendi tersidir

  /* ---------- oyuncular ---------- */
  const SKIN = ['#e2b48c', '#c48a62', '#8d5a3b', '#f0c9a4', '#a8714c'];
  const players = [];
  /* moral ve antrenman odağı: takımın bonus haritası (özellik → artı/eksi) ve oyuncu başına moral düzeltmesi */
  const evg = T.map(tk => tk.ev?.g ?? 0);                        // ev sahibi avantajı (core/evsahibi.js); yoksa 0
  const otr = T.map(tk => tk.otur?.[tk.dizilis] ?? 0);          // taktik alışkanlığı: diziliş → özellik düzeltmesi (core/oturma.js); yoksa 0
  const onlemS = [0, 1].map(() => ({ duzen: false, yan: 0, d: 0, y: 0, top: 0 }));
  /* güç farkının payı: maçta oynanan süre uzayınca (4.37.1) aynı kadro farkı daha çok pozisyona yansıyor, fark ve farklı skor gereğinden çok büyüyordu. İki ilk 11'in ortalaması birbirine bu oranda yaklaşır;
     oyuncuların kendi aralarındaki fark, moral, antrenman ve alışkanlık aynen kalır */
  const FARK_PAY = 0.15, ort = T.map(tk => { let n = 0, g = 0; for (const o of tk.xi || []) if (o && o.mevki !== 'KL') for (const k of OZ) { g += st(o, k); n++; } return n ? g / n : null; });
  const denk = [0, 1].map(t => ort[0] == null || ort[1] == null ? 0 : (ort[1 - t] - ort[t]) / 2 * FARK_PAY);
  const ozellik = (o, t) => { const a = {}, B = T[t]?.bonus || {}, ob = (o && T[t]?.oBonus?.[o.id]) || 0; for (const k of OZ) a[k] = st(o, k) + (B[k] ?? B._ ?? 0) + ob + otr[t] + evg[t] + denk[t]; return a; };
  T.forEach((tk, t) => (DIZILIS[tk.dizilis] || DIZILIS['4-4-2']).forEach(([rol, bx, by], i) => {
    const o = tk.xi[i];
    const w = wld(t, Math.min(bx, 48), by);
    players.push({ team: t, i, rol, bx, by, gk: rol === 'KL', x: w[0], y: w[1], vx: 0, vy: 0, ph: rnd() * 6, kc: 0, kosu: 0, kh: null, hx: w[0], hy: w[1], hv: 5,
      skin: SKIN[(i * 3 + t) % SKIN.length], o, ad: o?.soyad || ('Oyuncu ' + (i + 1)), a: ozellik(o, t), kond: Math.min(1, (T[t].kond?.[o?.id] ?? o?.kondisyon ?? 100) / 100) });
  }));
  /* aynı rolde iki oyuncu: biri koşucu/dalan, öteki bağlantı */
  function rolleriAyir() {
    for (let t = 0; t < 2; t++) {
      const tp = players.filter(p => p.team === t);
      const sf = tp.filter(p => p.rol === 'SF').sort((a, b) => a.by - b.by); sf.forEach((p, k) => { p.kosucu = k === 0; p.baglanti = k > 0; p.tekSF = sf.length === 1; });
      const mos = tp.filter(p => p.rol === 'MOS').sort((a, b) => b.by - a.by); mos.forEach((p, k) => { p.dalan = k === 0 && !tp.some(q => q.rol === 'OOS'); });
      for (const p of tp) p.hat = p.gk ? 'K' : ['SĞB', 'SLB', 'STP'].includes(p.rol) ? 'D' : p.rol === 'DOS' ? 'DO' : p.rol === 'SF' ? 'F' : ['SĞK', 'SLK'].includes(p.rol) ? 'K2' : 'O';
    }
  }
  rolleriAyir();
  const ZIH = { savunma: -1, dengeli: 0, hucum: 1 }, PRS = { dusuk: -1, orta: 0, yuksek: 1 };
  const PRES_YORAR = [0.82, 1, 1.4];                          // önde basan takım çabuk yorulur, bekleyen takım dinlenir
  const zih = t => ZIH[T[t].zihniyet] ?? 0, prs = t => PRS[T[t].pres] ?? 0;
  /* takım talimatları: T[t].oyun = { tempo, genis, hat, pas } (-1/0/1; core/taktik.js OYUN). Sıfırken motor eskisiyle birebir aynıdır.
     Rakibe özel talimat: T[t].ozel = { [rakip oyuncu id]: { mark, bas, sert } } */
  const oy = (t, k) => T[t].oyun?.[k] || 0, ozel = (t, p, k) => !!(p?.o && T[t].ozel?.[p.o.id]?.[k]);
  /* bireysel talimat (-1/0/1) önce; yoksa oyuncunun rolünün kalıbı (sahadaki mevkisine göre). Oyuncunun alışkanlığı üstüne eklenir */
  const ALE = new WeakMap(), alis = o => { let e = ALE.get(o); if (!e) ALE.set(o, e = alisEtki(o)); return e; };
  const talim = (p, k) => { const t = T[p.team].talimat?.[p.o.id]?.[k]; if (t) return t; const r = T[p.team].rol?.[p.o.id]; return (r && rolBul(p.o.mevki, r)?.[3]?.[k]) || 0; };
  const tal = (p, k) => p.o ? clamp(talim(p, k) + (alis(p.o)[k] || 0), -1.4, 1.4) : 0;
  const gorevli = (t, k) => { const id = T[t].gorev?.[k]; return id ? players.find(p => p.team === t && p.o?.id === id) : null; };
  const takim = t => players.filter(p => p.team === t);
  /* maç 3 farkla koparsa öndeki takım frene basar (0…1): topu çevirir, acele etmez, hücuma daha az adamla çıkar. 2 farka kadar oyun açıktır. Menajer hücum istediyse yarım fren */
  const rahat = t => { const f = M.skor[t] - M.skor[1 - t]; return f < 3 || M.penaltilar ? 0 : (f === 3 ? 0.8 : 1) * (zih(t) > 0 ? 0.5 : 1); };
  const ref = { team: 2, x: 50, y: 28, vx: 0, vy: 0, ph: 0, skin: '#d9a882', a: { hzl: 0, hiz: 0, day: 0 }, kond: 1 };

  /* ---------- hava (G131): akış dakikaya göre değişir; zemin ıslaklığı w (0–1) yağış başlayınca ~8 dk'da artar, dinince ~30 dk'da kurur ---------- */
  let zeminSurt = 1;
  function havaAdim(dt) {
    const H = M.hava, d = dk(), a = H.akis;
    let tur = a[0].tur; for (const x of a) if (d >= x.dk) tur = x.tur;
    if (!H.ilk) { H.ilk = true; if (tur !== 'acik') yaz(TR_EN(`${HAVA_IKON[tur]} Maç ${{ bulut: 'kapalı havada', yagmur: 'yağmur altında', saganak: 'sağanak altında', kar: 'kar altında' }[tur]} başlıyor${ISLAK[tur] ? ', zemin ıslak' : ''}`, `${HAVA_IKON[tur]} Kick-off ${{ bulut: 'under grey skies', yagmur: 'in the rain', saganak: 'in a downpour', kar: 'in the snow' }[tur]}${ISLAK[tur] ? ', wet pitch' : ''}`), 'hava'); }
    if (tur !== H.tur) {
      const once = H.tur; H.tur = tur;
      const ISL = t => ISLAK[t] > 0;
      yaz(ISL(tur) ? TR_EN(tur === 'kar' ? `${HAVA_IKON.kar} Kar başladı, zemin ağırlaşıyor` : tur === 'saganak' ? `${HAVA_IKON.saganak} Sağanak bastırdı, top zeminde kayıyor` : `${HAVA_IKON.yagmur} Yağmur başladı, zemin ıslanıyor`,
        tur === 'kar' ? `${HAVA_IKON.kar} Snow is falling, the pitch is getting heavy` : tur === 'saganak' ? `${HAVA_IKON.saganak} A downpour! The ball is skidding` : `${HAVA_IKON.yagmur} Rain has started, the pitch is getting wet`)
        : TR_EN(ISL(once) ? `${HAVA_IKON[tur]} Yağış dindi` : `${HAVA_IKON[tur]} Hava kapandı`, ISL(once) ? `${HAVA_IKON[tur]} The rain has stopped` : `${HAVA_IKON[tur]} Clouds roll in`), 'hava');
    }
    const hedef = ISLAK[tur] || 0, oran = dt * hiz / 60 / (hedef > H.w ? 8 : 30);
    H.w = hedef > H.w ? Math.min(hedef, H.w + oran) : Math.max(hedef, H.w - oran * (hedef ? 1 : 0.8));
    zeminSurt = tur === 'kar' || (H.kar && H.w > 0) ? 1 + H.w * 0.4 : 1 - H.w * 0.25;
    if (tur === 'kar') H.kar = true;
  }
  /* ---------- durum ---------- */
  const ball = { x: L / 2, y: 34, z: 0, vx: 0, vy: 0, vz: 0 };
  const M = {
    players, ball, ref, skor: [0, 0], clock: 0, half: 1, bitti: false, kutlama: 0,
    hava: (() => { const akis = hava?.akis?.length ? hava.akis : [{ dk: 0, tur: 'acik' }], tur = akis[0].tur; return { akis, tur, w: (ISLAK[tur] || 0) * 0.7, kar: tur === 'kar' }; })(),
    poss: null,           // topu ayağında tutan
    son: null,            // topa son dokunan
    ucus: null,           // havadaki/yerdeki pas ya da şut: {tip, from, to, ofsayt, t}
    duran: null,          // duran top: {tip, takim, sure, yer, uygulayan}
    ctl: null, giris: null, // oyna modu: kontrol edilen oyuncu ve yön [wx, wy, güç]
    benim: -1,
    istat: { arka: [0, 0], dbg: { pasAl: 0, pasRakip: 0, pasDis: 0, pasBos: 0, ilk: 0, kafa: 0, blok: 0 }, sut: [0, 0], isabet: [0, 0], top: [0, 0], korner: [0, 0], faul: [0, 0], sari: [0, 0], kirmizi: [0, 0], var: 0, ofsayt: [0, 0], xg: [0, 0], kilit: [0, 0], net: [0, 0], topKapma: [0, 0], araya: [0, 0], bolge: [[0, 0, 0], [0, 0, 0]] /* sol, merkez, sağ */, pas: [0, 0], isabetliPas: [0, 0], sutlar: [], akis: [] },
    goller: [], olaylar: [],
  };
  /* oyuncu istatistiği: yalnız sayar; rastgele sayı çekmez, kararı ve notu etkilemez */
  const say = (p, k) => { if (p) { const s = p.ist ||= {}; s[k] = (s[k] || 0) + 1; } };
  /* aynı olayın farklı anlatımları: maç saatinden seçilir, motorun rastgele dizisine dokunmaz */
  const cesit = l => l[(Math.floor(M.clock * 7) + M.olaylar.length) % l.length];
  let decT = 0, kararPlan = null, sonPasci = null, sonPasT = -99;
  const SINIR = [0, 45, 90, 105, 120];                       // her yarının bitiş dakikası (3–4: uzatma devreleri)
  const dk = () => Math.min(SINIR[M.half], Math.floor(M.clock / 60) + 1);
  const ek = () => { const e = Math.floor(M.clock / 60) + 1 - SINIR[M.half]; return e > 0 ? e : undefined; };   // uzatma dakikası (45+2)
  /* ekrandaki saat: 45+2', İY, 90', 105+1', UZ (uzatma arası), PEN, MS */
  M.saatYazi = () => {
    if (M.bitti) return 'MS';
    if (M.penaltilar) return 'PEN';
    if (M.devreArasi) return M.half >= 3 ? 'UZ' : 'İY';
    const m = Math.floor(M.clock / 60), s = SINIR[M.half];
    return m >= s ? `${s}+${m - s + 1}'` : m + "'";
  };
  /* hakem süre dolunca düdüğü ancak tehlike yokken çalar. Tehlike: topa sahip takım rakip yarının son 35 metresinde,
     sahipsiz top bir kaleye 33 metreden yakın, şut/orta/ara pası havada, penaltı, korner, hücum bölgesinde serbest vuruş
     ya da ceza sahası yakınında taç. Top auta (kale vuruşu), orta alana ya da kendi yarısına gidince maç biter. */
  function tehlike() {
    if (M.penaltilar) return false;
    const D = M.duran;
    if (D) {
      const ileri = rel(D.takim, D.x, D.y)[0];                    // duran topu kullanan takımın hücum yönünde
      if (D.tip === 'penalti' || D.tip === 'korner') return true;
      if (D.tip === 'serbest') return ileri > L - 38;
      if (D.tip === 'tac') return ileri > L - 25;
      return false;                                             // kale vuruşu
    }
    if (M.ucus && (M.ucus.tip === 'sut' || M.ucus.tip === 'orta' || M.ucus.tip === 'ara')) return true;
    if (M.ucus && M.ucus.from) return rel(M.ucus.from.team, ball.x, ball.y)[0] > L - 38;   // pas yolda: hücum bölgesine gidiyorsa bekle
    if (M.poss) return rel(M.poss.team, ball.x, ball.y)[0] > L - 35;                   // hücum eden takım rakip yarının son 35 metresinde
    return Math.min(ball.x, L - ball.x) < 33;                   // sahipsiz top kalelerden birine yakın
  }
  /* hakem top ceza sahalarından birindeyken (ya da hemen önündeyken) ASLA düdük çalmaz; kale vuruşunda bile top kutudan çıkmayı bekler */
  const kaleyeUzak = () => Math.min(ball.x, L - ball.x);
  const kutuBolgesi = () => kaleyeUzak() < 20 || (M.duran && M.duran.tip === 'aut');
  const tehlikeliDuran = () => M.duran && (M.duran.tip === 'penalti' || M.duran.tip === 'korner' || (M.duran.tip === 'serbest' && rel(M.duran.takim, M.duran.x, M.duran.y)[0] > L - 38));
  const havadaHucum = () => M.ucus && (M.ucus.tip === 'sut' || M.ucus.tip === 'orta' || M.ucus.tip === 'ara');
  /* hücum savuşturuldu: top, yakınındaki kaleyi savunan takımda, ceza sahasının dışında, kendi yarısında oyun kuruyor */
  const savusturuldu = () => M.poss && !M.ucus && !M.duran && kaleyeUzak() > 22 && rel(M.poss.team, ball.x, ball.y)[0] < L / 2 - 8;
  const akisKesildi = () => !kutuBolgesi() && !tehlike() && (kaleyeUzak() > 30 || savusturuldu());   // top orta bölgeye gelmeden ya da hücum savuşturulmadan düdük yok
  /* sınırsız beklemesin (art arda kornerler): uzatmadan 4 dk sonra top kaleye 24 m+ uzaklaştırıldıysa, 8 dk sonra top ceza sahalarının dışındaysa.
     Her iki durumda da havada şut/orta yok, penaltı/korner/tehlikeli serbest vuruş yok. Top kutudayken hiçbir yol maçı bitirmez.
     Art arda kornerlerle süre 5 dk'dan fazla aşılırsa hakem yeni korneri kullandırmadan (top köşe bayrağında, oyun durmuşken) bitirir. */
  const zorlaBitir = () => !havadaHucum() && !tehlikeliDuran() && kaleyeUzak() > 24;
  const sonCare = () => !havadaHucum() && !tehlikeliDuran() && !kutuBolgesi();
  const yaz = (metin, tur = '', t = null) => { M.olaylar.push({ dk: dk(), ek: M.penaltilar ? undefined : ek(), metin, tur, t }); olay(metin, tur, t); };

  /* ---------- yardımcılar ---------- */
  const onunde = (p, q) => (q.x - p.x) * dirOf(p.team);
  function enYakin(liste, x, y, haric) { let b = null, bd = 1e9; for (const q of liste) { if (q === haric) continue; const d = hyp(q.x - x, q.y - y); if (d < bd) { bd = d; b = q; } } return [b, bd]; }
  const rakipler = t => players.filter(q => q.team !== t);
  const ofsaytCizgisi = t => {                                 // t takımının hücum ettiği yöndeki ofsayt çizgisi (göreli rx)
    const rx = rakipler(t).map(q => rel(t, q.x, q.y)[0]).sort((a, b) => b - a);
    const brx = rel(t, ball.x, ball.y)[0];
    return Math.max(rx[1] ?? L / 2, L / 2, brx);
  };
  const ceza = (t, x, y) => { const [rx, ry] = rel(t, x, y); return rx > L - 16.5 && Math.abs(ry - 34) < 20.16; };   // t'nin hücum ettiği ceza sahası
  // kural (penaltı, kale vuruşu): nokta t'nin hücum ettiği ceza sahasının dışına ve topun (bx, by) 9,15 m dışına, saha içine doğru itilir
  function kutuDisiNokta(t, x, y, bx, by) {
    let [rx, ry] = rel(t, x, y);
    const [sx, sy] = rel(t, bx, by);
    if (rx > L - 16.5 && Math.abs(ry - 34) < 20.16) rx = L - 17.1;
    const need = Math.sqrt(Math.max(0, 9.15 * 9.15 - (ry - sy) * (ry - sy)));
    if (Math.abs(rx - sx) < need) rx = Math.min(rx, sx - need - 0.3);
    return wld(t, rx, ry);
  }
  function deger(t, x, y) {                                   // t takımı için topun o noktadaki değeri
    const [rx, ry] = rel(t, x, y), dG = hyp(L - rx, 34 - ry);
    return 0.02 + 0.55 * Math.exp(-dG / 15) + 0.3 * clamp((rx - 30) / 70, 0, 1);
  }
  function xG(t, x, y, baski) {
    const [rx, ry] = rel(t, x, y), dx = L - rx, dy = 34 - ry, d = hyp(dx, dy);
    const aci = Math.abs(Math.atan2(7.32 * dx, dx * dx + dy * dy - 13.4));
    const z = -1.05 + 1.35 * aci - 0.115 * d;
    return 1 / (1 + Math.exp(-z)) * (baski < 1.3 ? 0.55 : baski < 2.8 ? 0.8 : 1);
  }
  function hizMax(p, seviye) {                                // 0 yürü, 1 koş, 2 depar
    const k = 0.86 + 0.14 * p.kond;
    return (seviye === 2 ? 6.9 + p.a.hiz * 1.7 : seviye === 1 ? 5.0 + p.a.hiz * 0.6 : 2.6) * k;
  }
  function git(p, tx, ty, vmax, dt) {
    const dx = tx - p.x, dy = ty - p.y, d = hyp(dx, dy);
    const s = Math.min(vmax, d * 1.6);
    const dvx = d > 0.05 ? dx / d * s : 0, dvy = d > 0.05 ? dy / d * s : 0;
    const acc = (7 + p.a.hzl * 2 + p.a.cev * 1.5) * dt;
    let ax = dvx - p.vx, ay = dvy - p.vy; const am = hyp(ax, ay);
    if (am > acc) { ax *= acc / am; ay *= acc / am; }
    p.vx += ax; p.vy += ay; p.x += p.vx * dt; p.y += p.vy * dt;
    const sp = hyp(p.vx, p.vy); p.ph += sp * dt * 2.3;
    if (sp > 6) p.kond = Math.max(0.35, p.kond - dt * 0.0016 * (1 - p.a.day * 0.5) * (hiz / 18));
  }

  /* ---------- top fiziği (tek kaynak: hem hareket hem tahmin) ---------- */
  function topIlerle(b, h) {
    b.vz -= 9.8 * h; b.z += b.vz * h;
    if (b.z < 0) { b.z = 0; if (b.vz < -1.6) { b.vz = -b.vz * 0.45; b.vx *= 0.8; b.vy *= 0.8; } else b.vz = 0; }   // sekişte çim hız alır
    const v = hyp(b.vx, b.vy);
    if (v > 0) {
      const yavas = b.z < 0.03 ? (2.3 + 0.07 * v) * h * zeminSurt : 0.03 * v * h;     // çimde sürtünme (ıslakta top kayar, karda ağırlaşır), havada hava direnci
      const k = Math.max(0, v - yavas) / v; b.vx *= k; b.vy *= k;
    }
    b.x += b.vx * h; b.y += b.vy * h;
  }

  /* ---------- top vuruşları ---------- */
  function vur(p, tx, ty, v, vz, tip, to = null) {
    const dx = tx - ball.x, dy = ty - ball.y, d = hyp(dx, dy) || 1;
    ball.vx = dx / d * v; ball.vy = dy / d * v; ball.vz = vz; ball.z = Math.max(ball.z, 0.05);
    M.poss = null; M.son = p; p.kc = 0.3; M.vurusSay = (M.vurusSay || 0) + 1; M.sonVuran = p;   // izleme görünümü için: gerçek vuruş sayacı
    M.ucus = { tip, from: p, to, t: 0, ofsayt: false };
    decT = 0;
  }
  function yerdenHiz(d, alt = 10, ust = 26, son = 8.5) { return clamp(Math.sqrt(son * son + 2 * 2.6 * d) + 0.5, alt, ust); }
  /* yüksek presin bedeli: öne çıkan hattın ofsayt tuzağını hızlı koşucu bozar; yavaş ve yorulmuş savunmada daha sık. Orta ve düşük preste 0 */
  function tuzakBozma(q, t) {
    if (prs(t) <= 0) return 0;
    const D = takim(t).filter(x => x.hat === 'D' && !x.gk), o = f => D.reduce((s, x) => s + f(x), 0) / (D.length || 1);
    return clamp(1.1 * (0.5 + (q.a.hiz - o(x => x.a.hiz)) * 0.6 + Math.max(0, 0.85 - o(x => x.kond)) * 2.5), 0, 0.9);
  }
  function pasAt(p, to, hx, hy, tip = 'pas') {
    const d = hyp(hx - ball.x, hy - ball.y);
    const isabet = p.gk ? p.a.ayk : tip === 'orta' ? p.a.ort * (M.sonKorner?.an === M.clock ? 0.3 : 1) : p.a.pas;   // kornerde iyi ortacının payı küçüktür: top durur, kutu kalabalıktır
    const hata = (0.06 - isabet * 0.045 - (tip === 'ara' ? p.a.viz * 0.02 : 0)) * d * (1 - Math.min(0.5, p.a.sgk * 0.3) * (baski(p) < 2.5 ? 1 : 0)) * (M.poss && baski(p) < 2 ? 1.6 : 1) * (1 + M.hava.w * 1.2) * (1 + oy(p.team, 'tempo') * 0.08) * yorgunPay(p);   // yüksek tempoda pas aceleye gelir; ıslak zeminde pas sekip kaçar
    hx += R(-hata, hata); hy += R(-hata, hata);
    let ofs = to && to.team === p.team && rel(p.team, to.x, to.y)[0] > ofsaytCizgisi(p.team) + 0.3 && rel(p.team, to.x, to.y)[0] > L / 2, yakin = false;
    if (!ofs && to && to.team === p.team && !M.duran) {          // koşu zamanlaması: çizgideki forvet bir adım erken çıkabilir
      const trx = rel(p.team, to.x, to.y)[0], prx = rel(p.team, p.x, p.y)[0], cz = ofsaytCizgisi(p.team);
      if (trx > L / 2 && trx > prx + 3 && trx > cz - 6) {
        M.istat.dbg.ofsAday = (M.istat.dbg.ofsAday || 0) + 1;
        const z = rnd(), es = (tip === 'ara' ? 0.85 : tip === 'orta' ? 0.45 : 0.6) * (1.25 - (to.a.ons ?? 0.5) * 0.25 - to.a.tsz * 0.3 - p.a.viz * 0.25), bz = tip === 'ara' ? tuzakBozma(to, 1 - p.team) : 0;
        if (z < es * (1 - bz)) ofs = true; else if (z < es) M.istat.arka[p.team]++;
        else if (cz - trx < 0.9) yakin = true;                   // çizgide: VAR'lık
      }
    }
    if (tip === 'orta' && to && !M.duran) {                     // orta kaynağında bloklandı → korner
      const [b, bd] = enYakin(rakipler(p.team).filter(q => !q.gk), p.x, p.y);
      if (b && bd < 3.2 && rel(p.team, p.x, p.y)[0] > 68 && rnd() < 0.1 - p.a.ort * 0.05) { M.son = b; yaz(TR_EN(`${b.ad} ortayı blokladı · korner`, `${b.ad} blocks the cross · corner`)); kornerVer(p.team); return; }
    }
    if (tip === 'orta' || d > 30) {                            // havadan
      const vh = clamp(13 + d * 0.22, 15, 24), T = d / vh;
      vur(p, hx, hy, vh, tip === 'orta' ? 9.8 * T / 2 + 1.7 / T : 9.8 * T / 2, tip, to);
    } else vur(p, hx, hy, tip === 'ara' ? yerdenHiz(d, 9, 22, 5.5) : yerdenHiz(d), 0.15, tip, to);
    M.ucus.ofsayt = !!ofs; M.ucus.yakin = yakin;
    M.istat.pas[p.team]++; say(p, 'pas'); if (tip === 'orta') say(p, 'orta'); sonPasci = p; sonPasT = M.clock;
  }
  function sutCek(p, kafa = false, kynk = null) {
    const [rx, ry] = rel(p.team, p.x, p.y), d = hyp(L - rx, 34 - ry);
    const gk = players.find(q => q.gk && q.team !== p.team);
    const gky = rel(p.team, gk.x, gk.y)[1];
    let hedefRy = gky > 34 ? R(30.7, 32.6) : R(35.4, 37.3);    // kalecinin boş bıraktığı köşe
    if (rnd() < 0.25) hedefRy = R(31.5, 36.5);
    const yetenek = kafa ? (kynk === 'korner' ? p.a.kaf * 0.4 : p.a.kaf) : (d > 22 ? p.a.uzs * 0.75 + p.a.bit * 0.25 : p.a.bit) * 0.4;   // bitiricilik farkı gerçekte pozisyon sayısından küçüktür: iyi golcü daha çok pozisyona girerek atar
    const [mk, mkd] = enYakin(rakipler(p.team).filter(q => !q.gk), p.x, p.y), sikis = mk && mkd < 2.5 ? clamp((mkd < 1.5 ? 0.35 : 0) + mk.a.mrk * 0.3 - p.a.den * 0.15 - p.a.sgk * 0.15, -0.2, 0.9) : 0;   // yapışan savunmacı şutu bozar; dengeli ve soğukkanlı oyuncu daha az etkilenir
    const kalabalik = M.sonKorner && M.sonKorner.t === p.team && M.clock - M.sonKorner.an < 60 && d < 22;   // kornerden hemen sonra kutu doludur, temiz vuruş zordur
    const sapma = (kynk === 'korner' ? 1.25 : kalabalik ? 1.8 : kafa ? KAFA_ISKA : 1) * (1.04 - yetenek * 0.75 - p.a.sgk * 0.12) * (0.45 + d / 26) * (kafa ? 1 : 1 + UZAK_ISKA * clamp((d - 18) / 7, 0, 1)) * (1 + sikis) * (kafa && sonPasci && sonPasci.team === p.team ? 1 - sonPasci.a.ort * (kynk === 'korner' ? 0.06 : 0.3) : 1) * 2.85 * (T[p.team].talimat?.[p.o?.id]?.sut > 0 ? 1.25 : 1);   // "daha çok şut" emri aceleye getirir; ıska payı: isabet oranı gerçeğe yakın (yaklaşık %35)
    hedefRy += R(-sapma, sapma) * 1.9;
    const [wx, wy] = wld(p.team, L + 1.2, hedefRy);
    const v = kafa ? 13 + p.a.kaf * 3 : 22 + p.a.bit * 3 + (d > 22 ? 3 + p.a.uzs * 3 : 0);
    const vz = kafa ? (rnd() < clamp(0.34 - p.a.kaf * 0.14, 0.08, 0.5) ? R(4, 7) : R(-0.6, 1.2)) : R(0.3, 2.2) + Math.max(0, R(-1, 1) * sapma * 0.86 * 2.1);
    const g = xG(p.team, p.x, p.y, baski(p)) * (kafa ? 0.55 : 1);
    vur(p, wx, wy, v, vz, 'sut');
    M.ucus.atan = p; M.ucus.kafa = kafa; M.ucus.xg = g; M.ucus.isabet = false;
    /* raporlanan xG bu motorun gerçek gol oranına göre ayarlı (binlerce şuttan ölçüldü); kararlar ham değeri kullanır */
    const gx = kafa ? Math.min(0.5, 0.06 + g * 0.65) : Math.min(0.75, 0.015 + g * 2.6 / (1 + g * 2.6) * 0.7);
    M.istat.sut[p.team]++; M.istat.xg[p.team] += gx; akisXg(p.team, gx);
    M.ucus.si = M.istat.sutlar.push([p.team, Math.round(rx), Math.round(ry), Math.round(gx * 100) / 100, 0, kafa ? 1 : 0, dk(), p.o?.id ?? null]) - 1;
    (M.istat.dbg.kaynak ||= [])[M.ucus.si] = kafa && kynk === 'korner' ? 1 : M.sonKorner && M.sonKorner.t === p.team && M.clock - M.sonKorner.an < 60 ? 2 : kafa && kynk !== 'orta' ? 3 : 0;   // ölçü: şutun kaynağı
    say(p, 'sut'); if (sonPasci && sonPasci !== p && sonPasci.team === p.team && M.clock - sonPasT < 32) { say(sonPasci, 'kilit'); M.istat.kilit[p.team]++; M.ucus.kilit = true; }   // pasın hemen ardından gelen şut
    M.ucus.asist = sonPasci && sonPasci !== p && sonPasci.team === p.team && (kafa || M.clock - sonPasT < 240) ? sonPasci : null; M.ucus.sahip = true;   // asist, vuruş anında belli olur
    sonPasci = p; sonPasT = M.clock;                           // vuruş arkadaşında kalır, o atarsa son dokunan vurandır; daha önceki pas asist olmaz
    if (gx >= 0.27) M.istat.net[p.team]++;
    yaz(cesit(kafa ? [TR_EN(`${p.ad} kafayı vurdu!`, `${p.ad} goes for goal with a header!`), TR_EN(`${p.ad} yükseldi, kafa vuruşu!`, `${p.ad} rises and heads it at goal!`)]
      : d > 24 ? [TR_EN(`${p.ad} uzaktan denedi!`, `${p.ad} tries from distance!`), TR_EN(`${p.ad} çok uzaktan vurdu!`, `${p.ad} lets fly from long range!`), TR_EN(`${p.ad} kaleyi gördü ve vurdu!`, `${p.ad} sees the goal and has a go!`)]
      : d < 10 ? [TR_EN(`${p.ad} kale önünde vurdu!`, `${p.ad} shoots from close in!`), TR_EN(`${p.ad} çok yakından vurdu!`, `${p.ad} hits it from point-blank range!`)]
      : [TR_EN(`${p.ad} şut çekti!`, `${p.ad} shoots!`), TR_EN(`${p.ad} vurdu!`, `${p.ad} hits it!`), TR_EN(`${p.ad} kaleyi düşündü, şut!`, `${p.ad} goes for goal!`)]), 'sut', p.team);
  }
  const baski = p => enYakin(rakipler(p.team), p.x, p.y)[1];

  /* ---------- takım şekli ---------- */
  const B = [{}, {}];                                         // takım başına anlık bağlam
  const KAFA_ISKA = 1.6, UZAK_ISKA = 0.25;                   // kafa vuruşu ve uzaktan şut ayakla yakından vurmaktan isabetsizdir
  /* kutuya giren orta saha: en ilerideki görevli (10 numara, dalan), yoksa top sahibi olmayan en önde koşan */
  function girenOrta(t) {
    let en = null, eb = -1e9;
    for (const q of takim(t)) { if (q === M.poss || !(q.rol === 'MOS' || q.rol === 'OOS')) continue; const b = (q.rol === 'OOS' ? 2 : 0) + (q.dalan ? 1.5 : 0) + tal(q, 'ileri') + q.a.tsz * 0.5; if (b > eb) { eb = b; en = q; } }
    return en && tal(en, 'ileri') >= 0 ? en : null;
  }
  function baglam() {
    const sahipT = M.poss ? M.poss.team : M.ucus && M.ucus.tip !== 'sut' ? M.ucus.from.team : M.son ? M.son.team : -1;
    for (let t = 0; t < 2; t++) {
      const [bx, by] = rel(t, ball.x, ball.y), att = sahipT === t;
      const z = att ? Math.max(0, zih(t)) : zih(t), pr = prs(t), h = oy(t, 'hat') * (oy(t, 'hat') > 0 && pr > 0 ? 1.2 : 3.5); /* yüksek pres hattı zaten öne çeker, ikisi üst üste binmez */     // savunma hattı 3,5 m önde / derinde; derin hatta orta saha yerinde kalır, iki hat arası dolar
      const dl = att ? clamp(bx - 30 + z * 4 + h, 18, 52 + h) : clamp(bx - 24 + pr * (pr < 0 ? 1 : 4) + Math.max(0, z) * 2 + h, 8, 40 + h);
      /* zihniyetin getirisi ve bedeli: savunmada hatlar iç içe, forvet kontra için önde kalır (az yer, az topla çıkar); hücumda orta saha önde kalır, arkası boşalır */
      B[t] = { att, z, bx, by, dl, ml: dl + (att ? 20 + z * 2 : z < 0 ? 10 : z > 0 ? 14.4 : 13) - (h < 0 ? h * 0.7 : 0), fl: Math.min(dl + 25 + Math.max(0, pr) * 3 + (z > 0 ? 3 : 0), 62), ol: ofsaytCizgisi(t), giren: att ? girenOrta(t) : null };
    }
  }
  const KAYMA = 3;                                           // okunan kanada kayan savunma (m)
  const ikiYonlu = p => (p.hat === 'O' || p.hat === 'DO') && tal(p, 'b2b') > 0;   // yalnız orta alanda oynarken
  function sekil(p) {
    const c = B[p.team], r = p.rol, z = c.att ? Math.max(0, zih(p.team)) : zih(p.team);
    let rx = p.bx, ry = p.by;
    if (p.gk) {
      const [bx, by] = [c.bx, c.by];
      const d = hyp(bx, by - 34), u = d > 0 ? 1 / d : 0;
      const uzak = clamp(d * 0.09, 1.2, c.att ? 14 : 5.5);
      return [uzak * bx * u + 0.5, 34 + (by - 34) * u * uzak * 0.8];
    }
    const kanatSag = c.by < 22, kanatSol = c.by > 46, sag = p.by < 34;
    if (c.att) {
      if (r === 'SĞB' || r === 'SLB') { const ayni = sag ? kanatSag : kanatSol; rx = ayni && c.bx > 45 && !(z < 0 && c.bx < 70) ? Math.min(c.bx - 4 + z * 2, c.ol - 1) : c.dl + 13 + z * (z < 0 ? 4 : 5); ry = sag ? 5 : 63; }
      else if (r === 'STP') { rx = c.dl; ry = 34 + (p.by - 34) * 1.2; }
      else if (ikiYonlu(p)) { rx = c.bx > 62 && z >= 0 ? Math.min(c.ol - 1, p.dalan ? 92 : r === 'DOS' ? 84 : 88) : c.ml + (r === 'DOS' ? 1 : 5) + z * 4; ry = 34 + (p.by - 34) * 0.8; }   // iki yönlü: kaç tane olursa olsun hepsi ceza sahasına koşar
      else if (r === 'DOS') { rx = Math.min(c.ml - 2, c.bx - 6); ry = 34 + (p.by - 34) * 0.8; }
      else if (r === 'MOS') { rx = p.dalan && c.bx > 68 && z >= 0 ? Math.min(c.ol - 1, 91) : c.ml + (p.dalan ? 8 : 3) + z * (z < 0 ? 5 : 4); ry = 34 + (p.by - 34) * 0.9; }
      else if (r === 'OOS') { rx = c.bx > 70 ? Math.min(c.ol - 1, 90) : Math.min(c.ol - 6, c.ml + 15); ry = 34; }
      else if (r === 'SĞO' || r === 'SLO' || r === 'SĞK' || r === 'SLK') {
        const kanat = r === 'SĞK' || r === 'SLK', uzakKanat = sag ? kanatSol : kanatSag;
        if (uzakKanat && c.bx > 72) { rx = Math.min(c.ol - 0.6, 96); ry = sag ? 29 : 39; }
        else { rx = Math.min(c.ml + (kanat ? 18 : 12) + z * 2, c.ol - 1); ry = sag ? 5 : 63; }
        if (tal(p, 'uc') > 0 && !(uzakKanat && c.bx > 72)) { rx = Math.min(c.ml + 22 + z * 2, c.ol - 1); ry = 34 + (ry - 34) * 0.6; }   // ileri uç: kanattan içeride, bir adım önde; top uzak kanattaysa arka direğe girer
        else if (tal(p, 'ic') && !(uzakKanat && c.bx > 72)) { ry = 34 + (ry - 34) * 0.55; rx = Math.min(rx + 3, c.ol - 1); }   // içe kat eden kanat
      } else if (r === 'SF') {
        const tek = p.tekSF;
        if (c.bx > 74 && (kanatSag || kanatSol)) { rx = Math.min(c.ol - 0.5, p.kosucu ? 99 : tal(p, 'uc') > 0 ? 97 : 93); ry = p.kosucu ? 34 + (kanatSag ? -3.5 : 3.5) : 36; }
        else if (p.kosucu || tek || tal(p, 'uc') > 0) { rx = c.ol - 1.2; ry = 34 + (p.by - 34) * 0.6 + (c.by - 34) * 0.25; }
        else { rx = Math.min(c.ol - 7, c.ml + 18); ry = 34 + (p.by - 34) + (c.by - 34) * 0.25; }
      }
      /* top son bölgedeyken ceza sahası dolar: ikinci forvet, topun karşı yanındaki kanat ve bir orta saha girer. Bedeli: top kaybında hepsi önde kalır, arkası boşalır */
      if (c.bx > ESIK) {
        const karsi = sag ? c.by > 36 : c.by < 32;
        if (r === 'SF' && !p.kosucu && !p.tekSF) { rx = Math.min(c.ol - 1, 93); ry = 34 + (c.by < 34 ? 4 : -4); p.gir = true; }
        else if ((p.hat === 'K2' || r === 'SĞO' || r === 'SLO' || r === 'SĞK' || r === 'SLK') && karsi) { rx = Math.min(c.ol - 0.8, 95); ry = sag ? 28 : 40; p.gir = true; }
        else if (p === c.giren) { rx = Math.min(c.ol - 1, 91); ry = 34 + (p.by - 34) * 0.5; p.gir = true; }
      }
      ry += (c.by - 34) * (r === 'SF' || r === 'DOS' || r === 'MOS' || r === 'OOS' ? 0.3 : 0.12) - (r === 'SF' ? (c.by - 34) * 0.25 : 0);
      rx += tal(p, 'ileri') * (p.hat === 'D' ? 7 : 5);           // bireysel talimat: geride kal / ileri çık
      if (oy(p.team, 'genis')) ry = 34 + (ry - 34) * (1 + oy(p.team, 'genis') * 0.16);   // hücumda saha genişliği
      rx = Math.min(rx, c.ol - 0.8);
      const fren = rahat(p.team);                                // maç kopunca orta saha ve kanatlar topun gerisinde kalır, bekler bindirmez
      if (fren && p.hat !== 'D' && c.bx > 50) rx = Math.min(rx, Math.max(c.ml, rx - fren * (r === 'SF' ? 5 : 13)));
      else if (fren && p.hat === 'D' && r !== 'STP') rx = Math.min(rx, Math.max(c.dl, rx - fren * 14));
    } else {
      if (p.hat === 'D') rx = c.dl + (r === 'STP' ? 0 : 1);
      else if (r === 'DOS') rx = c.ml - 4;
      else if (r === 'OOS') rx = c.ml + 4;
      else if (r === 'SĞK' || r === 'SLK') rx = tal(p, 'uc') > 0 ? c.ml + 7 : c.ml + 3;
      else if (r === 'SF') rx = c.fl - (p.baglanti && !(tal(p, 'uc') > 0) ? 3 : 0);
      else rx = c.ml;
      ry = 34 + (p.by - 34) * (z < 0 ? 0.6 : 0.72) + (c.by - 34) * 0.42 + onlemS[p.team].yan * (T[p.team].onlem?.etkisiz ? 0 : KAYMA);
      if (p.hat !== 'D') rx += ikiYonlu(p) ? (r === 'OOS' ? -4 : r === 'DOS' ? 0 : -2) : tal(p, 'ileri') * 2.5;   // iki yönlü orta saha topsuzken geri koşar
      if (oy(p.team, 'genis')) ry = 34 + (ry - 34) * (1 + oy(p.team, 'genis') * 0.08);
    }
    return [clamp(rx, 2, 103), clamp(ry, 2, 66)];
  }

  /* yüksek tempo ya da yüksek preste yorulan oyuncunun pası bozulur (dengeli ayarda etkisi yok) */
  const yorgunPay = p => 1 + Math.max(0, 0.85 - p.kond) * 0.9 * ((oy(p.team, 'tempo') > 0) + (prs(p.team) > 0));

  /* ---------- top sahibinin kararı ---------- */
  function seriKontrol(p, hx, hy) {                           // pas yolu riski (0 güvenli – 1 kesin kesilir)
    const sx = ball.x, sy = ball.y, dx = hx - sx, dy = hy - sy, d = hyp(dx, dy) || 1, v = (yerdenHiz(d) + 8.5) / 2;
    let risk = 0;
    for (const o of rakipler(p.team)) {
      const s = clamp(((o.x - sx) * dx + (o.y - sy) * dy) / (d * d), 0, 1);
      const qx = sx + dx * s, qy = sy + dy * s, ds = hyp(o.x - qx, o.y - qy);
      const tb = s * d / v, to = Math.max(0, ds - 0.9) / 7 + 0.25;
      if (s < 0.12 && ds > 0.7) continue;                       // baskı yapanın yanından geçen pas
      if (to < tb) risk += 0.55 * clamp((tb - to) / 0.6, 0, 1);
      else if (ds < 1.4) risk += 0.25;
    }
    return clamp(risk, 0, 0.95);
  }
  /* menajerin "daha çok şut" emri: ceza sahası dışında şutun değeri pas ve çalımın çok altındadır, yalnız çarpan kararı değiştirmez (test/talimat). Rol ve alışkanlık bunu almaz */
  const cokSut = (p, d) => T[p.team].talimat?.[p.o?.id]?.sut > 0 && d < 30 ? 0.1 * clamp((d - 8) / 8, 0, 1) : 0;
  /* fırsat görünce vurma: gerçek maçta şutların üçte birinden çoğu ceza sahası dışındandır; değeri düşüktür ama oyuncu dener. Uzaktan şutu iyi olan ve "daha çok şut" denen daha sık dener */
  const MENZIL = 33, ESIK = 62;                              // şutun denendiği en uzak mesafe; kutuya koşuların başladığı yer (m)
  const firsatSut = (p, d) => { const e = tal(p, 'sut'), u = d < MENZIL - 1 + Math.max(0, e) * 6 ? (d > 17 ? (d < 26 ? 0.2 : 0.16) + p.a.uzs * 0.04 : 0.6) * (e > 0 ? 1 + e * 1.8 : 1 + e * 0.8) : 0; return u && rnd() < u ? 0.6 * clamp((d - 6) / 10, 0.3, 1) * clamp((MENZIL + Math.max(0, e) * 6 - d) / 6, 0, 1) : 0; };
  function secenekler(p) {
    const t = p.team, c = B[t], [prx, pry] = rel(t, p.x, p.y), ol = c.ol, bsk = baski(p), rh = rahat(t);
    const S = [], kayip = (x, y) => 0.45 * deger(1 - t, x, y);
    const vNow = deger(t, p.x, p.y);
    // şut
    if (!p.gk && prx > 66 - tal(p, 'sut') * 6) {
      let g = xG(t, p.x, p.y, bsk);
      const dG = hyp(L - prx, 34 - pry);
      if (dG > 21) g *= 0.8 + p.a.uzs * 0.3;
      S.push({ tip: 'sut', u: (g * 3.4 + (dG < 12 ? 0.1 : dG < 20 ? 0.06 : dG < 26 ? 0.02 : 0)) * (1 + zih(t) * 0.15) * (1 - rh * 0.35) * (1 + tal(p, 'sut') * 0.45) + (p.o && dG > 16 && dG < 30 ? (alis(p.o).sut || 0) * 0.07 : 0) + (cokSut(p, dG) + firsatSut(p, dG)) * (1 - rh * 0.6) });   // uzaktan şut alışkanlığı
    }
    // paslar
    for (const q of takim(t)) {
      if (q === p) continue;
      const lead = hyp(q.vx, q.vy) > 3 ? 0.55 : 0.2;
      const hx = q.x + q.vx * lead, hy = q.y + q.vy * lead, d = hyp(hx - p.x, hy - p.y);
      if (d < 5 || d > 48) continue;
      if (q.gk && (bsk > 4 || prx > 40)) continue;
      const [qrx] = rel(t, hx, hy);
      if (qrx > ol + 0.5 && qrx > L / 2) continue;              // ofsayttaki oyuncuya pas yok
      const hava = d > 30;
      let ps = 0.97 - d * 0.004 - (hava ? 0.08 : 0);              // pasın niteliği burada değil, sonucunda (pasAt, topKontrol): seçimi şişirince iyi pasör şutu ve top sürmeyi bırakıyordu
      ps -= hava ? seriKontrol(p, hx, hy) * 0.35 : seriKontrol(p, hx, hy);
      const [, qb] = enYakin(rakipler(t), hx, hy);
      if (qb < 2) ps -= 0.2; else if (qb < 4) ps -= 0.07;
      ps = clamp(ps, 0.03, 0.98);
      let v = deger(t, hx, hy) + (qb > 6 ? 0.03 : 0);
      if (qrx < prx - 3) v -= (0.03 + oy(t, 'tempo') * 0.02) * (1 - rh); else if (rh && qrx > prx + 6 && prx > 45) v *= 1 - rh * 0.2;    // geri pas cezası (baskı yoksa); sakin tempoda top geriye de döner
      if (oy(t, 'tempo') && qrx > prx + 5) v *= 1 + oy(t, 'tempo') * 0.08;
      const tp = tal(p, 'pas');                                // güvenli: riskli paslardan kaçın; riskli: ileri ve uzun pası sev
      if (tp < 0 && ps < 0.8) v *= 0.85; else if (tp > 0 && (qrx > prx + 8 || hava)) v *= 1.12;
      const pt = oy(t, 'pas');                                 // takımın pas tarzı: kısa / doğrudan
      if (pt < 0) v *= d > 22 ? 0.82 : d < 16 ? 1.05 : 1; else if (pt > 0) v *= qrx > prx + 10 ? 1.16 : qrx < prx ? 0.9 : 1;
      S.push({ tip: 'pas', q, hx, hy, ps, d, u: ps * v - (1 - ps) * kayip(hx, hy) + 0.012 });
    }
    // ara pası: koşu atan ya da çizgideki oyuncunun önüne
    for (const q of takim(t)) {
      if (q === p || q.gk || q.hat === 'D') continue;
      const [qrx, qry] = rel(t, q.x, q.y);
      if (qrx > ol + 0.2 || qrx < ol - 6 || prx > ol) continue;
      const kosuyor = q.kosu > 0 && onunde(q, { x: q.x + q.vx, team: q.team }) >= 0;
      if (!kosuyor && rnd() > 0.5 + p.a.viz * 0.2) continue;
      const hrx = Math.min(ol + 8 + q.a.hiz * 3, L - 6), hry = qry + (34 - qry) * 0.35;
      const [hx, hy] = wld(t, hrx, hry), d = hyp(hx - p.x, hy - p.y);
      if (d < 8 || d > 42) continue;
      const gk = players.find(o => o.gk && o.team !== t), gkUz = hyp(gk.x - hx, gk.y - hy);
      let ps = 0.8 - seriKontrol(p, hx, hy) * 0.55 - (gkUz < 9 ? 0.25 : 0) + (kosuyor ? 0.08 : -0.12);
      ps = clamp(ps, 0.03, 0.9);
      S.push({ tip: 'ara', q, hx, hy, u: (ps * deger(t, hx, hy) * 1.05 - (1 - ps) * kayip(hx, hy) * 0.6) * (1 + Math.min(0, zih(t)) * 0.2) * (1 + tal(p, 'pas') * 0.25) * (1 - rh * 0.35) });
    }
    // orta: kanattan ceza sahasına
    if (prx > 74 && (pry < 18 || pry > 50)) {
      const hedefler = [[L - 6, pry < 34 ? 31 : 37], [L - 11, 34], [L - 7, pry < 34 ? 39 : 29]];
      for (const [hrx, hry] of hedefler) {
        const [hx, hy] = wld(t, hrx, hry);
        const [a, ad] = enYakin(takim(t).filter(q => !q.gk), hx, hy, p);
        if (!a || ad > 6) continue;
        const savunanlar = rakipler(t).filter(o => hyp(o.x - hx, o.y - hy) < 4);
        const kazan = clamp(0.5 + (a.a.kaf - (savunanlar[0]?.a.kaf ?? -0.5)) * 0.35 - savunanlar.length * 0.1, 0.08, 0.8);
        S.push({ tip: 'orta', q: a, hx, hy, u: kazan * 0.29 + 0.01 });
      }
    }
    // çalım / top sürme
    const yonler = [[1, 0], [0.8, 0.6], [0.8, -0.6], [0.3, 0.95], [0.3, -0.95]];
    for (const [fx, fy] of yonler) {
      const yr = rel(t, p.x, p.y), m = 7;
      let hrx = yr[0] + fx * m, hry = clamp(yr[1] + fy * m, 2, 66);
      if (prx > 88) { hrx = Math.min(hrx, L - 2); hry = 34 + (hry - 34) * 0.8; }   // ceza sahasında içe kat
      const [hx, hy] = wld(t, clamp(hrx, 1, L - 1), hry);
      let en = 99, enO = null;
      for (const o of rakipler(t)) { const s = ((o.x - p.x) * (hx - p.x) + (o.y - p.y) * (hy - p.y)) / (m * m); if (s < -0.1 || s > 1.4) continue; const ds = hyp(o.x - (p.x + (hx - p.x) * clamp(s, 0, 1)), o.y - (p.y + (hy - p.y) * clamp(s, 0, 1))); if (ds < en) { en = ds; enO = o; } }
      const ps = en > 4 ? (bsk < 2 ? 0.75 : 0.95) : clamp(0.42 + p.a.srm * 0.4 + p.a.tek * 0.1 - (enO?.a.kap ?? 0) * 0.3 - (en < 1.5 ? 0.15 : 0), 0.1, 0.85);
      S.push({ tip: 'calim', hx, hy, u: (ps * deger(t, hx, hy) * 0.9 - (1 - ps) * kayip(p.x, p.y)) * (1 + tal(p, 'calim') * 0.22), en });
    }
    // topu sakla
    S.push({ tip: 'tut', u: vNow * (bsk < 2 ? 0.4 : bsk < 3.5 ? 0.75 : 0.93) * (1 + rh * 0.12) });
    return S;
  }
  /* Liderlik: sahadaki kaptanın sakinliği bütün takımın kararını biraz durultur */
  const lider = t => { const k = gorevli(t, 'kaptan'); return k ? k.a.lid : 0; };
  /* Çift dokunuş kuralı: duran topu ya da santrayı kullanan, başka oyuncu dokunmadan topa ikinci kez dokunamaz. M.kullanan o oyuncudur; başkası dokununca (M.son değişince) kalkar.
     Topu sürmez ve saklamaz, yalnız pas, ara pası ya da orta seçer (doğrudan şut duranUygula'da); vurduktan sonra topu geri alamaz. */
  function kullan(p) {
    const S = secenekler(p).filter(s => s.tip === 'pas' || s.tip === 'ara' || s.tip === 'orta');
    if (S.length) return S;
    const [k, d] = enYakin(takim(p.team).filter(q => !q.gk && rel(p.team, q.x, q.y)[0] <= Math.max(ofsaytCizgisi(p.team), L / 2)), p.x, p.y, p), q = k || enYakin(takim(p.team), p.x, p.y, p)[0];
    return [{ tip: 'pas', q, hx: q.x, hy: q.y, ps: 0.5, d: k ? d : hyp(q.x - p.x, q.y - p.y), u: 0 }];
  }
  function karar(p) {
    const S = M.kullanan === p ? kullan(p) : secenekler(p), gurultu = 0.035 * Math.max(0.15, 1.15 - p.a.krr * 1.1 - lider(p.team) * 0.25);
    let en = null, eu = -1e9;
    for (const s of S) { const u = s.u + R(-gurultu, gurultu) * (s.tip === 'sut' ? 0.5 : 1); if (u > eu) { eu = u; en = s; } }
    uygula(p, en);
  }
  function uygula(p, s) {
    kararPlan = null; M.istat.dbg['k_' + s.tip] = (M.istat.dbg['k_' + s.tip] || 0) + 1;
    if (s.tip === 'sut') { sutCek(p); return; }
    if (s.tip === 'pas') { pasAt(p, s.q, s.hx, s.hy); M.ucus.ps = s.ps; M.ucus.d = s.d; const r = rnd(); if (s.d > 25 && r < 0.5) yaz(TR_EN(`${p.ad} uzun oynadı · ${s.q.ad}`, `${p.ad} goes long · ${s.q.ad}`)); else if (r < 0.18) yaz(`${p.ad} ➜ ${s.q.ad}`); else if (r < 0.22) yaz(TR_EN(`${p.ad} oyunu yönlendiriyor`, `${p.ad} dictates play`)); return; }
    if (s.tip === 'ara') { pasAt(p, s.q, s.hx, s.hy, 'ara'); s.q.kosu = Math.max(s.q.kosu, 1.6); s.q.kh = [s.hx, s.hy]; yaz(TR_EN(`${p.ad} ara pası · ${s.q.ad} koşuda`, `${p.ad} through ball · ${s.q.ad} is away`)); return; }
    if (s.tip === 'orta') { pasAt(p, s.q, s.hx, s.hy, 'orta'); yaz(TR_EN(`${p.ad} ortaladı`, `${p.ad} crosses`)); return; }
    if (s.tip === 'calim') { kararPlan = { hx: s.hx, hy: s.hy, hiz: s.en > 4 ? 1 : 2 }; decT = R(0.45, 0.85); if (rnd() < 0.06) yaz(s.en > 4 ? TR_EN(`${p.ad} topla ilerliyor`, `${p.ad} drives forward`) : TR_EN(`${p.ad} çalım deniyor`, `${p.ad} tries to take his man on`)); return; }
    kararPlan = { hx: p.x, hy: p.y, hiz: 0 }; decT = R(0.25, 0.45);
  }

  /* ---------- başlama / duran toplar ---------- */
  function yerlestir(t0) {
    baglam();
    for (const p of players) { const [rx, ry] = sekil(p); const w = wld(p.team, Math.min(rx, 49), ry); p.x = w[0]; p.y = w[1]; p.vx = p.vy = 0; p.kc = 0; p.kosu = 0; }
    const k = players.find(p => p.team === t0 && p.rol === 'SF') || players.find(p => p.team === t0 && !p.gk && p.hat !== 'D');
    k.x = L / 2 - dirOf(t0) * 0.6; k.y = 34;
    Object.assign(ball, { x: L / 2, y: 34, z: 0, vx: 0, vy: 0, vz: 0 });
    M.poss = k; M.son = k; M.kullanan = k; M.ucus = null; kararPlan = null; decT = 0.5;
  }
  function duranKur(tip, takimNo, x, y, uygulayan, sure) {
    M.duran = { tip, takim: takimNo, x, y, uygulayan, sure };
    M.kullanan = null; M.poss = null; M.ucus = null; kararPlan = null;
    Object.assign(ball, { x, y, z: 0, vx: 0, vy: 0, vz: 0 });
  }
  /* duran top tahtası (G130): menajerin çizdiği korner / serbest vuruş planı. T[t].duran = { korner: {bolge, hedef, kosu}, serbest: {tercih, bolge, hedef, kosu} }.
     bolge: on (ön direk) · nokta (penaltı noktası) · arka (arka direk) · yay (ceza yayı) · kisa (kısa korner). Plan yoksa motor eskisi gibi oynar. */
  const DURAN_BOLGE = { on: [L - 5, 2.5], nokta: [L - 11, 0], arka: [L - 5.5, -3.5], yay: [L - 18, 3], kisa: [L - 5, 28] };
  function duranPlan(D) {
    const P = T[D.takim]?.duran?.[D.tip]; if (!P) return null;
    if (D.tip === 'serbest') { if (!P.tercih || P.tercih === 'oto') return null; if (P.tercih !== 'sut' && rel(D.takim, D.x, D.y)[0] < L - 40) return null; }
    else if (!P.bolge) return null;
    const s = rel(D.takim, D.x, D.y)[1] < 34 ? -1 : 1;           // top hangi kanatta: ön direk o tarafta
    const bolge = D.tip === 'serbest' ? (P.tercih === 'orta' ? P.bolge || 'nokta' : P.tercih === 'kisa' ? 'kisa' : null) : P.bolge;
    const [brx, bry] = rel(D.takim, D.x, D.y);
    const nokta = b => {
      if (b === 'kisa' && D.tip === 'serbest') return [Math.min(brx + 5, L - 3), bry + (bry < 34 ? 5 : -5)];   // serbest vuruşta kısa pas topun yanına
      const [x, dy] = DURAN_BOLGE[b]; return [x, 34 + s * dy];
    };
    const aday = takim(D.takim).filter(q => q !== D.uygulayan && !q.gk);
    const h = (P.hedef && aday.find(q => q.o?.id === P.hedef)) || null;
    return { P, bolge, nokta, h, gec: P.kosu === 'gec' && h && bolge && bolge !== 'kisa' && bolge !== 'yay' };
  }
  function duranYerlesim(p, dt) {                              // duran top sırasında oyuncuların gideceği yer
    const D = M.duran, t = p.team, att = t === D.takim;
    if (p === D.uygulayan) { git(p, D.x - dirOf(t) * (D.tip === 'korner' ? 0 : 0.6), D.y, 10, dt); return; }
    const pl = att && (D.tip === 'korner' || D.tip === 'serbest') ? (D.plan ??= duranPlan(D) || false) : null;
    if (pl && pl.bolge) {                                        // çalışılmış duran top: hedef oyuncu bölgesine, kısa kornerde biri yanına
      const [bx, by] = pl.nokta(pl.bolge);
      if (pl.bolge === 'kisa') {
        pl.k ??= pl.h || enYakin(takim(t).filter(q => q !== D.uygulayan && !q.gk && q.hat !== 'D'), ...wld(t, bx, by))[0] || null;   // bir kez seçilir
        if (p === pl.k) return git(p, ...wld(t, bx, by), 6, dt);
      } else if (p === pl.h) {
        if (pl.gec && D.sure > 0.9) { const [yx, yy] = pl.nokta('yay'); return git(p, ...wld(t, yx, yy - (yy - 34) * 0.5), 6, dt); }   // geç koşu: yaydan bekler
        return git(p, ...wld(t, bx, by), pl.gec ? 8 : 6, dt);                                                                             // vuruştan hemen önce bölgeye koşar
      }
    }
    if (att && p.gk && (D.tip === 'korner' || D.tip === 'penalti')) return git(p, ...wld(t, ...sekil(p)), 5.5, dt);   // kullanan takımın kalecisi öne çıkmaz, kendi kalesinin önünde kalır
    if (D.tip === 'korner') {
      const gx = goalX(D.takim);
      const kutu = [[L - 5.5, 31], [L - 9, 35], [L - 11, 30], [L - 7, 38.5], [L - 12, 40], [L - 3, 33]];
      if (att) {
        const kutudakiler = takim(D.takim).filter(q => q !== D.uygulayan && !q.gk && !(pl && q === pl.h)).sort((a, b) => (b.rol === 'STP') - (a.rol === 'STP') || (b.rol === 'SF') - (a.rol === 'SF') || b.a.kaf - a.a.kaf).slice(0, pl && pl.h ? 4 : 5);
        const sira = kutudakiler.indexOf(p);
        if (sira >= 0) { const [hx, hy] = wld(D.takim, kutu[sira][0], kutu[sira][1]); return git(p, hx, hy, 8, dt); }
        const [hx, hy] = wld(D.takim, p.hat === 'D' ? 62 : 76, p.by < 34 ? 18 + p.i : 50 - p.i); return git(p, hx, hy, 6, dt);
      }
      if (p.gk) return git(p, gx - dirOf(D.takim) * 0.8, 34, 4, dt);
      // savunma: rakip forvetleri adam adama, birkaç oyuncu bölgede
      const rakipKutuda = takim(D.takim).filter(q => !q.gk && ceza(D.takim, q.x, q.y)).sort((a, b) => tehdit(b) + aranan(b) * 0.1 - tehdit(a) - aranan(a) * 0.1);   // en iyi markajcı en tehlikeli kafacıya; aranan adama rakip önlem alır
      const markajcilar = takim(t).filter(q => !q.gk && q.rol !== 'SF').sort((a, b) => (a.hat === 'D' ? 0 : 1) - (b.hat === 'D' ? 0 : 1) || b.a.kaf + b.a.mrk - a.a.kaf - a.a.mrk);
      const m = rakipKutuda[markajcilar.indexOf(p)];
      if (m) return git(p, m.x - dirOf(D.takim) * -0.8, m.y + 0.6, 6, dt);
      const [hx, hy] = wld(D.takim, p.rol === 'SF' ? 70 : L - 7, p.rol === 'SF' ? 34 + (p.baglanti ? 8 : -8) : 30 + (p.i % 4) * 2.5); return git(p, hx, hy, 6, dt);
    }
    if (D.tip === 'penalti') {
      if (p.gk && !att) return git(p, goalX(D.takim) - dirOf(D.takim) * 0.3, 34, 4, dt);
      const [hx, hy] = kutuDisiNokta(D.takim, ...wld(D.takim, L - 20.5 - (p.i % 3) * 1.5, 14 + (p.i * 4.3 + t * 3) % 40), D.x, D.y);
      return git(p, hx, hy, 6, dt);
    }
    if (pl && pl.P.tercih === 'orta') {                         // ortaya çalışılmış serbest vuruş: kafası iyi dört oyuncu ceza sahasına
      const kutu = [[L - 7, 31], [L - 10, 36], [L - 12, 30], [L - 8, 39]];
      const giden = takim(t).filter(q => q !== D.uygulayan && !q.gk && q !== pl.h).sort((a, b) => b.a.kaf - a.a.kaf).slice(0, 4), i = giden.indexOf(p);
      if (i >= 0) return git(p, ...wld(t, kutu[i][0], kutu[i][1]), 6, dt);
    }
    // diğer duran toplar: şekle göre, top sahibinin rakipleri 9 m uzakta
    const [rx, ry] = sekil(p), [hx, hy] = wld(t, rx, ry);
    let tx = hx, ty = hy;
    if (!att && hyp(tx - D.x, ty - D.y) < 9.15) { const d = hyp(tx - D.x, ty - D.y) || 1; tx = D.x + (tx - D.x) / d * 9.2; ty = D.y + (ty - D.y) / d * 9.2; }
    if (!att && D.tip === 'aut') [tx, ty] = kutuDisiNokta(t, tx, ty, D.x, D.y);   // kale vuruşu: rakip ceza sahası dışında
    git(p, tx, ty, 5.5, dt);
  }
  /* korner hedefi: iyi kafacı daha sık aranır ama her korner ona gitmez. Aynı adama atılan her top, rakibi ona hazırlar: payı düşer, sıfıra inmez */
  const kHedef = [new Map(), new Map()];
  const tehdit = q => q.a.kaf * 0.7 + q.a.zip * 0.2 + q.a.guc * 0.1;
  const aranan = q => kHedef[q.team].get(q.o?.id ?? q) || 0;
  const arandi = q => kHedef[q.team].set(q.o?.id ?? q, aranan(q) + 1);
  function kornerHedef(t, l) {
    if (!l.length) return null;
    const w = l.map(q => Math.exp(tehdit(q) * 1.5) / (1 + aranan(q) * 0.4)); let z = rnd() * w.reduce((a, b) => a + b, 0);
    return l.find((q, i) => (z -= w[i]) <= 0) || l[l.length - 1];
  }
  /* korner ortasında ilk temas: kalabalıkta hücum oyuncusu topa çoğu zaman temiz vuramaz; top uzaklaştırılır, kornere çıkar ya da ortada kalır.
     İyi kafacı, iyi orta ve zayıf markaj temiz vuruşu artırır. Dönen: temiz kafa vuruşu var mı */
  function kornerTemas(p, u) {
    const [m, md] = enYakin(rakipler(p.team).filter(q => !q.gk), p.x, p.y), A = u.from.a;
    const sav = !m || md > 4 ? -0.8 : m.a.kaf * 0.4 + m.a.mrk * 0.35 + m.a.zip * 0.15 + m.a.poz * 0.1;
    if (rnd() < clamp(0.36 + (tehdit(p) - sav) * 0.05 + (A.ort + A.dur) * 0.01 - Math.min(5, aranan(p)) * 0.02, 0.05, 0.42)) return true;
    const r = rnd(), o = m && md <= 4 ? m : null;
    sonPasci = null; if (o) { o.kc = 0.35; M.son = o; }        // temiz vuruş yoksa top kalabalıkta sekmiştir: sonraki gol kornercinin asisti sayılmaz
    if (o && r < 0.2) { yaz(TR_EN(`${o.ad} topu kafayla kornere attı`, `${o.ad} heads it behind for another corner`)); kornerVer(p.team); return false; }
    if (o && r < 0.82) {
      const [ox, oy_] = rel(o.team, o.x, o.y), [wx, wy] = wld(o.team, ox + R(16, 30), clamp(oy_ + R(-18, 18), 4, 64));
      vur(o, wx, wy, R(12, 17), R(4, 7), 'uzak'); if (rnd() < 0.3) yaz(TR_EN(`${o.ad} kafayla uzaklaştırdı`, `${o.ad} heads clear`)); return false;
    }
    M.ucus = null; M.kullanan = null; const a = R(0, 6.283); ball.vx = Math.cos(a) * R(2, 6); ball.vy = Math.sin(a) * R(2, 6); ball.vz = R(-1, 1);   // top kalabalıkta ortada kaldı
    return false;
  }
  function duranUygula() {
    const D = M.duran, p = D.uygulayan; M.duran = null;
    if (D.tip === 'korner') M.sonKorner = { t: D.takim, an: M.clock };
    // kural: vuruş anında penaltıda kullanan ve kaleciler dışında herkes, kale vuruşunda rakip, ceza sahası ve 9,15 m dışında; penaltıda savunan kaleci çizgide
    if (D.tip === 'penalti' || D.tip === 'aut') {
      const kt = D.tip === 'penalti' ? D.takim : 1 - D.takim;   // kutusu söz konusu olan kaleye hücum eden takım
      for (const q of players) {
        if (q === p) continue;
        if (q.gk) { if (D.tip === 'penalti' && q.team !== D.takim) { q.x = goalX(D.takim) - dirOf(D.takim) * 0.3; } continue; }
        if (D.tip === 'aut' && q.team === D.takim) continue;
        [q.x, q.y] = kutuDisiNokta(kt, q.x, q.y, D.x, D.y);
      }
    }
    if (M.istat.dbg) { const j = hyp(p.x - (D.x - dirOf(p.team) * 0.5), p.y - D.y); M.istat.dbg.sicraMax = Math.max(M.istat.dbg.sicraMax || 0, j); if (j > 3) M.istat.dbg.sicra3 = (M.istat.dbg.sicra3 || 0) + 1; M.istat.dbg.duranN = (M.istat.dbg.duranN || 0) + 1; }
    p.x = D.x - dirOf(p.team) * 0.5; p.y = D.y;
    M.poss = p; M.son = p; M.kullanan = p; ball.x = D.x; ball.y = D.y;
    const pl = D.plan || null;
    if (pl && (D.tip === 'korner' || D.tip === 'serbest') && duranPlanUygula(D, p, pl)) { if (D.tip === 'korner' && M.ucus?.tip === 'orta') { M.ucus.kor = true; if (M.ucus.to) arandi(M.ucus.to); } return; }
    if (D.tip === 'korner') {
      const hedefler = takim(D.takim).filter(q => ceza(D.takim, q.x, q.y) && !q.gk);
      const q = kornerHedef(D.takim, hedefler);
      if (q && rnd() < 0.88) { pasAt(p, q, q.x + R(-1, 1), q.y + R(-1, 1), 'orta'); if (M.ucus?.tip === 'orta') { M.ucus.kor = true; arandi(q); } yaz(TR_EN(`${p.ad} korneri ortaladı`, `${p.ad} swings in the corner`)); }
      else { const k = enYakin(takim(D.takim), p.x, p.y, p)[0]; pasAt(p, k, k.x, k.y); }
      return;
    }
    if (D.tip === 'penalti') {
      const gk = players.find(q => q.gk && q.team !== p.team);
      const yon = rnd() < 0.5 ? -1 : 1, isabet = rnd() < 0.86 + p.a.bit * 0.06 + p.a.sgk * 0.04;
      const ry = 34 + yon * (isabet ? R(1.6, 3.2) : R(3.8, 5));
      const [wx, wy] = wld(p.team, L + 1, ry);
      vur(p, wx, wy, 24 + p.a.bit * 3, R(0.2, 1.4), 'sut');
      M.ucus.atan = p; M.ucus.xg = 0.76; M.ucus.penalti = true; M.istat.sut[p.team]++; M.istat.xg[p.team] += 0.76; akisXg(p.team, 0.76); M.ucus.si = M.istat.sutlar.push([p.team, 94, 34, 0.76, 0, 0, dk(), p.o?.id ?? null]) - 1; say(p, 'sut'); M.istat.net[p.team]++;
      gk.dalis = { y: wld(p.team, L, 34 + (rnd() < 0.55 ? yon : -yon) * 2.5)[1], t: 0.15 };
      return;
    }
    if (D.tip === 'serbest') {
      const [rx, ry] = rel(p.team, D.x, D.y), d = hyp(L - rx, 34 - ry);
      if (d < 33 && Math.abs(ry - 34) < 17 && rnd() < (d < 29 ? 0.55 : 0.2) + p.a.dur * 0.2) { sutCek(p); M.ucus.xg *= 0.7; M.istat.dbg.dsv = (M.istat.dbg.dsv || 0) + 1; return; }
    }
    if (D.tip === 'tac') {                                     // taç: top elle sahanın içine, yakındaki boş arkadaşa atılır (çizgide oyalanıp yeniden auta çıkmasın)
      const cz = ofsaytCizgisi(p.team);
      const k = takim(p.team).filter(q => q !== p && !q.gk && q.y > 2.5 && q.y < WD - 2.5 && rel(p.team, q.x, q.y)[0] <= cz && hyp(q.x - p.x, q.y - p.y) < 28)
        .sort((a, b) => (hyp(a.x - p.x, a.y - p.y) - Math.min(baski(a), 8) * 2) - (hyp(b.x - p.x, b.y - p.y) - Math.min(baski(b), 8) * 2))[0];
      if (k) { pasAt(p, k, k.x, clamp(k.y, 2.5, WD - 2.5)); return; }
    }
    decT = D.tip === 'aut' ? R(0.2, 0.4) : 0.05;
  }

  /* ---------- top: kontrol, kafa, kaleci ---------- */
  function topuAl(p) {
    const u = M.ucus;
    if (u && u.ofsayt && u.to === p && u.from.team === p.team) {      // ofsayt
      M.istat.ofsayt[p.team]++; yaz(TR_EN('🚩 Ofsayt bayrağı kalktı · ', '🚩 Flag up for offside · ') + p.ad, 'ofsayt', p.team);
      for (const y of M.yan) if ((y.yan === 1) === (p.x > L / 2)) y.bayrak = 2.5;
      const sav = rakipler(p.team);
      duranKur('serbest', 1 - p.team, p.x, clamp(p.y, 1, WD - 1), enYakin(sav.filter(q => !q.gk), p.x, p.y)[0], 1.2);
      return;
    }
    if (u && u.tip === 'orta' && u.from.team !== p.team && !p.gk && ceza(u.from.team, p.x, p.y) && rnd() < 0.14) { yaz(TR_EN(`${p.ad} ortayı kafayla kornere uzaklaştırdı`, `${p.ad} heads the cross behind for a corner`)); kornerVer(u.from.team); return; }
    if (u && u.tip === 'pas' || u && u.tip === 'ara') { if (u.from.team !== p.team && !p.gk && ceza(u.from.team, p.x, p.y) && rnd() < 0.08) { yaz(TR_EN(`${p.ad} araya girip topu kornere attı`, `${p.ad} intercepts and puts it out for a corner`)); kornerVer(u.from.team); return; } }
    if (u && u.from.team === p.team && u.tip !== 'sut' && u.yakin) p.yakinOfs = M.clock;
    if (u && u.from.team === p.team && u.tip !== 'sut') { M.istat.isabetliPas[p.team]++; say(u.from, 'ipas'); if (u.tip === 'orta') say(u.from, 'iorta'); u.from.pf = (u.from.pf || 0) + 0.12; }
    else if (u && u.from.team !== p.team && u.tip !== 'sut' && u.from.o) { u.from.pf = (u.from.pf || 0) - 0.18; if (!p.gk) { p.pf = (p.pf || 0) + 0.25; say(p, 'ara'); M.istat.araya[p.team]++; } }
    if (u && u.tip !== 'sut') { if (u.from.team === p.team) { M.istat.dbg.pasAl++; if (u.ps) { M.istat.dbg.psA = (M.istat.dbg.psA || 0) + u.ps; M.istat.dbg.nA = (M.istat.dbg.nA || 0) + 1; M.istat.dbg.dA = (M.istat.dbg.dA || 0) + u.d; M.istat.dbg.al_to = (M.istat.dbg.al_to || 0) + (u.to === p ? 1 : 0); } } else { M.istat.dbg.pasRakip++; if (u.ps) { M.istat.dbg.psR = (M.istat.dbg.psR || 0) + u.ps; M.istat.dbg.nR = (M.istat.dbg.nR || 0) + 1; M.istat.dbg.dR = (M.istat.dbg.dR || 0) + u.d; M.istat.dbg.tR = (M.istat.dbg.tR || 0) + u.t; } } } else if (!u) M.istat.dbg.pasBos++;
    if (u && u.from.team !== p.team && !p.gk && u.tip !== 'sut' && rnd() < 0.3) yaz(TR_EN(`${p.ad} araya girdi`, `${p.ad} intercepts`));
    if (sonPasci && sonPasci.team !== p.team) sonPasci = null;   // top rakibe geçti: eski pas asist sayılmaz
    M.poss = p; M.son = p; M.ucus = null; kararPlan = null;
    // kaleci, takım arkadaşının bilerek attığı pası elle tutamaz: ayakla, saha oyuncusu gibi hemen oynar
    const geriPas = p.gk && u && u.from.team === p.team && u.tip !== 'sut';
    decT = p.gk && !geriPas ? R(0.8, 1.4) : R(0.15, 0.32) * (1.1 - p.a.ilk * 0.3 - p.a.krr * 0.35);
  }
  function kaleciKurtaris(gk, uzak = 0) {
    const u = M.ucus, sp = hyp(ball.vx, ball.vy);
    if (u && u.tip === 'sut' && u.from.team !== gk.team) {
      const kaleye = Math.abs(ball.y + ball.vy * Math.abs((goalX(u.from.team) - ball.x) / (ball.vx || 1e-6)) - 34) < 3.75;
      if (!u.isabet && kaleye) { u.isabet = true; M.istat.isabet[u.from.team]++; say(u.from, 'isa'); if (u.si != null) M.istat.sutlar[u.si][4] = 1; u.from.pf = (u.from.pf || 0) + 0.6; gk.pf = (gk.pf || 0) + 0.45; }
      const vuran = u.penalti ? 0 : u.kafa ? u.from.a.kaf * 0.08 : u.from.a.bit * 0.05;   // iyi bitirici köşeye yerleştirir
      const ulas = clamp(0.9 - vuran + gk.a.ref * 0.2 + gk.a.poz * 0.04 + gk.a.bir * 0.04 + gk.a.cev * 0.04 - Math.max(0, uzak - 1.4) * 0.25 - Math.max(0, sp - 21) * 0.02 - (u.penalti ? 0.5 : 0), 0.05, 0.97);
      if (rnd() > ulas) { gk.kc = 0.8; return; }                // yetişemedi
      const tut = clamp(0.5 + gk.a.elk * 0.25 - (sp - 18) * 0.03, 0.15, 0.92);
      if (u.isabet) say(gk, 'kurt');
      if (rnd() < tut) { yaz(cesit([TR_EN(`${gk.ad} topu kontrol etti`, `${gk.ad} gathers it`), TR_EN(`${gk.ad} iki hamlede tuttu`, `${gk.ad} holds it at the second attempt`), TR_EN(`${gk.ad} sağlam tuttu`, `${gk.ad} makes a solid catch`)]), 'kurtaris', gk.team); topuAl(gk); return; }
      // çeldi
      const yan = ball.y < 34 ? -1 : 1;
      if (rnd() < 0.75) { M.son = gk; M.ucus = null; sonPasci = null; gk.kc = 0.7; yaz(cesit([TR_EN(`${gk.ad} çeldi, top kornerde!`, `${gk.ad} saves, tipped behind for a corner!`), TR_EN(`${gk.ad} uçtu ve kornere çeldi!`, `${gk.ad} dives and turns it behind!`)]), 'kurtaris', gk.team); kornerVer(u.from.team); return; }
      if (rnd() < 0.3) { ball.vx = ball.vx * R(0.25, 0.4); ball.vy = yan * R(7, 11); }      // yana çeldi
      else { ball.vx = -ball.vx * R(0.15, 0.35); ball.vy = (rnd() < 0.5 ? -1 : 1) * R(5, 10); }
      ball.vz = R(0.5, 3);
      M.son = gk; M.ucus = null; sonPasci = null; gk.kc = 0.7;
      yaz(cesit([TR_EN(`${gk.ad} çeldi!`, `${gk.ad} saves!`), TR_EN(`${gk.ad} gole izin vermedi!`, `${gk.ad} keeps it out!`)]), 'kurtaris', gk.team);
      return;
    }
    topuAl(gk);
  }
  function topKontrol() {
    const sp = hyp(ball.vx, ball.vy);
    let enP = null, enD = 1e9;
    for (const p of players) {
      if (p.kc > 0 || p === M.kullanan) continue;
      const d = hyp(p.x - ball.x, p.y - ball.y);
      const kendiKutusu = p.gk && ceza(1 - p.team, ball.x, ball.y);
      const erisim = kendiKutusu ? 1.5 + p.a.ref * 0.25 + (p.dalis ? 0.6 : 0) : (M.ucus && M.ucus.to === p ? 1.25 : 0.95);
      const boy = kendiKutusu ? 2.75 + p.a.hav * 0.2 : 2.5 + p.a.zip * 0.25;
      if (!(d < erisim && ball.z < boy && d < enD)) continue;
      const u0 = M.ucus;
      if (u0 && u0.tip === 'sut' && u0.from.team !== p.team && !p.gk) {           // şut bloğu
        u0.deneyen ??= new Set(); if (u0.deneyen.has(p)) continue; u0.deneyen.add(p);
        if (rnd() < 0.58 + p.a.poz * 0.18 + (zih(p.team) < 0 ? 0.16 : 0)) { M.istat.dbg.blok++; say(p, 'blok'); if (rnd() < 0.6) { M.son = p; M.ucus = null; yaz(TR_EN(`${p.ad} şutu blokladı, korner`, `${p.ad} blocks the shot, corner`)); kornerVer(u0.from.team); return; } const yan = rnd() < 0.5 ? -1 : 1; ball.vx *= R(-0.3, 0.45); ball.vy = ball.vy * 0.3 + yan * R(3, 8); ball.vz = R(0.5, 4); M.son = p; p.kc = 0.4; M.ucus = null; if (rnd() < 0.5) yaz(TR_EN(`${p.ad} şutu blokladı`, `${p.ad} blocks the shot`)); return; }
        continue;
      }
      if (u0 && u0.tip !== 'sut' && u0.to !== p && !p.gk && sp > 9) {     // hızlı geçen topa uzanma: her oyuncu bir kez dener
        u0.deneyen ??= new Set();
        if (u0.deneyen.has(p)) continue;
        u0.deneyen.add(p);
        const ihtimal = clamp((u0.from.team === p.team ? 0.75 : 0.3 + p.a.ons * 0.22 + p.a.kap * 0.1 + p.a.mrk * 0.12 - u0.from.a.pas * 0.12 - u0.from.a.viz * 0.14) - (sp - 9) * 0.035, 0.08, 0.8);
        if (rnd() > ihtimal) continue;
      }
      enD = d; enP = p;
    }
    if (!enP) return;
    const p = enP, u = M.ucus;
    if (p.gk && ceza(1 - p.team, ball.x, ball.y)) {
      if (ball.z > 1.1 && u && u.tip === 'orta' && rnd() > 0.45 + p.a.hav * 0.2 + p.a.cik * 0.12) { p.kc = 0.5; return; }    // ortayı kaçırdı
      kaleciKurtaris(p, enD); return;
    }
    if (u?.kor && ceza(p.team, p.x, p.y) && !kornerTemas(p, u)) return;   // yerden gelen korner de kalabalığa düşer
    if (ball.z > 1.15) {                                         // kafa
      p.kc = 0.35;
      if (ceza(p.team, p.x, p.y) && (u?.tip === 'orta' || rnd() < 0.5 + tal(p, 'sut') * 0.18)) { M.son = p; sutCek(p, true, u?.kor ? 'korner' : u?.tip); return; }
      if (ceza(1 - p.team, p.x, p.y) && rnd() < 0.22) { ball.vx = -dirOf(p.team) * R(5, 9); ball.vy = R(-5, 5); ball.vz = R(2, 5); M.son = p; return; }   // kornere kafa
      if (ceza(1 - p.team, p.x, p.y) || rel(p.team, p.x, p.y)[0] < 40) {            // uzaklaştır
        const [wx, wy] = wld(p.team, rel(p.team, p.x, p.y)[0] + R(18, 30), clamp(rel(p.team, p.x, p.y)[1] + R(-14, 14), 4, 64));
        vur(p, wx, wy, R(12, 17), R(4, 7), 'uzak'); if (rnd() < 0.3) yaz(TR_EN(`${p.ad} kafayla uzaklaştırdı`, `${p.ad} heads clear`)); return;
      }
      ball.vx *= 0.2; ball.vy *= 0.2; ball.vz = 0; ball.z = 0.4; M.son = p; return;
    }
    if (sp > 15 && rnd() < (sp - 15) / 18 * (0.65 - p.a.ilk * 0.4 - p.a.tek * 0.2) * (1 + M.hava.w * 1.5)) {          // kötü ilk dokunuş
      const a = R(0, 6.283); ball.vx = Math.cos(a) * R(2, 5); ball.vy = Math.sin(a) * R(2, 5); ball.vz = 0.4;
      M.son = p; p.kc = 0.35; M.ucus = null; M.istat.dbg.ilk++; return;
    }
    topuAl(p);
  }

  /* ---------- ikili mücadele ---------- */
  function mucadele(dt) {
    const p = M.poss; if (!p || p.gk || p === M.kullanan) return;
    for (const o of rakipler(p.team)) {
      if (o.gk || o.kc > 0) continue;
      const d = hyp(o.x - p.x, o.y - p.y); if (d > 1.45) { o.yapis = 0; continue; }
      const arkadan = onunde(p, o) < -0.4;
      o.yapis = (o.yapis || 0) + 1 / 60;
      { const [crx, cry] = rel(p.team, p.x, p.y); if (crx > L - 14 && Math.abs(cry - 34) > 7 && rnd() < 0.6 * dt) { M.son = o; yaz(TR_EN(`${p.ad} zorladı, top ${o.ad}'den kornere çıktı`, `${p.ad} forces a corner off ${o.ad}`)); kornerVer(p.team); return; } }   // çizgiye inen kanat korner kazanır
      if (o !== M.ctl && rnd() < (0.2 + o.a.agr * 0.16 - o.a.kap * 0.07 + (arkadan ? 0.35 : 0)) * FAUL_K * (ceza(p.team, p.x, p.y) ? 0.06 : 1) * (o.sari ? 0.35 : 1) * (ozel(o.team, p, 'sert') ? 1.5 : 1) * dt) { if (faulVer(o, p, arkadan)) return; continue; }
      const oran = (o === M.ctl ? 0 : 1.5 + o.a.agr * 0.5 + Math.min(2, o.yapis)) * (arkadan ? 0.35 : 1) * (prs(o.team) > 0 && rel(o.team, ball.x, ball.y)[0] > 48 ? 1 + 0.5 * clamp((o.kond - 0.45) / 0.4, 0, 1) : 1);   // önde basan takım rakip yarı sahada daha çok top kapar
      if (rnd() > oran * dt) continue;
      mudahale(o, p, arkadan);
      return;
    }
  }
  /* Takım oyunu: ikili mücadelede yakındaki arkadaş topun kaçacağı yeri kapatır */
  const yardim = o => { const [q, d] = enYakin(takim(o.team).filter(x => !x.gk), o.x, o.y, o); return q && d < 8 ? 0.04 + q.a.tko * 0.22 : 0; };
  function mudahale(o, p, arkadan) {
    const faul = (0.09 + o.a.agr * 0.05 - o.a.kap * 0.035 + (arkadan ? 0.12 : 0)) * (ceza(p.team, p.x, p.y) ? 0.15 : 1) * (ozel(o.team, p, 'sert') ? 1.6 : 1);
    if (rnd() < faul) { if (faulVer(o, p, arkadan)) return; }
    const kazan = clamp(0.45 + o.a.kap * 0.3 + o.a.guc * 0.06 + o.a.agr * 0.06 - p.a.srm * 0.2 - p.a.tek * 0.08 - p.a.den * 0.1 - p.a.cev * 0.07 + yardim(o) - (arkadan ? 0.22 : 0) + (ozel(o.team, p, 'sert') ? 0.07 : 0) + (zih(o.team) < 0 && rel(o.team, p.x, p.y)[0] < 40 ? 0.13 : 0), 0.1, 0.88);
    M.istat.dbg.mud = (M.istat.dbg.mud || 0) + 1; say(o, 'mud');
    if (rnd() < kazan) {
      M.istat.dbg.mudK = (M.istat.dbg.mudK || 0) + 1; say(o, 'top'); M.istat.topKapma[o.team]++;
      if (ceza(p.team, p.x, p.y)) {                                // kendi ceza sahasında top aldı
        if (rnd() < 0.03) { varPenalti(o, p); return; }            // VAR: hakemin görmediği temas
        if (rnd() < 0.09) { M.son = o; yaz(TR_EN(`${o.ad} topu kornere attı`, `${o.ad} puts it out for a corner`)); kornerVer(p.team); return; }
      }
      if (rnd() < 0.4) {                                          // top sekti
        const a = R(0, 6.283); M.poss = null; M.son = o; ball.vx = Math.cos(a) * R(3, 6); ball.vy = Math.sin(a) * R(3, 6); ball.vz = 0.3; p.kc = 0.4;
      } else { p.kc = 0.55; topuAl(o); if (rnd() < 0.35) yaz(TR_EN(`${o.ad} topu kaptı`, `${o.ad} wins the ball`)); }
    } else { o.kc = 0.6; say(p, 'calim'); if (rnd() < 0.25) yaz(TR_EN(`${p.ad} rakibini geçti`, `${p.ad} beats his man`)); }
  }

  function duranPlanUygula(D, p, pl) {                         // true: plan uygulandı
    const t = p.team, BOLGE_AD = { on: ['ön direğe', 'to the near post'], nokta: ['penaltı noktasına', 'to the penalty spot'], arka: ['arka direğe', 'to the far post'], yay: ['ceza yayına', 'to the edge of the box'] };
    if (D.tip === 'serbest' && pl.P.tercih === 'sut') {
      const [rx, ry] = rel(t, D.x, D.y); if (hyp(L - rx, 34 - ry) > 35) return false;
      yaz(TR_EN(`Çalışılmış serbest vuruş: ${p.ad} doğrudan kaleye`, `Rehearsed free kick: ${p.ad} goes for goal`)); sutCek(p); M.ucus.xg *= 0.7; M.istat.dbg.dsv = (M.istat.dbg.dsv || 0) + 1; return true;
    }
    if (pl.bolge === 'kisa') {
      const [bx, by] = pl.nokta('kisa'), [wx, wy] = wld(t, bx, by);
      const k = pl.k || pl.h || enYakin(takim(t).filter(q => q !== p && !q.gk), wx, wy)[0]; if (!k) return false;
      yaz(TR_EN(`Çalışılmış ${D.tip === 'korner' ? 'korner' : 'serbest vuruş'}: kısa pas · ${k.ad}`, `Rehearsed ${D.tip === 'korner' ? 'corner' : 'free kick'}: short to ${k.ad}`));
      pasAt(p, k, k.x, k.y); return true;
    }
    if (!pl.bolge) return false;
    const [bx, by] = pl.nokta(pl.bolge), [wx, wy] = wld(t, bx, by);
    const yakin = takim(t).filter(o => o !== p && !o.gk && hyp(o.x - wx, o.y - wy) < 9);   // otomatik hedef: bölgeye 9 m'den yakınlar arasında kafası en iyi
    const q = pl.h || yakin.sort((a, b) => b.a.kaf - a.a.kaf)[0] || enYakin(takim(t).filter(o => o !== p && !o.gk), wx, wy)[0]; if (!q) return false;
    const sap = Math.max(0.6, 2.4 - (p.a.ort + p.a.dur) * 0.9);   // iyi ortacı çizilen yere daha yakın atar
    pasAt(p, q, wx + R(-sap, sap), wy + R(-sap, sap), 'orta');
    const [tr, en] = BOLGE_AD[pl.bolge];
    yaz(TR_EN(`Çalışılmış ${D.tip === 'korner' ? 'korner' : 'serbest vuruş'}: ${p.ad} ${tr} · ${q.ad}${pl.gec ? ' koşuyla geldi' : ''}`, `Rehearsed ${D.tip === 'korner' ? 'corner' : 'free kick'}: ${p.ad} ${en} · ${q.ad}${pl.gec ? ' arrives late' : ''}`));
    return true;
  }
  /* ---------- hakem: korner, faul, avantaj, kart, kırmızı; VAR ---------- */
  const FAUL_K = 28;
  function kornerVer(hucumT) {
    const kaleT = 1 - hucumT;
    M.istat.korner[hucumT]++;
    const ky = ball.y < 34 ? 0.5 : WD - 0.5, kx = sagaMi(kaleT) ? 0.5 : L - 0.5;
    const sag = rel(hucumT, kx, ky)[1] < 34;
    const gk_ = gorevli(hucumT, 'korner');
    /* korneri görevli kullanır; kendi kanadından uzak köşeyi çoğu zaman ikinci ortacı alır (gerçekte de iki köşenin korneri tek oyuncuya kalmaz) */
    const ikinci = gk_ && !gk_.gk && sag !== (gk_.by < 34.1) && rnd() < 0.8 ? takim(hucumT).filter(q => q !== gk_ && !q.gk && q.rol !== 'STP' && q.rol !== 'SF').sort((a, b) => b.a.ort + b.a.dur - a.a.ort - a.a.dur)[0] : null;
    const atan = ikinci || (gk_ && !gk_.gk ? gk_ : null) || takim(hucumT).filter(q => !q.gk && q.rol !== 'STP').sort((a, b) => (sag ? a.by - b.by : b.by - a.by) || b.a.ort - a.a.ort)[0];
    yaz(TR_EN(`Korner · ${TAKIM_ADI[hucumT]}`, `Corner · ${TAKIM_ADI[hucumT]}`), 'korner', hucumT);
    duranKur('korner', hucumT, kx, ky, atan, 2.4);
  }
  M.kartlar = []; M.atilanlar = [];
  function kartVer(o, renk, neden = '') {
    if (!o || o.atildi != null) return;
    if (renk === 'S' && o.sari) { M.istat.sari[o.team]++; M.kartlar.push([o.team, o.o?.id ?? null, 'S', dk()]); renk = 'K2'; }
    if (renk === 'S') { o.sari = true; o.pf = (o.pf || 0) - 0.3; M.istat.sari[o.team]++; M.kartlar.push([o.team, o.o?.id ?? null, 'S', dk()]); yaz(TR_EN(`🟨 ${o.ad} sarı kart gördü${neden ? ' · ' + neden : ''}`, `🟨 ${o.ad} is booked${neden ? ' · ' + neden : ''}`), 'kart', o.team); return; }
    M.istat.kirmizi[o.team]++; M.kartlar.push([o.team, o.o?.id ?? null, 'K', dk()]);
    yaz(renk === 'K2' ? TR_EN(`🟨🟥 ${o.ad} ikinci sarıdan kırmızı kart gördü · ${TAKIM_ADI[o.team]} 10 kişi`, `🟨🟥 ${o.ad} sees a second yellow and is sent off · ${TAKIM_ADI[o.team]} down to 10`) : TR_EN(`🟥 ${o.ad} direkt kırmızı kart gördü${neden ? ' · ' + neden : ''} · ${TAKIM_ADI[o.team]} 10 kişi`, `🟥 ${o.ad} is shown a straight red${neden ? ' · ' + neden : ''} · ${TAKIM_ADI[o.team]} down to 10`), 'kirmizi', o.team);
    oyundanAt(o);
  }
  function oyundanAt(o) {
    const i = players.indexOf(o); if (i < 0) return;
    o.pf = (o.pf || 0) - 1.5; o.atildi = dk();
    players.splice(i, 1); M.atilanlar.push(o);
    if (M.poss === o) M.poss = null; if (M.ctl === o) M.ctl = null; if (M.son === o) M.son = null;
    const t = o.team;
    if (o.gk) {                                                 // kaleci atıldı: yedek kaleci girer, yoksa bir oyuncu eldiven giyer
      const kurban = takim(t).filter(q => !q.gk).sort((a, b) => (b.hat === 'F') - (a.hat === 'F') || M.not(a) - M.not(b))[0];
      const yGk = M.yedek[t].find(x => x.mevki === 'KL');
      if (kurban) {
        if (yGk && M.degistirebilir(t)) M.degistir(t, kurban, yGk, false, TR_EN('kaleci atıldı', 'goalkeeper sent off'));
        Object.assign(kurban, { gk: true, rol: 'KL', bx: 4, by: 34 });
      }
    }
    rolleriAta(t, M.dz[t]);
    if (M.duran && M.duran.uygulayan === o) M.duran.uygulayan = enYakin(takim(t).filter(q => !q.gk), M.duran.x, M.duran.y)[0];
  }
  M.oyundanAt = oyundanAt;
  /* faul: kart, avantaj, serbest vuruş ya da penaltı (VAR incelemesiyle). Oyun durduysa true. */
  function faulVer(o, p, arkadan) {
    if (M.duran || M.bekle || M.penaltilar) return false;
    M.istat.faul[o.team]++; say(o, 'faul'); o.pf = (o.pf || 0) - 0.45;
    const kutu = ceza(p.team, p.x, p.y), [prx, pry] = rel(p.team, p.x, p.y);
    const onunde_ = rakipler(p.team).filter(q => q !== o && !q.gk && rel(p.team, q.x, q.y)[0] > prx).length;
    const sonAdam = prx > 68 && onunde_ === 0 && Math.abs(pry - 34) < 22;   // net gol fırsatını faulle önleme
    const sari = (0.085 + (o.a.agr || 0) * 0.08 + (arkadan ? 0.14 : 0) + (prx > 60 && !kutu ? 0.06 : 0)) * (o.sari ? 0.4 : 1);   // sarı kartlı oyuncu temkinli
    const kirmizi = 0.002 + (o.a.agr || 0) * 0.003 + (arkadan ? 0.004 : 0) + (sonAdam ? (kutu ? 0.05 : 0.2) : 0);
    const kart = () => { const r = rnd(); if (r < kirmizi) kartVer(o, 'K', sonAdam ? TR_EN('net gol fırsatını engelledi', 'denied a clear goalscoring opportunity') : TR_EN('sert müdahale', 'serious foul play')); else if (r < kirmizi + sari + (kutu ? 0.3 : 0)) kartVer(o, 'S'); };
    if (!kutu && prx > 55 && rnd() < 0.3) {                    // avantaj: hücum sürer
      yaz(TR_EN(`Faul · ${o.ad} · hakem avantaj verdi`, `Foul · ${o.ad} · the referee plays advantage`), 'faul', o.team); kart(); return false;
    }
    if (kutu) {
      yaz(TR_EN(`Penaltı! ${o.ad} faul yaptı`, `Penalty! Foul by ${o.ad}`), 'penalti', p.team);
      kart();
      const atici = () => gorevli(p.team, 'penalti') || takim(p.team).filter(q => !q.gk).sort((a, b) => b.a.bit + b.a.sgk - a.a.bit - a.a.sgk)[0];
      const [wx, wy] = wld(p.team, L - 11, 34);
      M.poss = null; M.ucus = null; ball.vx = ball.vy = ball.vz = 0;
      if (rnd() < 0.18) {                                       // VAR penaltıyı inceler
        M.istat.var++; yaz(TR_EN('📺 VAR penaltı kararını inceliyor…', '📺 VAR is checking the penalty…'), 'var');
        M.bekle = { sure: 4, sonra: () => {
          if (rnd() < 0.35) { yaz(TR_EN('📺 VAR: temas yetersiz · penaltı kararı iptal', '📺 VAR: not enough contact · penalty overturned'), 'var'); const gk = takim(o.team).find(q => q.gk); duranKur('aut', o.team, sagaMi(o.team) ? 5.5 : L - 5.5, 34, gk || o, 1.4); }
          else { yaz(TR_EN('📺 VAR: penaltı kararı geçerli', '📺 VAR: penalty stands'), 'var'); duranKur('penalti', p.team, wx, wy, atici(), 2.6); }
        } };
      } else duranKur('penalti', p.team, wx, wy, atici(), 2.6);
      return true;
    }
    yaz(TR_EN(`Faul · ${o.ad} · serbest vuruş`, `Foul · ${o.ad} · free kick`), 'faul', o.team);
    kart();
    const sv = gorevli(p.team, 'serbest');
    duranKur('serbest', p.team, p.x, clamp(p.y, 1, WD - 1), sv && hyp(L - prx, 34 - pry) < 30 ? sv : p, 1.3);
    return true;
  }
  function varPenalti(o, p) {                                   // hakemin kaçırdığı temas: VAR uyarır, hakem monitöre gider
    if (M.duran || M.bekle || M.penaltilar) return;
    M.istat.var++; yaz(TR_EN('📺 VAR hakemi uyardı · hakem pozisyonu monitörde izliyor…', '📺 VAR alerts the referee · he goes to the monitor…'), 'var');
    M.poss = null; M.ucus = null; ball.vx = ball.vy = ball.vz = 0;
    M.bekle = { sure: 5, sonra: () => {
      M.istat.faul[o.team]++; say(o, 'faul'); o.pf = (o.pf || 0) - 0.45;
      yaz(TR_EN(`Penaltı! ${o.ad} faul yaptı (VAR incelemesi sonrası)`, `Penalty! Foul by ${o.ad} (after a VAR review)`), 'penalti', p.team);
      if (rnd() < 0.35) kartVer(o, 'S');
      const atici = gorevli(p.team, 'penalti') || takim(p.team).filter(q => !q.gk).sort((a, b) => b.a.bit + b.a.sgk - a.a.bit - a.a.sgk)[0];
      const [wx, wy] = wld(p.team, L - 11, 34);
      duranKur('penalti', p.team, wx, wy, atici, 2.6);
    } };
  }
  /* orta hakem: çapraz sistem. Oyunu arkadan izler (hücum eden takımın 15-18 m gerisinde), yan hakemle oyunu arasına alır
     (sağ yarıda yan hakem üst çizgide → hakem alt tarafta; sol yarıda tersi), ceza sahasına girmez, topa 10 m'den fazla yaklaşmaz. */
  function hakemGit(dt) {
    const tk = M.poss?.team ?? M.son?.team;
    if (tk === 0 || tk === 1) ref.yon = dirOf(tk);
    const yon = ref.yon || 1;
    let hx = clamp(ball.x - yon * 16, 17, L - 17);
    const kosegen = WD * (0.22 + 0.56 * ball.x / L);        // köşegen: yan hakemin bulunduğu kenarın karşı tarafı
    let hy = clamp(kosegen * 0.6 + ball.y * 0.4, 4, WD - 4);
    const dx = hx - ball.x, dy = hy - ball.y, d = Math.hypot(dx, dy);
    if (d < 10) { const k = 10 / Math.max(d, 0.1); hx = clamp(ball.x + dx * k, 17, L - 17); hy = clamp(ball.y + (d < 0.1 ? 10 : dy * k), 4, WD - 4); }
    git(ref, hx, hy, 6.2, dt);
  }

  /* yan hakemler: kendi yarı sahalarında ofsayt çizgisini izler */
  M.yan = [1, 2].map(i => ({ team: 2, yan: i, x: i === 1 ? L * 0.7 : L * 0.3, y: i === 1 ? -1.3 : WD + 1.3, y0: i === 1 ? -1.3 : WD + 1.3, vx: 0, vy: 0, ph: 0, skin: i === 1 ? '#c99a74' : '#e0b48e', a: { hzl: 0, hiz: 0, day: 0 }, kond: 1, bayrak: 0 }));
  function yanHakemler(dt) {
    for (const y of M.yan) {
      const t = (y.yan === 1) === sagaMi(0) ? 0 : 1;             // bu yarıya hücum eden takım
      const cz = wld(t, ofsaytCizgisi(t), 0)[0];
      const hx = y.yan === 1 ? clamp(cz, L / 2, L - 1) : clamp(cz, 1, L / 2);
      git(y, hx, y.y0, 7, dt); y.y = y.y0; y.bayrak = Math.max(0, y.bayrak - dt);
    }
  }

  /* ---------- dışarı / gol ---------- */
  function cizgiler() {
    if ((ball.x < 0 || ball.x > L || ball.y < 0 || ball.y > WD) && M.ucus && M.ucus.tip !== 'sut') M.istat.dbg.pasDis++;
    if (ball.x < 0 || ball.x > L) {
      const kaleT = (ball.x < 0) === sagaMi(0) ? 0 : 1;        // bu tarafın kalesi kimin? (soldaki kaleyi sağa hücum eden savunur)
      const hucumT = 1 - kaleT;
      if (ball.y > KALE_Y0 && ball.y < KALE_Y1 && ball.z < KALE_H) { gol(hucumT); return true; }
      const u = M.ucus;
      if (u && u.tip === 'sut' && !u.isabet && u.from.team === hucumT) { if (rnd() < 0.4) { yaz(TR_EN('Şut savunmaya çarpıp auta çıktı · korner', 'Shot deflected behind · corner')); kornerVer(hucumT); return true; } rnd(); const az = Math.abs(ball.y - 34) < KALE_Y1 - 34 + 1.3 && ball.z < KALE_H + 0.9, ust = Math.abs(ball.y - 34) < KALE_Y1 - 34; yaz(cesit(az ? [ust ? TR_EN(`Az farkla üstten! ${u.from.ad} golü kıl payı kaçırdı`, `Just over! ${u.from.ad} so nearly had it`) : TR_EN(`Az farkla yandan! ${u.from.ad} golü kıl payı kaçırdı`, `Just wide! ${u.from.ad} so nearly had it`)] : [TR_EN('Şut auta gitti', 'Shot goes wide'), ust ? TR_EN(`${u.from.ad} topu tribüne gönderdi`, `${u.from.ad} sends it into the stands`) : TR_EN(`${u.from.ad} kaleyi tutturamadı`, `${u.from.ad} misses the target`)]), 'kacti', hucumT); }
      const sonT = M.son ? M.son.team : hucumT;
      if (sonT === kaleT) kornerVer(hucumT);                    // savunma son dokundu → korner
      else {
        const gk = takim(kaleT).find(q => q.gk);
        if (rnd() < 0.3) yaz(TR_EN('Kale vuruşu', 'Goal kick'));
        duranKur('aut', kaleT, sagaMi(kaleT) ? 5.5 : L - 5.5, ball.y < 34 ? 30 : 38, gk, 1.4);
      }
      return true;
    }
    if (ball.y < 0 || ball.y > WD) {
      const t = M.son ? 1 - M.son.team : 0;
      const yy = ball.y < 0 ? 0.2 : WD - 0.2, xx = clamp(ball.x, 1, L - 1);
      const [atan] = enYakin(takim(t).filter(q => !q.gk), xx, yy);
      if (rnd() < 0.25) yaz(TR_EN('Taç atışı · ', 'Throw-in · ') + TAKIM_ADI[t]);
      duranKur('tac', t, xx, yy, atan, 1.0);
      return true;
    }
    return false;
  }
  const TAKIM_ADI = ['', ''];
  M.adlar = (a, b) => { TAKIM_ADI[0] = TA(a); TAKIM_ADI[1] = TA(b); };
  function gol(t) {
    M.skor[t]++;
    const u = M.ucus;
    let atan = u && u.tip === 'sut' && u.from.team === t ? u.from : (M.son && M.son.team === t ? M.son : null);
    const kk = !atan;
    let g_si = null, asist = u?.penalti ? null : u?.sahip ? u.asist : (sonPasci && sonPasci.team === t && sonPasci !== atan && M.clock - sonPasT < 240 ? sonPasci : null);
    if (u && u.tip === 'sut' && !u.isabet) { M.istat.isabet[t]++; if (u.from.team === t) say(u.from, 'isa'); }
    if (u && u.tip === 'sut' && u.from.team === t && u.si != null) { M.istat.sutlar[u.si][4] = 2; g_si = u.si; }
    const g = { t, dk: dk(), ek: ek(), ad: kk ? TR_EN('Kendi kalesine', 'Own goal') : atan.ad, ...(kk ? { kk: true } : {}), id: atan?.o?.id, asist: kk ? null : asist?.ad, aid: kk ? null : asist?.o?.id ?? null, penalti: !!u?.penalti };
    M.goller.push(g);
    if (asist && !kk && !u?.kilit) { say(asist, 'kilit'); M.istat.kilit[t]++; }   // golle biten pas her zaman kilit pastır
    if (atan) atan.pf = (atan.pf || 0) + 2.2; if (asist && !kk) asist.pf = (asist.pf || 0) + 1.2;
    for (const q of players) if (q.team !== t && (q.gk || q.hat === 'D')) q.pf = (q.pf || 0) - (q.gk ? 0.5 : 0.25);
    const sb = !kk && !g.penalti && u?.si != null ? M.istat.sutlar[u.si] : null, um = sb ? hyp(L - sb[1], 34 - sb[2]) : 0;
    const nasil = !sb ? null : cesit(sb[5] ? [[' kafayla ağları buldu', ' heads it home'], [' kafayla köşeyi buldu', ' with a header into the corner']] : um > 22 ? [[' uzaktan vurdu, top ağlarda', ' scores from long range'], [' ceza sahası dışından harika vurdu', ' with a superb strike from outside the box']]
      : um < 9 ? [[' yakın mesafeden tamamladı', ' finishes from close range'], [' kale önünde affetmedi', ' makes no mistake in front of goal']] : [[' topu ağlara gönderdi', ' finds the net'], [' köşeye bıraktı', ' places it in the corner'], [' kaleciyi çaresiz bıraktı', ' leaves the keeper with no chance']]);
    yaz(TR_EN(`GOL! ${g.ad}${g.penalti ? ' (penaltı)' : ''}${nasil?.[0] || ''}${g.asist ? ' · asist ' + g.asist : ''}`, `GOAL! ${g.ad}${g.penalti ? ' (pen)' : ''}${nasil?.[1] || ''}${g.asist ? ' · assist ' + g.asist : ''}`), 'gol');
    M.kutlama = 4.2; ball.vx = ball.vy = ball.vz = 0; ball.x = clamp(ball.x, -1.6, L + 1.6);
    /* gol sevinci (Kaptan Mecit 3'ten): golcü köşe bayrağına koşar, arkadaşları etrafında toplanır, rakipler başları önde yerine yürür */
    M.kutlamaBilgi = atan && !M.penaltilar ? { t, atan, x: ball.x < L / 2 ? 1.2 : L - 1.2, y: atan.y < WD / 2 ? 1.2 : WD - 1.2 } : null;
    M.poss = null; M.ucus = null; sonPasci = null;
    /* VAR: çizgideki ofsayt ya da atak başındaki faul kontrolü */
    const cizgide = atan && atan.yakinOfs != null && M.clock - atan.yakinOfs < 14;
    const incele = !M.penaltilar && (cizgide ? rnd() < 0.9 : rnd() < 0.07);
    if (atan) atan.yakinOfs = null;
    if (!incele) { M.bekle = { sure: M.kutlamaBilgi ? 4.8 : 3.4, sonra: () => yerlestir(1 - t) }; return; }
    const iptal = cizgide ? rnd() < 0.5 : rnd() < 0.3;
    M.bekle = { sure: 3.4, sonra: () => {
      M.istat.var++; yaz(TR_EN(`📺 VAR golü inceliyor · ${cizgide ? 'ofsayt çizgisi çekiliyor' : 'atağın başlangıcı izleniyor'}…`, `📺 VAR is checking the goal · ${cizgide ? 'drawing the offside lines' : 'reviewing the start of the attack'}…`), 'var');
      M.bekle = { sure: 4.5, sonra: () => {
        if (!iptal) { yaz(TR_EN('📺 VAR: gol geçerli', '📺 VAR: goal stands'), 'var'); yerlestir(1 - t); return; }
        M.skor[t]--; if (g_si != null) M.istat.sutlar[g_si][4] = 3;   // şut listesinde gol değil, iptal görünür
        const i = M.goller.indexOf(g); if (i >= 0) M.goller.splice(i, 1);
        if (atan) atan.pf = (atan.pf || 0) - 2.2; if (asist && !kk) asist.pf = (asist.pf || 0) - 1.2;
        for (const q of players) if (q.team !== t && (q.gk || q.hat === 'D')) q.pf = (q.pf || 0) + (q.gk ? 0.5 : 0.25);
        yaz(TR_EN(`📺 VAR: gol iptal · ${cizgide ? 'ofsayt' : 'atak başında faul'} · skor ${M.skor[0]}-${M.skor[1]}`, `📺 VAR: goal disallowed · ${cizgide ? 'offside' : 'foul in the build-up'} · score ${M.skor[0]}-${M.skor[1]}`), 'var', t);
        const [fx, fy] = wld(t, cizgide ? L - 14 : 60, 34), sav = takim(1 - t).filter(q => !q.gk);
        duranKur('serbest', 1 - t, fx, fy, enYakin(sav, fx, fy)[0], 1.2);
      } };
    } };
  }

  /* ---------- kaleci ---------- */
  function kaleciHareket(p, dt) {
    const u = M.ucus;
    if (p.dalis) {
      p.dalis.t -= dt;
      if (p.dalis.t <= 0) git(p, goalX(1 - p.team) + dirOf(p.team) * 0.6, p.dalis.y, 7 + p.a.ref * 2, dt);
      if (!u) p.dalis = null;
      return;
    }
    if (u && u.tip === 'sut' && u.from.team !== p.team) {        // şuta tepki
      const gx = goalX(1 - p.team), tt = (gx - ball.x) / (ball.vx || 1e-6);
      if (tt > 0 && tt < 2) { const y = clamp(ball.y + ball.vy * tt, KALE_Y0 - 1.5, KALE_Y1 + 1.5); p.dalis = { y, t: 0.16 - p.a.ref * 0.06 }; return; }
    }
    // şut olmasa da kaleye doğru yuvarlanan / sekerek gelen top (uzun vuruş, kaçan pas): çizgiye gelmeden önüne geç
    if (!M.poss && !(u && u.tip === 'sut' && u.from.team !== p.team)) {
      const gx = goalX(1 - p.team), tt = (gx - ball.x) / (ball.vx || 1e-6);
      if (tt > 0 && tt < 3.5 && Math.abs(gx - ball.x) < 40) {
        const y = ball.y + ball.vy * tt;
        if (y > KALE_Y0 - 2.5 && y < KALE_Y1 + 2.5) {
          const geri = Math.min(Math.abs(gx - ball.x) * 0.5, 5), hx = gx + dirOf(p.team) * geri, hy = clamp(ball.y + ball.vy * Math.max(0, tt * (1 - geri / Math.max(1, Math.abs(gx - ball.x)))), KALE_Y0 - 1, KALE_Y1 + 1);
          git(p, hx, hy, hizMax(p, 2), dt); return;
        }
      }
    }
    // serbest top kutuda → çık
    if (!M.poss && ceza(1 - p.team, ball.x, ball.y) && (!u || u.from.team !== p.team)) {
      const [, dg] = [0, hyp(p.x - ball.x, p.y - ball.y)];
      const enRakip = enYakin(rakipler(p.team), ball.x, ball.y)[1];
      if (dg < enRakip * (1.1 + p.a.bir * 0.15 + p.a.cik * 0.25) + 1) { git(p, ball.x, ball.y, hizMax(p, 2), dt); return; }
    }
    const [rx, ry] = sekil(p), [hx, hy] = wld(p.team, rx, ry);
    git(p, hx, hy, M.poss && M.poss.team !== p.team ? 4.5 : 3.5, dt);
  }

  /* ---------- serbest top: kim alacak ---------- */
  function yakalayan(t) {
    let en = null, et = 1e9, nokta = null;
    const b = { x: ball.x, y: ball.y, z: ball.z, vx: ball.vx, vy: ball.vy, vz: ball.vz };
    const adimlar = [];
    for (let k = 1; k <= 26; k++) { topIlerle(b, 0.1); adimlar.push([k * 0.1, b.x, b.y, b.z]); }
    for (const p of takim(t)) {
      if (p === M.kullanan || p.gk && !ceza(1 - t, ball.x, ball.y)) continue;
      const v = hizMax(p, 2), tepki = Math.max(0.05, 0.15 - p.a.ons * 0.08) + (p.kc > 0 ? p.kc : 0);
      for (const [tt, x, y, z] of adimlar) {
        if (z > 2.6) continue;
        const need = Math.max(0, hyp(x - p.x, y - p.y) - 0.8) / v + tepki;
        if (need <= tt) { if (tt < et) { et = tt; en = p; nokta = [x, y]; } break; }
      }
    }
    if (!en) { [en] = enYakin(takim(t).filter(q => !q.gk), ball.x, ball.y, M.kullanan); nokta = [adimlar[25][1], adimlar[25][2]]; }
    return [en, nokta];
  }

  /* ---------- oyuncu hareketi ---------- */
  let koşuKontrol = 0;
  function hareket(dt) {
    baglam();
    const P = M.poss;
    const yakala = [null, null], yakNokta = [null, null];
    if (!P) for (let t = 0; t < 2; t++) [yakala[t], yakNokta[t]] = yakalayan(t);
    // baskı ve kapatma
    const baskici = [null, null], kapatan = [null, null];
    if (P) {
      const sav = rakipler(P.team).filter(q => !q.gk).map(q => [q, hyp(q.x - P.x, q.y - P.y)]).sort((a, b) => a[1] - b[1]);
      baskici[1 - P.team] = sav[0]?.[0]; kapatan[1 - P.team] = sav[1]?.[0];
    }
    // koşu tetikleme
    koşuKontrol -= dt;
    if (P && koşuKontrol <= 0 && !P.gk) {
      koşuKontrol = 0.4;
      const t = P.team, c = B[t], prx = rel(t, P.x, P.y)[0];
      if (prx < c.ol - 5 && baski(P) > 2.5) {
        for (const q of takim(t)) {
          if (q === P || q.kosu > 0 || !(q.rol === 'SF' || q.rol === 'OOS' || q.hat === 'K2' || q.rol === 'SĞO' || q.rol === 'SLO' || q.dalan || ikiYonlu(q))) continue;
          const [qrx, qry] = rel(t, q.x, q.y);
          if (qrx < c.ol - 7 || qrx > c.ol) continue;
          if (rnd() < (1 - rahat(t) * 0.7) * 0.09 * Math.max(0.2, 1 + q.a.tsz * 1.3 + q.a.ons * 0.3) * (1 + oy(1 - t, 'hat') * (prs(1 - t) > 0 ? 2.2 : 1.1)) * (1 + zih(t) * (zih(t) > 0 ? 1.8 : 0.3)) * (zih(1 - t) < 0 ? 0.55 : 1))   // öndeki hattın arkası koşu yoludur; hücumda koşu artar, savunmada kapanan takım yol vermez
            { q.kosu = 1.7; q.kh = wld(t, Math.min(c.ol + 13, L - 4), qry + (34 - qry) * 0.4); }
        }
      }
    }
    // destek açıları: top sahibine en yakın iki takım arkadaşı
    let destek = [];
    if (P && !P.gk) destek = takim(P.team).filter(q => q !== P && !q.gk && q.kosu <= 0 && !(q.gir && B[P.team].bx > 70)).map(q => [q, hyp(q.x - P.x, q.y - P.y)]).sort((a, b) => a[1] - b[1]).slice(0, 2).map(x => x[0]);

    // yakın markaj: işaretli rakip kendi yarımıza gelince en yakın boştaki oyuncumuz ona yapışır (yerini boşaltır)
    const markaj = new Map();
    for (let t = 0; t < 2; t++) if (T[t].ozel && !B[t].att) for (const q of rakipler(t)) {
      if (q === P || q.gk || !ozel(t, q, 'mark') || rel(t, q.x, q.y)[0] > 60) continue;
      const [m, d] = enYakin(takim(t).filter(x => !x.gk && x.hat !== 'F' && !markaj.has(x) && x !== baskici[t] && x !== kapatan[t]), q.x, q.y); if (m && d < 18) markaj.set(m, q);
    }

    for (const p of players) {
      if (p.kc > 0) p.kc -= dt;
      if (p.kosu > 0) p.kosu -= dt;
      if (p === P) continue;
      if (p.gk) { kaleciHareket(p, dt); continue; }
      // oyna modu: kullanıcının oyuncusu
      if (p === M.ctl && M.giris) { git(p, p.x + M.giris[0] * 6, p.y + M.giris[1] * 6, hizMax(p, 2) * M.giris[2], dt); continue; }
      const t = p.team;
      if (!P && yakala[t] === p) { git(p, yakNokta[t][0], yakNokta[t][1], hizMax(p, 2), dt); continue; }
      if (P && baskici[t] === p) {
        const g = goalX(1 - t), d = hyp(g - P.x, 34 - P.y) || 1;
        const kendiYari = rel(t, P.x, P.y)[0] < 52;               // rakip topla kendi yarımızda mı (rakibin göreli konumu)
        const yavas = prs(t) < 0 && !ozel(t, P, 'bas') && rel(1 - t, P.x, P.y)[0] < 45;  // düşük pres: rakip kendi yarısındayken bekle
        git(p, P.x + (g - P.x) / d * (yavas ? 6 : 1.0), P.y + (34 - P.y) / d * (yavas ? 6 : 1.0), hizMax(p, yavas ? 1 : 2), dt); continue;
      }
      if (P && kapatan[t] === p && (prs(t) > 0 && rel(1 - t, P.x, P.y)[0] < 60 || ozel(t, P, 'bas') && rel(1 - t, P.x, P.y)[0] > 30)) {   // yüksek pres: ikinci adam da basar
        git(p, P.x - (P.x - p.x) * 0.3, P.y + (p.y > P.y ? 2.5 : -2.5), hizMax(p, 2), dt); continue;
      }
      if (P && kapatan[t] === p) {
        const g = goalX(1 - t), d = hyp(g - P.x, 34 - P.y) || 1, k = Math.min(8, d * 0.4);
        git(p, P.x + (g - P.x) / d * k, P.y + (34 - P.y) / d * k, hizMax(p, 1) * (1 + p.a.tko * 0.2 + p.a.cls * 0.05), dt); continue;   // kademeye giren takım arkadaşı
      }
      if (markaj.has(p)) { const q = markaj.get(p), g = goalX(1 - t), d = hyp(g - q.x, 34 - q.y) || 1; git(p, q.x + (g - q.x) / d * 1.2, q.y + (34 - q.y) / d * 1.2, hizMax(p, 2), dt); continue; }
      if (p.kosu > 0 && p.kh) { git(p, p.kh[0], p.kh[1], hizMax(p, 2), dt); continue; }
      p.gir = false; let [rx, ry] = sekil(p);
      let [hx, hy] = wld(t, rx, ry);
      let v = hizMax(p, 1) * (1 + p.a.cls * (ikiYonlu(p) ? 0.2 : 0.12) * (0.6 + dk() / 90) + (B[t].att ? p.a.tsz * 0.08 : 0)) * (B[t].att ? 1.2 - rahat(t) * 0.12 : 1);   // çalışkan oyuncu yerine çabuk gider; fark iki yönlü orta sahada ve maçın sonuna doğru büyür
      const c = B[t];
      if (!c.att && (p.hat === 'D' || p.rol === 'DOS')) {         // bölgesel adam markajı
        const [m, md] = enYakin(rakipler(t).filter(q => !q.gk), hx, hy);
        if (m && md < 10) {
          const g = goalX(1 - t), d = hyp(g - m.x, 34 - m.y) || 1, w = clamp(0.65 + p.a.mrk * 0.3, 0.3, 0.95);
          hx = hx * (1 - w) + (m.x + (g - m.x) / d * 1.6) * w; hy = hy * (1 - w) + (m.y + (34 - m.y) / d * 1.6) * w;
          if (p.rol === 'STP' && !ceza(1 - t, m.x, m.y)) { const lim = wld(t, c.dl - 2, 0)[0]; hx = sagaMi(t) ? Math.max(hx, lim) : Math.min(hx, lim); }
        }
      }
      if (P && P.team === t && destek.includes(p)) {           // pas açısı ver
        const yan = rel(t, p.x, p.y)[1] > rel(t, P.x, P.y)[1] ? 1 : -1, ileri = p.rol === 'DOS' ? -5 : 9;
        const [prx, pry] = rel(t, P.x, P.y);
        let [dx, dy] = wld(t, Math.min(prx + ileri, B[t].ol - 1), clamp(pry + yan * 11, 3, 65));
        const [, od] = enYakin(rakipler(t), dx, dy); if (od < 3) { dy += (dy > P.y ? 3 : -3); }
        const y = clamp(0.65 + p.a.tko * 0.3, 0.3, 0.95); hx = hx * (1 - y) + dx * y; hy = hy * (1 - y) + dy * y; v *= 1 + p.a.tko * 0.15;
      }
      const uz = hyp(hx - p.x, hy - p.y);
      /* top kaybedilince önde kalan iki yönlü orta saha yerine deparla döner (4.36). Eşli 960 maç, üç iki yönlü + üç ileri uç, rolsüz 4-3-3'e göre:
         puan −0,03 → +0,05 (±0,06), attığı +0,26, yediği +0,27 gol; depardan hızlı dönüş (%8, %18) ek fark getirmedi */
      const geri = !c.att && ikiYonlu(p) && rel(t, p.x, p.y)[0] > rel(t, hx, hy)[0] + 4;
      if (uz > 12 || geri || c.att && p.gir && uz > 3) v = hizMax(p, 2); else if (uz < 2.5) v = 3;
      git(p, hx, hy, v, dt);
    }
    // top sahibi
    if (P) {
      if (P === M.kullanan) P.vx = P.vy = 0;              // vuruşa kadar top yerinde
      else if (P === M.ctl) {
        const g = M.giris;
        if (g) git(P, P.x + g[0] * 6, P.y + g[1] * 6, (5.2 + P.a.srm * 0.5 + P.a.hiz * 0.6) * g[2], dt); else git(P, P.x, P.y, 0, dt);
      } else if (P.gk) git(P, P.x, P.y, 0, dt);
      else if (kararPlan) git(P, kararPlan.hx, kararPlan.hy, kararPlan.hiz === 0 ? 1.8 : kararPlan.hiz === 2 ? 5.0 + P.a.srm * 0.5 + P.a.hiz * 0.8 : 4.2 + P.a.srm * 0.5, dt);
      else git(P, P.x + dirOf(P.team) * 2, P.y, 3, dt);
      P.x = clamp(P.x, -0.4, L + 0.4); P.y = clamp(P.y, -0.4, WD + 0.4);
    }
    // hakem
    hakemGit(dt);
    yanHakemler(dt);
  }

  /* ---------- top fiziği ---------- */
  function topFizik(dt) {
    const P = M.poss;
    if (P) {
      const sp = hyp(P.vx, P.vy), dir = dirOf(P.team);
      const ux = sp > 0.3 ? P.vx / sp : dir, uy = sp > 0.3 ? P.vy / sp : 0;
      ball.x = P.x + ux * 0.65; ball.y = P.y + uy * 0.65; ball.z = 0; ball.vx = P.vx; ball.vy = P.vy; ball.vz = 0;
      return;
    }
    topIlerle(ball, dt);
    if (M.ucus) { M.ucus.t += dt; if (M.ucus.t > 4 || (hyp(ball.vx, ball.vy) < 1 && ball.z < 0.1)) M.ucus = null; }
  }

  /* ---------- adım ---------- */
  /* Maç akışı (momentum + xG yarışı): her oyun dakikası için bir örnek [yarı, dakika, baskı farkı, xG ev, xG dep].
     Baskı: topa sahip takımın topu sahanın neresinde tuttuğu (rakip üçte birlik 1,6 · orta 0,8 · kendi yarısı 0,25 ağırlık), dakikaya bölünür. */
  let akB = [0, 0], akX = [0, 0], akDk = null;
  const akisXg = (t, g) => { akX[t] += g; };
  function akisOrnek(dt) {
    if (M.poss) { const t = M.poss.team, rx = rel(t, ball.x, ball.y)[0]; akB[t] += dt * hiz * (rx > L * 0.66 ? 1.6 : rx > L * 0.5 ? 0.8 : 0.25); if (rx > L * 0.66) { const ry = rel(t, ball.x, ball.y)[1]; M.istat.bolge[t][ry < WD / 3 ? 2 : ry > WD * 2 / 3 ? 0 : 1] += dt; } }
    const k = M.half * 1000 + Math.floor(M.clock / 60);
    if (k === akDk) return;
    if (akDk != null) M.istat.akis.push(akisSatir());
    akDk = k; akB = [0, 0]; akX = [0, 0];
  }
  const akisSatir = () => [Math.floor(akDk / 1000), Math.min(SINIR[Math.floor(akDk / 1000)] + 15, akDk % 1000 + 1), Math.round((akB[0] - akB[1]) / 60 * 100) / 100, Math.round(akX[0] * 100) / 100, Math.round(akX[1] * 100) / 100];
  /* sonuçta yarım kalan dakika da sayılır (son dakikanın şutları grafikte eksik kalmasın); kaydı değiştirmez */
  M.akisSimdi = () => akDk == null ? M.istat.akis.slice() : M.istat.akis.concat([akisSatir()]);
  function adim(dt) {
    if (M.bitti) return;
    if (M.kutlama > 0) M.kutlama -= dt;
    if (M.bekle) {                                              // gol sonrası, devre arası
      if (M.bekle.devre && !M.devreBekle && M.bekle.sure > 2.5) M.bekle.sure = 2.5;   // izleyen yoksa devre arası beklemez
      M.bekle.sure -= dt;
      baglam();
      if (M.penaltilar) {                                       // penaltılar: oyuncular orta yuvarlakta, sıradaki atıcı ve kaleci sağdaki kalede
        const P = M.penaltilar, t = P.at[0] <= P.at[1] ? 0 : 1, atan = P.sira[t][P.at[t] % P.sira[t].length];
        ball.x = L - 11; ball.y = 34; ball.z = 0; ball.vx = ball.vy = ball.vz = 0;
        for (const p of players) {
          if (p === atan) git(p, L - 12.5, 34, 3, dt);
          else if (p.gk && p.team !== t) git(p, L - 0.6, 34, 3, dt);
          else if (p.gk) git(p, L - 20, 22, 3, dt);
          else git(p, L / 2 + 6 + (p.team ? 1.2 : -1.2), 22 + (p.i ?? 0) * 2.2, 3, dt);
        }
      } else if (M.kutlama > 0 && M.kutlamaBilgi) {
        const K = M.kutlamaBilgi, g = K.atan; let i = 0;
        git(g, K.x, K.y, 6.8, dt);
        for (const p of players) {
          if (p === g) continue;
          if (p.team === K.t && !p.gk && hyp(p.x - g.x, p.y - g.y) < 34) { const a = i++ * 1.1; git(p, g.x + Math.cos(a) * 1.3, g.y + Math.sin(a) * 1.3, 6.2, dt); continue; }
          const [rx, ry] = sekil(p), w = wld(p.team, Math.min(rx, 48), ry); git(p, w[0], w[1], p.team === K.t ? 2.4 : 1.6, dt);
        }
      } else for (const p of players) { const [rx, ry] = sekil(p); const w = wld(p.team, Math.min(rx, 48), ry); git(p, w[0], w[1], 4.5, dt); }
      if (M.bekle.sure <= 0) { const f = M.bekle.sonra; M.bekle = null; f(); }
      return;
    }
    const gecen = dt * hiz * (M.duran ? 0.15 : 1);                    // top dururken maç saati yavaşlar: oyuna daha çok süre kalır. Yorgunluk ve sakatlık da maç saatine göre işler
    M.clock += gecen;
    akisOrnek(dt);
    havaAdim(dt);
    const agir = 1 + M.hava.w * 0.25;                                // ağır zemin daha çok yorar, sakatlık riskini artırır
    for (const p of players) p.kond = Math.max(0.3, p.kond - gecen / 5400 * 0.24 * (1 - p.a.day * 0.4) * agir * PRES_YORAR[prs(p.team) + 1] * (ikiYonlu(p) ? 1.12 : 1) * (1 + oy(p.team, 'tempo') * 0.12));
    for (const p of players) if (p.o && !p.sakat && !p.gk && rnd() < M.sakatRiski(p) * gecen / 5400) sakatlan(p);
    yorBak(); planBak(); degBak(); onlemBak(dt); yapayDegisiklik();
    // uzatma: 45. ve 90. dakikada dördüncü hakem tabelayı kaldırır; hakem tehlikeli pozisyon bitmeden düdüğü çalmaz
    const sinir = SINIR[M.half] * 60;
    if (M.uzatma == null && M.clock >= sinir) {
      const ol = M.olaylar.slice(M.yariBas || 0);
      const say = t => ol.filter(o => o.tur === t).length;
      const uz = M.half >= 3 ? Math.max(1, Math.min(4, Math.round(0.6 + rnd() * 1.2 + say('gol') * 0.4 + say('degisiklik') * 0.3 + say('sakat') * 1)))
        : Math.max(M.half === 1 ? 1 : 2, Math.min(M.half === 1 ? 5 : 8, Math.round((M.half === 1 ? 1 : 2.5) + rnd() * 1.5 + say('gol') * 0.6 + say('degisiklik') * 0.35 + say('sakat') * 1.2)));
      M.uzatma = uz; yaz(TR_EN(`Dördüncü hakem uzatmayı gösterdi: +${uz}`, `Fourth official shows added time: +${uz}`), 'uzatma');
    }
    const bitis = M.uzatma == null ? Infinity : sinir + M.uzatma * 60;
    if (M.clock >= bitis && (akisKesildi() || (M.clock >= bitis + 240 && zorlaBitir()) || (M.clock >= bitis + 480 && sonCare()) || (M.clock >= bitis + 300 && M.duran && M.duran.tip === 'korner'))) {
      M.istat.dbg.bitis = (M.istat.dbg.bitis || 0) + (M.clock - bitis); (M.istat.dbg.sonlar ||= []).push({ y: M.half, uzak: +kaleyeUzak().toFixed(1), ek: Math.round(M.clock - bitis), poss: !!M.poss, ucus: M.ucus?.tip || null, duran: M.duran?.tip || null }); if (kutuBolgesi()) M.istat.dbg.kutudaBitti = (M.istat.dbg.kutudaBitti || 0) + 1; if (tehlike()) M.istat.dbg.tehlikedeBitti = (M.istat.dbg.tehlikedeBitti || 0) + 1;
      M.uzatma = null; M.yariBas = M.olaylar.length;
      if (M.half === 1) { M.half = 2; M.clock = 2700; yaz(TR_EN('İlk yarı sona erdi', 'Half time'), 'devre');
      M.devreArasi = true;
      M.bekle = { sure: M.devreBekle ? Infinity : 2.5, devre: true, sonra: () => { M.devreArasi = false; ters = !ters; M.ters = ters; yerlestir(1); yaz(TR_EN('İkinci yarı başladı · takımlar taraf değiştirdi', 'Second half under way · teams change ends'), 'devre2'); } };
      molaDegisiklik(1);
      return; }
      const esit = uzatmaFark != null && M.skor[0] - M.skor[1] === uzatmaFark;
      if (M.half === 2 && esit) {                                // uzatmalar: +1 değişiklik hakkı ve +1 ara (IFAB)
        M.skor90 = [...M.skor]; M.uzatmaVar = true; M.hak = { sayi: 6, ara: 4 };
        M.half = 3; M.clock = 5400; yaz(TR_EN(`Normal süre ${M.skor[0]}-${M.skor[1]} bitti · uzatmalara gidiliyor (her takıma +1 değişiklik hakkı)`, `${M.skor[0]}-${M.skor[1]} after 90 minutes · extra time (+1 substitution each)`), 'devre');
        M.devreArasi = true;
        M.bekle = { sure: M.devreBekle ? Infinity : 3, devre: true, sonra: () => { M.devreArasi = false; ters = !ters; M.ters = ters; yerlestir(0); yaz(TR_EN('Uzatmanın ilk yarısı başladı', 'Extra time first half under way'), 'devre2'); } };
        molaDegisiklik(2);
        return;
      }
      if (M.half === 3) {                                        // uzatma devre arası: kısa, değişiklik arası sayılmaz
        M.half = 4; M.clock = 6300; yaz(TR_EN(`Uzatmanın ilk yarısı bitti · ${M.skor[0]}-${M.skor[1]}`, `End of extra time first half · ${M.skor[0]}-${M.skor[1]}`), 'devre');
        M.bekle = { sure: 3, devre: true, sonra: () => { ters = !ters; M.ters = ters; yerlestir(1); yaz(TR_EN('Uzatmanın ikinci yarısı başladı', 'Extra time second half under way'), 'devre2'); } };
        return;
      }
      if (M.half === 4 && esit) { penaltiBasla(); return; }
      M.bitti = true; yaz(M.uzatmaVar ? TR_EN('Uzatmalar sona erdi · maç bitti', 'End of extra time · full time') : TR_EN('Maç sona erdi', 'Full time'), 'bitti'); return;
    }
    if (M.poss) M.istat.top[M.poss.team] += dt;
    if (M.duran) {
      baglam();
      M.duran.sure -= dt;
      for (const p of players) duranYerlesim(p, dt);
      if (M.duran.sure <= 0) {                                   // topu kullanacak oyuncu topun başına varmadan vuruş yok (ışınlanma olmasın); en çok 9 sn bekler
        const D = M.duran, u = D.uygulayan, uzak = u ? hyp(u.x - (D.x - dirOf(u.team) * (D.tip === 'korner' ? 0 : 0.6)), u.y - D.y) : 0;
        if (uzak > 1.2 && (D.ek = (D.ek || 0) + dt) < 9) return;
        if (D.tip === 'korner' && takim(D.takim).filter(q => q !== u && !q.gk && ceza(D.takim, q.x, q.y)).length < Math.min(5, takim(D.takim).length - 3) && (D.bek = (D.bek || 0) + dt) < 3.5) return;   // stoperler ceza sahasına varmadan korner kullanılmaz
        duranUygula();
      }
      return;
    }
    if (M.kullanan && M.son !== M.kullanan) M.kullanan = null;
    hareket(dt);
    topFizik(dt);
    if (!M.poss) topKontrol();
    else {
      mucadele(dt);
      const P = M.poss;
      if (P && P !== M.ctl) { decT -= dt; if (decT <= 0) { decT = (baski(P) < 2.5 ? R(0.18, 0.35) : R(0.35, 0.7)) * (1 - oy(P.team, 'tempo') * (oy(P.team, 'tempo') > 0 ? 0.18 : 0.25)); karar(P); } }
    }
    cizgiler();
  }

  /* ---------- oyna modu: kullanıcı eylemleri ---------- */
  M.pas = () => {
    const p = M.ctl; if (!p || M.poss !== p || M.duran || M.bekle) return false;
    const g = M.giris;
    let S = secenekler(p).filter(s => s.tip === 'pas' || s.tip === 'ara' || s.tip === 'orta');
    if (g) { const yonlu = S.filter(s => { const dx = s.hx - p.x, dy = s.hy - p.y, d = hyp(dx, dy) || 1; return (dx * g[0] + dy * g[1]) / d > 0.45; }); if (yonlu.length) S = yonlu; }
    const s = S.sort((a, b) => b.u - a.u)[0]; if (!s) return false;
    uygula(p, s); M.ctl = s.q; return true;
  };
  M.sut = () => {
    const p = M.ctl; if (!p || M.duran || M.bekle) return false;
    if (M.poss === p) { sutCek(p); return true; }
    if (M.poss && M.poss.team !== p.team && hyp(M.poss.x - p.x, M.poss.y - p.y) < 2.2) { mudahale(p, M.poss, onunde(M.poss, p) < -0.4); return true; }
    return false;
  };
  M.oyuncuDegistir = zorla => {
    const t = M.benim; if (t < 0) return;
    if (M.poss && M.poss.team === t) { M.ctl = M.poss; return; }
    const tx = ball.x + ball.vx * 0.3, ty = ball.y + ball.vy * 0.3;
    const aday = takim(t).filter(q => !q.gk && (!zorla || q !== M.ctl));
    M.ctl = enYakin(aday, tx, ty)[0];
  };
  M.duranBenim = () => M.duran && M.duran.takim === M.benim ? M.duran : null;

  /* ---------- oyuncu değişikliği (IFAB): 90 dakikada 5 hak, en fazla 3 ara; uzatmaya gidilirse +1 hak ve +1 ara.
     Devre arası, uzatma öncesi ve uzatma devre arası "ara" sayılmaz. ---------- */
  M.hak = { sayi: 5, ara: 3 };
  M.yedek = T.map(tk => [...(tk.yedek || [])].filter(Boolean));
  M.degisiklik = [{ sayi: 0, an: new Set(), elle: false }, { sayi: 0, an: new Set(), elle: false }];
  M.cikanlar = [[], []];
  M.girenler = [[], []];
  M.cikanIst = [];                                          // oyundan çıkanların istatistiği: [takım, oyuncu id, ist, not]
  M.degisimler = [];                                         // maç raporu: [takım, çıkan id, giren id, dakika, çıkanın notu]
  /* asistan: menajerin takımında değişiklikleri yardımcı antrenör yapar (yorgunluk, sakatlık, maç notu, skor) */
  M.asistan = [false, false];
  /* menajerin takımı (0 / 1; yoksa -1). Dizilişini ve zihniyetini yardımcı ancak asistanTaktik izniyle değiştirir; izleyicisiz hızlı sonuçta da böyledir */
  M.menajer = -1; M.asistanTaktik = [false, false];
  const molada = () => !!M.bekle?.devre;
  M.kalanHak = t => M.hak.sayi - M.degisiklik[t].sayi;
  M.kalanAra = t => M.hak.ara - M.degisiklik[t].an.size;
  M.degistirebilir = t => { const d = M.degisiklik[t], dk_ = dk(); return d.sayi < M.hak.sayi && (d.an.size < M.hak.ara || d.an.has(dk_) || molada()) && M.yedek[t].length > 0 && !M.bitti && !M.penaltilar; };
  M.degistir = (t, cikan, giren, elle = true, neden = '') => {
    const d = M.degisiklik[t];
    if (!M.degistirebilir(t) || !cikan || cikan.team !== t || !M.yedek[t].includes(giren)) return false;
    if (!molada()) d.an.add(dk());
    d.sayi++; if (elle) d.elle = true;
    M.degisimler.push([t, cikan.o?.id ?? null, giren.id ?? null, dk(), Math.round(M.not(cikan) * 10) / 10]);
    M.yedek[t] = M.yedek[t].filter(o => o !== giren); M.cikanlar[t].push(cikan.o); M.girenler[t].push(giren);
    M.cikanIst.push([t, cikan.o?.id ?? null, cikan.ist || {}, Math.round(M.not(cikan) * 10) / 10]);
    if (M.poss === cikan) M.poss = null;
    if (M.ctl === cikan) M.ctl = null;
    const eskiAd = cikan.ad, er = T[t].rol?.[cikan.o?.id]; if (er && giren.id && T[t].rol[giren.id] == null && rolBul(giren.mevki, er)) T[t].rol = { ...T[t].rol, [giren.id]: er };   // giren, çıkanın görevini devralır
    Object.assign(cikan, { o: giren, a: ozellik(giren, t), ad: giren.soyad, kond: Math.min(1, (giren.kondisyon ?? 100) / 100), kosu: 0, kc: 0.5, sakat: false, yorA: 0, pf: 0, ist: {}, girdi: dk() });
    if (cikan.rol === 'KL' !== (giren.mevki === 'KL')) cikan.a = { ...cikan.a };   // mevki dışı oynatma serbest, bedeli uyumda
    yaz(TR_EN(`🔁 ${TAKIM_ADI[t]}: ${giren.soyad} oyuna girdi, ${eskiAd} çıktı${neden ? ' · ' + neden : ''}`, `🔁 ${TAKIM_ADI[t]}: ${giren.soyad} on, ${eskiAd} off${neden ? ' · ' + neden : ''}`), 'degisiklik');
    M.istat.degisiklik = M.degisiklik.map(x => x.sayi);
    return true;
  };
  /* maç notu (5–10): pas, araya girme, isabetli şut, gol, asist, faul ve yenilen gollerden */
  M.not = p => clamp(6.4 + (p.pf || 0) * 0.32, 4.5, 10);
  /* oyuncu istatistikleri: sahadakiler, atılanlar ve çıkanlar → { t, id, ad, rol, not, ist, cikti } */
  M.oyuncuIst = () => {
    const g = {}, a = {}; for (const x of M.goller) { if (x.id != null) g[x.id] = (g[x.id] || 0) + 1; if (x.aid != null) a[x.aid] = (a[x.aid] || 0) + 1; }
    const S = (t, id, ad, rol, not, ist, cikti) => ({ t, id: id ?? null, ad, rol, not, cikti, ist: { ...ist, gol: g[id] || 0, asist: a[id] || 0 } });
    return players.concat(M.atilanlar).filter(p => p.team < 2).map(p => S(p.team, p.o?.id, p.ad, p.gk ? 'KL' : p.rol, Math.round(M.not(p) * 10) / 10, p.ist, p.atildi != null))
      .concat(M.cikanIst.map(([t, id, ist, not]) => { const o = M.cikanlar[t].find(x => x?.id === id); return S(t, id, o?.soyad || '?', o?.mevki || '', not, ist, true); }));
  };
  const MV = { KL: 'K', SĞB: 'D', STP: 'D', SLB: 'D', DOS: 'O', MOS: 'O', SĞO: 'O', SLO: 'O', OOS: 'O', SĞK: 'F', SLK: 'F', SF: 'F' };
  const grubu = p => p.gk ? 'K' : p.hat === 'D' ? 'D' : p.hat === 'F' || p.hat === 'K2' ? 'F' : 'O';
  const yedekGucu = o => (o.ca || 100) * (0.7 + 0.3 * Math.min(1, (o.kondisyon ?? 100) / 100));
  function yedekSec(t, grup, gkOlabilir = false) {
    return M.yedek[t].filter(o => gkOlabilir ? o.mevki === 'KL' : o.mevki !== 'KL')
      .sort((a, b) => ((MV[b.mevki] === grup) - (MV[a.mevki] === grup)) || yedekGucu(b) - yedekGucu(a))[0];
  }
  /* bir takım için yapay zekâ / asistan kararı: kimi, kimle, neden */
  function degisiklikPlani(t, kac) {
    const m = dk(), fark = M.skor[t] - M.skor[1 - t], uz = M.half >= 3;
    const son = uz ? m >= 112 : m >= 82;
    const sahada = takim(t).filter(p => !p.gk && !p.sakat);
    const puan = p => (1 - p.kond) * 2.2 + Math.max(0, 6.6 - M.not(p)) * 0.35 - (T[t]?.oBonus?.[p.o?.id] || 0) * 6 - ((p.girdi ?? -99) > m - 20 ? 1 : 0);
    const plan = [], kullanildi = new Set();
    for (let k = 0; k < kac; k++) {
      let aday = null, istenen = null, neden = '';
      const sira = sahada.filter(p => !kullanildi.has(p)).sort((a, b) => puan(b) - puan(a));
      if (fark < 0 && m >= (uz ? 95 : 60)) {                    // gerideyiz: savunmacı/ön libero yerine forvet
        aday = sira.find(p => grubu(p) === 'D' && sahada.filter(q => grubu(q) === 'D' && !kullanildi.has(q)).length > 3) || sira.find(p => p.hat === 'DO') || sira[0];
        istenen = 'F'; neden = TR_EN('skor için hücum', 'chasing the game');
      } else if (fark > 0 && son) {                              // öndeyiz: forvet yerine taze savunma
        aday = sira.find(p => grubu(p) === 'F' && p.kond < 0.9) || sira[0];
        istenen = grubu(aday) === 'F' ? 'D' : grubu(aday); neden = TR_EN('skoru korumak', 'protecting the lead');
      } else {
        aday = sira[0];
        if (!aday) break;
        const yorgun = aday.kond < (m >= 75 ? 0.84 : 0.8), kotu = M.not(aday) < 6.1 && m >= 55;
        if (!yorgun && !kotu) break;
        istenen = grubu(aday); neden = yorgun ? TR_EN(`yorgunluk (%${Math.round(aday.kond * 100)})`, `fatigue (${Math.round(aday.kond * 100)}%)`) : TR_EN(`maç notu ${M.not(aday).toFixed(1)}`, `match rating ${M.not(aday).toFixed(1)}`);
      }
      if (!aday) break;
      const giren = yedekSec(t, istenen);
      if (!giren || plan.some(x => x.giren === giren)) break;
      kullanildi.add(aday); plan.push({ aday, giren, neden });
    }
    return plan;
  }
  let sonYapay = [0, 0];
  const kontrolDk = () => M.half >= 3 ? [91, 98, 106, 112] : [58, 66, 74, 81, 86];
  /* maç içi sakatlık: oyuncu topallar; yapay zekâ / asistan hemen değiştirir, menajer kendi takımında karar verir */
  M.sakatlar = [];
  /* 90 dakikalık sakatlık olasılığı: yorgunken önde basan daha çok sakatlanır */
  M.sakatRiski = p => macRiski(p.o, p.kond) * (T[p.team]?.risk ?? 1) * (prs(p.team) > 0 && p.kond < 0.75 ? 1.3 : 1) * (1 + M.hava.w * 0.35);
  function sakatlan(p) {
    p.sakat = true; p.kond = Math.min(p.kond, 0.35);
    p.a = { ...p.a, hiz: p.a.hiz * 0.5, hzl: p.a.hzl * 0.5, day: p.a.day * 0.5 };
    M.sakatlar.push([p.team, p.o.id, dk()]);
    yaz(TR_EN(`🩹 ${p.ad} sakatlandı (${TAKIM_ADI[p.team]})`, `🩹 ${p.ad} is injured (${TAKIM_ADI[p.team]})`), 'sakat');
    M.sonSakat = p;
    const menajer = (M.izleyici && p.team === M.yonetici) || p.team === M.benim;
    if ((!menajer || M.asistan[p.team]) && M.degistirebilir(p.team)) {
      const giren = yedekSec(p.team, p.gk ? 'K' : grubu(p), p.gk) || (p.gk ? yedekSec(p.team, 'D') : null);
      if (giren) { const elle = M.degisiklik[p.team].elle; M.degistir(p.team, p, giren, false, M.asistan[p.team] ? TR_EN('🤖 asistan · sakatlık', '🤖 assistant · injury') : TR_EN('sakatlık', 'injury')); M.degisiklik[p.team].elle = elle; }
    }
  }
  function yapayDegisiklik() {
    const m = dk();
    for (let t = 0; t < 2; t++) {
      const menajer = (M.izleyici && t === M.yonetici) || t === M.benim;
      const degYok = menajer ? !M.asistan[t] : M.degisiklik[t].elle, benim = menajer || t === M.menajer;
      if (degYok && !(benim && M.asistanTaktik[t])) continue;
      const sakat = !degYok && !M.duran && takim(t).find(p => p.sakat);            // sahada kalmış sakat (asistan sonradan açıldıysa)
      if (sakat && M.degistirebilir(t)) { const giren = yedekSec(t, sakat.gk ? 'K' : grubu(sakat), sakat.gk) || yedekSec(t, 'D'); if (giren) M.degistir(t, sakat, giren, false, menajer ? TR_EN('🤖 asistan · sakatlık', '🤖 assistant · injury') : TR_EN('sakatlık', 'injury')); }
      const esik = kontrolDk().find(e => m >= e && sonYapay[t] < e);
      if (!esik || M.duran || M.bekle) continue;
      sonYapay[t] = esik;
      taktikKarar(t, benim);
      if (degYok || (T[t].deg && M.half < 3) || !M.degistirebilir(t)) continue;   // değişiklik kurallarını menajer koyduysa yardımcı yalnız sakatlıkta karışır
      const kalan = M.kalanHak(t), araKaldi = M.kalanAra(t), uz = M.half >= 3;
      const yedekte = uz || m >= 84 ? 0 : 1;                   // bir hakkı sakatlığa sakla
      const kac = Math.max(0, Math.min(kalan - yedekte, araKaldi <= 1 ? kalan - yedekte : esik === 58 || esik === 91 ? 2 : 1, 3));
      if (!kac) continue;
      const plan = degisiklikPlani(t, kac);
      for (const x of plan) M.degistir(t, x.aday, x.giren, false, menajer ? TR_EN('🤖 asistan · ', '🤖 assistant · ') + x.neden : '');
      if (plan.length) rolleriAta(t, M.dz[t]);                  // girenler doğal yerlerine
    }
  }
  /* yorgunluk oyuna yansır: kondisyonu eşiğin altına inenin her özelliği düşer, son yarım saatte belli olur; taze giren bunu yaşamaz. Dakikada bir hesaplanır */
  let yorDk = -1;
  function yorBak() {
    const m = dk(); if (m === yorDk) return; yorDk = m;
    for (const p of players) { if (!p.o || p.gk || p.sakat) continue; const y = yorgunluk(p, m), f = y - (p.yorA || 0); if (Math.abs(f) < 0.004) continue; p.a = { ...p.a }; for (const k in p.a) if (typeof p.a[k] === 'number' && k !== 'agr') p.a[k] -= f; p.yorA = y; }
  }
  /* menajerin değişiklik kuralları (mac/degisim.js): her kural maçta bir kez. Bir hak ve bir "ara" sakatlığa ayrılır; ikinci arada, on dakika içinde vakti gelecek kural da birlikte uygulanır.
     "Bana sor" açıksa değişiklik yapılmaz, M.degSoru'da on dakika bekler (yardımcının şeridinde görünür; Geç denince ya da süre dolunca düşer); menajer maçı izlemiyorsa sorulmadan yapılır */
  const degBitti = [new Set(), new Set()], SORU_DK = 10; M.degSoru = [null, null]; M.degSoruGec = t => { M.degSoru[t] = null; }; let degDk = -1;
  function degBak(mola = false) {
    const m = mola ? 46 : dk(); if (!mola && (m === degDk || M.half !== 2 || M.duran || M.bekle || M.bitti)) return; if (!mola) degDk = m;
    for (let t = 0; t < 2; t++) {
      const g = T[t].deg; if (!g) continue;
      const izliyor = (M.izleyici && t === M.yonetici) || t === M.benim, sor = g.sor && izliyor && !M.atlandi, son = !mola && M.kalanAra(t) <= 2;
      if (M.degSoru[t] && (!M.players.includes(M.degSoru[t].aday) || M.degSoru[t].aday.o !== M.degSoru[t].o || !M.yedek[t].includes(M.degSoru[t].giren))) M.degSoru[t] = null;
      const uygun = () => M.degistirebilir(t) && M.kalanHak(t) > 1 && (mola || M.kalanAra(t) > 1), bekleyen = M.degSoru[t];
      if (bekleyen && !sor) { if (uygun()) { M.degistir(t, bekleyen.aday, bekleyen.giren, false, TR_EN('📋 kural', '📋 rule')); M.degSoru[t] = null; } }   // menajer izlemeyi bıraktı: soru sorulmadan uygulanır
      else if (bekleyen && m - bekleyen.dk >= SORU_DK) M.degSoru[t] = null;      // cevapsız soru düşer, sıradaki kurala yer açar
      const L = DEG_KURAL.filter(([k]) => g[k]?.on && !degBitti[t].has(k));
      if (!uygun() || !L.some(([k]) => g[k].dk <= m)) continue;
      for (const [k, tr, en] of L) {
        if (g[k].dk > m + (son && !sor ? 10 : 0) || (sor && M.degSoru[t]) || M.kalanHak(t) <= 1) continue;
        const x = kuralAdayi(M, t, k); if (!x) continue;         // şart tutmuyor: sonraki dakikada yeniden bakılır
        degBitti[t].add(k); const n = kuralNedeni(M, x);
        if (sor) { M.degSoru[t] = { ...x, o: x.aday.o, dk: m, tr: `Planındaki kural: ${x.aday.ad} çıksın, ${x.giren.soyad} girsin (${n[0]}).`, en: `Your rule: take off ${x.aday.ad}, bring on ${x.giren.soyad} (${n[1]}).` }; continue; }
        const an = M.degisiklik[t].an, once = an.size; M.degistir(t, x.aday, x.giren, false, TR_EN(`📋 kural · ${n[0]}`, `📋 rule · ${n[1]}`));
        if (once !== an.size && M.kalanAra(t) < 1) break;
      }
    }
  }
  /* devre arası / uzatma öncesi: değişiklik "ara" sayılmaz; yapay zekâ ve asistan burada değiştirir */
  function molaDegisiklik(kac) {
    if (M.half < 3) degBak(true);
    for (let t = 0; t < 2; t++) {
      if (T[t].deg && M.half < 3) continue;
      const menajer = (M.izleyici && t === M.yonetici) || t === M.benim;
      if ((menajer ? !M.asistan[t] : M.degisiklik[t].elle) || !M.degistirebilir(t)) continue;
      const plan = degisiklikPlani(t, Math.min(kac, M.kalanHak(t) - (M.half >= 3 ? 0 : 1)));
      for (const x of plan) M.degistir(t, x.aday, x.giren, false, menajer ? TR_EN('🤖 asistan · ', '🤖 assistant · ') + x.neden : '');
      if (plan.length) rolleriAta(t, M.dz[t]);
    }
  }
  M.molaDegisiklik = molaDegisiklik;
  /* ---------- maç içi diziliş değişikliği (yapay zekâ ve asistan): çift forvet, üçlü/beşli savunma, orta sahayı kalabalıklaştırma ---------- */
  M.dz = T.map(tk => DIZILIS[tk.dizilis] ? tk.dizilis : '4-4-2'); M.dzSay = [0, 0];
  const yerUyum = (p, rol) => p.o ? uyum(p.o, rol) * (0.85 + 0.15 * p.kond) : 0.6;
  function rolleriAta(t, dz) {                               // sahadaki 10 oyuncuyu yeni dizilişin yerlerine en uygun biçimde dağıt
    let yerler = DIZILIS[dz].map((y, i) => ({ rol: y[0], bx: y[1], by: y[2], i })).filter(y => y.rol !== 'KL');
    const dis = takim(t).filter(p => !p.gk), eslesme = new Map();
    if (dis.length < yerler.length) yerler = yerler.sort((a, b) => a.bx - b.bx).slice(0, dis.length);   // eksik kalınca en öndeki yer boşalır
    const ciftler = []; for (const p of dis) for (const y of yerler) ciftler.push([yerUyum(p, y.rol) - (p.rol === y.rol ? 0 : 0.001), p, y]);
    ciftler.sort((a, b) => b[0] - a[0]);
    const dolu = new Set();
    for (const [, p, y] of ciftler) if (!eslesme.has(p) && !dolu.has(y)) { eslesme.set(p, y); dolu.add(y); }
    for (let tur = 0, d = true; d && tur < 6; tur++) {         // takasla iyileştir
      d = false;
      for (const a of dis) for (const b of dis) {
        if (a === b) continue; const ya = eslesme.get(a), yb = eslesme.get(b);
        if (yerUyum(a, yb.rol) + yerUyum(b, ya.rol) > yerUyum(a, ya.rol) + yerUyum(b, yb.rol) + 0.01) { eslesme.set(a, yb); eslesme.set(b, ya); d = true; }
      }
    }
    for (const [p, y] of eslesme) Object.assign(p, { rol: y.rol, bx: y.bx, by: y.by, i: y.i });
    rolleriAyir();
  }
  /* rakip hocanın önlemi (core/okuma.js): T[t].onlem = { guc, dz, z, p, yan, g }. Karşı takım okunan düzende kaldıkça t takımı her topa bir adım önce gider;
     okunan kanada kayar (sekil), öbür kanat boşalır. Düzen ya da genişlik değişince o parça biter, geri dönülürse yine işler. */
  function onlemBak(dt = 0) {
    for (let t = 0; t < 2; t++) {
      const o = T[t].onlem, s = onlemS[t], u = 1 - t; if (!o) continue;
      const duzen = !!o.dz && M.dz[u] === o.dz && (T[u].zihniyet || 'dengeli') === o.z && (T[u].pres || 'orta') === o.p, yan = o.yan != null && oy(u, 'genis') === o.g;
      s.top += dt; if (duzen) s.d += dt; if (yan) s.y += dt; s.yan = yan ? (o.yan ? 1 : -1) : 0;
      if (duzen !== s.duzen) { s.duzen = duzen; alisikla(t); }
    }
  }
  /* yeni dizilişin alışkanlığı sahadakilere işlenir (sakatın yarıya inen hızına dokunmadan) */
  function alisikla(t) {
    const y = (T[t].otur?.[T[t].dizilis] ?? 0) + (onlemS[t].duzen ? T[t].onlem.guc : 0), f = y - otr[t]; if (Math.abs(f) < 1e-9) return; otr[t] = y;
    for (const p of takim(t)) for (const k of OZ) p.a[k] += p.sakat && ['hiz', 'hzl', 'day'].includes(k) ? f * 0.5 : f;
  }
  M.dizilisDegis = (t, dz, neden = '', kim = '') => {
    if (!DIZILIS[dz] || M.dz[t] === dz) return false;
    M.dz[t] = dz; M.dzSay[t]++; T[t].dizilis = dz; rolleriAta(t, dz); alisikla(t);
    yaz(TR_EN(`🧠 ${kim}${TAKIM_ADI[t]}: ${dz} dizilişine geçti${neden ? ' · ' + neden : ''}`, `🧠 ${kim}${TAKIM_ADI[t]}: switch to ${dz}${neden ? ' · ' + neden : ''}`), 'taktik');
    return true;
  };
  const SF_SAY = dz => DIZILIS[dz].filter(y => ['SF', 'SĞK', 'SLK'].includes(y[0])).length;
  const SANTRFOR = dz => DIZILIS[dz].filter(y => y[0] === 'SF').length, KALABALIK = ['4-1-4-1', '4-5-1'];
  function taktikPlani(t) {
    const m = dk(), fark = M.skor[t] - M.skor[1 - t], cur = M.dz[t], uz = M.half >= 3;
    if (fark <= -3 && M.kapandi?.[t]) return null;
    const top = M.istat.top[t] / ((M.istat.top[0] + M.istat.top[1]) || 1);
    const ucluArka = arkaSayisi(cur) === 3, besliArka = arkaSayisi(cur) === 5;
    if (fark < 0 && m >= (uz ? 95 : 60)) {
      if (ucluArka && cur === '3-4-3') return null;
      if (((fark <= -2 && m >= (uz ? 100 : 70)) || m >= (uz ? 110 : 82)) && (cur === '4-4-2' || cur === '3-5-2')) return ['3-4-3', TR_EN('stoperler üçlendi, üç forvet', 'three centre-backs, three forwards'), 'hucum'];
      if (besliArka) return ['3-5-2', TR_EN('üçlü savunma, çift forvet', 'back three, two strikers'), 'hucum'];
      if (SANTRFOR(cur) < 2 && arkaSayisi(cur) === 4) return ['4-4-2', TR_EN('çift forvet', 'two strikers'), 'hucum'];
      return null;
    }
    if (fark > 0 && m >= (uz ? 105 : 72)) {
      if (fark === 1) {
        if (ucluArka) return ['5-3-2', TR_EN('kanat bekleri geriye, beşli savunma', 'wing-backs drop, back five'), 'savunma'];
        if (cur === '4-1-4-1' && m >= (uz ? 112 : 83)) return ['5-4-1', TR_EN('skoru korumak için beşli savunma', 'back five to protect the lead'), 'savunma'];
        if (arkaSayisi(cur) === 4 && !KALABALIK.includes(cur)) return ['4-1-4-1', TR_EN('orta saha kalabalıklaştı', 'more bodies in midfield'), 'savunma'];
      } else if (m >= (uz ? 110 : 80) && SF_SAY(cur) >= 2 && !besliArka) return ['4-1-4-1', TR_EN('oyunu soğutmak için orta saha kalabalık', 'packing midfield to slow the game'), 'dengeli'];
      return null;
    }
    if (fark === 0 && !uz) {
      if (m >= 30 && m < 70 && top < 0.37 && arkaSayisi(cur) <= 4 && SF_SAY(cur) >= 2 && !KALABALIK.includes(cur)) return ['4-1-4-1', TR_EN('orta sahada sayıca üstünlük için', 'to win the midfield battle'), null];
      if (m >= 75 && top > 0.58 && SANTRFOR(cur) === 1) return ['4-4-2', TR_EN('oyunu kazanmak için çift forvet', 'two strikers to win it'), 'hucum'];
    }
    return null;
  }
  function taktikKarar(t, menajer) {
    /* maç kopunca hocaların çoğu farkı büyütmemeye bakar, kimi yine gol arar: karar maçta bir kez verilir */
    if (!menajer && M.skor[1 - t] - M.skor[t] >= 3 && (M.kapandi ||= [])[t] == null) M.kapandi[t] = rnd() < 0.6;
    if (!menajer && M.kapandi?.[t] && M.skor[1 - t] - M.skor[t] >= 3 && zih(t) > 0) { T[t].zihniyet = 'dengeli'; yaz(TR_EN(`${TAKIM_ADI[t]} farkın büyümemesi için geri çekildi`, `${TAKIM_ADI[t]} drop back to keep the score down`)); return; }
    if (M.dzSay[t] >= 2 || M.penaltilar || (menajer && (!M.asistanTaktik[t] || M.planVar(t)))) return;   // izin yoksa menajerin dizilişine ve zihniyetine dokunulmaz; menajerin maç planı yardımcının kararından önce gelir
    const plan = taktikPlani(t); if (!plan) return;
    if (rnd() > 0.45 + (T[t].yardimci ?? 10) * 0.03) return;   // yardımcı antrenörün maçı okuması: zayıf yardımcı geç kalır
    const [dz, neden, zh] = plan;
    if (M.dizilisDegis(t, dz, neden, menajer ? TR_EN('🤖 asistan · ', '🤖 assistant · ') : '') && zh) T[t].zihniyet = zh;
  }
  M.rolleriAta = rolleriAta;
  /* ---------- menajerin maç planı (core/macPlani.js): skor ve dakika kuralı bir kez uygular, sonra söz yine menajerindir ---------- */
  const oz = t => ({ dizilis: M.dz[t], zihniyet: T[t].zihniyet, pres: T[t].pres, oyun: T[t].oyun });
  const planIlk = [oz(0), oz(1)], planSon = [null, null]; M.planBilgi = [null, null];
  M.planVar = t => planiVar(T[t].plan, M.skor[t] - M.skor[1 - t]);
  const oyna = (t, x) => { M.dizilisDegis(t, x.dizilis, TR_EN('maç planı', 'match plan')); Object.assign(T[t], { zihniyet: x.zihniyet, pres: x.pres, oyun: x.oyun }); };
  function planBak() {
    if (M.penaltilar || M.bekle || M.bitti) return;
    for (let t = 0; t < 2; t++) {
      const p = T[t].plan; if (!p) continue;
      const m = dk(), k = kuralBul(p, M.skor[t] - M.skor[1 - t], m); if (!k || k === planSon[t]) continue;
      const once = oz(t), is = p[k].is; planSon[t] = k;
      oyna(t, is === 'iki' ? p.iki : is === 'ilk' ? planIlk[t] : { ...once, zihniyet: is });   // hücum / dengeli / savunma yalnız zihniyeti değiştirir: sahada hangi taktik varsa o kalır
      if (JSON.stringify(once) === JSON.stringify(oz(t))) continue;   // zaten öyle oynuyorduk
      const kr = PLAN_KURAL.find(x => x[0] === k), a = PLAN_IS.find(x => x[0] === is), dz = is === 'iki' || is === 'ilk' ? ` (${M.dz[t]})` : '';
      const tr = `${kr[1]}, ${m}. dakika: ${a[1]}${dz}`, en = `${kr[2]}, minute ${m}: ${a[2]}${TC(M.dz[t]) === M.dz[t] ? dz : dz.replace(M.dz[t], TC(M.dz[t]))}`;
      M.planBilgi[t] = { kural: k, dk: m, tr, en, once, sonra: oz(t) };
      yaz(TR_EN(`📋 Maç planı devrede · ${tr}`, `📋 Match plan in action · ${en}`), 'taktik', t);
    }
  }
  /* planı geri al: plan bu maçta bir daha devreye girmez. Yalnız hâlâ planın bıraktığı değerde duran alanlar geri alınır; menajerin sonradan elle değiştirdiği kalır */
  M.planGeri = t => { const b = M.planBilgi[t]; T[t].plan = null; M.planBilgi[t] = null; if (b) { const s = oz(t), ayni = k => JSON.stringify(s[k] ?? null) === JSON.stringify(b.sonra[k] ?? null); for (const k in s) if (ayni(k)) s[k] = b.once[k]; oyna(t, s); yaz(TR_EN('📋 Maç planı bırakıldı', '📋 Match plan dropped'), 'taktik', t); } };
  M.taktikPlani = taktikPlani; M.degisiklikPlani = degisiklikPlani;   // kulübedeki öneriler için (yalnız okur, maçı değiştirmez)
  /* ---------- penaltı atışları: sırayla (5'er, sonra tek tek), her vuruş bir olay ---------- */
  function penaltiBasla() {
    M.skor120 = [...M.skor];
    const sira = t => { const g = gorevli(t, 'penalti'); return takim(t).filter(q => !q.gk).sort((a, b) => (b === g) - (a === g) || (b.sakat ? -1 : 0) - (a.sakat ? -1 : 0) || (b.a.bit + b.a.sgk + b.a.dur * 0.5) - (a.a.bit + a.a.sgk + a.a.dur * 0.5)).concat(takim(t).filter(q => q.gk)); };
    M.penaltilar = { gol: [0, 0], at: [0, 0], sira: [sira(0), sira(1)], liste: [[], []] };
    yaz(TR_EN(`Uzatmalar ${M.skor[0]}-${M.skor[1]} bitti · seri penaltı atışları`, `${M.skor[0]}-${M.skor[1]} after extra time · penalty shoot-out`), 'penalti');
    M.devreArasi = false;
    M.bekle = { sure: 2.2, sonra: penaltiVurus };
  }
  function penaltiVurus() {
    const P = M.penaltilar, t = P.at[0] <= P.at[1] ? 0 : 1, ss = P.sira[t];
    const atan = ss[P.at[t] % ss.length], gk = takim(1 - t).find(q => q.gk);
    const olas = clamp(0.77 + (atan.a.bit + atan.a.sgk) * 0.06 + atan.a.dur * 0.03 - (gk ? gk.a.ref * 0.05 + gk.a.bir * 0.03 : 0) - (atan.kond < 0.6 ? 0.04 : 0), 0.55, 0.92);
    const golMu = rnd() < olas; P.at[t]++; if (golMu) P.gol[t]++; P.liste[t].push(golMu);
    if (golMu) atan.pf = (atan.pf || 0) + 0.3; else if (gk && rnd() < 0.7) gk.pf = (gk.pf || 0) + 0.8;
    yaz(TR_EN(`${golMu ? '✅' : '❌'} ${TAKIM_ADI[t]} · ${atan.ad} ${golMu ? 'gol' : (rnd() < 0.6 ? 'kaçırdı, kaleci kurtardı' : 'kaçırdı')} · Penaltılar ${P.gol[0]}-${P.gol[1]}`, `${golMu ? '✅' : '❌'} ${TAKIM_ADI[t]} · ${atan.ad} ${golMu ? 'scores' : (rnd() < 0.6 ? 'misses, saved by the keeper' : 'misses')} · Penalties ${P.gol[0]}-${P.gol[1]}`), golMu ? 'penGol' : 'penKacti');
    const [a, b] = P.gol, [na, nb] = P.at;
    let bitti = false;
    if (na <= 5 && nb <= 5) bitti = a + (5 - na) < b || b + (5 - nb) < a;   // matematiksel olarak bitti
    if (!bitti && na === nb && na >= 5 && a !== b) bitti = true;           // sıra sıra (ani ölüm)
    if (bitti) {
      const w = a > b ? 0 : 1;
      M.bekle = { sure: 1.8, sonra: () => { M.bitti = true; yaz(TR_EN(`Penaltılarda kazanan ${TAKIM_ADI[w]} (${a}-${b}) · maç bitti`, `${TAKIM_ADI[w]} win on penalties (${a}-${b}) · full time`), 'bitti'); } };
    } else M.bekle = { sure: 1.6, sonra: penaltiVurus };
  }

  M.adim = adim; M.tuzakBozma = tuzakBozma;
  M.devreDevam = () => { if (M.bekle?.devre) M.bekle.sure = 0; };
  /* devre arası takım konuşması (bir kez): etkisi skora göre değişir; sahadakilerin özelliklerine ve yedeklere yansır */
  M.devreKonusma = (t, tur) => {
    if (M.konusuldu?.[t] || tur === 'yok') { (M.konusuldu ||= {})[t] = true; return { etki: 0, tepki: 'Oyuncular sessizce soyunma odasından çıktı.' }; }
    (M.konusuldu ||= {})[t] = true;
    const s = M.sonuc().skor, fark = s[t] - s[1 - t], d = fark > 0 ? 0 : fark === 0 ? 1 : 2;   // önde / berabere / geride
    const e = { ovgu: [0.015, 0.005, -0.008], elestiri: [-0.01, 0.01, 0.02], sakin: [0.01, 0.008, 0.004] }[tur]?.[d] ?? 0;
    for (const p of M.players) if (p.team === t && p.a) for (const k of Object.keys(p.a)) p.a[k] += e;
    const T0 = T[t] ||= {}; T0.oBonus ||= {}; for (const id of Object.keys(T0.oBonus)) T0.oBonus[id] += e;
    const tepki = e >= 0.015 ? 'Oyuncular soyunma odasından koşarak çıktı; ikinci yarı için ateş gibiler!' : e > 0.004 ? 'Takım mesajı aldı, başlarını salladılar.' : e >= 0 ? 'Oyuncular dinledi ama pek bir şey değişmedi.' : 'Konuşma ters tepti; bazı oyuncular başlarını öne eğdi.';
    return { etki: e, tepki };
  };
  M.T = T; M.ters = false; M.sagaMi = sagaMi;
  M.baslat = (t = 0) => { M.skor = [0, 0]; M.clock = 0; M.half = 1; M.bitti = false; ters = false; M.ters = false; yerlestir(t); yaz(TR_EN('Hakem düdüğü çaldı, maç başladı', 'The referee blows his whistle, we are under way'), 'basla'); };
  M.sonucSakat = () => M.sakatlar.slice();
  M.sonuc = () => {
    const top = M.istat.top[0] + M.istat.top[1] || 1, y = Math.round(M.istat.top[0] / top * 100);
    /* skor: 90 dakikanın skoru (lig/kupa kayıtları için); uzatma oynandıysa uz: { uzatma: uzatmada atılanlar, pen: penaltılar } */
    const s90 = M.skor90 || M.skor, uz = M.uzatmaVar ? { uzatma: [M.skor[0] - s90[0], M.skor[1] - s90[1]], ...(M.penaltilar ? { pen: [...M.penaltilar.gol] } : {}) } : null;
    return { hava: { akis: M.hava.akis, w: Math.round(M.hava.w * 100) / 100 }, kond: players.concat(M.atilanlar).filter(p => p.o?.id).map(p => [p.team, p.o.id, Math.round(p.kond * 100)]).concat(M.cikanlar.flatMap((l, t) => l.map(o => [t, o.id, null]))), kartlar: M.kartlar.slice(), skor: [...s90], toplamSkor: [...M.skor], uz, goller: M.goller, sut: M.istat.sut, isabet: M.istat.isabet, korner: M.istat.korner, faul: M.istat.faul, ofsayt: M.istat.ofsayt,
      xg: M.istat.xg.map(v => Math.round(v * 100) / 100), sutlar: M.istat.sutlar, kilit: M.istat.kilit, arka: [...M.istat.arka], net: M.istat.net, topKapma: M.istat.topKapma, araya: M.istat.araya, bolge: M.istat.bolge.map(b => { const s = b[0] + b[1] + b[2] || 1; return b.map(v => Math.round(v / s * 100)); }), oyist: M.oyuncuIst(), akis: M.akisSimdi(), topla: [y, 100 - y], pas: M.istat.pas, isabetliPas: M.istat.isabetliPas, olaylar: M.olaylar, sakatlar: M.sakatlar.slice(),
      ...(T[0].ev?.seyirci ? { ev: { k: T[0].ev.k, n: T[0].ev.seyirci, d: T[0].ev.doluluk } } : {}),
      notlar: players.concat(M.atilanlar).filter(p => p.o?.id).map(p => [p.team, p.o.id, Math.round(M.not(p) * 10) / 10]), onlem: [0, 1].map(t => { const o = T[t].onlem, s = onlemS[t], y = x => Math.round(x / (s.top || 1) * 100); return o ? { ...(o.etkisiz ? { bos: 1 } : {}), ...(o.dz ? { dz: o.dz, d: y(s.d) } : {}), ...(o.yan != null ? { yan: o.yan, y: y(s.y) } : {}) } : null; }), sari: [...M.istat.sari], kirmizi: [...M.istat.kirmizi], var: M.istat.var, degisiklik: M.degisiklik.map(x => x.sayi), degisimler: (M.degisimler || []).slice() };
  };
  M.sonucaGit = () => { M.atlandi = true; M.devreBekle = false; M.devreDevam(); let n = 0; while (!M.bitti && n++ < 2e6) adim(1 / 60); };
  return M;
}
