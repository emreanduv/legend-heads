/* ⚠️ Son uyarı (4.37): hiçbir menajer önceden açık "son uyarı" almadan kovulmaz. Tek kayıt: kar.sonUyari; yoksa menajer uyarılmamıştır.
   { kulup, tur: 'sezon' | 'ara', gun, sira, bek, neden, hedef?, mac? }
   sezon: kötü biten sezonun ardından gelir, bütün yeni sezonu kapsar, sezon sonunda ya kovulma olur ya kalkar.
   ara: sezon ortasında gelir; menajerin en az SURE lig maçı vardır. Beklenti tutunca kalkar.
   Kulüp değişince, istifada ve kovulmada silinir (uyariSil). */
import { T, sira as SR } from './metin.js';
import { altMi } from './altlig.js';
export const SURE = 6, DUSEN = 3;
export const sonUyari = kar => { const w = kar?.sonUyari; return w && !kar.issiz && w.kulup === kar.kulup ? w : null; };
export const ligMac = (sz, kid) => (sz?.maclar || []).filter(m => m.s && !m.kupa && (m.ev === kid || m.dep === kid)).length;
/* ara uyarısında kalan lig maçı; sezon uyarısında süre zaten bütün sezondur */
export const kalanMac = (kar, w = sonUyari(kar)) => !w || w.tur !== 'ara' ? 0 : Math.max(0, SURE - (ligMac(kar.sezon, kar.kulup) - w.mac));
/* uyarı var ve süresi doldu: ölçüt yine tutarsa artık kovulabilir */
export const uyariGecerli = kar => { const w = sonUyari(kar); return !!w && kalanMac(kar, w) === 0; };
/* koltuk için en az sıra, bugünkü beklentiyle: yönetimle hedef değişirse bu da değişir. Sezon sonu ölçütü beklentinin 5 sıra gerisidir */
export function enAzSira(kar, w = sonUyari(kar)) {
  if (!w) return null; if (w.tur === 'ara') return w.hedef;
  const sz = kar.sezon, b = sz.beklenti?.[kar.kulup] || 1, n = sz.kulupler?.length || 18; return Math.max(b, Math.min(altMi(sz.lig) ? n : n - DUSEN, b + 4));   // beklenti düşme hattındaysa beklentinin kendisi yeter
}
export function uyariOkundu(kar) { for (const p of kar?.posta || []) if (p.eylem?.act === 'uyariOkudum') { p.cevaplandi = true; p.okundu = true; p.eylem = null; } }   // mektup yanıtlandı, düğmesi kalkar
export function uyariSil(kar) { if (!kar) return; delete kar.sonUyari; uyariOkundu(kar); }
export const uyariKoy = (kar, w) => { uyariSil(kar); kar.sonUyari = { kulup: kar.kulup, gun: kar.gun || '', ...w }; return kar.sonUyari; };
const okudum = () => ({ act: 'uyariOkudum', v: '1', etiket: T('✔ Okudum, anladım', '✔ I have read this') });
export const nedenYazi = w => w.neden === 'dusme' ? T(`Geçen sezon küme düştük: beklenti ${w.bek}. sıraydı, ${w.sira}. bitirdik.`, `We were relegated last season: the target was ${SR(w.bek)} and we finished ${SR(w.sira)}.`)
  : w.tur === 'ara' ? T(`Ligde ${w.sira}. sıradayız; beklenti ${w.bek}. sıraydı ve yönetimin güveni tükenmek üzere.`, `We are ${SR(w.sira)} in the league; the target was ${SR(w.bek)} and the board has almost run out of faith.`)
  : w.neden === 'guven' ? T(`Geçen sezon beklenti ${w.bek}. sıraydı, ${w.sira}. bitirdik ve yönetimin güveni tükendi.`, `Last season the target was ${SR(w.bek)}, we finished ${SR(w.sira)} and the board lost faith.`)
  : T(`Geçen sezon beklentinin çok gerisinde kaldık: ${w.bek}. sıra bekleniyordu, ${w.sira}. bitirdik.`, `Last season we fell well short: the target was ${SR(w.bek)} and we finished ${SR(w.sira)}.`);
/* yanıt isteyen mesaj: okunup onaylanmadan gün ilerlemez (tam otomatik ve otomatik devam dahil) */
export function uyariMektubu(kar) {
  const w = sonUyari(kar), sz = kar.sezon, en = enAzSira(kar, w), b = sz.beklenti?.[kar.kulup] || 1;
  return { gun: kar.gun, kat: 'yonetim', onem: 2, zorunlu: true, anahtar: `sonuyari-${w.tur}-${sz.yil}-${kar.kulup}-${w.gun}`, baslik: T('⚠️ Yönetimden son uyarı', '⚠️ Final warning from the board'), eylem: okudum(),
    metin: w.tur === 'ara' ? T(`Sayın ${kar.menajer},\n\n${nedenYazi(w)} Bu son uyarı.\n\n• Koltuğun için en az: ${en}. sıra\n• Süren: en az ${SURE} lig maçı\n\nBu süre içinde seninle yollarımızı ayırmayacağız. Süre dolduğunda tablo düzelmemişse ayırabiliriz; sıralama düzelirse uyarı kalkar.`,
        `Dear ${kar.menajer},\n\n${nedenYazi(w)} This is a final warning.\n\n• Minimum to keep your job: ${SR(en)}\n• Time you have: at least ${SURE} league matches\n\nWe will not part ways with you during that time. If our position has not improved by then, we may; if it does improve, the warning is lifted.`)
      : T(`Sayın ${kar.menajer},\n\n${nedenYazi(w)}${w.kredi ? ' Son yıllarda kazandıkların sana bir sezon daha kazandırdı.' : ''} Bu son uyarı.\n\n• Yeni sezonun beklentisi: ${b}. sıra\n• Koltuğun için en az: ${en}. sıra\n\nBunun altında kalırsak, sezon bitmeden de yollarımızı ayırabiliriz. Yönetimle hedefi değiştirirsen bu sıralar da değişir; güncel hâli Genel bakış'ta yazar. Sezon sonunda beklenti tutarsa uyarı kalkar.`,
        `Dear ${kar.menajer},\n\n${nedenYazi(w)}${w.kredi ? ' What you have won in recent years has earned you one more season.' : ''} This is a final warning.\n\n• Target for the new season: ${SR(b)}\n• Minimum to keep your job: ${SR(en)}\n\nIf we fall below that, we may part ways, even before the season ends. If you renegotiate the target with the board, these positions change too; the Overview always shows the current ones. Meet the minimum at the end of the season and the warning is lifted.`) };
}
export const kalktiMektubu = kar => ({ gun: kar.gun, kat: 'yonetim', onem: 1, baslik: T('✅ Son uyarı kalktı', '✅ The final warning has been lifted'),
  metin: T(`Sayın ${kar.menajer},\n\nTablo yönetimin istediği yere geldi. Son uyarı kalktı; görevine devam ediyorsun.`, `Dear ${kar.menajer},\n\nResults are back where the board wanted them. The final warning has been lifted and you carry on in the job.`) });
/* kulüp ekranlarındaki satır */
export function uyariSatiri(kar) {
  const w = sonUyari(kar); if (!w) return ''; const k = kalanMac(kar, w);
  const neden = w.tur === 'ara' ? T(`Uyarı geldiğinde ${w.sira}. sıradaydık; beklenti ${w.bek}. sıraydı.`, `We were ${SR(w.sira)} when the warning came; the target was ${SR(w.bek)}.`) : nedenYazi(w);   // mektup o günü, bu satır sonrasını anlatır
  return `${neden} ${T(`Koltuğun için en az ${enAzSira(kar, w)}. sıra gerekiyor.`, `You need at least ${SR(enAzSira(kar, w))} to keep your job.`)}${w.tur === 'ara' ? ' ' + (k ? T(`Kalan süre: ${k} lig maçı.`, `Time left: ${k} league ${k === 1 ? 'match' : 'matches'}.`) : T('Süre doldu.', 'Your time is up.')) : ''}`;
}
