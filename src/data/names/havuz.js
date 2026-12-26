/* Kurmaca oyuncu adları için ad/soyad havuzları.
   Yalnız yaygın adlar ve soyadlar kullanılır; ünlü futbolculara özgü ayırt edici soyadlar havuza konmaz.
   Üretilen ad-soyad YASAKLI özetlerindeki bir gerçek kişiye denkse yeniden çekilir. */

const S = s => s.trim().split(/\s*,\s*/).filter(Boolean);

export const DIL = {
  tr: {
    ad: S(`Ahmet, Mehmet, Mustafa, Ali, Hüseyin, Hasan, İbrahim, İsmail, Osman, Yusuf, Murat, Ömer, Ramazan, Halil, Süleyman, Abdullah, Mahmut, Recep, Salih, Fatih,
      Kemal, Kadir, Emre, Burak, Serkan, Hakan, Onur, Volkan, Uğur, Tolga, Tuncay, Sinan, Erkan, Gökhan, Cem, Can, Deniz, Barış, Umut, Kaan,
      Berk, Efe, Arda, Emir, Eren, Yiğit, Batuhan, Doğukan, Furkan, Enes, Taha, Yasin, Alperen, Oğuzhan, Kerem, Mert, Ozan, Alp, Berkay, Selim,
      Tarık, Erdem, Koray, Levent, Okan, Orkun, Sefa, Taylan, Utku, Yunus, Zafer, Anıl, Bora, Cenk, Çağlar, Dorukhan, Egemen, Ferhat, Görkem, Ilgaz,
      Kubilay, Melih, Nazım, Rıdvan, Sercan, Tayfun, Ufuk, Yavuz, Zeki, Atakan, Baran, Çınar, Ege, Kutay, Metehan, Poyraz, Talha, Toprak, Yağız, Bartu`),
    soyad: S(`Yılmaz, Kaya, Demir, Şahin, Çelik, Yıldız, Yıldırım, Öztürk, Aydın, Özdemir, Arslan, Doğan, Kılıç, Aslan, Çetin, Kara, Koç, Kurt, Özkan, Şimşek,
      Polat, Özcan, Korkmaz, Çakır, Erdoğan, Yavuz, Can, Acar, Şen, Aktaş, Güler, Yalçın, Güneş, Bozkurt, Bulut, Keskin, Ünal, Turan, Gül, Özer,
      Tekin, Kaplan, Işık, Sarı, Avcı, Kahraman, Ateş, Karakaya, Uçar, Taş, Tunç, Altun, Karaca, Akın, Kocabaş, Kalkan, Ekinci, Sezer, Erol, Tuna,
      Akbulut, Başaran, Coşkun, Duman, Ergin, Gündoğdu, Kaplankaya, Karabulut, Kocaman, Kurtuluş, Oral, Önal, Pehlivan, Saygın, Soylu, Taşdemir, Uysal, Vural, Yüce, Zengin,
      Akgül, Aksoy, Altıntaş, Bayram, Bilgin, Cengiz, Çiftçi, Demirci, Dinç, Durmaz, Eren, Erkan, Gök, Gürbüz, Kara, Karataş, Kılınç, Metin, Okur, Sönmez,
      Tatlı, Toprak, Uslu, Yazıcı, Yiğit, Akyüz, Bal, Çoban, Dağ, Ekin, Fidan, Gürsoy, İnce, Kandemir, Oğuz, Sevim, Tok, Ulus, Yaman, Yurt`) },
  en: {
    ad: S(`Jack, Harry, George, Oliver, Charlie, Thomas, James, William, Joshua, Daniel, Samuel, Joseph, Lewis, Ryan, Jamie, Connor, Callum, Kieran, Liam, Nathan,
      Tom, Ben, Luke, Adam, Alex, Ethan, Jacob, Max, Mason, Dylan, Kyle, Jordan, Aaron, Matthew, Michael, Owen, Reece, Sam, Tyler, Will,
      Alfie, Archie, Freddie, Harvey, Henry, Isaac, Jake, Louis, Noah, Oscar, Rhys, Toby, Zach, Elliot, Finley, Ollie, Rory, Scott, Sean, Theo`),
    soyad: S(`Smith, Jones, Taylor, Brown, Williams, Wilson, Johnson, Davies, Robinson, Wright, Thompson, Evans, Walker, White, Roberts, Green, Hall, Wood, Jackson, Clarke,
      Turner, Hill, Cooper, Ward, Morris, Moore, Clark, Lee, King, Baker, Harrison, Morgan, Allen, James, Scott, Phillips, Watson, Davis, Parker, Price,
      Bennett, Young, Griffiths, Mitchell, Kelly, Cook, Carter, Richardson, Bailey, Collins, Bell, Shaw, Murphy, Miller, Cox, Richards, Khan, Marshall, Anderson, Simpson,
      Ellis, Adams, Wilkinson, Foster, Chapman, Mason, Gray, Hunt, Palmer, Holmes, Mills, Barnes, Knight, Lloyd, Butler, Russell, Barker, Fisher, Stevens, Jenkins,
      Dixon, Fletcher, Hart, Pearson, Gibson, Andrews, Lawrence, Hughes, Webb, Rose`) },
  es: {
    ad: S(`Alejandro, Pablo, Daniel, Javier, David, Adrián, Álvaro, Sergio, Carlos, Diego, Mario, Jorge, Manuel, Iván, Rubén, Víctor, Raúl, Hugo, Marcos, Iker,
      Alberto, Andrés, Antonio, Borja, Cristian, Eduardo, Enrique, Fernando, Gonzalo, Guillermo, Ignacio, Jaime, Jesús, Joaquín, Juan, Luis, Miguel, Nicolás, Óscar, Rafael,
      Ramón, Roberto, Rodrigo, Santiago, Unai, Mikel, Asier, Aitor, Ander, Jon, Xabier, Pedro, Martín, Lucas, Bruno, Samuel, Aleix, Pol, Marc, Arnau`),
    soyad: S(`García, Fernández, González, Rodríguez, López, Martínez, Sánchez, Pérez, Gómez, Martín, Jiménez, Ruiz, Hernández, Díaz, Moreno, Muñoz, Álvarez, Romero, Alonso, Gutiérrez,
      Navarro, Torres, Domínguez, Vázquez, Ramos, Gil, Ramírez, Serrano, Blanco, Molina, Morales, Suárez, Ortega, Delgado, Castro, Ortiz, Rubio, Marín, Sanz, Núñez,
      Iglesias, Medina, Garrido, Cortés, Castillo, Santos, Lozano, Guerrero, Cano, Prieto, Méndez, Cruz, Calvo, Gallego, Herrera, Márquez, León, Peña, Flores, Cabrera,
      Campos, Vega, Fuentes, Carrasco, Diez, Caballero, Reyes, Nieto, Aguilar, Pascual, Santana, Herrero, Montero, Lorenzo, Hidalgo, Giménez, Ibáñez, Ferrer, Durán, Santiago`) },
  it: {
    ad: S(`Francesco, Alessandro, Andrea, Lorenzo, Matteo, Gabriele, Leonardo, Riccardo, Davide, Tommaso, Giuseppe, Antonio, Federico, Marco, Luca, Giovanni, Mattia, Simone, Pietro, Filippo,
      Edoardo, Christian, Nicolò, Stefano, Daniele, Emanuele, Michele, Paolo, Roberto, Salvatore, Vincenzo, Alberto, Fabio, Giacomo, Jacopo, Manuel, Massimo, Raffaele, Samuele, Valerio,
      Diego, Elia, Enrico, Fabrizio, Gianluca, Luigi, Mario, Nicola, Sergio, Thomas, Cristian, Domenico, Gianmarco, Ivan, Mirko, Ottavio, Raul, Tiziano, Umberto, Vittorio`),
    soyad: S(`Rossi, Russo, Ferrari, Esposito, Bianchi, Romano, Colombo, Ricci, Marino, Greco, Bruno, Gallo, Conti, De Luca, Mancini, Costa, Giordano, Rizzo, Lombardi, Moretti,
      Barbieri, Fontana, Santoro, Mariani, Rinaldi, Caruso, Ferrara, Galli, Martini, Leone, Longo, Gentile, Martinelli, Vitale, Lombardo, Serra, Coppola, De Santis, D'Angelo, Marchetti,
      Parisi, Villa, Conte, Ferraro, Ferri, Fabbri, Bianco, Marini, Grasso, Valentini, Messina, Sala, De Angelis, Gatti, Pellegrini, Palumbo, Sanna, Farina, Rizzi, Monti,
      Cattaneo, Morelli, Amato, Silvestri, Mazza, Testa, Grassi, Pellegrino, Carbone, Giuliani, Benedetti, Barone, Rossetti, Caputo, Montanari, Guerra, Palmieri, Bernardi, Martino, Fiore`) },
  de: {
    ad: S(`Lukas, Leon, Finn, Jonas, Paul, Luca, Felix, Elias, Tim, Niklas, Jan, Julian, Max, Moritz, Noah, Ben, David, Tom, Philipp, Fabian,
      Florian, Tobias, Sebastian, Simon, Dominik, Marcel, Kevin, Dennis, Patrick, Daniel, Christian, Michael, Matthias, Jonathan, Benedikt, Maximilian, Nico, Lennart, Erik, Jannik,
      Marvin, Robin, Pascal, Sven, Stefan, Timo, Kai, Lars, Malte, Henrik, Johannes, Konstantin, Leonard, Luis, Mats, Ole, Till, Valentin, Vincent, Yannick`),
    soyad: S(`Müller, Schmidt, Schneider, Fischer, Weber, Meyer, Wagner, Becker, Schulz, Hoffmann, Schäfer, Koch, Bauer, Richter, Klein, Wolf, Schröder, Neumann, Schwarz, Zimmermann,
      Braun, Krüger, Hofmann, Hartmann, Lange, Schmitt, Werner, Schmitz, Krause, Meier, Lehmann, Schmid, Schulze, Maier, Köhler, Herrmann, König, Walter, Mayer, Huber,
      Kaiser, Fuchs, Peters, Lang, Scholz, Möller, Weiß, Jung, Hahn, Schubert, Vogel, Friedrich, Keller, Günther, Frank, Berger, Winkler, Roth, Beck, Lorenz,
      Baumann, Franke, Albrecht, Schuster, Simon, Ludwig, Böhm, Winter, Kraus, Martin, Schumacher, Krämer, Vogt, Stein, Jäger, Otto, Sommer, Groß, Seidel, Heinrich`) },
  fr: {
    ad: S(`Lucas, Hugo, Louis, Nathan, Gabriel, Jules, Arthur, Raphaël, Théo, Tom, Enzo, Maxime, Antoine, Alexandre, Baptiste, Clément, Thomas, Quentin, Romain, Valentin,
      Mathis, Paul, Victor, Adrien, Benjamin, Florian, Guillaume, Julien, Kevin, Nicolas, Pierre, Sébastien, Vincent, Yanis, Axel, Bastien, Corentin, Dylan, Erwan, Evan,
      Gaëtan, Jérémy, Jordan, Killian, Léo, Loïc, Malo, Matteo, Noé, Rayan, Sacha, Samuel, Simon, Thibault, Timothée, Tristan, Yohan, Aurélien, Cédric, Damien`),
    soyad: S(`Martin, Bernard, Thomas, Petit, Robert, Richard, Durand, Dubois, Moreau, Laurent, Simon, Michel, Lefebvre, Leroy, Roux, David, Bertrand, Morel, Fournier, Girard,
      Bonnet, Dupont, Lambert, Fontaine, Rousseau, Vincent, Muller, Lefèvre, Faure, André, Mercier, Blanc, Guérin, Boyer, Garnier, Chevalier, François, Legrand, Gauthier, Garcia,
      Perrin, Robin, Clément, Morin, Nicolas, Henry, Roussel, Mathieu, Gautier, Masson, Marchand, Duval, Denis, Dumont, Marie, Lemaire, Noël, Meyer, Dufour, Meunier,
      Brun, Blanchard, Giraud, Joly, Rivière, Lucas, Brunet, Gaillard, Barbier, Arnaud, Martinez, Gérard, Roche, Renard, Schmitt, Roy, Leroux, Colin, Vidal, Caron`) },
  pt: {
    ad: S(`João, Pedro, Tiago, Diogo, Rafael, Gonçalo, Rodrigo, Miguel, Bruno, Ricardo, Nuno, André, Luís, Francisco, Vítor, Hugo, Fábio, Rúben, Sérgio, Daniel,
      Lucas, Gabriel, Matheus, Gustavo, Felipe, Leonardo, Vinícius, Thiago, Caio, Renan, Igor, Wesley, Everton, Douglas, Danilo, Marcelo, Fernando, Rafinha, Willian, Paulo`),
    soyad: S(`Silva, Santos, Ferreira, Pereira, Oliveira, Costa, Rodrigues, Martins, Jesus, Sousa, Fernandes, Gonçalves, Gomes, Lopes, Marques, Alves, Almeida, Ribeiro, Pinto, Carvalho,
      Teixeira, Moreira, Correia, Mendes, Nunes, Soares, Vieira, Monteiro, Cardoso, Rocha, Neves, Coelho, Cruz, Cunha, Pires, Ramos, Reis, Simões, Antunes, Matos,
      Barbosa, Araújo, Lima, Nascimento, Moura, Freitas, Batista, Castro, Andrade, Dias`) },
  nl: {
    ad: S(`Daan, Sem, Lucas, Levi, Finn, Milan, Bram, Luuk, Thijs, Jesse, Ruben, Stijn, Lars, Tim, Niels, Joost, Koen, Bas, Wouter, Sander,
      Jeroen, Pieter, Maarten, Jasper, Rick, Tom, Mees, Teun, Jens, Gijs, Wout, Arne, Senne, Lander, Robbe, Jelle, Kobe, Seppe, Dries, Toon`),
    soyad: S(`de Jong, Jansen, de Vries, van den Berg, van Dijk, Bakker, Visser, Smit, Meijer, de Boer, Mulder, de Groot, Bos, Vos, Peters, Hendriks, van Leeuwen, Dekker, Brouwer, de Wit,
      Dijkstra, Smits, de Graaf, van der Meer, Kok, Jacobs, de Haan, Vermeulen, van den Heuvel, van der Veen, Peeters, Maes, Claes, Goossens, Wouters, Mertens, Willems, Janssens, Lemmens, Hermans`) },
  ar: {
    ad: S(`Mohamed, Ahmed, Youssef, Karim, Amine, Mehdi, Hamza, Bilal, Ayoub, Ismail, Anas, Yassine, Adam, Rayan, Nabil, Samir, Walid, Sofiane, Riyad, Ilyes,
      Zakaria, Hakim, Omar, Abdel, Faycal, Hicham, Khalid, Mounir, Nassim, Rachid`),
    soyad: S(`Benali, El Amrani, Haddad, Bennani, Chakir, Idrissi, Belkacem, Mansouri, Ziani, Hamdi, Bouzid, Saidi, Brahimi, Cherif, Amrani, Toumi, Kaddour, Boukhari, Lahlou, Rahmani,
      Tazi, Ouali, Mezian, Djellouli, Benaissa, Hadj, Bensaid, Larbi, Khelifi, Zerrouki`) },
  afr: {
    ad: S(`Moussa, Ibrahima, Mamadou, Cheikh, Abdou, Ousmane, Seydou, Lamine, Boubacar, Aliou, Souleymane, Modou, Idrissa, Pape, Babacar, Yaya, Kalidou, Serge, Wilfried, Franck, Aristide, Didier, Jean, Junior`),
    soyad: S(`Diallo, Ndiaye, Diop, Sow, Fall, Sy, Ba, Gueye, Faye, Cissé, Traoré, Koné, Coulibaly, Touré, Camara, Keita, Sangaré, Diarra, Konaté, Bamba, Kouassi, Yao, Kouamé, Konan, Mbarga, Nkoulou, Ekambi, Fofana`) },
  bafr: {
    ad: S(`Emmanuel, Samuel, Daniel, Kelechi, Chidi, Tunde, Ifeanyi, Kwame, Kofi, Yaw, Kwabena, Joseph, Victor, Paul, Christian, Eric, Michael, Benjamin, Felix, Isaac`),
    soyad: S(`Okafor, Okonkwo, Eze, Nwosu, Adeyemi, Okoro, Mensah, Owusu, Boateng, Asante, Ofori, Addo, Adebayo, Olawale, Nwachukwu, Agyeman, Appiah, Danso, Obi, Bello`) },
  slav: {
    ad: S(`Luka, Marko, Ivan, Nikola, Petar, Stefan, Filip, Matej, Josip, Ante, Mateo, Domagoj, Dejan, Milan, Nemanja, Lazar, Aleksandar, Dušan, Vuk, Bojan, Edin, Amir, Haris, Emir, Armin, Kenan`),
    soyad: S(`Horvat, Kovačević, Babić, Marić, Jurić, Knežević, Vuković, Petrović, Jovanović, Nikolić, Marković, Đorđević, Stojanović, Ilić, Pavlović, Milošević, Popović, Lukić, Kostić, Hodžić, Begić, Mehmedović, Hasanović, Delić, Kovač, Šarić`) },
  bslav: {
    ad: S(`Jakub, Kamil, Piotr, Mateusz, Krzysztof, Tomasz, Michał, Bartosz, Jan, Ondřej, Tomáš, Lukáš, Adam, Dawid, Paweł, Marek, Wojciech, Patrik, Václav, Jiří, Filip, Szymon`),
    soyad: S(`Nowak, Kowalski, Wiśniewski, Wójcik, Kamiński, Zieliński, Szymański, Woźniak, Dąbrowski, Kozłowski, Jankowski, Mazur, Krawczyk, Dvořák, Svoboda, Novotný, Černý, Procházka, Kučera, Veselý, Horák, Němec`) },
  nord: {
    ad: S(`Mikkel, Rasmus, Mads, Jonas, Emil, Oliver, Magnus, Andreas, Kasper, Christian, Erik, Lars, Anders, Johan, Viktor, Gustav, Axel, Oscar, Filip, Simon,
      Henrik, Sander, Martin, Kristian, Jesper, Nils, Tobias, Isak, Elias, Sebastian`),
    soyad: S(`Jensen, Nielsen, Hansen, Pedersen, Andersen, Christensen, Larsen, Sørensen, Rasmussen, Jørgensen, Johansson, Karlsson, Nilsson, Eriksson, Larsson, Olsson, Persson, Svensson, Gustafsson, Pettersson,
      Berg, Haugen, Johansen, Olsen, Kristiansen, Lund, Lindberg, Holm, Dahl, Strand`) },
  lat: {
    ad: S(`Juan, Santiago, Matías, Nicolás, Agustín, Facundo, Lautaro, Thiago, Franco, Joaquín, Bruno, Federico, Gonzalo, Maximiliano, Ezequiel, Leandro, Gastón, Rodrigo, Sebastián, Emiliano,
      Luis, Jhon, Andrés, Camilo, Cristian, Jhon Jairo, Wilmar, Yerson, Darwin, Brayan`),
    soyad: S(`González, Rodríguez, Fernández, López, Martínez, Pérez, Gómez, Díaz, Sosa, Romero, Benítez, Acosta, Medina, Herrera, Aguirre, Pereyra, Giménez, Molina, Silva, Castro,
      Rojas, Vargas, Cardona, Mosquera, Valencia, Zapata, Quintero, Arias, Cabrera, Ríos`) },
  jp: {
    ad: S(`Takumi, Kaito, Ryota, Shota, Yuki, Daiki, Kenta, Haruto, Sota, Riku, Yuto, Hiroki, Kazuki, Naoki, Taichi`),
    soyad: S(`Sato, Suzuki, Takahashi, Tanaka, Watanabe, Ito, Yamamoto, Nakamura, Kobayashi, Kato, Yoshida, Yamada, Sasaki, Matsumoto, Inoue`) },
  kr: {
    ad: S(`Min-jun, Ji-ho, Seung-woo, Hyun-woo, Jun-young, Dong-hyun, Sung-min, Tae-yang, Woo-jin, Jae-won, Ji-hoon, Sang-ho, Young-jae`),
    soyad: S(`Kim, Lee, Park, Choi, Jung, Kang, Cho, Yoon, Jang, Lim, Han, Oh, Seo`) },
  gur: {
    ad: S(`Giorgi, Levan, Davit, Luka, Nika, Irakli, Saba, Zurab, Otar, Lasha, Beka, Guram`),
    soyad: S(`Beridze, Kapanadze, Gelashvili, Maisuradze, Lomidze, Tsiklauri, Chikhladze, Gogia, Mchedlidze, Kiteishvili, Abuladze, Kobakhidze`) },
  aze: {
    ad: S(`Elvin, Ramil, Rauf, Emin, Tural, Orkhan, Mahir, Namik, Ruslan, Vugar, Kamran, Elnur`),
    soyad: S(`Mammadov, Aliyev, Huseynov, Hasanov, Guliyev, Ismayilov, Abbasov, Rzayev, Safarov, Nazarov, Jafarov, Karimov`) },
  alb: {
    ad: S(`Arbër, Ardit, Besart, Dren, Ermal, Kristjan, Elseid, Klaus, Amir, Endrit, Valon, Florent`),
    soyad: S(`Hoxha, Krasniqi, Gashi, Berisha, Shala, Kelmendi, Morina, Rexhepi, Bytyqi, Daku, Muçi, Kastrati`) },
  hal: {
    ad: S(`Abdullah, Fahad, Saud, Salem, Nawaf, Turki, Faisal, Sultan, Majed, Hamad, Rashid, Saleh, Mishal, Khalifa, Yasser, Hassan, Ali, Mohammed, Abdulaziz, Ziyad`),
    soyad: S(`Al-Harbi, Al-Otaibi, Al-Shehri, Al-Qahtani, Al-Ghamdi, Al-Mutairi, Al-Zahrani, Al-Malki, Al-Shammari, Al-Anazi, Al-Juhani, Al-Subaie, Al-Hajri, Al-Marri, Al-Kuwari, Al-Mansoori, Al-Ameri, Al-Hammadi`) },
  cn: {
    ad: S(`Wei, Hao, Jun, Lei, Peng, Tao, Yang, Bo, Jie, Kai, Long, Ming, Qiang, Rui, Xin, Yu, Zhen, Chao, Feng, Gang, Hui, Liang`),
    soyad: S(`Wang, Li, Zhang, Liu, Chen, Yang, Huang, Zhao, Zhou, Wu, Xu, Sun, Ma, Zhu, Hu, Guo, He, Lin, Gao, Luo`) },
  fa: {
    ad: S(`Ali, Reza, Mohammad, Hossein, Mehdi, Saeed, Amir, Hamid, Majid, Arash, Milad, Omid, Behnam, Farhad, Pouya, Kaveh`),
    soyad: S(`Ahmadi, Hosseini, Rezaei, Mohammadi, Jafari, Rahimi, Moradi, Ebrahimi, Kazemi, Sadeghi, Heidari, Ghasemi, Nazari, Rostami, Bagheri, Salehi`) },
  el: {
    ad: S(`Giorgos, Dimitris, Nikos, Kostas, Giannis, Christos, Vasilis, Panagiotis, Thanasis, Stelios, Michalis, Lefteris, Antonis, Manolis`),
    soyad: S(`Papadopoulos, Georgiou, Nikolaou, Dimitriou, Konstantinou, Ioannou, Vlachos, Papadakis, Karagiannis, Oikonomou, Makris, Pappas, Angelopoulos, Kyriakou`) },
  uz: {
    ad: S(`Jasur, Otabek, Sardor, Rustam, Bekzod, Dilshod, Sherzod, Ulugbek, Jamshid, Abbos, Azizbek, Farrukh`),
    soyad: S(`Karimov, Rakhimov, Tursunov, Yusupov, Nazarov, Aliyev, Ismoilov, Saidov, Ergashev, Khamidov, Usmonov, Abdullaev`) },
};

/* Uyruklar: kod → { ad, bayrak, dil(ler) }. Ad ve soyad havuzu dile göre seçilir. */
export const UYRUK = {
  TR: { ad: 'Türkiye', b: '🇹🇷', dil: ['tr'] }, EN: { ad: 'İngiltere', b: '🏴', dil: ['en'] }, ES: { ad: 'İspanya', b: '🇪🇸', dil: ['es'] },
  IT: { ad: 'İtalya', b: '🇮🇹', dil: ['it'] }, DE: { ad: 'Almanya', b: '🇩🇪', dil: ['de'] }, FR: { ad: 'Fransa', b: '🇫🇷', dil: ['fr'] },
  PT: { ad: 'Portekiz', b: '🇵🇹', dil: ['pt'] }, BR: { ad: 'Brezilya', b: '🇧🇷', dil: ['pt'] }, NL: { ad: 'Hollanda', b: '🇳🇱', dil: ['nl'] },
  BE: { ad: 'Belçika', b: '🇧🇪', dil: ['nl', 'fr'] }, AT: { ad: 'Avusturya', b: '🇦🇹', dil: ['de'] }, CH: { ad: 'İsviçre', b: '🇨🇭', dil: ['de', 'fr'] },
  AR: { ad: 'Arjantin', b: '🇦🇷', dil: ['lat'] }, UY: { ad: 'Uruguay', b: '🇺🇾', dil: ['lat'] }, CO: { ad: 'Kolombiya', b: '🇨🇴', dil: ['lat'] },
  SN: { ad: 'Senegal', b: '🇸🇳', dil: ['afr'] }, CI: { ad: 'Fildişi Sahili', b: '🇨🇮', dil: ['afr'] }, NG: { ad: 'Nijerya', b: '🇳🇬', dil: ['bafr'] },
  GH: { ad: 'Gana', b: '🇬🇭', dil: ['bafr'] }, CM: { ad: 'Kamerun', b: '🇨🇲', dil: ['afr'] }, ML: { ad: 'Mali', b: '🇲🇱', dil: ['afr'] },
  MA: { ad: 'Fas', b: '🇲🇦', dil: ['ar'] }, DZ: { ad: 'Cezayir', b: '🇩🇿', dil: ['ar'] }, TN: { ad: 'Tunus', b: '🇹🇳', dil: ['ar'] },
  HR: { ad: 'Hırvatistan', b: '🇭🇷', dil: ['slav'] }, RS: { ad: 'Sırbistan', b: '🇷🇸', dil: ['slav'] }, BA: { ad: 'Bosna-Hersek', b: '🇧🇦', dil: ['slav'] },
  PL: { ad: 'Polonya', b: '🇵🇱', dil: ['bslav'] }, CZ: { ad: 'Çekya', b: '🇨🇿', dil: ['bslav'] }, DK: { ad: 'Danimarka', b: '🇩🇰', dil: ['nord'] },
  SE: { ad: 'İsveç', b: '🇸🇪', dil: ['nord'] }, NO: { ad: 'Norveç', b: '🇳🇴', dil: ['nord'] }, JP: { ad: 'Japonya', b: '🇯🇵', dil: ['jp'] },
  KR: { ad: 'Güney Kore', b: '🇰🇷', dil: ['kr'] }, GE: { ad: 'Gürcistan', b: '🇬🇪', dil: ['gur'] }, AZ: { ad: 'Azerbaycan', b: '🇦🇿', dil: ['aze'] },
  AL: { ad: 'Arnavutluk', b: '🇦🇱', dil: ['alb'] }, US: { ad: 'ABD', b: '🇺🇸', dil: ['en'] },
  SC: { ad: 'İskoçya', b: '🏴', dil: ['en'] }, GR: { ad: 'Yunanistan', b: '🇬🇷', dil: ['el'] },
  SA: { ad: 'Suudi Arabistan', b: '🇸🇦', dil: ['hal'] }, QA: { ad: 'Katar', b: '🇶🇦', dil: ['hal'] }, AE: { ad: 'BAE', b: '🇦🇪', dil: ['hal'] }, IQ: { ad: 'Irak', b: '🇮🇶', dil: ['hal', 'ar'] },
  EG: { ad: 'Mısır', b: '🇪🇬', dil: ['ar'] }, ZA: { ad: 'Güney Afrika', b: '🇿🇦', dil: ['bafr', 'en'] }, CN: { ad: 'Çin', b: '🇨🇳', dil: ['cn'] }, IR: { ad: 'İran', b: '🇮🇷', dil: ['fa'] }, UZ: { ad: 'Özbekistan', b: '🇺🇿', dil: ['uz'] }, AU: { ad: 'Avustralya', b: '🇦🇺', dil: ['en'] },
  MX: { ad: 'Meksika', b: '🇲🇽', dil: ['lat'] }, CL: { ad: 'Şili', b: '🇨🇱', dil: ['lat'] }, EC: { ad: 'Ekvador', b: '🇪🇨', dil: ['lat'] },
  PY: { ad: 'Paraguay', b: '🇵🇾', dil: ['lat'] }, VE: { ad: 'Venezuela', b: '🇻🇪', dil: ['lat'] }, PE: { ad: 'Peru', b: '🇵🇪', dil: ['lat'] },
  CA: { ad: 'Kanada', b: '🇨🇦', dil: ['en'] }, CR: { ad: 'Kosta Rika', b: '🇨🇷', dil: ['lat'] }, PA: { ad: 'Panama', b: '🇵🇦', dil: ['lat'] },
  HN: { ad: 'Honduras', b: '🇭🇳', dil: ['lat'] }, JM: { ad: 'Jamaika', b: '🇯🇲', dil: ['en'] }, BO: { ad: 'Bolivya', b: '🇧🇴', dil: ['lat'] },
};

/* Lig başına yerli oranı ve yabancı uyruk ağırlıkları (kabaca gerçekçi dağılım). */
export const LIG_UYRUK = {
  tr: { yerli: 'TR', oran: 0.58, yabanci: { BR: 6, PT: 4, NL: 3, BE: 2, SN: 4, CI: 3, NG: 3, GH: 2, CM: 2, MA: 3, DZ: 2, HR: 3, RS: 3, BA: 3, PL: 2, CZ: 2, DK: 2, SE: 2, NO: 1, AR: 3, UY: 2, CO: 3, GE: 2, AZ: 1, AL: 2, KR: 1, JP: 1, DE: 2, FR: 2 } },
  en: { yerli: 'EN', oran: 0.38, yabanci: { FR: 6, ES: 4, PT: 5, BR: 5, NL: 4, BE: 4, DE: 3, DK: 3, SE: 2, NO: 3, AR: 3, UY: 2, CO: 2, SN: 3, CI: 3, NG: 3, GH: 3, CM: 2, MA: 2, HR: 2, RS: 2, PL: 2, CZ: 1, JP: 2, KR: 2, US: 3, IT: 2, CH: 2, AT: 1, ML: 2 } },
  es: { yerli: 'ES', oran: 0.6, yabanci: { FR: 5, PT: 4, BR: 5, AR: 6, UY: 4, CO: 3, NL: 2, BE: 2, DE: 1, IT: 1, MA: 4, SN: 2, CI: 2, NG: 2, GH: 2, CM: 2, HR: 2, RS: 2, JP: 2, KR: 1, US: 1, DK: 1, SE: 1, NO: 1, GE: 1 } },
  it: { yerli: 'IT', oran: 0.42, yabanci: { FR: 5, ES: 3, PT: 3, BR: 5, AR: 6, UY: 3, CO: 3, NL: 4, BE: 4, DE: 3, DK: 3, SE: 2, NO: 2, PL: 4, CZ: 2, HR: 4, RS: 4, BA: 2, AL: 3, GE: 2, SN: 3, CI: 3, NG: 3, GH: 3, CM: 2, MA: 2, CH: 3, AT: 2, US: 2, ML: 2 } },
  de: { yerli: 'DE', oran: 0.5, yabanci: { AT: 6, CH: 5, FR: 5, NL: 4, BE: 3, DK: 4, SE: 3, NO: 3, PL: 3, CZ: 3, HR: 3, RS: 2, BA: 2, PT: 2, ES: 2, BR: 3, AR: 1, SN: 2, CI: 3, NG: 2, GH: 3, CM: 2, MA: 2, JP: 4, KR: 3, US: 3, GE: 2, AL: 1, ML: 2 } },
  fr: { yerli: 'FR', oran: 0.55, yabanci: { BE: 5, CH: 3, PT: 4, ES: 2, BR: 4, AR: 3, CO: 2, NL: 2, DE: 2, DK: 2, SN: 6, CI: 6, CM: 5, ML: 5, MA: 5, DZ: 5, TN: 3, NG: 2, GH: 3, HR: 2, RS: 2, GE: 2, JP: 2, KR: 2, US: 2, NO: 1, SE: 1, PL: 1 } },
  br: { yerli: 'BR', oran: 0.85, yabanci: { AR: 5, UY: 5, CO: 4, PY: 3, EC: 3, CL: 2, VE: 2, PE: 1, PT: 2, BO: 1 } },
  ar: { yerli: 'AR', oran: 0.88, yabanci: { UY: 5, PY: 5, CO: 4, CL: 3, VE: 2, EC: 2, BR: 2, PE: 1, BO: 1 } },
  mx: { yerli: 'MX', oran: 0.6, yabanci: { AR: 6, CO: 5, UY: 4, CL: 3, EC: 3, PY: 3, BR: 3, US: 2, VE: 2, CR: 1, PA: 1, ES: 1 } },
  us: { yerli: 'US', oran: 0.45, yabanci: { CA: 4, AR: 4, CO: 3, MX: 3, BR: 3, UY: 2, JM: 2, CR: 2, HN: 2, PA: 1, EN: 3, DE: 2, ES: 2, FR: 2, GH: 2, NG: 1, JP: 1, KR: 1 } },
  co: { yerli: 'CO', oran: 0.9, yabanci: { VE: 4, AR: 3, UY: 2, EC: 2, PA: 2, PY: 1, PE: 1, BR: 1 } },
  jp: { yerli: 'JP', oran: 0.85, yabanci: { BR: 6, KR: 4, AU: 2, NG: 1, NL: 1, DE: 1 } },
  kr: { yerli: 'KR', oran: 0.85, yabanci: { BR: 6, JP: 2, AU: 2, UZ: 1, NG: 1, RS: 1 } },
  sa: { yerli: 'SA', oran: 0.6, yabanci: { BR: 6, PT: 3, FR: 3, ES: 2, MA: 3, EG: 2, DZ: 2, SN: 2, NG: 2, AR: 2, CO: 2, EN: 1, RS: 1, HR: 1 } },
  qa: { yerli: 'QA', oran: 0.65, yabanci: { BR: 5, MA: 3, DZ: 3, EG: 2, IR: 2, ES: 2, FR: 1, SN: 1, PT: 1 } },
  cn: { yerli: 'CN', oran: 0.8, yabanci: { BR: 7, RS: 2, PT: 1, NG: 2, CM: 1, KR: 1, AR: 1 } },
  eg: { yerli: 'EG', oran: 0.88, yabanci: { MA: 3, TN: 2, GH: 2, NG: 2, ML: 2, SN: 1, CI: 1, ZA: 1 } },
  ma: { yerli: 'MA', oran: 0.85, yabanci: { SN: 3, CI: 2, ML: 3, CM: 2, NG: 2, GH: 1, DZ: 1, TN: 1 } },
  za: { yerli: 'ZA', oran: 0.85, yabanci: { NG: 2, GH: 2, CM: 1, CI: 1, BR: 1, ML: 1 } },
  dz: { yerli: 'DZ', oran: 0.9, yabanci: { TN: 2, ML: 2, CM: 2, NG: 1, SN: 1, CI: 1 } },
  nl: { yerli: 'NL', oran: 0.6, yabanci: { BE: 4, DE: 2, SE: 2, NO: 2, DK: 2, MA: 3, SR: 0, BR: 2, JP: 2, GH: 2, NG: 2, CI: 1, SN: 1 } },
  pt: { yerli: 'PT', oran: 0.4, yabanci: { BR: 12, AR: 3, UY: 3, CO: 2, ES: 3, FR: 2, CV: 0, AO: 0, NG: 2, CI: 2, SN: 2, MA: 2, JP: 1, MX: 1 } },
  be: { yerli: 'BE', oran: 0.5, yabanci: { NL: 4, FR: 4, DE: 2, MA: 2, NG: 3, GH: 3, CI: 2, SN: 2, CM: 2, ML: 2, JP: 3, DK: 2, NO: 2 } },
  sc: { yerli: 'SC', oran: 0.6, yabanci: { EN: 8, NL: 2, AU: 2, JP: 2, DK: 1, NO: 1, NG: 1, IE: 0, US: 1, FR: 1 } },
  at: { yerli: 'AT', oran: 0.65, yabanci: { DE: 6, HR: 2, RS: 2, CH: 2, BA: 2, NG: 1, GH: 1, CI: 1, JP: 1, DK: 1, SE: 1 } },
  gr: { yerli: 'GR', oran: 0.45, yabanci: { PT: 4, ES: 4, BR: 3, AR: 3, RS: 3, HR: 2, AL: 2, NG: 2, CI: 1, SN: 1, FR: 2, PL: 1, NL: 1 } },
  au: { yerli: 'AU', oran: 0.8, yabanci: { EN: 3, NL: 1, JP: 2, KR: 1, BR: 1, ES: 1, NZ: 0 } },
  tn: { yerli: 'TN', oran: 0.88, yabanci: { DZ: 3, ML: 2, NG: 2, CM: 1, CI: 1, SN: 1 } },
};

/* rakip hocalara verilmeyen adlar (tanınmış hoca ya da oyuncu adına denk gelenler): FNV özetleri, 36 tabanında. YASAKLI'dan ayrı durur,
   çünkü o liste değişirse eski kayıtların tohumlu dünyaları kayar. Liste elle derlendi, eksiksiz değildir. */
export const HOCA_YASAK = new Set(`
6o5m0w 8uxfmo 12zkzq2 llf0f1 1jp6lb1 1gdfxkt 1crks7l 1gkaksy 9wzf5q g8gkf3 17kdvrn qpm3pj 1gz6q43 xrsnaw 18iu8gw 14zgccr gbhrb1 enfqcp 1ywwuoj 1uoc2mu 1q2whg7 r6je9m pecfxa 1iay3do s589gy vwkc3w 10zvk8z zl5pwq dlljkq j1vs89
4mm8a8 14lqxb6 czd3j6 1jte7dy h4cezv adfpot 15s27c8 1izr7hn 1danua3 ly5j2m 1di97hq 1r7t0xb 15o2dy0 vjvun 15t8fva wtctiw 19wesbr 139h54c 1fwnv9 1m1jt56 5qhibc 1wyktk2 vefsbp b45cxi wxaql1 m7pxcw 1w1sr43 1hf0c6v dphczl 14sgs1
a33tre 1c0qevj 1cad0vp lj9ibh 18ghehs 16lc5zb 1mz0wbl iycigj z96a5x 1mszzj 1jdyxu0 1opa48f 1vmmabo 29fp74 q3myt1 1qlljt5 hstjfs dg0esk 83q14d j0ap7i 1d3a110 w19xxn 4w7rsh 14wvseb 1isc5ix 1pxf8js 1sr1ygg 1jmug0r 49cgga 5qrfg8
1a6e4dq 1j3m6b5 3ei0p4 sl5fzo 1g8er8u 1phw36s 9b7jg3 23j8mj 1yz5tx6 jw0vzp nmrgmj vf7m5t 1m839ru 7nscex 1ckfx75 1v7i1m5 jepz31 1ut6jg4 148jqtp 1kb5xe4 kd9ouw b59ncj 866fzh 1f3ynh9 1306gm5 fzb8oj 1oz86x1 1h80t1i te51t 1ml7yhg
1lv9adr xx84pn 1f7w1hj 16nv4k8 19u96k6 yp3y60 1w6inf0 3p76fh 1kzehmo cw9fhs u4d1ww srqb07 d2yr08 t8d6de ftovo1 19l8h5f nm94pd 1tnzo9m vtkkj1 fw31hg hx0jtw 1o24m1b njv76q 1wralpe 99gv9r 1jlkled 19dykk6 fc2arg gd5qmi ormwwm
ir2gh 1nd00w8 5mwgfq 17mo69w 58450z q0rxcx 1k33y5t 3lr6xv h3j884 w3sncn 1pufscn 1jv9y19 13pb2cw vqwhe0 bc31vc 1ngmtx5 1vv6hbt tfm1qa 1jikgeb egavja ffd97h 2slai4 1hrccxy 18ho4hb 1b1aqne uquzb 10fe6rn lsjzz9 rlqdcy 1nllbe9
m75q5k vqnr9e 1g992s 1e6yj7l 1qrwurh 5ht556 1m56oma 6d1qna 18emywc 1yakfcr 1n6jwpy mizc4k 1d8hogg sqqt2f 1m7nwj8 18j87qx f8rq6j 1dlw110 zmg406 d0kdb9 19prx9b kx7p72 54gd83 14e2zbx nwn9hb kmh275 yjxprs 1a976a2 1ocacmh 140q7aq
guo0i9 doxbff wxnvv4 11ysouf 19scwov ww6eff 1u1aihu 1di7bj0 1q8wnts w5qxk9 139glc3 1s476ff 1jd8jol 1dakl4d 1irl4mi 1h34ql4 6b359 zylsta yu4vp9 2ie204 nbut74 1kvj3wn xcarw9 em1gqd lk3cbr 1a6oydj 1oyp1n8 172maf6 1neqpcx au396j
6rtu9y wglt4x m0dal0 b76wt2 1e7lruz cxszkl 2ud11p 1nv60sr 17rpocm 1dcs61r nzmleq wdw2hb 1bsi5yz 11teeg8 1gl9hm7 1ig9afp indw4j 142pdc1 1sr85n7 1ytz9ag 27h33p twlnvu gwmw9d 1dxgc20 12k5xb9 znsbna 1kc2851 c864y8 sd60j7 117g3fy
cunpf 1m4vu99 105jlla vddxet 1ulkw4u p6mfg9 1vowm0i 12xbumq ro5cl9 18pq8jq bb9e2v uxgksl rn0fo7 1la1751 16lww1o 9frd74 1n5df2m 1qu3d4r 1uljeth 95jt7t twttli 1oht4j6 6t29yv 1q5lyeb kp72i5 5g8p7r 1sfjin9 16zrizi pwyr3a vlq9
1jmknno 1w9wu7f 1tqhzmh 15xu2el 1eclcz8 w4zz01 118vxfh h0na93 1cl0g24 1ofo3lw 180b7za jl26f1 dev3ft o9vks7 11hxmei 1rs53qp 11x2th4 1wu3891 1s10ce5 1wkbjy8 1jzfs3y 3xprfy v7ixz5 81wo4f 1u32eto 1son653 1sonfoz zuodeo em4rdu 13acrdv
eavzfs 1qvi3zx hotp8e 1q0o1ko 1lcoeen a13pyn 1x5cquq 13n5ya3 b12vid 1edwx0v 1hx58dx h0gitw 1nk7pi0 1tgayrl 1fsg284 1d8l22d 1d074wp jphycy 12petox gmd3mq 1crd49g 1m2fm4o 1tq7v6e 1qn6esj 1vgtxxx yfrhjj 1k879oe 17d2x6z skzhxh 1fez1jn
1tm0ate 1cnh5sv u1r5k5 1txcbkj 1uf0csv 7nscws 1ifq5e9 1wsy2o8 1besdci 1q1ren9 4vb3n0 1m74f1b 1eibybq w87nij 1hxmcgz 1liy0ux t6abgm 80l253 pih05u hcsmw1 1mnhi1t a3hnfg igp8cw 1mqoez9 nea8ow 8e4kvv 1cmqhse vqhpfs 3o39r5 1jr3tn4
16q2buy 9uxkbi 19h7fnb eqjwba 18pxb1y 3wqa4x 16h7q7l 13jg039 1hl5wi0 1rf7i59 gp8k5i lhnsjd 1hdbi0t 1omll6s 1t6dp9a 18lmles 15fmwmp 1355hn7 v2e5xd 1qecz32 chl52l 1t9npsa 1t0jbkn 10560pc 12xlne 1wokthm 1hp8nqb 12vxhk4 1rvpeiz j6ttnn
1mf17e1 1dfhiqm 1ulrlq0 nz49y6 1sd8ixf 1xcjjzu 2bjck4 psg58j 1c7iiyz 8jpt3c 1e8p5r7 1t31lzw c77p5a 1sh2ett 9e3uot x5khfl 1xo7oij ztkze9 12jxx5a 14cown4 19yk1uo tkjje6 1qqznt4 113yhwk 89ohh 11z4kjj a3q9mi n1x8yc 1kenomp inaivh
1sr2lu6 olcf8z 1jehigr lqtopd 1ddlpxr w1d2ru 7f8dca 1klwmxa 1aqzn44 1brm9bz pi4r5v hhccqy 13qs7zi 189vn86 pj9kzs k6xsdx 1ndzzhn bt0gwu 1v3fmbf gcsqmf 14l14v1 1tfknh3 1iqnfcr 17acceg 12d0pjx ktxizc z91j5l 119fwl k45gpe 1hgqbct
1k02hta 1j70n8x 1d0nljl 138kaz7 16xspjy 1qyy9q 1qh2etd 1sfa4ka 124lq47 1vl208s 15qimo1 52zxhg fsoe7x c12ycz 1ihwu0n jwenlu 1ff4jgg ert94t uqgiyd 1ccjddf 192yvif 3rxf1p 12vkb5z 1bbgoza mvxdw6 1mkwf3q 1dtd4px 1ms8jo7 654w0y 187scx5
1kjlbco a4re7q ioa1ix 140vtqo da2fbl 1czskwi 15g1v9i 1pvvzva 99ntlj 1r3qm1f adtios 41mm1g 9hdlz nxmamd nxdxcl 1b6lg7m x0ccn3 1sod0q1 8969a1 1pnw8fe 1g3c0kp 1t8ms4x 89u9o7 1a6htno 7iri7x 1irg129 qpxzvg 154vsse sc40b0 1vz2t4g
1riakuk 24q7xd 1xsidqd f49nr6 1jqlprq 1bvswhv 3vamvy 1l39ssv egv82b 12gwm9a qfdh2p qfud6o voyuq vuh2ke 13j8kdo 1he1vd8 15zfopg dzq186 9pyyg4 1rfbwx3 10ut7sn mzupyf 7jiyub 1f1f4gb 1pzlw3k lmnv0y 13e4vfl 1miy699 fh6yra 1xw15aq
14y5lbi 14f9vd0 1cl9iy3 bmhsr4 1ogj25g 473ly8 1xy0v8o 17l2xua 1upuqa9 1q8fgy1 5jxep ss3il9 1jppl2z akzdgt hwk6e0 4vsjc9 1nm8hpg 1gjxqf1 16eemf 18ydx6f 1clemhq 1xuxhyx 11cjjy1 jch752 191cfov 15bhkly 1n8ulfr 1w716gr kqru01 10dkdqv
2jvqih nl7n26 1ifgwez 45vz8t u1sdc8 1dzvkvp loedsn li7527 1ntyfjc w4f80b id3fpo 16yeqd9 i61hcp 1ylun63 1r5ai79 doy46k gbnb8l jzufw3 rvuoc8 1oyd7gy l8sxlm 1cpy7oc gp4u35 9rzaqm 1fxk2vd 1lv6s5m cdfhzm f9v29k d7ibs 1bn7f75
2vo5zs uad46q 1lcygqk n0jojp n5geh8 12h7igi brmilc k2bxrn 1u2ayq2 14r8p4d 19ljp3f zhcicv q7b6n8 1cc5y5t oh5gcc s09cum 1wsve4l 1mzg6o1 1lpjs4r 1295glf 16lpgnw b837lq lmmqgg uga96v p9obd3 1xgur81 hd9zye 15a489e 43bfix 1nt1655
i53qpw gf3wbd 1m1pjff g7g6jv 3t3mdm 1s7kldh 1vq4lt6 ddy6r 1ur8dku 16cdf4a 1jkzov7 p312di 1tun1re ebfu8f lspmot 1ygwpm7 1y6x9xz 1ue7suu an51yp nvomuy dabahs 1v1bs1i untbhc ixzpu2 1gjz7kw 1z057e3 15bcoo vogx5z wu4f73 1wx66j2
s3xqk4 18brcdy m1ykop p001qg 1lnakc1 kgp8po 10mxfjv 1vfiiim invzjo z2h4dj i4lwu6 1d8osdr 1ddev8j 1nrig49 1cg7ze7 aplfjk oupoty le4xp1 1ncr4s1 1ptopz4 1lldk0l 1fookgs 18dz3yl 1jrux1k 3hw7oa oxdzhr 1jjkstv 1guihqg 1wwp54q dta3mi
1tideww 1pr98am xo55sb 1k67nkq ubt88p qinur3 fsr5ol ejmffo 15zkf1 16mzoaw 1alz44n 16kxemt 1inyk6n 1s3rm7d 1qxnylb 3jv5rj 1umhl37 44hq1u iuljus 4x34kx 1wly76u 12zre70 j4e7vj tth4x7 gl54dc a0gi7m sstg0h 19cnni4 6da2zd kj7xx7
n58uat 1wt5m9k 1a1a8xv 4mguv5 al6p5j 1u8pact qh8hre 1ytf9me rmz05j 1v9qel 1blq7hd qxl0fo 1rbqemz 1mo3yk8 1a90wlc zuanxa 1ye92v8 4ivt8b 1o8kl33 ob5ivm vlitrx ln0yj6 xyexvy ngiuzu 2koy8 zx6lms 1lg30tv 12jcjb1 d08jbo 12g66ke
fi2by0 65uyld 2j6ny7 1ep31wv 1jyrcbn 10di7rb kyrdka 16eg727 gclgr9 v2lumj 47sngl 1ipzzf2 y97duc 1il4ddz 6a5w3l 1t0hgn7 1jn1rsp 88wbps bwwq1i 1k6muhv ix9ss5 xig6eh 1qvyjk0 gvh1lf dcc37m 4fx7o4 1namla2 1dcqarq 16djwnj 1jvuffr
16dzrup 18tld3t 4qlztq ozbc8r 7funxs zxez7n 12igzgl 3qex4g oufc7z i8gcfr 9dsv6z 18a0h1c jvovo2 egssd2 1jx3v39 1m9obhk 185ltfx gb30pn 3mq7sb 1q5uxh1 wsplc6 1ugivw4 1co3i5e 10ei7gc y17cak 1y0qn5y 1n6c8yc 192ge5q 17k5bdj 1et0mmi
180vhpd ajjocm 1n06uhh 1vwzq63 1i7zr63 1t5j8q 1u3fn11 opvolw t28ab9 z4vqtm co7lzi f6saw8 454y2b q7mz2b f7gtzy dppkfw 1sgtobi isgg9h 13arf4a 1ygo40a pc1oyd 1u26z8 16u70kp 19ru12k 16c8noj rmtix2 9ynpq4 1ubfx1c 1430phq 1m4xu1f
ojmp6b 13xobq5 c57q5a 11dxru5 ezmer2 1b57a7j 1omdpyo 3d2fdn z8fyof 171xvef 1ga3emu 1tgytkh caqeur 7izvc9 1wsvyg5 14ifrrs r75im7 1r247d8 eqvtxi 1mp985z 1jlnt50 685rji pte42e 1deustf 1rh7714 1yncfqv 1t8kmcn nljvuh e3z3bx 1yv1vd1
1m19bpl qsi8xv 1te232o l641e0 1yq2s9u 16svxpv zhe8e8 ygth8q 10sv080 1592zqt 16qg9tn l7mbgi 17u5hp0 1bkis6v n2469 wxb8vz ecsimx vrpphd z6fw4f gzctgr awq5ua 1jrbs2n ck77cc vyrq4v anrfak 1fvi7wu cg1o4p 1u1tse3 1w1a5m5 zy5udq
1cbjeis dw0s7l 8xmdfj aj6eil nipryj 1ejuvww 13ar90a 142s0mk 1e47ew3 1yb58q8 tqxr9i 1eehd6q 1nqhgbk 17s0wr9 1elhw8a vxhs34 11effxe jlmpe8 1fr0wus bxvwh0 sptna3 vcl6a 1xytj2y 4eiuu2 1epy2iw 19prlnd 152kqkn 1bomh9 oc56sf o18ba
18zic5x unck70 1p4otgj 1q7e8ca 1h6p35w 68a1cv m3k1ol 1tenmkv qf17dq 19krax5 1j1cbka 1wkh3pk v68nl 1t12vd0 13orc3z 1usjd9z 1ljl6uu 167hlga okkmb2 1al5yme 10nk8z2 kalv1j 12ghal mtfi0g i1piil 8n5e1j 180v1d0 1ytuthk 1eemul1 sibpm9
yebqi9 1hmfe1h 76yb2q 8ggsv0 nwyuex 16azbrs 13lxl0t 1qy2qyj pvyf5p 15kqzh2 5g110c ao2073 j5xh8m 17f7c4x 1x9yfp1 iebpm2 1s9zfr 19avn3y 13y5dyb 7zajhr cxxi31 b906vp mu1qz9 12rcd2z 16xqinh 14nyzb5 1mvunxw 147zda7 10w2ztz 14nepxm
1an1pgw 48stuh hagloi y3tgzi ygp9wq io7w1c 1dkgov6 m65ce uv05at agt6u1 1cnd8cz 1wbax86 lt98y8 93h84o 11f4wx2 fxphn5 1ss108s ybhbdi u7z4fp e53cj4 6h85of y34tod 1r7d5rt 1eul3pj 8mw1nl 1gh35n6 2qzams 2g4nvd 1xbk9j3 qke0n6
rii2v0 qu5kcj pmppx9 28ofin msclcf aq3ru1 cb13a6 1klofph 1wcotdi 3j1vyv 6mmyms 148tlsc 1fl6qsx 1ov5p2l r82mw8 1nqno1m bworb 8cjbm7 1pfsvtq 1njr1xl 156n7ka 1s1932q mrhyvy 1iprzpk 1592w9d 1ici3bq 1smdzow 1j9ee9d wf6fnm s29uu0
mzty96 1acu1hc zgku47 essmt2 11xo28s 1e2vkki g6ni5k pbe779 sig8ga ls2c1e avj2ai bd4yam 1sybhmp f97fgm 1cunol8 5blpta 1xl7za3 hm3u5s 1tnl06h 7yvcsj 1n0oob7 1oyn5hl 1lqv1bx 13bqtgx 1r1a2uz 8o8lur s21ab6 b708zy c9ww5y 1rbs1wq
lt9ut9 1g3cym6 hou38m 1r2vmdn ywqa23 x22aiq 18vejba 170jy6q g5he2z 199qs6l u4xj8y idwvs2 1xhv8cr 2k78v1 14ixf5x muuvk8 s30gjr 17c7s5b pm22zy 1sqtsbe ezb9yy 1qzkw0v eaykvm 1tnmjrm jin381 ma23fa r7ffmd 1xbgbkw 1dl3oac rtffgo
wr2m7c 1g4usy2 8q8qs9 kp4nn8 v0bib7 1gu6ist 10d9sg3 fighv3 1gseqcg kwojp e1kf0m n814rf c10dfz 1mvbxh7 17kumun ezvf5b 1f86o3p 14e2hu ucioh0 14714u5 8sucdg nhf0ob qrlwo 17kic8y 1lecbjp 1h2h55l 3ho1bs bqu7zi h41yu7 k472mw
1o35lk8 r10oe3 di2p1t xzj2uj 4k2ia2 ayjfp1 1entkm6 dgc4l0 qu222u cjrono nqrlje 1ggbgdd n4b77q odf4x6 17prlur qv51j3 1rsnm26 180akii bbccxu u72988 az8lb5 1dfru92 1lk1cip 15zrytk lo0ue7 crh0g7 dr5ga hd4zhq 1c0hb77 nrxh3c
163e8kd 1mm8o3j u89lql 9e90c3 1l7qkfx 1wtl5sq zjil3 162v4cx h162ut 1lklgjt 1o8mzz9 bv168z ybpulr 1ewnlwf 1uzfo2l 1kiy88 1iyl2j8 1t4xest 1b3twsb 3mr9kr nmhtsx l225wl 13cdj6t 19kf414 1if1441 1o9m3tg xep52b 4b1f74 1ssrbsn sy1goe
u8btdl bwalgw mlhueh 1c1ne8h 12uoyn1 1cuh8k4 ivsxsq p6ojww 1kwd81c d67pts ls6da2 b0h6g6 1vqnpdu 1njivz 1w14aqc lq5iix 1yikl47 1pmbbb2 1kwrfc1 1o4ut67 17rdo9v 1fzjd68 1q3ejkx 1ajp5rq 1s9hfcz siykgl vizki1 u5fdkr 19299p6 1ozxdc1
oz9fkx qh5t9v yowl3c 2jjf0p 18pztzh 17lnbni 73h5al 22y9yk v28ah 8xm9n9 q7rj2z 1jxz4md 1q6b8lh cz78d6 186makc zi80ad y80p5f 1b6q6ww 3mzlsd 19t6594 1xx5ahx 6ibqov 2hjcwc 95nmw7 1dfbx7j 1vwf7hh y26txd afai5h y9sppq 6kqlho
dvdb6t 1mmvwg 1c0dw53 1wcvjc4 4cg4jx 1tjreoe 1ewzzjh j22zdu 3spefy anraxf 1k3ihq4 1csdpz8 qq55ua vy7dcl cr4pce 1ijrkkn 1hhwdyv jydc2d 7x6j4p sofdq8 o6ej3f oiaui9 1p95wxp 728v7x 6tlays 1wpjy9h 18618ru dlkypp 1y4gxwc u0q6pr
11k9gt5 1gltvz7 z89ecz 3xgv0r 1ptm98t 1jyaefq oieahc 1golo77 16v7y3z 1rjz059 2hpeoh vonrt0 1w62jqh 1ang7s5 1myqant 1p89kcl r05olg 4du3pz 1mto4rm mattyx m9prq6 m7a872 ab1xhq 1au4tjw 1qcgobd 1e6zdjz 58fmff mkhd6k lvwpok 1tf9854
1ghfoe 7x0gn3 mizh1i xt25k6 cnv3hc djr7dn j383tq nlkaq5 1xt7nyv 1bbsd1q pjpwvb 1qdhegu 173ffp8 bavuzm 1r8wlai 1uw5bdx 1g2bqz5 fdqqlq 6ds422 1p10v8l 16c85k8 1i8e7oj 10l6yjr k11iv4 pk0e5m ia9do0 123ubll zc00g5 1w3k93e 1lxaiu1
15c0uev 440pd3 pvigfq 4m6c89 19ri6p4 jtdud a170ct 16juhga 1h2tpb1 zzs2q 76hydw 1na7f8u 1n5fuyl qqfvlk fmrnt1 1cab6dt 1jkw2gi 31o0p8 1ylifnz 3m2zh0 1sb0x8o 8oozt 1kwrvht ibec50 dowrr 4e7gxh z5bsa8 4hj0cx xdoufh 56xh84
1ngoh0n 19j1vwn x3fla8 31yze3 12f6awn 1ij0w2 1upfvb5 1r25j61 13mvmjl 1ub94o9 1rmboax 1h208aj 1yna5kr 1c9lxto 73cvvq c3ed3j 106dmlv stqrat 10225l3 hiqumm lm17o5 1t1mj0l pim2x9 1726bo9 1aj4epo 12udbjs klak43 7conm4 ezcgaa 2hmgpo
blac7b 1ss1jd9 1a045qu ibkz1n 1vmhbst 3425yp 15c7jdo 1ke4jpb 1exqfrh 1rfhndl 18zpky3 qo3zkm 29702d yzp24j 1isvw7i 17k4cxg 13351wr 1fk6ny7 15ovcs8 1yakokl vn4b3c 1v827w2 mdhnhq q6vj6w jtixte 3u58u 13p3q2u ddqozu 1i11iam 129xhh6
6aojum lkwb33 eakk80 vt2xk6 140z031 hjo0bo 1vse3yo abrxpa aceae4 90bpar myw19h 13fxc6m 1047tus 3mwe9l fg8jgs 3d681l 14qioza 1fu11ni 5wb3tz 10plhj2 j8sfp4 18gxtjd 162ay13 qpwuy9 z10q7u r9w2c7 yfvjqi uq2xuu orad6p vi6yun
85p1u9 1dlv3qk 1icigna 68sfxm 1tzno49 5xs8ah f4b3u2 145wya9 fx08r2 gb5x93 1wyiowx pry6l0 zq8aea ne5nw 1n8i9oi 1hnlij7 1jtltuv f3waht 1dqto8o 1921tc0 af8rwc 1679zer 1q58o9o hz38qv 1mw6rgv iyrkhf jv9c3r 1m8820h 15i2079 10vvtub
11ea6vt n7klf6 1urrrbm g490pk hm2t9h 1qcas6h 12qrrfv 11fdw0z 1gvuw5q ls4xk1 h48hy2 83h9p9 9zhmvz 9klm16 t8v9fp rv29le 5r6m2d uhsijb 72rpgg 13ewn8y 6mcmkc 1ldjzy2 39wdgp 11oq50j 6lrlsd v2v6n2 18ggo52 dxu69l h1pksn 1xw7f7s
n2hs7j o6c1ao 7cx47f 2t91c7 13gledy 1elyq45 2mn6p6 1fokwjm ml37gy 15lzhe3 6f00cb ger54p 1v9s5yx 9hzszh 1bbuw2d 1o7t61x ba7uzp ojbv4k 1qclk06 1caic9v 1iu4mdg gd3sih 1hgs8ht 1smgwrw f17fj1 i2zuum ew1zoh rmlslg 1xxhcem 1t2bei1
mmaisx 1vb224e k2x84n 1hqgipa 1e8p2h3 xtyta1 136dss1 3eplv 1g1ws3o 3s1trx 1s96qk9 2t2ffm yoit68 jq814z 19ias7m 1bwqigq 18khtlz 18cyeep jxakc5 12h3y52 1s0unaz q53uof unr87m 1jb9gv4 4c6xh4 1n1qd4e 1t01lqo oj1b1v kq49gh 3sfk95
11vewoi 1ko82rj 10ioudp rnukwz 1q41f42 1mnwpr 118pm7z zjt8md 1u2co2k 1pzmle3 vcwcyn 118xqbm rpr5j0 nryuwo 5zfgit 7ktraw 1o7eijq 1ro5uv3 24zdei 1divu53 1wetdej uysyl4 1dopfju hfo8fm 13vxvdp 8v005j 13rt0vd 1fscm7z 9tg4l8 9te7dj
40o5y6 1pya63y nywmbq 10htkem eovr18 4hmmlh xiqmbf qecbs7 1kakbfu klc8p 1l93bw4 1x2mx3y 105p9b6 152lgpb 5unw8v 1jie9c6 4wn7rq 6gcqdh 15q3174 5nx076 1wjxuef 1bsiaa7 16uh50c 9b996z 1pnuio1 1wfkjrp xugjno jx3je9 ufw903 jr3m41
13x12ra 1x02273 49ewpm 1hi06xs brh11c u7xr4x hxth1j 1lvp3rv umletr 572poi jes2mw 1rrqeiv oeklrf ij0t9u 1mwxg18 i8pbyg snk23g k1wojp 1gq5eg8 1uzytc0 10grwc2 i33fu4 a8ofok 2mzh0j 1387bug 1n17x2i 1lo3v6j vk1kr8 1gzieqt 1id9o82
1tgdmzz 15xtr39 mffxs9 p4oy2p e34lc0 1fl8mcj qtrvfy 1ihelkn 5zkdyg wbkjt5 1q86ga5 197y9ll wodzbc 188v2tm ztfp69 mlmr5a 9x2svg yq8ag8 1xrfutk 116r4st sjw0a rdwnr gfm222 yfyq9w 1kkt2ql q6gaz4 1xo35sg tbj0o8 1tvx0ze lz4he0
c9x7rb k55j2h 1qyamc4 173xgi5 pv2302 hftd1o 13k0y7p 19eti4u 7cdx0v l22dlo 1linugf rvuje5 cr0bip 1oo2d0t 566ckx kwxasj 1birlak kv0odt ppm68n 1e5nfl3 1mzl6fj 19izgjh y44ww2 120jaws 1phdmw o8vam4 1gwvty 1mms7bp 5ygmuw rnuogq
hnibh 38iige 1zic06 5ef837 w7r6dm iogqfj s26n4x orrp8u e63vgl g4ss61 1ate2e6 1gfvqtu 1tju3m2 fv52e7 7zab6e mm0ejz vplsau agt4i6 1hiw0zg g8hmjh 1cxuhnd 15hurfv 1durq1g ov9n1d fjx5mz 1ens8pe a904sc ffoyh jcixwr fkdrx
11i63w3 ch4mlr hdgg8r ysswev 12z66tm 6t70ff 1s2okmk 1i9xz06 16o6q77 zfndvg 1fuunol rit6qr 1ycmulb 1rzbr6p 1uxa5d1 6f0nvo b3z5qp fa241s jll1yv 1u7uq5l 1dvuefc 1diowuy 1ogvpay 2wb53x 86ecui 1shpkst juc3ju 6bs4zo 16bn5h3 jthbeu
16mn0ei 1dcj69k dcqcef 18d2a43 9468bs 19l1gwy 1xjunqa 10dpczg 1mzrt3g vdnzff 199qzvj py3pi4 1q3og31 1k0hlm7 159eayh 1raarbt 1smuc8o 1z0645i 35padw bza03h mmetiz 1hqwwvs 1fvbsuu 1qelyrb 8nrzvl 1xldd56 fv1gmn 1drzz8n o41cs4 1wnzvt8
q06zcn 1exc3bj 1ntx9qv hpckbn 16cfenh 1dpmhbs tcghrt 18zjqo5 uaoyrg 1035p1i qsz0mc 1k42h4b 1b2nf71 ug9a4g k45dhj 1m0sspv 1v39ayk 1da2n6f 1nq9hks 190q60p sgkla5 1ov8ub 1vm2jw3 7jfrxu rg6s2u 1glaxxx 10ndsot 1hhq5yl bzpkay vvybxy
155nq4p 18y0gvp 1cixbwu nc92io 12veo33 3h09sa 1cr01yc 12hl0au 5oiiyg 1jzbdpe 1ds002d 1kofa2a 17egdvw vrk709 1sbyhtu 17qjmq9 a3ru3a os5yow x1d33u tkr91k ig2kh9 18vj1iz kmxleh o1tghq 10ybet9 j6ecfw 1mqz9b5 bma3e9 1iylcbg 1r8axny
1ragg3n gr97c5 ah9xar div53b 1q1zcs0 10vo3pm rp1djh z3hvg7 11x2py5 k3u2f5 qy1hv3 yrx1gg 1w16rbx 12f18r0 yfgpxe 1x9kcz6 1vi9zrj m5g3wv 31uge7 ociyeh mp4qtm fnrcvv 1v18oe6 vnowod 1o3infh 1g1prs8 1nsrzxd 1w6ay4o 1srttcm zgprfb
13pq8ad uxhmgx 1czd5jp 17syzqh 1kptmk3 11u2zdf v4nuh6 1yqubma w54h1 gv2i7r gvcgnk cjuvz3 si5fov 112bhoj kgpfkv 177hhk7 nfnbs2 1stddaa yh1a4x 4ja4dp ywhkp5 m05qeb 1kqmj9z try3c8 uab3na 1se9ss2 asgv05 151qbdt 1hiwg2 1x3ocib
obfxms 65r9ax 1xv88al 11lxtlg yhmns 4pvy4k 1lvr2bf 13u9nwh g09vs8 1f3lxh7 nzw7j0 sh9s7l 153rust 110ifk9 vjmxb4 841xpj 1wcmo1j 1dt6rrg 10kawcs jm8bn1 yn804r ni0utr 1nh05 12bajnu 1ue7843 wnw2v8 11d83fw e90ycp 1asfrfa 2k3huw
1ql6le5 1y0acat 963xbh 1ktl16p i6yyu9 ait0kw 1rnshkd 9hpszv 11frilu 1tbkjt0 6fybii 1aytr63 1ofldhu gzj0s7 10hvbqf 1qvovbo 1oec8gf 19rk50u 1t03jii 1bohgii 5pl0z9 xjkwrt 16z4aut mao52k 1kyc45a epv08k akth8r 5tyjj0 6pxffs 1mr3nyo
i0ahqx 1yu9w7u 1496dxu 8x900l 1c73hoj 1c2u4uq 1mk9dvx tqove1 1coy5sk sleboq 15f5148 1eqjei9 fzo3gd wpreo3 vq6om8 1vxwun9 1ggnhcd vv8i42 1hm519j 198kkr1 11s1xj1 1i9r0jm 139ngpu r70iaj 1i74rop 1boue8u 1m8qj46 1bus9ak 1180tle mgek0t
1ugkhyj 1qor8u0 147qlcp 18n1hc9 mepinw 1bbkmr5 3epbf1 f7b7t9 ljyo28 1107oa7 t0phdb 182hc94 1w9tkle a31nhr 1sklkrw 1ogmb1k t5kk01 ju6qsf lwo81f 5xqyka 1vkt638 1ts0fhi 1xkrpsf if1u3w 14yfy42 5ks0n0 f4i9si mohd90 yc4ww9 17r6774
1a6mati 1w1zjs9 1695d73 kck8e0 1qvef86 1v6lzx3 1f56wn6 dz8mm9 1f26onj tg5hkr 1xtrkhi 1id40br 1o0i6rv 4z6q5f pd20fa aa8lw5 fliuq1 1y6s8gu 1b89uk4 ge6fie 1thamwa 1lb1a0z amlj8x 1j94lh9 1przjoq 18v8j0y vdtoeu ntal6g 1k6klli 107vh
iqmutx 1dm0oio 157ui23 14inwyp g3ofn8 1ncjjl5 1mmlc2w iuh4tj 1ih34j4 u05rnk 1juk1q1 3oe387 1xzgttu 567czr 1l6svd0 lg270h cevy2g 18x4jvc 1kz5e9t 110nevk 1b4l7fj 19yqsx4 zvqxho q61mxg q45lh1 1vk6fly 1n30twn 1y3xfae orgx90 t6ll5c
r3sahy 1i9yem6 18hgc5z lba1tn 19avfi gfhtnt r3sxvi 1dob18q 180n60w 124zchb 47ftak 1jy75hg 1ivjxzp 1xek9zx 1n1ejwh 1c3u2i9 znjct7 1t6yqh0 gjmxsg 1m1mict vwwm3n x7hq12 9ppsh6 1gf5rgz 1osc9rv 1tup64y hqg7a7 1mk17xa 1j09d05 11vj1e
1y20tee 17q1d4f 1z0zsz9 3jyx0k 2ye5ty 1val7uk eatqu yh0tyz 1l0pqdn 77i3ab 1b3t4bk 1xuig85 z11oij cxyvvp 86zkyq nq3w4e 1b96ixj sh8lai bfwa83 ndo97j 1m9j4nm 1e583pt 1ko1wh6 m4nb3c 1qku0t1 16n2562 1yw94w6 a6cdvj 19fmtb1 1wbvic6
1t72a1 p5dkqe pf2m3w 1up9hjq 1jfktmk 10od07y 1567x3k wp8wtn j15wam 10a53n1 dmo36k gnmxz6 d6z3tq aqvl9p 3yh0b 7ijxnb 1mu3fyi 78s683 bybvxb o3yks7 1dibk9x 1i2f0nm f19uoh 1a4x46i bliiso jtymwa 1tzsgcm 1rc9wjj 8r659h bs37h9
ds3j20 dxjv92 1jl8xf0 c8pd4b vxse64 x5xtem 1u3e3yv 10rr9o2 1rq0pku p2be5p 103p6b3 1yw21j6 nrmlii 4wmluh 1h4vvjn 1qu68n3 1stwe37 1rytz5q 9yzlct fk0zie 1bfl8ak w7x3i1 1vi5rc9 1apcn9l fudexm 1i6gqd 6xq5s0 pfohv phl0ya najvg
12xidho n4u2cd 15en0zy us095p m11lqj 1y4txt3 ryxmvu 1lpozzn 13eyryn w93iiv 13a0wgy 1mk5r2l 7amoe2 3iyu0 xpg6v9 1icvkl2 kf7zan olcot1 cfjqaw v09346 4lbqxo gt8iuz 1spef6f 1lfdjva bi03h8 7vqcot hncmjf 1sbf81 73loqq 1km85rs
4i1ycd 12j6qx 1o2n4aa kge4fj 1f4k5te jmkg18 1xl0zri bg2sed 1v4ez5e lw0aum nkhnj 11hj3vc zcqilw 19x2463 3pns8k 1hmzgoj 6vviae 1fkhft8 13rzoxf zq5l5c w1ysqx d3bf9f 5nt3qc 3g0by8 1abf3cm kyhcdx 1s78zh4 1si0r3t c8desp ahl10c
tje1xt 13hzodp 1htteul erp5qn 1ehmzs2 92prgf 1ad03f7 2tfcia gn00fm 8smijt wco90b 1x4hira 1vlp9fz 1fb8umk 2idlvh mlemel 1l7bnew 14mles5 1xl2g15 1asiwaj gh53sc hz8r1k 13xrbiz z2bx7r 1pu8zth o4mjwv kal49h 1bkuyaa 1msq7ea 1t7wzfb
wn6kg0 gat3ik hs93sd 17gkd55 kef8en bgl2f2 1ld66n1 1tee1ig 8uu75o 1r756vd tvmiwu 2brr2b 10eq2g9 ect1wv 7vw35p 1eq8d7q xnpu0b 18k5owe 3zkf3c 1vi1c0a 19chwl5 1javji x01m0i 1srlwqz r6zzyf 1p8qgux m9ue3s 1lvdvxs 1ahkgr6 m37y7r
1oe4hck crqt5r 99n70c mtuw67 42evpb 1c67fk2 1mmr24 1h235oe 1v0hr5h 142es52 3anwh4 1haxb2c 14vyk6n ts3w2u 1gxsrh8 6yyn3v oae8j 1elxn0w 12d6j4b pidwgs 1vupvk6 14h8uh1 1a9ooi7 3mlgr6 7q1gpx p8m9n t4lsmd 1ulkij8 imovho 1aa5yqu
qde90e 1sj8d4r 1kad8r7 1g8j4z4 ykch50 t9d3mo rvvjw5 gei98s 19zgh4i 1dv0psl 2gnztz ybry6u 3yqzkd ztaoq 1h8d5zy 1b6d712 68tzyf tifx2o 1724ol8 156uu4n 1771u5a jcwr7n xql5c3 jp1eu9 1kzs1yy bcr3rh 1002wxy 1hqyqrn 8h074f i9suaq
1oza4kb 1nw842v 12ljbcf 1d2451m w9iqmx 1kgqjsl pcbp5e iepgt 1qw3suv 1j6du69 xde1ck i13v5u 1wpff50 fg3bn2 2b9lk4 1niwvbt 1u57dga 1j88ik0 bv4m0l 8zniy2 gdkqvo 19ke3vz 1obbrc5 ljzev9 1iioewd 1e91idt 1sxrmld 3qdeuv 1h2abrq 1jbv93f
v5ksqg 107rrwy b6rzbn 155u790 17rpper swa53h a70fhf 13jffxy 1al6u2a 79hr9d 13nx6vq 1909gpm xxjoag 1jktgx8 zeh0mo z7o6nl sd44kb jlvw96 50twc2 es5wi7 ogy1vj 138srgj 1pv8mzd 4ty3rr 12zu8c5 16gp5ly 2iy7mh 1aezu8n 5xkg5m 1vqu60k
55gb19 1rhrwei mcmetq ewx5u4 1aemjpg xtaxsd cdzqf7 1afox37 1skszf0 ps2ap5 zpnv40 cemp0y jikluf 1x48tkk 1nm8z7w 10jw6o9 wsfde7 gmxuzt tsc4ux wq1lz2 ipn4kn ubx852 t70o1f 1m3qm0p 426724 xscdxj 1i6a94t pab6g tkcrzf 145smv0
1lcx2fy 1fsn5zp b2yakf f1090c 83lykc g12lhn o5ivkk 3x335s 8bhklt kkofme 12xcs50 1gmo82w 1ixydlv 1lgr3yx ydad1o xboxlt auwoal 1ify9p9 1syt9g8 1fpucaa 1cstxb0 qaexk 1gsfn5 10kny0v 1yy6x1o idehrs 1spfkxw 1qmiw49 89iz21 1mucivc
1fh0vdi 18xcjec fvxn9c ea6fdp 1k0btn7 1ygbnxw 1gzpfv3 nmmjts 1jeoahp o3ekqe 18ewzja 1cbhe6d 15agcxo 16c3ruo orsrse b00h6 12y8dvp 1wao3b7 17m9ti4 y126ea fa14fp 11rjqlo 1vrytcs qu0zk3 1cz94t0 1g2otm9 y8v4wi pt1x2j 1294b7v 49c772
1y51ln2 1y1pb57 1tu2qgp 1hm5y0i j4emev 17ji9oh gapi9t 17o8ao5 fsjjb0 quwvxg 9ei0c k4joa6 1rszxs9 5lsjwh 1rdz9f4 5jjxsb 5ng3db 7noxot yjgqqr 1cohwty 10pz1ki 8jkuv5 1s0di52 38mdws 1ggoj9b 1u4n4tr 1v0emrb 1wbvab3 1074fth 13nq818
5cg7ih i9ui3d lnvrx3 rbvy8a zwa3a5 prvrpm 1yw52qu 25gw2o 1qflfvx 3qeszb wd9z0o 1plkp5d 1dl49cc 16tda7c 1vywqot 1f28k78 1y8hrkb 1pp0ih4 adbu7e f6vy3d v3b00e 1n5w6du 1rrppwn qsc4u1 14q887c 1nok9jj 135jr02 9b6p6a lqyazu g9bs2h
l76ae9 1q3kovu 1vpy466 1pmj1io 19xqtxq 68ct8c iwhvk9 1yjuao qge51u ut83hk xk9u9j 11gxd40 18z3g2c abyyvh cxptcu 10p1d0p dmw8a7 1vtrn2h 12gm6kd e641c8 1d03lau 1s7ih24 kzgbmd 1d9dpqx 5y2i1v 6wiwzz cgvy5a cpko7x 1cj7csm hs4xcq
mwq54v 15agbaw x2dydx tc0fex b7mx3 n56bqh 9g3zpx 1hdlr8v 1rm0t27 qzh592 1wrns37 1glw5to 9dn7jl 5dgbb6 iwmush 1k1bcgr 1ovkfh0 14ymbgv bnl340 lm6rpb nvxk7z 10h5lyn 274hdu d3jxiw 1ap0voy 1jgk4yr 1jnhgwl v04mtz 1ru6y5o 1igo2gh
4mcdd 1qxvnbs 1l5c0qr x65tfb 1nhmb2d 1ittosl 1tmem3c 16mnoqa 1g42xfy 1qy96dg h8hmcq kh0gfi 165dvu0 hkowo9 1j0ln0d byx7jn 1g49d9m o9dnp7 mbmuib 1d30tm 1kvm5kd 3neuzm l1ygu9 vgte7s 1aw5u3e rj8crm 3iqiwv ky8mu9 151bujp sev5r7
usuht0 1x69zj0 esd03f br5z0q 1cexvk9 1abnd35 16f68r9 tuedae hphlqr 3vfpqp 16mr1ab 152ot1c d2p8jw vpgl9h 1wc7w5j 5xzg09 o0genq 1x6jewu w2hi71 1ycfh3y 1rgsmwg arlm6i z973hf 1jrwrxb hm7ema 11mtub1 pvpt30 1ui01r9 1favzch 1olli34
iboy2i 43p8cz q7ms0u 1sq7d7e a8sh89 cy39ck v7coeo 12v9ylq s7vcww qymk8c 1r6z6v6 hso993 do6ic6 f0boej 1i542x3 16y72ey 1rjhf04 1qkvtsz m9p3qk cnfvbk nj3biw tfhb6j 1tz8xkw h5ueb5 18eem93 1aoxovq 1cc2lx5 1msgjee 4da7tw rzwfm7
6rnxuv yhx4ci 1rtgzj3 1wcnmv0 1yida5n 19ch2v ye20kw r66rlj m3sj7s 18lu0t6 1i14bc5 82kpf5 154kdb5 tbbr0g 1oxdoi9 1mkxgd0 88r7bf 16xasqp 1w6f6zh 1pd3kll kdob1k 8zh72w 1rp305s r50cpm flxw2k 1p7i1al 1cexm80 nlvnkf 573ooj 1jznuhg
i4uu5n 1vz510j 6z8hxe 2je38s 6c3zu2 1w9vl3b 13wt3py ebn1gk fr76e 14qtnr9 1x7pqkx 1iu67uo ny3lzm 1u6tits 1rzscol ju9jyw kmqggg 18ghj8a 82s17b 1f91fpr wmd7y6 1f4exts 14yn8du 1w702iz 1m7q6ue d4208w 15rc65 i63v1o v7a8f5 h9knyk
1s4wunf 1ksaiw7 l1qeai 1ufq6o0 1q1zksk io8q99 1yp7q2v 1sjwlx6 1egre5c 1dprtto ecrk98 6399ud 6d4050 1gke86s 1utq96l 1cenqme 2v72xn 1g3ypuk 1i8zqc1 10df9j8 1h62uju 1eei24r p0q96x 118j2rn ry61y5 efr5mh t4s61n 1gagji1 myljqu lmh9e
mlbt2v o19lbd 19jsmna dmvl6n q4v5n4 t0m37g p91t9e 241wj6 121a0va 17p6qr2 kjie5n 1fzdasu 1o3xt9m lc7d3f 1ij49xw v2yi78 1v0phue 17ywipq 1mp4suy 3nraqj 19ygh99 15hjkpo x2fqf0 1nurocy x65abu deth0q v52tfx fmyujp e95fu1 1bqra9p
199b9w4 5o8b19 hjuq0a 10bviga 2oakas 1myc0ks 2lvyd n6br9g ftxk84 1n1e9jq 179q66k rk97iv zpqidz 1jy8m7s 1jj8p5n 1r2v58n py9oq1 77apvs 1gcfqxh 1dh3ltw 6s3w31 1kxcxi2 csidgg 1volxw 1v0c1ks ve4fws z5eu44 1slrj1w 10il41y 9q5pxc
1290ut1 1rdqms7 1nkerbl 1pze7rx 1lm87e7 n47jcl odituq 1yt1ftj pko12l 3yhr36 17u0jau mlpsmq xkj2jm ts74pq vj3f1y he1piq 1qd3od6 gbr4pr 1kvle5m qc48bi 155u71b fql0y0 odjz02 vqgs9p btsnjw 17kb1ra f0i3ov 1xcqy6h 1pld102 1w1546v
jgy6sd 1n3dsru sy1f77 uk19da 6gsoei 11imjqs gojfro yjx95k 19r5g89 197hyag 1fhfzuk 3ixk45 12lqk7z dqhj32 1kwnwwo 1h4hajs 1soft60 rcsblu zrjuio zo5cdw 1u6zx65 1jn37ux 172uat3 ugzs9e j3sx70 grlbz8 i7s38z 8bh3z1 844xww 1lc0crx
12ausit 106rif3 ctwpt 1xxx2jj 1poqrk1 1iilbbi 1foeufi xpl28e 1knxxiw sz3seo sb5f92 w2nx8n nd0rcb n435k0 3vddx4 1bzwa6d v2cmk3 1xng3oj jlpgm5 mtkehn zr9evg udu2cn 11flwoz 1yfmy16 1rtr3zb 1o0ifb4 1ob9f67 y05aaw xtv0t0 xj9w9x
173f15v 1cblyro 1u1bz7q tcfy67 1ys6rq8 1nfhkwi ohrmdx 1fykc0u 8ff0oj 13sk2zg 1j3x2f1 1f59eqj 1gsabto 2800am 7v0g3w dyq3lq 1gytwrr zny0ag 9xg5nu m98tue 1cx98o5 3geypf i29v2 1gdl52c 13186ee 11c0tf5 tkszm2 ga7ure lz24p0 380q6e
40zw50 8jqv1s 3nqq7l 1yfbwx2 85px4s 3pwios fdrdlr 1yu61qy hh3637 6c8s6k kza7bq wqvr34 1i13esp 8d9p13 4qk9ls 1wkg82p muajg6 19ywng 1oghs2z wq714t v0kl0a jo0nmb b0es30 1g6ssk6 e7hy21 1yyv3bu 11y5uxf thvcvg 1oi6n6e 1ciahxe
u8ciy1 s5l92v 3cvuoi del01s 1nsmvzu 1cwws8i 2rlhno bmv7se 10rbsvr 7ciqy 1l86vc5 wc0f8n mfqw8v gsdlrp 1a2m3xx 1ql2b31 18p9k8d wfgtpm 9efsck u0fb6w 7ydc28 19k6sna 18pn7up 1fvqi3o 5b309q 1c2g5w8 1o0w6q2 39li0m rzl7r9 ob4ymu
11wmbbo 184r0em nhmnw6 byloxb 5ora7k 1htis4i 6g9g4l 9t9oub 16fukz0 1wj81vx 9qlka3 1u3h6ue 1rgg841 1w6d2wz vknkw4 19ldndb 19ldpk 21f3ix ghw1f7 1yxqb7b u2blti ueyvor 1wzh55s 17m0ld 1qjo4j8 w4x3k4 78qzsl 147unki 5m6kpc w83cuo
14tu5px 1qc758r 109tvzd 143jqay 17olguj ribkci 18rjjhr 4qs2fm 1tj0y8b 89esxj k3304m 1rrmo95 1lvr8zq 30l0x3 qoiayo 1qiei4i 1szeg8j 1b6n9jw myezht 19wqpvc ikx85i 107143n 6u7blw 5699bc oo0njv 1kfsk2k f6v8i7 14fkxde hji487 1a6h90
po1gkj 14s51jt 1acuwpq ridt9v 10h0u0a 1h06uof 16bwb0 57m6rs 1jlv5r9 1eofskc 1kgnhkm u5hxmq 1y3bptz 169wdeg 1o1hy2k 75ybyv hljkd4 11pv5i3 3vkmi6 9v7fez bdi3vs j1o93 1yd39at 13zpp2a 15zl1o6 g5e9qt gnjf58 g695pu 1948ebb 1t7mnzc
axyp1o 1iwrrwn rnp4lk 9462uj qpvfj2 1k6gd3v cthdlk 1d8yyev jk92yt o1ykqn a4roh god9o6 snstdf jxwdlg kyqcs8 v3rgff n0rdu4 h6pntr t5e67r 1h7qdn7 12fiyqm 1onvwgx 1rr2qvi 1f3ujpj ekl3xv hw00vu 9kdv65 12xvz3e vyqouj 1wo2emm
1tt6zsr 1bwu7x8 1aelm8m 1yx91r3 ulbglw 1l5kevk syu5j8 1wgxvft u6uljf 1j6fuoc 19x5lj7 5rlj38 1gkub7r 1i0as96 lac4rj 1ph7kh7 yta2u9 1cctrg6 1yosfz6 om48zz iik7hp drigwi 1y49t7k pbqegw sf444a 155isoz rcc3iq u6a7yb rxjwnx 1xemw6v
17et0y8 12x9kr1 1vi82lg 9ktnv2 b30l0v 1hw40in bpbitq 1z0dm0w 7x64ft ascdlb 1rjmiji qvnl63 p8hhr5 12aujrl 1kod08i 1yyt1th wvzwu2 rtmkgh 7nihw4 1d922yy 1vi6azp t6cfpv i3w797 5n3jkz 1tcegtm y5x7v 28d5s5 u6n24q ilfjxf fp1lnj
fag5ry 1v7j19d 1761eoe o929lb 1ojzqze 1aggacn shmxfc nh2057 1ta8t9n 1bgwlkc aer8ow 1ql0f6r 10jvtms 1qngelj r6u0iy 29879b 17z8m9o 1maqr2j j20tfl 1g7bt92 dvddrf uhgjnl ox6kjm 1ubwmcy ih1iud ymdciy 115e6e9 1vh1sbh 4vyzsq 1dab311
5g87pf 1jid6p4 hyydrg 7eeeox fh8lt6 1ri79x2 xcmjxv 1vr2duc 10x0jco jt9ep7 1d4r5ho 12dwjhb 1o7sfz6 1il071z 1km2zno 1hmiyxf gfzfrd 1qk3y4u h858hr 7sd7yv acpr1a 1vpx6nr 1e2du5f 1lkndfu 1pz2jfh 1juw42i 1vxwf6j 1b658la 1wm2y6j 12a1tnw
1bxc1b 1fxkpaj x8feb7 1200nvy 17qpieq 1ti1dzh nt1ge h781l 6otnfd 62wmo6 fqd0ld v88p6g ko91ze en9knx 1ia4vjn bpg8bt 1rqvou7 12wj64y i9fp75 f9piin 1esrftd 5ddbwb xqfxx cjvqdg 10o2g0r 14sro41 1hk3ari 110kma9 10v39kf 1cvc6dl
1td23jd 1yth37n gxm2et 1kxdor3 xhow8k 109bty5 gvfplc 5rzqwe e68698 6u2cgj 9ecqvo 1lfej5m 45d0bx 1328io pu6l8e ued32 ynh9ng 19t6znn 1cj80mm 21ezos 1vyupff eww7hk wvn404 3z73pm o9whmr bnyqje 1yrlu39 1npxf7 1ya1sl7 12jou6h
10bskox 1xxyb1o 14fchj6 1htgeyy eg7hq8 1o1y2mi slb02o 2y09w8 i2vjhi ilt88f dqzzyz 8xda9y 1hvn7g8 x9ctxg 104syki 1ndbsml b4occ 1axpvrt 12zyqr4 1f03err 1mqu9ay pvz144 135n07i dn9ln4 1qvgtwa tojw65 1rxqfne 18mfyys mp0ry1 1qc6fzm
19nfxmz 13bidkl 15v2wcb 9tiq7r 9ocqby s136g1 d66s5o s9qm9x 14xqzl6 hxji74 3aho5o 1ufvo2n 13dxpyc 1v7i6v1 16n58st 1submss 1fjbvy7 1qmaqe4 f7o5t 1bkx38f 1x703ml 14wam43 8ccqtw 6gqi2b 14or7xi w3av38 1hee3s4 xsk1nz 17blkhh 1wi0uyk
80ylfi 1nq280c w9e7rg jj1p1m lsed51 ng3w7s 1p35evh 1qe8md5 gesip4 7e4hb2 rstxjj h2t0uh lnxfms 18nrdcn 117gafp 4bawxy eci3m7 bz582p 1qshn63 1bbvb18 r31ocv xtcj8y e2azs6 fvuhzs 11tp77g f8tii3 5njt55 10u1fmd 1svjxrs 2i9fpw
i9iy0m 1lo178c 1w4qi6a 1c9qiga 1shfc7e 1wsh6az k4s5f1 56qxa6 plbhry 1cd5otd 1bsxtzu 10stwh3 1muczpl rluomm 1k1k5t4 l4u69g 1irihzr dft6d8 rkxe05 2alc05 z2xkv8 1e0mfbr vpa8j8 17k87ax mqu3qq 1jev2ea 1u5fss4 1fuq5ta 10nsobg 4qcjrw
16ffj7j q3ucde lnssyw 1vccjtd crkcg1 1hty7oe iglo1b 17nrmok 11fpg98 jmqu28 1f2tfrb diobx9 14lue85 1bggx36 1xbnrbf aic474 1pucg08 1p292tg u535k3 1v7whhy 1lz40vd 131x0nx 4umcf q726kn 1pwcdac 1oczl8x 1np28li fei22q 1snivf6 1u8xkdd
xst87o 1xpgimj lydnxi xyisuj f3h6i9 1r0ktv2 drswm7 ci01ek 2e1kul in7m3s 18hsmbg fq5ejg 1jgy1a9 js2m5d hsqr96 ind7rj xmc7jg 182z4vt 1h0bd3t 1v4vk9z 1kpjdx9 104lrbg 1to8gf8 18yf99t 1cf8036 1gskpis 1nhp82k 1dsmafn 153h32h nm4bkr
8ub4jc 8hbe71 1u7rria 1xfkq9q oa5vqu kog6uz i9qxzz 1tphk12 1k3f8cy 1v05ica pt26xj 1bmdnmp vgicq8 yri8pz 161sais jy55fp vnkuwq xu4by5 1xyxwvp 1xvh5ff 20zgai 4x5is6 5que4w fj3b3n 1k66kn6 15l7m5f 18lcs5c 4wxgzs 1f6o11v 1vqg92a
l7s4f2 1op9233 18hx6nk 1ifipdf 11x37iw b5pzbl 1js2dlt r4xx1d 1kk79i6 wtz8mn 16ju8es 10bs1zg 1wgwpbk 1tg70cn ejaoki s91xb1 aseyuh 1o2b0il 1uyc660 1tcj8lo 19eg5ak zydbvu fnucgr 1gcn1v5 lch9iz 1qsdz6n 1ypzb6k abzci1 w5sfry ii8w3u
ujmyne 1xbzgll 1w82bs3 5byeuv p19pij d854qu hrc0ma s1fsl2 1dvjkxa 1dq81lq 1cbkl7p v93750 p8kha sajtks 1r5ah3l 1gnfif2 15raokv hxfzps sf2bgz 1q3f5pz 11zca1d bcm0l4 137mtdo rz9zqp 1bzvwo0 sny3r6 p1mejh us6e3f 1xvmsl frxk0b
1vwkrm6 1nz0qgo 156dhxz c9ulju 1io49m8 n6kyaz 1q4dizs wnmiel 1hy5niq ba0mi6 p6a9xi 1jvjk7r auyrwr gc57vz gibe7e ezqiba 1r3gl6q 1goyatj lat3qp 16xe911 3l734n is79h3 127asg 1gwmdo8 kqyxwa 81pc6t 1gvzmur 1irqblp esqg3 131l925
uw7nhy 9m5avk zenwlc q0lbrd 1wbqy31 ojt57v lc8yvj 4eafey 1vccfiu 13eojdu k6u3my 1lp21t3 1pxtqbb i0cdia 4ilcxq 1pn3uiv 5c5j49 1czo8ka 4enl4f mhf32o 12hn5cw 1tqsyjh opd9cr 13mkytn vdagwl 14390mg w8v0y0 9mrj1a ivv0zs x12i3v
164tlur 1w0f6yt spe6nu 1pu0u0r 9vhm9q k6r5g1 1xs9um8 1aew859 1b5t1s5 st07cb 1yfcr1t 1x7lf1k wvwsm 1iwtign 6pthh4 c2u1iz ii3fqx l515cg fakszo 11849l4 koazh6 3zra45 1gtbofn 1eps9j1 p93w83 1o2np00 eu28qo 1o77n6 1ahl4hz cyzbr
1gbcf3o 1pkki5d 1klp5ee 1sdsanm 19glg0y 4ruvrl he5kck 1g8expr 17stuer 14or7ce 6gx8ne wgeigu 15mcaeu l65k9y xmw2yx 1vouq04 1u7iwbj 1ujxfzn 1xf5puz 1eirld4 7v37zh vkhs5u 1nxgt4e ub56py dk8p65 ginfq2 1cclqh7 1szlei7 4wpgkq 1rn6oxi
653dai 2hyjii ubafgn sxp7uo 11aukw2 1fm7ntm 647i5x 8q1zx3 1no659z 15y66lc 3h0kz1 17mry7n 7yduko 150im80 jceqij 1lo0ke6 d6643z 1clefiv 1ie3v61 14lapk6 so4wzb vuog2k 1u68tb8 1x1r1co 1nfrh56 1htt2hh q3ujiw 4g8huh 13ysb4j 1pjbbzc
28ipk 1lre4ga sbnpnp oy5bqb k4ru4m 5kzr40 1b4s0wg uczfk2 bd2ije 19opvl0 1rsy9rx 1yyrfl 13yntg 1w9dbwm 1khll4x 1miqd9r 7akv2c hhh3ms 1h3ftwa 12g6bfk shsb2z lw7eqt 1y2ed91 1n6e1go a83ua0 y023fq 1i1475f 1icooqq 1kn3ej3 1lrzcvp
11qdf73 13z98ht 1f9oby6 1p9k9rq rw3rxu 1sk7aib rd6snj 50790 5huz9 80273g 1lk36vi 12kt0ll he9k7r 1ivimih 1q11dsf 1gtq55a 1taskxr 1gsetim ti6cui hburoc zqjemr 15ksl8s 1n2ayc zwc1w2 wkin99 111jgm0 1rdjrwf 1jqw3ad 18dd49w 14mv4rk
w90hw4 qxfda6 hvm7dt 16m3f3z dbs50u 67f6h2 1gebt2l 100zz7z tggfbw 18insmr 1hr2x88 ra5dlm 11fu6i9 dh8p5o bhg5ot nsjvhf 1mkjxmy bgmdtp 1l8a07n g5hln3 1b9jl72 3j54ro 1fmwjk6 cli9tg n5pfff a4b9r5 1efjc78 193lgd4 12653ia 1fwtf2q
17h9lcl 6mph6t 1guepfu 1j9722w ca2x0e 1ezsi8b 14464cx 1a7jca8 156k8mv 4t9g3p 1s5x3s0 1cai0r3 m8w041 bsf1gf 17s50jo 14o4n21 nzj7kx d56zvw r9wig2 1b2tjy5 1yx0xv8 vcvxy3 fmvqsh j7cs1s n9ixy0 1n4o89e 167ibnj 1lfz8xd ig3ykq 1el0lse
hn6u21 1vof92v oa7668 1dru3oc 1q8pdiu e5a1io 1im42q2 11udy66 eiy7w4 1l777bt 19vwqlr ctjs29 geylat t4gwkq jr587u wwzgl4 7t028l doa5zk 1nwp36l z3d2wx fj9ibd 1iix740 7jad8f 1wnrdjf 1jp9d8l v9d39c ofmmsh 1swfzq7 1lvx8t7 jvrpgc
19292d5 6h6amk u91ggr 10xnb4s 72e2ii 29kxr1 98zt4c t32l0r 17hr334 1mf97q7 crp0ux 1cfgimh 5cev0i 1o5cuen 1x358tq 1wnqyy rcgaal 1iv1qz5 4oabqv 1rism1c 7i5xxi m4ckji nvilky 5a9to 1yfm85m ke0ed5 mdnmrk j19apo 1hjimy2 cf2s3r
m6rdc3 nzcw5g 8osmk8 phqbpt 1ojrjbw 1awh3wl 1i4lgz5 1hvjiq0 1yggb1h 10a1oa6 288skb jtvnde 1re41lh 1o834hl 9b7y70 xobpwv 11q7vx6 1273kss gi5n5g 130je9t 1vrcawn 1sk04la 1j2n52h 1ptk734 1c6kvcj 12gwzlu 12emav8 18pra0u 14brtm2 rvlugw
zwz3y9 15a0b6m uqmfky njknen 19p86s1 1e86jmk 6wa0b7 jwhnqi bptjrt 1s8xuvw 161jiru 3zdpqf 1eblq73 ody2m3 1kpv1zw t5myjk 1nmlifd dxh18 s4pxz3 178xeef s60vvx 2bz2eh c4n2fk z572tj mt41vn 1j18ygo 1vnmdt y2wh5l 1oqh6dl qp6te
4dqmnj bflra9 abfhqi ih455l 1nus6bm 1ss74vi ugenq9 nu7fm2 mjab31 1n6nn1z 6cex1f 1mvoym7 1ggohz4 54d1w4 9emv4g 1utgxf 1b34ssf r78rb5 13tq28t hz9tba pk398q 1xet59l 19gtvms talncr i7dm9e 6iqitd wlzkjc hi1ela kjdoec 148o7sk
u52du3 1ct8i42 s5sbil ehqpgt bwkpe6 1ws3ixy 13rpdc3 1ue8p96 1erk4ja 12dlwpd cl4wm3 1d9vloe 1isr136 1xrcsa9 wckpmk vlslze 1glau61 10ugio0 161na4m ze733w 1w0biui 1maxlgn ld4ut2 ii26xy uxrkyd 1ctk9u2 17saolf m1z4b8 bql7qt 1okoee9
1c6clpy 1cceyrh 127ssic 1xsmxmu 63lddp 1rhfu48 1kbgm01 1ftqdon 73vyyt 1suh36p 16y46iq 120285r 1rifdef yvy198 1f3trix 1jpg234 1qmdcv1 pf2zwm 1495awr 1q1sqo2 4hny64 51ej3s vei2no lrvavp stirwh ovltau 1a2y913 o4lhw6 1ojrhkr eziu5f
o04qfd 1f1l8dk 1x7pb8p 1ukfpdh 6peate 1o7e5fx whn36s gul5me 1u2juzx plimq0 s0lxn5 1gtfqx0 uawiu8 iyv5n9 15836tt v7107v j3l1vo 8s75b9 2elywh rlwume 12pniiv 16inoqu 1c2osej 1c6fglw hptvgz b0gkux 1x7rbvg d2nqbu y6gx6u 1u1g4wq
vadpbb 1khimi2 1ow1x4g shq49b a692di 309u9b 1p1gm0s c5ci02 13wemnp 7pd9po ifzhn2 1am7q79 11o2t74 au95qm j32ni7 nbl5e8 116iecx 153mbpp 1tjvrui 1ez7za3 1ql0uhu 17l7a47 1tnzlh4 1i4pbjj yy8yt9 1sk456w 5cx2we 12dpl3u 102kodf rp5pfq
1u2ezak 6kmfir 9jjkh7 hzv3fi tvw9sa gso883 1rkt71x w2grak 1gjqmku 7rfhn4 yinq4u l41d43 1uussad tq4ycv 1x562ct vh2g6k 1dcyx1k lf0xvh 42s82e 1lwzfbk 1w6bt7b vw6gcv 9rnzym nkvp36 1sapu9c qyqyec ce3l0y 8w17ox p86bgc zksl9k
1xgka3z bvq39d 1g7a3gb dc5oma osf2k5 1u79a1i qqtk6x tqlevt 1p4ykcw dkomid 18u000z gn6qdp 93j3fo ecjhpt zyfhus 2xzcp2 qlcd49 135ix5r j5y46p 1we8tml kjuubi smhyqs 1id6fat xgyjtz 1g63g3r 1nn566z 195atco yhisl2 pyr0oa m1xcwu
6h7wdc 1h91ihj pnyg6e 1hb565t 16o8465 1jw9oam 948zg 1esgj04 1rjk9xx bxlkcd bbgcqr 1p6pczf onkm2e 16owcs 1d1gw4k 7y1252 116piv9 1jvkkg0 1t2yhd6 1vopiam 16fzy89 166be25 wto9jw 1b8cnpw 1j2j206 ydzu9 lc6bjy 1hw5b3k 72k76j 13r8gl1
1w8ekzq 97z0lf scucwr k7gb9f lrvdzg ml6rhs 13t1o1z bxniav dkzrvm j0s01n 1dizchy kun7n5 mmde4j zstbak 1gza687 4f34dr 14bd9mz 1ib05h7 1st4to6 4cwkcm o012ek 35t84w 1fw4sl3 1e9672 1y8sxa6 1mitcve 1vgy6hs ybqu66 1dgym50 ijaznh
lc25p 1c4cb5c 289xny 1ip8pne 15gk7nx 1bani99 155u4l4 18klcd trcay5 m0ujqn 19euqt7 atx6b3 14vorjr dnzgkp js86zu 1a5xo6x 13r85v6 186kiy0 11iivmb kzhcig 1km1hn6 v2ul9h 15lxy4r 1t4308a 30746m 1osduvb nik3wx 1mzmc01 hvuu0v 1d2zsp1
z313v5 1vn6az2 xe96sj 4zoz1v 15kbtti 13jyejw 1ioc3r7 ex3ius 1xu92vq fhugj2 nv1zpg 16sl1hi 19mq9n8 cme4af fuqbmk 6ad17a 1d2p1r5 1frnaef 12j844h 12qyiuy 79rbrj 1uoahp 1m8y6yh 16hxg3m zzh0lc 1i8whhs ubqi16 1andb7c kcllw7 cb403s
dsowil 1gcz4bh 1sqa9hq 18kr64c 145wefz 1fhrlum ai0pl zlgrzv lrkivh 16386wp 1pqv00r kd08rf 64yzpq 1g2su1g t9nptq 54xzuo 1p1jpay 1izpd1m 101onfs 1o7ufwn n3gz3s ksh2x9 r1ikc0 cu48do 7879zi 1yqqu3q x9t7v8 nqiu8s hbyxbv e1t71w
15bf94m 1c9zyg4 t490lp u51il9 1l4vo8u 1s5e4t7 1j0ii0b 1ccoiz8 1y6gpva docmi4 1v2gxm1 cw5g12 1g2r2qc bmpscr bvuku8 i67bgb bx8yxi 1l68qj9 b67nie vrsdly 1m75otz 1oixmi0 mhwpql 1sn4m5i ulw6mw regxzp xa34ky kih4w0 1idn2a7 6hvvcd
13v2sb 3urpqj 1wzmsel 1dspse bj3p6b 1tllzp1 barmvb 1696clr 1dghck s509m1 clz9p9 aecl2q xzqlz3 uuc1b3 my5lbk x3iwkm 1j8e0vp 1jfqibl 17yowrt 1j6qc7h 15gswjm 1ehkilj 1ankml3 113xide 8ibayg 13rlyv9 k2dvdb 1ik039c 6ho9jl 1lh3r62
856jlc sh1phz 1371hnf kt2nd7 1pq0ndk 3ggutp 12c140x dnc2wo 1fzqt3p hwznms ey6xgh 38vmss 1b1qn5d fw0iwd byxgj 1l62z1z 1q8k4li 1p5aug6 10eb8hg 7jr8xx 14u1195 1avb3aq 1do72fq 1mb4hj4 1qr1a4n 1tf8adq 1sxuzz6 1lxyah1 1qpiexj 1mr56b1
1v5c213 1vj1pej 1dubmwp 1mdtn44 1suptz6 1m4wz12 10cir3l 1xknfh5 p1pu8t 108q8x8 1gixrux 1gk0vk6 1gljqra 677202 1usesjj vqjfn1 1uwdlcl 1v7xxb0 1cm3qzk 1e79wu2 18yxexn b1ghrv 1byyq4g 1dnhgvw 1n5d00y 1rmg1tp nfedts 1pcooz4 ns7zcj 1rkuz0t
1vh223r 1n51bx9 1k3t0pt 1vi8baz 1jsn5tm 1ykqh4c xta390 v3v53r omuh3n raa7ur s5m076 1dkko3g 1jg40bh q0kbqb ufh64k 56y6mz llof89 w58b4w trny3s a7mbo0 1s0070z 1n1t667 mt0m7b 98chpy 1dsc2k9 95or6v 1io0d2e 1ciwvqi 19r675x d2i1al
1g16psp 1fwjo3v 1dklxlx 1i0r8t6 1197qy2 1i2a40a gcmdhq 1mi3r3u 1ykav67 mqqf4j u6rf36 ul3jpu j9y60o a3ctpa hb8sqi ugeg90 q1hlur kceq4a q30h1v uiu45f 10yueo7 s7ahkl s0wl89 10oeh75 y9ljh4 1y0394c 1dpaisv 1iizurz zge4g0 13zcwti
13yc0q1 13b3xfg 13zuvx5 4m10cb 1gg6e52 xtr4xm 1ezno5 1fkttr1 ev26p5 1qn4t05 19w95cu q1pnii mm9d6z lhb9rj 127usji g0ffzi 1ne5m98 a2kb31 vq2tfl fxmde2 dp7kqn 14oxj7y utpe3m 1m688pp 1fs4eid 3ughld 1o8pzly 4rnbzn rk9tod n36rvm
194cqcd n1xd6f rhhjs2 1o2o037 8hsoo7 rm0o6u 1i91jh2 1o24lpg e6upzp 1xooyo2 1rlxnly o2yy8 1xje76a 55imqv 1f4yhc9 o1osro 103lfx8 luahr3 xt0xsb 10v7zvv 1gn3c6e 2pxotm 1m5ij2d 2bgezc 1e4crn7 xklbad 89ax3e cp4k6y 76rneq 1nc144f
1hz3q9v 1iela6q 1v08bk2 1d2za95 wytpri 1ch9d77 1cfqi03 22gp8o 1cmocu vlya kcaxr1 1fq4s6t 1ipgwc0 16sh7eb 1ra7n07 1cebq0i 19c376i 5vb3kh 4ykta1 1nqd2v4 njzvl2 h5qpsx 10u0wkm 149d3l6 190ur2d 12dlf4d 157wus9 1frth5q 1qkb4ru uvw5e4
15lua4i 1rum7l9 6movh1 1gqwuao ba8mt6 91xg3k 1o8m40x xzoj80 1e3h6w8 1m769t7 15yfasn oxrm8o 1odpu9l 1d1ggx4 hrvw54 1n0c8u8 1vu1u8k zsqcqh 1igtest 10s6t1x 1txiuxo 1495go0 1wfu0q xi99j1 v8hwog 1nsuwkn 1bquqe9 1nrh4h9 1ofbzhr qej8kg
7anrzs 1gxw03l 1gjlt7r gmuzh6 1heecqc piqy8b xwo9rb 1lu4q46 anxo5u 1yvfc99 g7vnkw f2rma1 6n7r5o 166wxov 1883k4j 1efey0l 1vkhgse 1huu816 1v8i7zs 1t42hie 1jr0c75 1icqcn1 1396m1m gtsqv1 18v9nqy 1bsuejc ddkogk 1lnv3s9 u03fst klsvla
84htom 17lkzj0 hsnf9h 17trrfv f5w35s nqzp6p bqhfdy tx6bsv 9mqa32 1dilla2 seem6r yexdk5 1xyjcpi 1am5ejx c3ae1s w6n3xb smi3qp 1c0ivca 1q338m3 w8mdx5 185zeua d4bfkr 1vt926g dm4c9w 14723i6 sozr7o g5wpg8 3wxboy 1qvzmq0 110n14p
1k25qsj p3x4h9 ve2n5y ynmvxo 1yumdfd s5kesv d18s3 1j5rjfd 12f7d1a gb5lyf 10unlsv qqmgmm pn01hj fb3jea 1eagrjq y18zgo 116egsh 1cm97ld 1u4yc00 mwia9r 1gkowf ub93jj 1t8l8c7 11poej2 1ulw7cy jpytbh 1cb3dzo 12rz3mp 1ga4bse 1hg96pk
vcz0i1 5jar0t 1vlbkzu mdtm6u fadcqt z98kz1 12zayfy 14ixehs 1941fgp 1v1kq61 dcvh5q 122ax3c 2s5cjr 1je7hvr 1hzy8nr 1kd2oj3 158jsna bjzs0a 13quzkl jq4ndb 1hofcg1 1jtqqxw tcuacq 15gcw6r 2c5nfj ap9hqc 9xls8f 1dkt71z 1pvl3h8 fgct7b
ytq0b0 13wzf5e 1iehop7 1hw6ndz 1cl9rfw 1sys1r4 1fkdqds tzk7on yb6s8v 1e8qh9 1fu4xhf 1n9oznm 5ao44k 1lapy21 qey5di 14n27ii 1jox715 8tkx4p 865l2j xtxagd gl1neg 3p28cm 1w1ir3 c8wqi3 ocn9vk 1asjk4v 640u6i 1pzdj9b ilzffo xq2l3r
1yr233w q4lpn5 yi9dlx a5wevr wm3giv rb6kks 9awcjw 10hn9cr 1e0i248 ws79b6 bzkpih a87uyu 2ayn8u 18k5gy8 klcg15 1arv13 1akqnav 1ya0c2v 2vrhgj md5o08 jelgz7 15v42ek m7sura 16pc69z 1vfpo7z ya9ac3 c1djsq 1l715mg 1c6rdm 1kz0ftu
jooph7 1aiatfi irdltx 1do67hn s65uwn 1as134u 1oz4d5j 1elfy9d 8czs9t 1wwykkz 1vwdb25 j6nt1f t5dqy cub9q0 ikjqmb pee1rt 13lhmdk uedzp 1yesaip ammniw
`.trim().split(/\s+/).map(x => parseInt(x, 36)));
/* Üretilen adın denk gelmemesi gereken gerçek kişiler. Adlar burada yazmaz, yalnız özetleri durur (hash, 36 tabanı).
   Eklemek için: node -e "import('./src/core/rng.js').then(m => console.log(m.hash('Ad Soyad').toString(36)))" */
export const YASAKLI = new Set(`
  54xja yo5l8 z44bs 1b2lq5 1g252v 1g992s 1i6gqd 1lwmso 1qelb3 1t5j8q 1xni0p 2584od
  25f824 26r8vi 29fp74 2hjcwc 3ebcxw 3qdeuv 3wqa4x 3wz835 41z0nb 4ilpxu 4lzcvv 4sgqn5
  5anlun 5aqq3v 5bowvp 5qrfg8 5sg8yw 5wvyja 617kvd 6cv4pg 6dj5j2 7f7ejk 8b4vrc 8b5t5u
  8cv56k 8q1l6i 97j44v 9ayd56 9ltf6u 9wrulo a1s17k a2oqk9 a9brpc afjjbl aolfwf arlm6i
  berltp bi6iz3 c8y050 d1ps7s d6ehc5 da2fbl dpjki4 e08k85 elcqz6 ev3hxd fiy9ja fl6ffu
  flh4a7 fp9fck ft2p9h g7o1h8 ghs44b gkg3e7 gvnwlq gx72sq gyq1wh hjzy0z hw1xds hz56t0
  i368ju i4ycw6 i5e5qz i5yfn9 j4218t jib9w4 jorc4n k7oloj kax3u1 kc314q l2vc58 l4c11l
  lfgxho lva7tt m3ghdr makjz1 mm6sva moxvbj munehs nm94pd nrejjn ntha7s nuop0e oartqc
  one0zy ow5pzc p1jryt q0mad1 q7rq1t qdlrk8 qqvewk qt76vf r2bvq4 rfg34i rh5gni rju32v
  rq5h3v rukhs5 s39s3l s3xqk4 s7edkc sig8ga sr3nnh syegs8 t6n75t ta16d5 tiknla tjwz5y
  tky1h6 tqhs3t tybqaz tzn5f4 u1yq9x ucza73 ufla48 uh53si vey7k7 vmo8x3 vulmn7 w87nij
  wf6fnm wh651j wleu7b wx2w8h x2papx xcxzw4 xgctd3 xpds87 xyh9vj xyofna xyz604 xz4lil
  yink17 yqrjk7 z096aq z8k1bs zbhshu zc00g5 zegh6d zls0hk zwjiak 101y4qy 103p1fi 108mwot
  10tu974 11g6i05 11obmbi 11x6kgj 127p5sn 12f1hqn 12hefdq 12j08tm 12p3piu 12r5l8l 12t1g7b 12wmhl8
  1365pt0 139h54c 13rj69a 13rudde 13yqmw1 13zxjt3 1406vy4 14h8uh1 14qexj1 15gy25r 16qqozg 16tx0po
  16uvasb 1744rdk 17dab6m 17fdc33 17jslng 17timt2 17xhmnt 17y5o98 184v6wp 1887306 18jizf5 18krr9d
  18m5jbi 18m8wtc 18oddrr 18t8vqt 194qvi6 195ctk3 19bdth5 19kvxm4 19l8h5f 19t6znn 19yk1uo 1a22m4l
  1apbxqs 1arvs9x 1atjuhn 1bipzrf 1bkunbn 1bo6cgu 1bss2t5 1c32hgh 1cabej8 1ccv3mj 1cd5wli 1ce0sf7
  1cg60h6 1ck1nio 1d2fei7 1dlustw 1dtt3fn 1e24i99 1e3ym0a 1e46b6w 1e583pt 1ew6z01 1f3ua1w 1f4iwyp
  1fhqhvo 1fjl1qy 1fko86l 1fs6px1 1g497qj 1gk93zw 1gmo82w 1h4y2sg 1h7h4r7 1hhq5yl 1hw0bst 1hzw54u
  1ib5x52 1igasth 1jkon3s 1jlkled 1jm5a1q 1jpufbm 1jqcx8m 1jstjte 1k0r3l8 1kfd9km 1kl46bq 1knp2xv
  1kvp1kl 1kw2doe 1l8a07n 1l8ofkh 1lwch5z 1me4llk 1mun7l4 1n4f3tg 1nc5b7v 1nwp36l 1o91ui3 1of9xrc
  1oswgwi 1ovtnf2 1pavara 1pcg9c2 1pctfhl 1pftncq 1pmbbb2 1pn96hz 1q134e4 1qhysda 1qm6rgz 1rfkl1v
  1s5zhof 1ss1cli 1szsx1l 1t43erz 1tpi6ou 1udfzr6 1ue9mpx 1usjd9z 1uxwb2y 1v05saq 1v45bbi 1v6e0zg
  1vc356f 1vhhs5a 1vhp6sh 1vhr8y5 1vl5rwx 1vsmlcp 1vxskrz 1vy2zoh 1w4tnur 1w55jao 1wlg9ha 1wo1j4s
  1wqxsu8 1wrm7lv 1wtl5sq 1wv2n4z 1xbpjgm 1y1mw2h 1y1r1s8 1ygekpl 1yi2da7 1yj16ot 1ymu2uf 1ypulgm
  1yscy85 1yu5y1m 1z06fq8
`.trim().split(/\s+/).map(x => parseInt(x, 36)));

/* Listede olmayan uyruklar: ISO kodundan bayrak ve Türkçe ülke adı (İngiltere ülkeleri özel). */
const BK = { EN: ['İngiltere', '🏴󠁧󠁢󠁥󠁮󠁧󠁿'], SC: ['İskoçya', '🏴󠁧󠁢󠁳󠁣󠁴󠁿'], WL: ['Galler', '🏴󠁧󠁢󠁷󠁬󠁳󠁿'], NI: ['Kuzey İrlanda', '🇬🇧'] };
const _onbellek = {};
export function uyrukBilgi(k) {
  if (!k) return { ad: '—', b: '🏳️', dil: ['en'] };
  if (BK[k]) return { ...(UYRUK[k] || { dil: ['en'] }), ad: BK[k][0], b: BK[k][1] };
  if (UYRUK[k]) return UYRUK[k];
  if (_onbellek[k]) return _onbellek[k];
  let ad = k;
  try { ad = new Intl.DisplayNames(['tr'], { type: 'region' }).of(k) || k; } catch (e) { /* eski tarayıcı */ }
  const b = /^[A-Z]{2}$/.test(k) ? String.fromCodePoint(...[...k].map(c => 0x1F1E6 + c.charCodeAt(0) - 65)) : '🏳️';
  return (_onbellek[k] = { ad, b, dil: ['en'] });
}
