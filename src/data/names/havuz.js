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

/* Üretilen adın denk gelmemesi gereken gerçek kişiler. Adlar burada yazmaz, yalnız özetleri durur (hash, 36 tabanı).
   Eklemek için: node -e "import('./src/core/rng.js').then(m => console.log(m.hash('Ad Soyad').toString(36)))" */
/* rakip hocalara verilmeyen adlar (tanınmış hoca ya da oyuncu adına denk gelenler): FNV özetleri, 36 tabanında. YASAKLI'dan ayrı durur,
   çünkü o liste değişirse eski kayıtların tohumlu dünyaları kayar. */
export const HOCA_YASAK = new Set(`
0`.trim().split(/\s+/).map(x => parseInt(x, 36)));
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
