/* Basın toplantısı: maç önü ve maç sonu 2–3 soru. Cevaplar takım moralini, yönetim güvenini ve taraftarı etkiler.
   "İddialı" bir maç önü cevabı taraftarı coşturur ama maç kazanılmazsa bedeli olur. Asistana bırakılırsa ölçülü cevaplar verilir. */
import { hash, clamp } from './rng.js';
import { beklenen, ayniSehir, moralEkle, iliskiHazirla } from './iliski.js';
import { A as AD, C as CV, DILK } from './metin.js';

const C = (y, moral = 0, guven = 0, taraftar = 0, iddia = false) => ({ y, e: { moral, guven, taraftar }, iddia });
const ONCE = {
  favori: { s: 'Kâğıt üstünde favori sizsiniz. Üç puandan başka bir şey düşünüyor musunuz?', c: [C('Hiçbir maç kolay değil, rakibimize saygı duyuyoruz.', 0.5, 0.5), C('Tek hedefimiz galibiyet, başka bir şey düşünmüyoruz.', 1, 0, 2, true), C('Favori lafını sevmiyorum; kim daha iyi, sahada görürüz.', 0.3, 0, -0.5)] },
  zor: { s: 'Rakip kâğıt üstünde daha güçlü. Bu maçtan beklentiniz nedir?', c: [C('Kimseden korkmuyoruz, kazanmaya gidiyoruz!', 1.5, 0, 2, true), C('Disiplinli oynarsak puan çıkarabiliriz.', 0.5, 0.5), C('Favori onlar; biz baskısız oynayacağız.', -0.5, -1, -2)] },
  derbi: { s: 'Derbi haftası, şehirde nabız yüksek. Taraftara mesajınız nedir?', c: [C('Bu formanın onuru için sahada öleceğiz!', 1.5, 0, 3, true), C('Derbi de üç puan; sakin kalıp işimizi yapacağız.', 0.5, 1, 0), C('Önemli olan hakemin maça etki etmemesi.', 0, -1, 1)] },
  kotuSeri: { s: 'Son maçlarda kazanamıyorsunuz. Koltuğunuz sallanıyor mu?', c: [C('Takımıma güveniyorum, bu dönemi birlikte atlatacağız.', 1, 0.5, 0), C('Eleştirileri kabul ediyorum, sorumluluk bende.', 0.5, 1.5, 0.5), C('Bu soruya cevap vermeyeceğim.', 0, -1.5, -1)] },
  iyiSeri: { s: 'Müthiş bir seri yakaladınız. Hedefler büyüdü mü?', c: [C('Bu takım her şeyi kazanabilir!', 1.5, 0, 3, true), C('Ayaklarımız yere basıyor, maç maç bakıyoruz.', 0.5, 1, 0), C('Seriler biter; önemli olan istikrar.', 0, 0.5, -0.5)] },
  kupa: { s: 'Kupa maçında rotasyon yapacak mısınız?', c: [C('Kupayı ciddiye alıyoruz, en iyi kadromuzla çıkacağız.', 0.5, 0, 2), C('Bazı gençlere şans vereceğiz.', -0.3, 0.5, 0), C('Önceliğimiz lig, kadroyu dinlendireceğim.', 0, 0.5, -2)] },
  sakat: { s: '{oyuncu} bu maçta yok. Eksikliği nasıl kapatacaksınız?', c: [C('Kadromuz geniş, herkes hazır.', 1, 0, 0.5), C('Onun yerini doldurmak kolay değil ama bir çözüm bulacağız.', 0.3, 0.5, 0), C('Bunu sağlık ekibine sorun.', -0.5, -1, 0)] },
};
const ONCE_GENEL = [
  { s: '{rakip} hakkında ne düşünüyorsunuz?', c: [C('Saygı duyuyoruz ama kendi oyunumuza bakacağız.', 0.5, 0.5), C('Çok iyi analiz ettik, hazırız.', 0.5, 0.3, 0.5), C('Açıkçası rakibi pek önemsemiyoruz.', 0.5, -0.5, 1, true)] },
  { s: 'Taraftara bir mesajınız var mı?', c: [C('Desteklerine ihtiyacımız var, tribünleri dolduralım!', 0.3, 0, 2), C('Cevabı sahada vereceğiz.', 0.5, 0.3, 0.5), C('Sabırlı olsunlar, bu iş zaman ister.', 0, 0.5, -1)] },
  { s: 'Kadroda sürpriz olacak mı?', c: [C('Kazanan kadroyu kolay kolay bozmayız.', 0.5, 0.3, 0), C('Sürprizi sahada görürsünüz.', 0.3, 0, 0.5), C('Bazı oyuncular formsuz, değişiklik şart.', -1, 0.5, 0)] },
  { s: 'Yönetimden yeni transfer bekliyor musunuz?', c: [C('Sportif direktörümüzle tam bir uyum içindeyiz.', 0, 1.5, 0), C('Bu kadroya güveniyorum.', 1, 0.5, 0), C('Bazı mevkilerde takviye şart.', -0.5, -1, 1)] },
];
const SONRA = {
  farkli: { s: 'Farklı bir galibiyet… Rakip mi kötüydü, siz mi çok iyiydiniz?', c: [C('Biz çok iyiydik, planımızı kusursuz uyguladık.', 1.5, 0.5, 1), C('Rakibe saygısızlık etmeyelim, iyi günümüzdeydik.', 0.5, 1, 0.5), C('Bu skorlar bizim için sıradan olmalı.', 0.5, 0, 2)] },
  galibiyet: { s: 'Üç puan geldi. Oyunu nasıl değerlendiriyorsunuz?', c: [C('Oyuncularımı tebrik ediyorum, hepsi döktürdü.', 1.5, 0.5, 0.5), C('Kazandık ama daha iyi oynamalıyız.', -0.3, 1, 0), C('Bu takım hak ettiği yere gidiyor!', 0.8, 0, 2)] },
  beraberlik: { s: 'Bir puanla yetinmek zorunda kaldınız. Ne dersiniz?', c: [C('Bu sahadan puan almak değerlidir.', 0.5, 0.3, 0), C('Kazanmamız gereken maçtı, hayal kırıklığı var.', -0.3, 0.5, 0.5), C('Hakem kararları maçı etkiledi.', 0, -1, 1)] },
  maglubiyet: { s: 'Yenilgiden sonra ne söylemek istersiniz?', c: [C('Sorumluluk bende, hemen toparlanacağız.', 0.8, 1, 0.5), C('Şanssızdık, oyunumuzdan memnunum.', 0.3, -0.5, -2), C('Bazı oyuncular sorumluluk almadı.', -1.5, 0.5, 0.5)] },
  agir: { s: '{skor}… Bu skor kabul edilebilir mi?', c: [C('Taraftarımızdan özür diliyorum.', 0, 0.5, 2), C('Bu akşamı hemen unutmalıyız.', 0.5, 0, -0.5), C('Herkes aynaya bakmalı, ben dahil.', -1, 1, 0.5)] },
  derbiG: { s: 'Derbiyi kazandınız! Bu galibiyeti kime armağan edersiniz?', c: [C('Taraftarımıza!', 0.5, 0, 3), C('Oyuncularıma, büyük emek verdiler.', 1.5, 0.3, 0.5), C('Bir maç kazandık, sezon uzun.', 0.3, 1, 0)] },
  derbiB: { s: 'Derbide kazanan çıkmadı. Bu sonuç sizi tatmin ediyor mu?', c: [C('Derbide puan almak da değerli; taraftarımızın desteği büyüktü.', 0.5, 0.3, 1), C('Kazanmak istiyorduk, eksik kaldık.', 0, 0.5, 0.5), C('Oyunda üstündük, şanssızdık.', 0.3, -0.5, 0)] },
  derbiM: { s: 'Derbi kaybedildi. Taraftar çok üzgün…', c: [C('Taraftarımızın üzüntüsünü paylaşıyoruz, telafi edeceğiz.', 0.5, 0.5, 1.5), C('Derbi de üç puandı, önümüze bakacağız.', 0.3, 0.5, -1), C('Oyunda üstündük, skor yanılttı.', 0.3, -0.5, -1)] },
};
const SONRA_GENEL = [
  { s: 'Bir sonraki maç için ne düşünüyorsunuz?', c: [C('Aynı istekle devam edeceğiz.', 0.5, 0.3), C('Hemen toparlanıp hazırlanacağız.', 0.3, 0.5), C('Kadroda değişiklikler olabilir.', -0.3, 0.3, 0)] },
  { s: 'Oyuncularınızdan özellikle öne çıkan oldu mu?', c: [C('Bütün takım iyiydi, isim vermek istemem.', 1, 0.3), C('{golcu} bugün farkını gösterdi.', 0.5, 0, 0.5), C('Bugün kimse beni tam tatmin etmedi.', -1, 0.5, 0)] },
];
const MEDYA = ['Yerel radyo muhabiri', 'Spor gazetesi muhabiri', 'Haber kanalı muhabiri', 'Dijital spor platformu muhabiri', 'Akşam bülteni muhabiri', 'Ajans muhabiri'];

const sec = (L, t) => L[t % L.length];
/* yardımcının cevabı: iddiasız, yönetimi ve takımı en az yoran ölçülü cevap */
export const asistanCevap = q => q.c.map((c, j) => [c.iddia ? -99 : c.e.guven + c.e.moral * 0.5 - Math.abs(c.e.taraftar) * 0.1, j]).sort((a, b) => b[0] - a[0])[0][1];
/* soruları kur: tur 'once' | 'sonra' */
export function basinKur(S, m, tur, bilgi = {}) {
  const D = S.D, kar = S.kariyer, ben = kar.kulup, evMi = m.ev === ben, rakip = evMi ? m.dep : m.ev, t0 = hash(m.id + tur);
  const deg = { rakip: AD(D.kulupler[rakip]?.ad) || CV('rakip'), oyuncu: bilgi.sakatYildiz || '', skor: bilgi.skor || '', golcu: bilgi.golcu || CV('golcümüz') };
  const sorular = [];
  if (tur === 'once') {
    const b = beklenen(D, m.ev, m.dep), bek = evMi ? b.evPuan : b.depPuan;
    const bag = ayniSehir(D, ben, rakip) ? 'derbi' : m.kupa && m.asama !== 'lig' ? 'kupa' : bilgi.seri <= -3 ? 'kotuSeri' : bilgi.seri >= 3 ? 'iyiSeri' : bilgi.sakatYildiz ? 'sakat' : bek >= 2 ? 'favori' : bek <= 1.05 ? 'zor' : null;
    if (bag) sorular.push(ONCE[bag]);
    const g = ONCE_GENEL.slice(); while (sorular.length < 3) sorular.push(g.splice((t0 + sorular.length * 5) % g.length, 1)[0]);
  } else {
    const [a, y] = bilgi.skorBen || [0, 0], derbi = ayniSehir(D, ben, rakip);
    const bag = derbi ? (a > y ? 'derbiG' : a < y ? 'derbiM' : 'derbiB') : a - y >= 3 ? 'farkli' : a > y ? 'galibiyet' : a === y ? 'beraberlik' : y - a >= 3 ? 'agir' : 'maglubiyet';
    sorular.push(SONRA[bag]);
    sorular.push(bilgi.golcu ? sec(SONRA_GENEL, t0) : SONRA_GENEL[0]);
  }
  return { mac: m.id, tur, sorular: sorular.map((q, i) => ({ kim: CV(sec(MEDYA, t0 + i * 3)), s: CV(q.s).replace(/\{(\w+)\}/g, (_, k) => deg[k] ?? ''), c: q.c.map(x => ({ ...x, y: CV(x.y).replace(/\{(\w+)\}/g, (_, k) => deg[k] ?? '') })) })), cevap: [] };
}
/* cevapları uygula: secim = her soru için cevap sırası (asistan: hepsi 1) */
export function basinUygula(S, B, secim) {
  const D = S.D, kar = S.kariyer, I = iliskiHazirla(kar, D);
  const top = { moral: 0, guven: 0, taraftar: 0 }; let iddia = false;
  B.sorular.forEach((q, i) => { const c = q.c[secim[i] ?? asistanCevap(q)] || q.c[asistanCevap(q)]; for (const k in top) top[k] += c.e[k]; if (c.iddia) iddia = true; });
  for (const id of D.kulupler[kar.kulup].oyuncular) moralEkle(kar, id, top.moral * 0.15);
  I.guven = clamp(I.guven + top.guven * 0.5, 0, 100); I.taraftar = clamp(I.taraftar + top.taraftar * 0.5, 0, 100);
  if (iddia && B.tur === 'once') kar.basinIddia = B.mac;
  (kar.basinYapildi ||= {})[`${kar.sezon?.sezon || ''}:${B.mac}:${B.tur}`] = 1;
  const anahtarlar = Object.keys(kar.basinYapildi); if (anahtarlar.length > 40) for (const k of anahtarlar.slice(0, anahtarlar.length - 40)) delete kar.basinYapildi[k];
  return { ...top, iddia };
}
export const basinYapildiMi = (kar, macId, tur) => !!kar.basinYapildi?.[`${kar.sezon?.sezon || ''}:${macId}:${tur}`];
export function etkiYazi(e) {
  const p = (v, a) => Math.abs(v) < 0.25 ? '' : `${a} ${v > 0 ? '▲' : '▼'}`;
  return [p(e.moral, CV('Takım morali')), p(e.guven, CV('Yönetim güveni')), p(e.taraftar, CV('Taraftar'))].filter(Boolean).join(' · ') || CV('Ölçülü cevaplar; dengeler değişmedi.');
}
