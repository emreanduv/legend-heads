/* 🎚️ Yeni kariyerde zorluk seçimi: Gerçekçi önden seçilidir (kulüp ve milli takım kariyeri aynı kutuyu kullanır) */
import { T } from '../core/metin.js';
import { ZORLUK, zorlukAd, zorlukAciklama } from '../core/zorluk.js';
export const zorlukSecimi = UI => { const sec = UI.yeniZorluk || 'gercekci'; return `<div data-ceviri="yok" role="group" aria-label="${T('Zorluk', 'Difficulty')}"><div class="alan"><span>🎚️ ${T('Zorluk', 'Difficulty')}</span></div><div class="zr-l">${Object.keys(ZORLUK).map(v => `<button type="button" class="zr ${sec === v ? 'on' : ''}" aria-pressed="${sec === v}" data-act="yeniZorluk" data-v="${v}"><b>${ZORLUK[v][0]} ${zorlukAd(v)}</b><small>${zorlukAciklama(v)}</small></button>`).join('')}</div></div>`; };
