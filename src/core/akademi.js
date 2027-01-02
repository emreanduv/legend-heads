/* Akademi modu (Emre, 2 Ocak 2027; 1923 Yolu'nun yerine): Serbest Sezon gibi sezonlar boyu süren bir kariyer, tek farkla
   kulübün kuralı kulübün ülkesinin oyuncularıyla ve kendi altyapısıyla oynamak. Yabancı oyuncu alınmaz, kiralanmaz,
   serbest kalanı da imzalanmaz; kulüpte sözleşmesi olan yabancılar sözleşmeleri bitene kadar oynar. Altyapıdan her yaz
   bir genç fazla gelir, gençler kulübün ülkesinden çıkar ve karakterleri (profesyonellik) eğitimle güçlenir.
   Kural menajerin kulübüne bağlıdır: menajer kulüp değiştirirse kural yeni kulübünde sürer. Mod kariyerde (kar.mod === 'akademi'), o anki kulüp dünyada (D.akademi). */
import { LIG_UYRUK } from '../data/names/havuz.js';

/* D.akademi: kuralın geçtiği kulübün kimliği (menajerin kulübü), yoksa null. Dünya kaydıyla saklanır; menajer
   kulüp değiştirince akademiTasi ile yeni kulübüne geçer, işsiz kalınca kural askıya alınır (kar.mod hatırlar). */
export const akademiKulubu = (D, K) => !!D?.akademi && !!K && K.id === D.akademi;
export function akademiTasi(D, kar) { if (D && kar?.mod === 'akademi') D.akademi = kar.issiz ? null : kar.kulup; }
/* kulübün ülkesinin uyruk kodu (TR, EN, ES…); bilinmeyen ligde kural yalnız altyapıya izin verir */
export const akademiUlke = K => (LIG_UYRUK[K?.lig] || LIG_UYRUK[String(K?.lig || '').slice(0, 2)])?.yerli || null;
/* oyuncu bu kulübün kuralına uyar mı: kendi altyapısı ya da kulübün ülkesinin oyuncusu */
export function akademiUygun(o, K) {
  if (!o || !K) return false;
  if (o.altyapi && o.kulup === K.id) return true;
  const u = akademiUlke(K);
  return !!u && o.uyruk === u;
}
/* transfer engeli: null ya da gerekçe metni (TR/EN, T ile seçilir) */
export function akademiEngeli(D, o, K, T = (a) => a) {
  if (!akademiKulubu(D, K) || o.kulup === K.id || akademiUygun(o, K)) return null;   // kadrodakinin sözleşmesi uzatılabilir
  return T('Kulübümüzün kuralı: yalnız kendi ülkemizin oyuncuları ve kendi altyapımız. Bu oyuncuyu alamayız.',
    'Our club rule: only players from our own country and our own academy. We cannot sign this player.');
}
/* altyapı: akademi kulübüne her yaz bir genç fazla; gençlerin profesyonelliği eğitimle güçlenir */
export const AKADEMI_EK_GENC = 1;
export function akademiGenc(o, r) {
  if (!o?.kisilik) return;
  o.kisilik.pro = Math.min(20, Math.max(o.kisilik.pro ?? 11, 12) + Math.floor(r() * 5));
  o.akademi = true;
}
