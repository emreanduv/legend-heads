/* Menajer Rehberi (test kullanıcılarının önerisi, Malazgirt Akıncıları 1.6 ile aynı paket):
   - bir ekran ilk kez açıldığında üstte kısa bir ipucu kartı ("Anladım" ya da "Rehberi kapat"),
   - her an açılabilen "Nasıl Oynanır" ekranı: bütün ipuçları, görülmemişler altın çerçeveli, "Rehberi baştan göster",
   - uygulama içinden puan ver (mobil), oyunu ve başarıyı paylaş, "Bize yaz" (hazır e-posta), "Verilerimi sil".
   Hiçbir veri toplanmaz: puan ve paylaşım telefonun/mağazanın kendi ekranlarıyla yapılır. */
import { DILK } from '../core/metin.js';
import { depoTemizle } from '../core/depo.js';

const ANAHTAR = 'cbm.rehber', PUAN = 'cbm.puan';
const oku = (k, v) => { try { return JSON.parse(localStorage.getItem(k)) ?? v; } catch { return v; } };
const yaz = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* depolama yok */ } };
const L = (tr, en) => DILK.en ? en : tr;
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

export const SURUM = '4.38.0';
export const platform = () => { try { const p = window.Capacitor?.getPlatform?.(); if (p && p !== 'web') return p; } catch { /* */ } return /Electron/i.test(navigator.userAgent) ? 'steam' : 'web'; };
export const mobil = () => ['ios', 'android'].includes(platform());
export const MAGAZA = () => platform() === 'ios' ? 'https://apps.apple.com/app/id6757344306' : 'https://play.google.com/store/apps/details?id=com.championchess.app2';

/* ekran → [başlık, ipucu] (TR, EN) */
const IPUCU = {
  genel: [['🏠 Genel bakış', 'Kulübünün özeti burada. Devam bir sonraki olaya kadar, ⏩ Maça kadar maç gününe kadar götürür. Maç günü gelince Maça çık · izle ile sahaya çıkarsın. Kendi sahanda tribün takımını iter: dolu ve büyük stat, iyi iç saha formu daha çok. Hepsini yardımcıya bırakırsan Devam seni doğrudan sıradaki resmî maça götürür. ⏱ Otomatik devam yalnız burada ve oyunun kendi açtığı ekranlarda sayar; kendi açtığın ekranda acele ettirmez. 🔎 ile her ekrandan arama yapılır; yazılarda geçen oyuncu ve kulüp adlarına dokunabilirsin.'],
    ['🏠 Overview', 'Your club at a glance. Continue moves to the next event, ⏩ To match day jumps to match day. On match day use Kick off · watch to go to the pitch. At home the crowd lifts your team: more so in a big, full stadium and on a good home run. Leave it all to your assistant and Continue takes you straight to the next competitive match. ⏱ Auto-continue only counts here and on screens the game opens itself; it never rushes you on a screen you opened. Use 🔎 to search from any screen; player and club names in the text can be tapped.']],
  kadro: [['👕 Kadro', 'Oyuncuya dokununca kartı açılır: özellikler, form, kondisyon, sözleşme. Kadro dışı ve sakat oyuncular rozetle görünür.'],
    ['👕 Squad', 'Tap a player to open his card: attributes, form, fitness and contract. Players out of the squad or injured carry a badge.']],
  taktik: [['📋 Taktik', 'Üçlü, dörtlü ve beşli savunmanın 34 dizilişi burada. Sahada bir oyuncuya, sonra gideceği yere dokun. Asistan kursun dersen kadroyu form, kondisyon ve morale göre kurar. Takım talimatlarında tempo, genişlik, savunma hattı ve pas tarzını seçersin; Otomatik\'te yardımcın rakibe göre karar verir. Taktik alışkanlığı takımın bu düzeni ne kadar bildiğini gösterir; aynı taktikte kaldıkça oturur. Oturmuş dizilişte ısrar ettikçe ekolün büyür ve rakip hocaların sana özel önlemi işlemez olur. Yüksek pres hattı öne taşır ama arkada boşluk bırakır ve yorar. Maç planında önde ya da gerideyken ne yapılacağını önceden söyler, ikinci bir taktik saklarsın. Değişiklik kuralları yorgun orta sahayı, notu düşük forveti ve sarı kartlı savunmacıyı dakikası gelince çıkarır; istersen önce sana sorar. Oyuncunun sayfasında rol seç: Box-to-box orta saha iki ceza sahası arasında koşar, İleri uç önde bekler.'],
    ['📋 Tactics', 'All 34 back-three, back-four and back-five formations are here. Tap a player on the pitch, then where he should go. Let your assistant pick and he builds the side on form, fitness and morale. In team instructions you choose tempo, width, defensive line and passing; on Automatic your assistant decides to suit the opponent. Tactical familiarity shows how well the team knows your system; it settles as you stick with it. Keep faith with a settled formation and your identity grows, until rival managers’ plans for you stop working. A high press pushes the line up but leaves space behind and tires the team. In the match plan you decide in advance what to do when you lead or trail, and keep a second tactic ready. Substitution rules take off a tired midfielder, a poorly rated forward or a booked defender when their minute comes; they can ask you first. Pick a role on the player page: a Box-to-box midfielder runs from box to box, an Advanced forward stays high.']],
  antrenman: [['🏋️ Antrenman', 'Antrenman odağını seç: dengeli, hücum, savunma, duran top, kondisyon ya da dinlenme. Her biri farklı özellikleri geliştirir; kondisyon ve dinlenme toparlanmayı hızlandırır, sakatlık riskini düşürür. Kişisel programlarda her oyuncunun hangi özelliği çalışacağını, ne kadar yükleneceğini ya da yeni bir mevki öğrenmesini seçebilirsin; istersen yardımcın ayarlar. Oyuncu sayfasında yeni bir alışkanlık öğretebilir ya da birini bıraktırabilirsin.'],
    ['🏋️ Training', 'Choose the training focus: balanced, attack, defence, set pieces, fitness or rest. Each improves different attributes; fitness and rest speed recovery and lower injury risk. Individual programmes let you choose what each player works on, how hard he works, or a new position for him to learn; your assistant can set them for you. On the player page you can teach a new habit or have one dropped.']],
  transferler: [['🔁 Transferler', 'Oyuncu bul ile mevkiye, yaşa, değere ve en çok üç özelliğe göre süz. ☆ ile takibe al: kulübü, sözleşmesi ya da değeri değişince haber gelir. ⚖️ ile iki oyuncuyu yan yana koy. Teklifi oyuncunun sayfasından yap ya da sportif direktöre bırak. Kiralarken satın alma opsiyonu da yazdırabilirsin: bedel baştan belli olur, sezonun son üç maçında kararın sorulur.'],
    ['🔁 Transfers', 'Use Find players to filter by position, age, value and up to three attributes. Press ☆ to shortlist a player and hear when his club, contract or value changes. Use ⚖️ to compare two players. Make offers on the player page, or leave it to your director of football. A loan can include an option to buy: the fee is fixed up front and you are asked to decide during the last three matches of the season.']],
  sd: [['🧑‍💼 Sportif direktör', 'Kulübün transfer politikası ve öncelikleri burada. Bütçeyi ve hangi mevkilere bakılacağını söyle, o pazarlığı yürütsün.'],
    ['🧑‍💼 Director of football', 'Your club\'s transfer policy and priorities live here. Tell him the budget and the positions to look at, and he handles the talks.']],
  posta: [['📨 Gelen kutusu', 'Yönetim, sportif direktör, sağlık ekibi ve oyuncular sana buradan yazar. Kırmızı noktalı iletiler cevap bekler; cevap vermeden bazı günler ilerlemez.'],
    ['📨 Inbox', 'The board, your director of football, the medical team and players write to you here. Messages with a red dot need an answer; some days won\'t move on until you reply.']],
  fikstur: [['📅 Fikstür', 'Lig, kupa ve Avrupa maçların gerçek takvimle burada. Milli aralar ve yaz turnuvaları da işlenir. Yazın hazırlık maçlarını buradan ayarlar, rakibi ve sahayı seçersin; oynayanlar sezona hızlı girer.'],
    ['📅 Fixtures', 'League, cup and European games on the real calendar. International breaks and summer tournaments are marked too. In the summer you arrange friendlies here and pick the opponent and venue; players who feature start the season faster.']],
  lig: [['🏆 Puan durumu', 'Sıralama, averaj ve form. Beklenti çizgisi, yönetimin senden ne beklediğini gösterir. Her ülkenin 2. ligi de var: son 3 düşer, 2. ligin ilk 3\'ü çıkar. Yeni kariyerde "⬇️ 2. lig" seçip küçük bir kulüple başlayabilirsin.'],
    ['🏆 Table', 'Standings, goal difference and form. The expectation line shows what the board expects from you. Every country also has a second division: the bottom 3 go down and its top 3 come up. In a new career pick "⬇️" to start with a small club.']],
  maconu: [['⚽ Maç önü', 'Son kontrol: ilk 11, yedekler ve görevler (kaptan, penaltı, korner, serbest vuruş). Rakip raporu zayıf yanı, tehlikeli oyuncuları ve önerilen karşılığı gösterir; istersen tek dokunuşla yalnız bu maç için uygularsın. Maçta da teknik alandan zihniyet, diziliş ve oyuncu değişikliği yapabilirsin.'],
    ['⚽ Pre-match', 'Final check: starting XI, bench and set-piece takers. The opponent report shows their weak side, their danger men and a suggested response you can apply for this match with one tap. During the match you can change mentality, formation and make substitutions from the touchline.']],
  isler: [['💼 İş merkezi', 'Boş kulüplere başvur, teklifleri gör. Teklif gelirse gelen kutundan ya da buradan imzala.'],
    ['💼 Job centre', 'Apply for vacant jobs and see offers. If one comes, sign it from your inbox or from here.']],
  gercek: [['🌍 Gerçek Dünya', 'Gerçek maç sonuçları ve puan durumları, oyundaki türetilmiş kulüp adlarıyla. Challenge Modu bu verilerden beslenir.'],
    ['🌍 Real World', 'Real results and tables with the game\'s derived club names. Challenge Mode is built on this data.']],
  kayitlar: [['📂 Kayıtlar', 'Kaydet, farklı kaydet, yükle. 10 kayıt yuvan var; farklı kaydederken yuvayı sen seçersin. Otomatik kayıt sırayla 3 dosyayı döndürür. Kaydı .cbm dosyası olarak dışa aktarıp başka cihaza taşıyabilirsin.'],
    ['📂 Saves', 'Save, save as, load. You have 10 save slots; with Save as you pick the slot. Autosave rotates three files. Export a save as a .cbm file to move it to another device.']],
  editor: [['🛠️ Editör', 'Oyuncu ve kulüp adlarını değiştir, ad paketi yükle. Değişiklikler yalnız bu cihazdaki dünyada geçerlidir.'],
    ['🛠️ Editor', 'Rename players and clubs or load a name pack. Changes apply only to the world on this device.']],
  yedek: [['🌱 Yedek takım', 'A takımda süre bulamayanlar burada oynar. Yedek takım pazartesileri lig kulüplerinin yedekleriyle maç yapar; oynayan genç gelişmeyi sürdürür. Kadroyu yardımcın seçer, istersen sen belirlersin. A takıma hazır olan genç gelen kutuna yazılır.'],
    ['🌱 Reserves', 'Players short of first-team football play here. The reserves meet other league clubs\' second strings on Mondays, and youngsters who play keep developing. Your assistant picks the squad, or you can choose it yourself. You get a message when a youngster is ready for the first team.']],
  dinamik: [['🤝 Soyunma odası', 'Takım liderlerin, etkili oyuncuların ve sosyal gruplar burada. Liderlerin morali bütün takıma yayılır; birini satarsan soyunma odası sarsılır. İki haftada bir takım toplantısı yapabilirsin: oyuncular son maçlara ve kişiliklerine göre tepki verir. Takım uyumu sahaya küçük bir artı olarak yansır. Ağabeylikte tecrübeli bir oyuncu gence yol gösterir; Otomatik\'te çiftleri yardımcın kurar.'],
    ['🤝 Dressing room', 'Your team leaders, influential players and social groups live here. Leaders\' morale spreads through the squad; sell one and the dressing room is shaken. You can hold a team meeting every two weeks: players react according to recent results and their personalities. Team cohesion gives a small boost on the pitch. In mentoring a senior player guides a youngster; on Automatic your assistant makes the pairs.']],
  millitakim: [['🌍 Milli takım', 'Federasyonların teklifleri itibarına göre gelir; kulüp görevinle birlikte bir milli takımı yönetebilirsin. Kadroyu (26) o ülkenin bütün oyuncularından sen seç ya da yardımcına bırak. Milli aralarda eleme ve hazırlık maçları, yazın turnuvalar gerçek tarihlerinde oynanır; maç günü Devam seni buraya getirir. Federasyonun güveni düşerse görevden alınırsın.'],
    ['🌍 National team', 'Federations make offers based on your reputation; you can run a national team alongside your club job. Pick the 26-man squad from all of that country\'s players or leave it to your assistant. Qualifiers and friendlies are played in international breaks and tournaments in the summer, on their real dates; on match day Continue brings you here. If the federation loses faith in you, you are sacked.']],
  arsiv: [['📚 Arşiv', 'Geçmiş sezonların tam puan tabloları, gol ve asist kralları; sezon sezon bütün transferler (en pahalılar, kulüp kulüp alım–satım–net harcama) ve kulübünün sezonlarını yan yana gösteren karşılaştırma burada. Arşiv oynadıkça dolar.'],
    ['📚 Archive', 'Full league tables, top scorers and assisters of past seasons; every transfer season by season (record fees, spending by club) and a side-by-side comparison of your club\'s seasons. The archive fills up as you play.']],
  camia: [['🏛️ Camia', 'Kulüp yalnız sen değilsin. Başkanın bir adı ve tarzı var; ayda bir onunla görüşüp bütçe, yıldız transfer ya da zaman isteyebilirsin, karşılığında söz ister. Yönetim kurulu toplantısına stadyum, mağaza, kredi ya da tesis önerisi götür; beş üye tek tek oy verir. Tribünler pankartla konuşur, üç yılda bir kongre başkanı seçer. "Kim ne yapar" sekmesi kimin neye karar verdiğini gösterir.'],
    ['🏛️ The club', 'The club is more than you. The chairman has a name and a style; meet him monthly to ask for budget, a marquee signing or time, and he will want a promise in return. Take stadium, store, loan or facility proposals to the board meeting; five members vote one by one. The stands speak with banners, and every three years the members elect the chairman. The "Who does what" tab shows who decides what.']],
  duzen: [['⚖️ Federasyon ve medya', 'Futbolun yasaması, yürütmesi, yargısı ve basını. Her 1 Nisan\'da federasyon genel kurulunun gündemi açıklanır: kulübün oyunu sen belirlersin, karar yazın kuralları (yabancı sınırı, yayın geliri, cezalar) değiştirir. Büyük maçların hakemi bir gün önce açıklanır; kıl payı kaybedilen maçta VAR tartışması çıkarsa tavrını seçersin. Disiplin kurulunun cezasına 7 gün içinde tahkimde itiraz edebilirsin. Medya baskısı yükselirse başkanın sabrı azalır.'],
    ['⚖️ FA and media', 'Football\'s parliament, government, courts and press. Every 1 April the FA assembly publishes its agenda: you decide the club\'s vote, and the result changes the rules in summer (foreign limit, TV money, fines). Big-game referees are named the day before; after a narrow defeat a VAR row may erupt and you choose your reaction. Appeal disciplinary sanctions within 7 days. High media pressure wears down the chairman\'s patience.']],
  turkFutbolu: [['🇹🇷 Türk futbolu', 'Avrupa\'daki ülke puanımız, milli takımımız ve yurt dışında oynayan Türk oyuncular burada. Kulüplerimizin Avrupa kupalarında aldığı her puan ülke puanına yazılır. Bir oyuncuya dokunup sayfasını açabilir, oradan teklif yapabilirsin.'],
    ['🇹🇷 Turkish football', 'Our European country points, the national team and Turkish players abroad, all in one place. Every point our clubs win in Europe counts towards the country points. Tap a player to open his page and make an offer from there.']],
  teknikEkip: [['👥 Teknik ekip', 'Kulübün asgari ekibini (scoutlar, kondisyoner, fizyoterapist, antrenör) başkan, yönetim ve SD kurar; scoutları pazarlara SD dağıtır. İnce işçilik sende: bir scoutun pazarını değiştir (ör. ikinci ligin gençleri), gerek görürsen ek eleman iste. Özelliğe göre arama ile (ör. Kondisyon en az 15) istediğin kişiyi göreve getirebilirsin. Yönetim bütçeye bakıp onaylar. Her scout her pazartesi kendi pazarından rapor yazar.'],
    ['👥 Backroom staff', 'The chairman, board and DoF set up the minimum staff (scouts, fitness coach, physio, coach) and the DoF assigns scouts to markets. The fine-tuning is yours: change a scout\'s market (e.g. second-division youngsters) or request extra staff. With the attribute search (e.g. Fitness at least 15) you can put the person you want in charge. The board approves if the budget allows. Every scout reports from his market each Monday.']],
  ara: [['🔎 Ara', 'Üstteki 🔎 düğmesi her ekrandan açılır. Yazdıkça oyuncu, kulüp, lig ve milli takım bulur; Türkçe harfler fark etmez. Ayrıntılı aramada mevki, yaş, uyruk, lig, değer, sözleşmesi biten ya da serbest oyuncu seçip sıralayabilirsin. "Milli takımlar"da her ülkenin çağırdığı kadrolar, tarihleri, oyuncuların milli maç ve golleri var.'],
    ['🔎 Search', 'The 🔎 button at the top opens from every screen. As you type it finds players, clubs, leagues and national teams. Advanced search filters by position, age, nationality, league, value, expiring contracts or free agents. "National teams" shows every nation\'s squads, dates, caps and goals.']],
  kadroBildir: [['📋 Kadro bildirimi', 'Federasyona ve Kıta Federasyonu\'na bildirilen kadro burada. Listeleri sportif direktör kurar: güç, gelişme payı, form ve ilk 11\'deki yere göre. Ligde yabancı sınırı aşılırsa fazlayı satar ya da kiralar; kontenjan boşalırsa ihtiyaç olan mevkide doldurur. Avrupa\'da A listesi en çok 25 (8\'i yerel yetişmiş), B listesi 21 yaş altı kulüpte yetişmişler; listede olmayan Avrupa kupası maçında oynayamaz.'],
    ['📋 Squad registration', 'The squads registered with the FA and the Continental Federation. The director of football builds the lists on ability, development, form and place in the XI. If the domestic foreign limit is exceeded he sells or loans out the surplus; if quota places free up he fills them at needed positions. In Europe List A is max 25 (8 locally trained), List B is under-21 club-trained players; unregistered players cannot play in European cup matches.']],
  scout: [['🔭 Scout merkezi', 'Bütün scout raporları burada birikir ve silinmez. Raporlar sekmesinde sezona, öneriye, mevkiye ve kaynağa göre süz; oyuncunun bugün nerede ve ne değerde olduğunu gör. Sezonlar sekmesi her sezonun ve toplamın dökümünü verir. Görevler sekmesinden scoutları bir ülkeye, lige, mevkiye, gençlere ya da sözleşmesi bitenlere gönder: her pazartesi rapor gelir. Transfer teklifinde bonservisi peşin ya da 2–4 taksitle ödeyebilirsin.'],
    ['🔭 Scouting centre', 'Every scout report is kept here for good. Filter the Reports tab by season, recommendation, position and source, and see where each player is now and what he is worth. The Seasons tab sums up every season and the overall total. From Assignments send scouts to a country, league, position, young talents or expiring contracts: reports arrive every Monday. In a transfer bid you can pay the fee up front or in 2–4 instalments.']],
  analist: [['🔎 Veri analisti', 'Bu sezonun verisiyle oyuncu ara: mevki, yaş ve bütçe filtresi, gol/maç ve asist/maça göre sıralama. Bilgi yüzdesi düşük oyuncuya scout gönder; rapor gelince özellikleri, artı ve eksileri ve "İmza at / İzlemeye devam / Unut" önerisi kartında görünür.'],
    ['🔎 Data analyst', 'Search players with this season\'s data: filter by position, age and budget, sort by goals or assists per game. Send a scout to players you know little about; his report shows their attributes, strengths and weaknesses and a "Sign him / Keep watching / Forget him" recommendation on the profile.']],
  istatistik: [['📊 İstatistikler', 'Lig sekmesinde gol, asist, maç ve kart listeleri, en golcü takım, en iyi savunma, iç saha ve deplasman tabloları, 🔬 gol beklentisi (xG) tablosu ve süren seriler var. Her maç raporunda şut haritası ve analistin yorumu bulunur. Kulübüm sekmesinde oyuncularının sezonu: başlığa dokunarak sırala.'],
    ['📊 Statistics', 'The League tab lists goals, assists, appearances and cards, the top-scoring team, the best defence, home and away tables, a 🔬 expected goals (xG) table and current runs. Every match report has a shot map and the analyst\'s verdict. The My club tab shows your players\' season: tap a header to sort.']],
  tarihce: [['📜 Tarihçe', 'Şampiyonlar, kupalar ve emekli efsaneler burada. Menajerlik kariyerinde her sezonun sırası, galibiyet-beraberlik-mağlubiyeti ve galibiyet yüzdesi; 🏅 Sezon ödüllerinde ligin yılın oyuncusu, en iyi genci, yılın menajeri ve sezonun 11\'i var.'],
    ['📜 History', 'Champions, cups and retired legends live here. Your manager career shows each season\'s finish, win-draw-loss record and win rate; 🏅 Season awards lists the league\'s Player of the Season, Young Player, Manager of the Season and Team of the Season.']],
  haberler: [['📰 Haberler ve söylentiler', 'Maçlar, transferler, sakatlıklar ve 🗞️ transfer söylentileri burada. Oyuncuna bir kulüp ilgi gösterirse basın sana sorar: "Satılık değil" ya da "Teklifleri dinleriz" diyebilirsin; oyuncunun ve taraftarın tepkisi kişiliğine göre değişir.'],
    ['📰 News and rumours', 'Matches, transfers, injuries and 🗞️ transfer rumours live here. If a club shows interest in one of your players the press will ask you: say "Not for sale" or "We\'ll listen to offers"; how the player and the fans react depends on his personality.']],
  finans: [['📊 Finans ve tesisler', 'Gelir, gider ve bütçe burada. 🏟️ Tesisler bölümünden yönetimden yılda bir yatırım isteyebilirsin: antrenman tesisi oyuncuların gelişimini, altyapı tesisi her yaz gelen gençleri iyileştirir. Maaşların gelire oranını %70\'in altında tut; aşarsan yönetim uyarır.'],
    ['📊 Finances and facilities', 'Income, spending and budgets live here. In 🏟️ Facilities you can ask the board for one investment a year: the training ground improves player development, the youth academy improves each summer\'s intake. Keep wages below 70% of income; go over and the board will warn you.']],
  oyuncu: [['🧑 Oyuncu kartı', 'Kendi oyuncunla buradan görüş (öv, daha fazlasını iste, forma sözü ver) ve 🧩 rolünü seç (bindiren bek, derin oyun kurucu, gol avcısı, sahte 9…) ya da bireysel talimat ver: şut, top sürme, pas, hücum katkısı. Uzun süre mutsuz kalan ya da yeteneğine göre az oynayan oyuncu transfer talebinde bulunabilir; ikna etmeyi dene ya da talebi kabul et. Sözleşmede imza parası, serbest kalma bedeli ve maç primi verebilirsin: düşük serbest kalma bedeli oyuncuyu ikna eder ama başka kulüplerin onu bedeli ödeyip almasını kolaylaştırır.'],
    ['🧑 Player card', 'Talk to your own player here (praise, demand more, promise playing time) and pick his 🧩 role (wing-back, deep-lying playmaker, poacher, false nine…) or give individual instructions: shooting, dribbling, passing, attacking runs. A player who stays unhappy for long, or plays too little for his ability, may hand in a transfer request; try to persuade him or accept it. Contracts can include a signing-on fee, a release clause and an appearance bonus: a low release clause helps persuade a player but makes it easier for other clubs to pay it and take him.']],
  kupalar: [['🏆 Kupalar', 'Kupa kuraları, eşleşmeler ve tur atlayanlar. Eleme maçlarında eşitlikte uzatma ve penaltı oynanır.'],
    ['🏆 Cups', 'Draws, ties and who went through. Knockout ties level after 90 minutes go to extra time and penalties.']],
  akademi: [['🌱 Akademi Kariyeri', 'Serbest Sezon gibi sezonlar boyu süren bir kariyer, tek kuralla: kulübün yalnız kendi ülkenin oyuncularını ve kendi altyapısından yetişenleri alır. Yabancı oyuncu satın alınmaz, kiralanmaz, serbest olanı da imzalanmaz; kadrodaki yabancılar sözleşmeleri bitene kadar oynar, sözleşmeleri uzatılabilir. Her yaz altyapıdan bir genç fazla gelir; gençler kulübün ülkesinden çıkar ve profesyonellikleri eğitimle güçlenir. Kulüp değiştirirsen kural yeni kulübünde sürer.'],
    ['🌱 Academy Career', 'A career that runs for seasons like Free Season, with one rule: your club signs only players from its own country and players it raised in its own academy. No foreign player is bought, loaned in or signed as a free agent; foreign players already in the squad play until their contracts end and can renew. Every summer the academy sends one extra youngster; youngsters come from the club\'s country and their professionalism grows with training. If you change clubs, the rule follows you.']],
  yol: [['🛣️ 1923 Yolu', 'Kariyerden ayrı bir yol: kulübünü seç, 1923 maçta dört kıtanın kulüplerini sırayla yen. Rakipler zayıftan güçlüye tırmanır; 38. maçtan sonra Orta (bir ev, bir deplasman), 760. maçtan sonra Zor (hep deplasman). Berabere biterse uzatma ve penaltılar; yenilirsen aynı maçı yeniden oynarsın. 1923. maç final, en güçlü kulübe karşı. Maçı izleyebilir ya da simüle edebilirsin. İlk 38 maç ücretsiz.'],
    ['🛣️ 1923 Road', 'A road separate from your career: pick your club and beat the clubs of four continents one by one over 1923 matches. Opponents climb from weak to strong; after match 38 it gets Medium (home and away in turn), after match 760 Hard (always away). A draw goes to extra time and penalties; lose and you replay the same match. Match 1923 is the final, against the strongest club. Watch the match or simulate it. The first 38 matches are free.']],
};
export const ONCELIKLI = ['genel', 'maconu', 'taktik', 'posta', 'kadro', 'antrenman', 'transferler', 'sd', 'fikstur', 'lig', 'kupalar', 'oyuncu', 'finans', 'haberler', 'dinamik', 'camia', 'duzen', 'ara', 'millitakim', 'arsiv', 'analist', 'istatistik', 'tarihce', 'isler', 'gercek', 'yol', 'kayitlar', 'editor'];

export const durum = () => oku(ANAHTAR, { gor: {}, kapali: false });
function kaydet(d) { yaz(ANAHTAR, d); }
export function goruldu(ekran) { const d = durum(); d.gor[ekran] = 1; kaydet(d); }
export function kapat() { const d = durum(); d.kapali = true; kaydet(d); }
export function bastan() { kaydet({ gor: {}, kapali: false }); }

/* render'ın içerik başına koyduğu kart */
export function kart(ekran) {
  const d = durum(), x = IPUCU[ekran];
  if (!x || d.kapali || d.gor[ekran]) return '';
  const [b, m] = x[DILK.en ? 1 : 0];
  return `<div class="rh-kart" data-ceviri="yok"><div><b>${esc(b)}</b><p>${esc(m)}</p></div>
    <div class="rh-d"><button class="btn pri" data-act="rhTamam" data-v="${ekran}">${L('Anladım', 'Got it')}</button><button class="btn" data-act="rhKapat">${L('Rehberi kapat', 'Turn off tips')}</button></div></div>`;
}

/* Nasıl Oynanır ekranı */
export function ekran() {
  const d = durum();
  const temel = L(`<p><b>Champion Battle Manager</b> bir futbol menajerlik oyunu. Bir kulübün teknik direktörüsün: kadroyu kurar, taktiği verir, antrenmanı ayarlar, transferleri yönetir ve maçı teknik alandan izleyip yönetirsin.</p>
    <p><b>Başlamak için:</b> Ana menüden <b>Serbest Sezon</b> (sezonu baştan) ya da <b>Challenge Modu</b> (gerçek sezonu bugünden devral) seç, ligini ve kulübünü seç. Sonra <b>Devam</b> ile günleri ilerlet.</p>`,
    `<p><b>Champion Battle Manager</b> is a football management game. You are a club's manager: build the squad, set tactics, plan training, run transfers and manage the match from the touchline.</p>
    <p><b>To start:</b> pick <b>Free Season</b> (the season from the beginning) or <b>Challenge Mode</b> (take over the real season from today) from the main menu, then your league and club. Use <b>Continue</b> to move day by day.</p>`);
  const liste = ONCELIKLI.map(k => { const [b, m] = IPUCU[k][DILK.en ? 1 : 0]; return `<div class="rh-sat${d.gor[k] ? '' : ' yeni'}"><b>${esc(b)}</b><p>${esc(m)}</p></div>`; }).join('');
  return `<div class="ph"><h2>${L('❓ Nasıl Oynanır', '❓ How to Play')}</h2><span class="dim">${L('Altın çerçeveliler henüz görmediğin ipuçları', 'Gold-framed tips are ones you haven\'t seen yet')}</span></div>
  <div class="pnl" data-ceviri="yok"><div class="bd metin">${temel}</div></div>
  <div class="pnl" data-ceviri="yok"><div class="bd rh-liste">${liste}</div></div>
  <div class="row merkez" data-ceviri="yok"><button class="btn pri" data-act="rhBastan">${L('↺ Rehberi baştan göster', '↺ Show tips again')}</button><button class="btn" data-act="paylas">${L('📣 Arkadaşına öner', '📣 Tell a friend')}</button><button class="btn" data-act="bizeYaz">${L('✉️ Bize yaz', '✉️ Write to us')}</button></div>
  <p class="imza">${L('Bir Mr. Anduv! yapımıdır.', 'A Mr. Anduv! production.')}</p>`;
}

/* paylaş: telefonun paylaşım menüsü, yoksa tarayıcınınki, yoksa panoya kopyala */
export async function paylas(metin, tost) {
  metin ||= L('Champion Battle Manager: Avrupa ve Amerika\'dan ligler, gerçek fikstür, gün gün menajerlik. Kulübünü seç, sezonu yönet!', 'Champion Battle Manager: leagues from Europe and the Americas, the real fixture list, a day-by-day manager career. Pick your club and run the season!');
  const url = MAGAZA(), P = window.Capacitor?.Plugins?.Share;
  try {
    if (P?.share) { await P.share({ title: 'Champion Battle Manager', text: metin, url, dialogTitle: L('Arkadaşına öner', 'Tell a friend') }); return; }
    if (navigator.share) { await navigator.share({ title: 'Champion Battle Manager', text: metin, url }); return; }
  } catch (e) { if (/cancel|abort/i.test(e?.message || e?.name || '')) return; }
  try { await navigator.clipboard.writeText(metin + ' ' + url); tost?.(L('Bağlantı kopyalandı, istediğin yere yapıştır.', 'Link copied, paste it anywhere.')); } catch { tost?.(url); }
}
export function bizeYaz(ek = '') {
  const konu = `Champion Battle Manager – ${L('Görüş ve öneri', 'Feedback')} (${SURUM}, ${platform()})`;
  const govde = `${L('Merhaba, oyunla ilgili görüşüm:', 'Hi, my feedback on the game:')}\n\n\n— ${SURUM} · ${platform()}${ek ? ' · ' + ek : ''}`;
  location.href = 'mailto:emreanduvart@gmail.com?subject=' + encodeURIComponent(konu) + '&body=' + encodeURIComponent(govde);
}

/* puan: yalnız mobilde; kazanılan 3., 15. lig maçından sonra ve sezon sonunda; en çok iki kez sorulur, yenilgide/beraberlikte asla */
const PUAN_ANI = [3, 15];
export function puanSorulsunMu({ galibiyet, macSayisi, sezonSonu = false }) {
  if (galibiyet && typeof window !== 'undefined') {
    window.Titresim?.basari();                                     // G110: galibiyet titreşimi
    window.BildirimOrtak?.basari();                                // G109: galibiyetten sonra kibar bildirim izni (bildirim-ortak.js)
  }
  if (!mobil()) return false;
  const p = oku(PUAN, { n: 0, tamam: false, son: 0 });
  if (p.tamam || p.n >= 2) return false;
  if (sezonSonu) return p.son !== -1;
  return !!galibiyet && PUAN_ANI.includes(macSayisi) && p.son !== macSayisi;
}
export function puanSoruldu(macSayisi) { const p = oku(PUAN, { n: 0, tamam: false, son: 0 }); p.son = macSayisi ?? -1; yaz(PUAN, p); }
export function puanErtele() { const p = oku(PUAN, { n: 0, tamam: false, son: 0 }); p.n++; yaz(PUAN, p); }
export async function puanVer() {
  const p = oku(PUAN, { n: 0, tamam: false, son: 0 }); p.tamam = true; yaz(PUAN, p);
  const R = window.Capacitor?.Plugins?.InAppReview;
  try { if (R?.requestReview) { await R.requestReview(); return; } } catch { /* */ }
  try { window.open(MAGAZA(), '_blank'); } catch { location.href = MAGAZA(); }
}

/* verilerimi sil: kayıtlar, ayarlar, rehber; satın alma (Tam Sürüm) korunur, mağazadan geri yüklenebilir */
export async function verileriSil() {
  try { for (const k of Object.keys(localStorage)) if (/^cbm/.test(k) && k !== 'cbm.tam') localStorage.removeItem(k); } catch { /* */ }
  try { localStorage.removeItem('mranduv_ses_ayar'); localStorage.removeItem('mranduvYaziBoyutu'); window.YaziBoyutu?.uygula(); } catch { /* */ }   // G150: ses ayarları varsayılana (hepsi açık) döner
  try { sessionStorage.clear(); } catch { /* */ }
  try { window.GrafikAyar?.ayarla('oto'); } catch { /* */ }
  await depoTemizle();
}
