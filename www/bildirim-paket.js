// Legend Heads: efsaneler liginden haberler (G109; çekirdek bildirim-ortak.js)
BildirimOrtak.kur({
  urun: 'legendheads',
  dil: () => (window.DIL && DIL.kod) || 'tr',
  mesajlar: {
    tr: [
      ['Keloğlan ısınıyor', 'Saha çizgileri çekildi, top şişirildi. Rakip efsane soyunma odasında bekliyor.'],
      ['Tepegöz meydan okudu', '“Tek gözle de gol atarım” diyor. Keloğlan bu lafın altında kalmaz.'],
      ['Tribünler doldu', 'Köy meydanında herkes maçı bekliyor. Düdük birazdan çalacak.'],
      ['Karakoncolos geldi', 'Kış gecesinde sahaya bir gölge düştü. Sert bir maç olacak.'],
      ['Yeni rakip belli oldu', 'Efsaneler ligine yeni bir isim katıldı. Kafa vuruşların hazır mı?'],
      ['Antrenman vakti', 'Keloğlan kafa vuruşuna çalışıyor. Bir sonraki maç için form tutuyor.'],
      ['Rövanş isteniyor', 'Geçen maçın rakibi rövanş istedi. Sahada görüşmek üzere.']
    ],
    en: [
      ['Keloğlan is warming up', 'The lines are drawn and the ball is pumped. The rival legend waits in the dressing room.'],
      ['Tepegöz has a challenge', '“I can score with one eye,” he says. Keloğlan will not let that go.'],
      ['The stands are full', 'The whole village square is waiting for kick-off. The whistle is about to blow.'],
      ['Karakoncolos has arrived', 'A shadow fell over the pitch on this winter night. It will be a tough match.'],
      ['A new rival is set', 'A new name joined the league of legends. Are your headers ready?'],
      ['Training time', 'Keloğlan is practising headers, keeping in shape for the next match.'],
      ['A rematch is called', 'Your last opponent wants a rematch. See you on the pitch.']
    ]
  },
  ayarSatiri: '#aKum',
  kayitAnahtari: /^legendheads/,
  renk: { zemin: '#14202a', yazi: '#f4f1e6', vurgu: '#ffc93c' }
});
if (window.Vitrin) /* Vitrin (P06): Diğer oyunlarımız */ Vitrin.kur({ urun: 'legendheads', dil: () => (window.DIL && DIL.kod) || 'tr', menuDugmesi: '#shareBtn', ayarSatiri: '#aKum', renk: { zemin: '#14202a', yazi: '#f4f1e6', vurgu: '#ffc93c' } });
if (window.TamSurum && !/[?&]km=1/.test(location.search)) /* Tam Sürüm (G70) */ TamSurum.kur({ urun: 'com.anduv.legendheads.tamsurum', anahtar: 'legendheads-tam', dil: () => (window.DIL && DIL.kod) || 'tr', menuDugmesi: '#shareBtn', ayarSatiri: '#aKum', goc: () => { try { const s = JSON.parse(localStorage.getItem('legendheads-v1') || '{}'); return Array.isArray(s.stars) && s.stars.some((v, i) => i >= 4 && v > 0); } catch (e) { return false; } }, renk: { zemin: '#14202a', yazi: '#f4f1e6', vurgu: '#ffc93c' } });
