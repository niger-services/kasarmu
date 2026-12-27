/* ============================================================
   TOUT CE QUE TU DOIS METTRE À JOUR EST DANS CE FICHIER.

   1. DIRECT : rien à faire. Le site trouve seul le direct Kokowa de la RTN.
      En secours seulement, colle un lien YouTube dans "video" du bon créneau :
         video: "https://www.youtube.com/watch?v=XXXXXXXXXXX"

   2. HORAIRES : corrige "debut" et "fin" (heure du Niger, +01:00) et
      mets confirme: true quand l'heure est officielle.

   3. RÉSULTATS : chaque tour a son bloc dans RESULTATS, avec une ligne par combat :
         ["Vainqueur", "Battu", "précision facultative"],

   4. CHAMPION : une fois la finale jouée, remplis CHAMPION et ajoute sa ligne en haut de PALMARES.
      Pour une nouvelle édition, remets CHAMPION à null.
   ============================================================ */

const ENTREPRISE = {
  nom: "KASARMU", telephone: "+227 91 09 57 42", email: "nigerservices227@gmail.com",
};

// Code GoatCounter pour compter les visites, par exemple "kasarmu". Vide : rien n'est compté.
const COMPTEUR = "kasarmu";

// true : le site s'ouvre sur la page Kokowa. false : il s'ouvre sur l'accueil.
const KOKOWA_PAR_DEFAUT = true;

const EDITION = {
  numero: 47, annee: 2026, ville: "Zinder", arene: "Arène Langa-Langa",
  debut: "2026-12-22", fin: "2026-12-27",
};

// Affiché en tête de la page Kokowa, et sur l'accueil jusqu'à la date "accueil".
const CHAMPION = {
  nom: "Aïbo Hassane", region: "Maradi", battu: "Zakirou Zakari", accueil: "2027-01-31",
  texte: "Il remporte son premier Sabre national à l'arène Langa-Langa, avec 25 millions de francs CFA et un cheval. Finaliste malheureux de la 42e édition, il avait aussi gagné la Coupe Airtel Kokowa en 2025 et 2026.",
  video: "Av4-SEpGqs0", duree: "24 min",
};

// Remplis ceci dès que la prochaine édition est annoncée.
const PROCHAINE_EDITION = { numero: 48, annee: null, ville: null, dates: null };

const RTN = {
  teleSahel: "https://rtn.ne/direct.php?chaine=telesahel",
  talTv: "https://rtn.ne/direct.php?chaine=taltv",
  youtube: "https://www.youtube.com/@RTN-Niger/streams",
};

const CRENEAUX = [
  { titre: "Cérémonie d'ouverture", detail: "Lancement de la 47e édition",
    debut: "2026-12-22T15:38:00+01:00", fin: "2026-12-22T18:30:00+01:00", confirme: true,
    video: "https://www.youtube.com/watch?v=rT7rdJy4x3k" },
  { titre: "1re journée, matin", detail: "Premier groupe de 40 lutteurs",
    debut: "2026-12-23T08:30:00+01:00", fin: "2026-12-23T13:30:00+01:00", confirme: false,
    video: "https://www.youtube.com/watch?v=RIYomAEHjpw" },
  { titre: "1re journée, après-midi", detail: "Deuxième groupe de 40 lutteurs",
    debut: "2026-12-23T15:30:00+01:00", fin: "2026-12-23T20:00:00+01:00", confirme: false, video: "https://www.youtube.com/watch?v=j5T_YlU39-Q" },
  { titre: "2e journée, matin", detail: "De 40 à 20 lutteurs",
    debut: "2026-12-24T08:30:00+01:00", fin: "2026-12-24T13:30:00+01:00", confirme: false, video: "https://www.youtube.com/watch?v=UU17HSLings" },
  { titre: "2e journée, après-midi", detail: "De 40 à 20 lutteurs",
    debut: "2026-12-24T15:30:00+01:00", fin: "2026-12-24T20:00:00+01:00", confirme: false, video: "https://www.youtube.com/watch?v=w6eIovz4HPw" },
  { titre: "3e journée, matin", detail: "De 20 à 10 lutteurs",
    debut: "2026-12-25T08:30:00+01:00", fin: "2026-12-25T13:30:00+01:00", confirme: false, video: "https://www.youtube.com/watch?v=xQE3xNADbmo" },
  { titre: "3e journée, après-midi", detail: "De 20 à 10 lutteurs",
    debut: "2026-12-25T15:30:00+01:00", fin: "2026-12-25T20:00:00+01:00", confirme: false, video: "https://www.youtube.com/watch?v=snxazKoKXy0" },
  { titre: "4e journée, matin", detail: "Deux combats pour compléter les quarts",
    debut: "2026-12-26T08:30:00+01:00", fin: "2026-12-26T13:30:00+01:00", confirme: false, video: "https://www.youtube.com/watch?v=LViUhAHZjV0" },
  { titre: "Quarts de finale", detail: "De 8 à 4 lutteurs",
    debut: "2026-12-26T15:30:00+01:00", fin: "2026-12-26T20:00:00+01:00", confirme: false, video: "https://www.youtube.com/watch?v=Wyusdfuy8XI" },
  { titre: "Demi-finales", detail: "Puis le combat pour la 3e place",
    debut: "2026-12-27T08:00:00+01:00", fin: "2026-12-27T11:00:00+01:00", confirme: true, video: "https://www.youtube.com/watch?v=NtVGd_wznI0" },
  { titre: "Finale", detail: "Aïbo Hassane bat Zakirou Zakari",
    debut: "2026-12-27T11:00:00+01:00", fin: "2026-12-27T13:30:00+01:00", confirme: true, video: "https://www.youtube.com/watch?v=Av4-SEpGqs0" },
];

// Sources : ANP, Le Sahel et la RTN. [vainqueur, battu, précision]
const RESULTATS = [
  { tour: "Finale", jour: "2026-12-27", majeur: true, note: "", combats: [
    ["Aïbo Hassane", "Zakirou Zakari"],
  ] },
  { tour: "3e place", jour: "2026-12-27", majeur: true, note: "", combats: [
    ["Mourtala Abdou", "Lawali Maïgari"],
  ] },
  { tour: "Demi-finales", jour: "2026-12-27", majeur: true, note: "", combats: [
    ["Aïbo Hassane", "Lawali Maïgari", "2 min 48 s"],
    ["Zakirou Zakari", "Mourtala Abdou", "3 min 40 s"],
  ] },
  { tour: "Quarts de finale", jour: "2026-12-26", majeur: true, note: "", combats: [
    ["Aïbo Hassane", "Abdoulaye Tambaye"],
    ["Zakirou Zakari", "Bello Illa"],
    ["Lawali Maïgari", "Sadou Bagouma"],
    ["Mourtala Abdou", "Moustapha Altinine"],
  ] },
  { tour: "4e journée, matin", jour: "2026-12-26", majeur: false, note: "Les six autres lutteurs invaincus étaient exemptés.", combats: [
    ["Aïbo Hassane", "Issiakou Moussa", "36 s"],
    ["Zakirou Zakari", "Kadri Abdou dit Issaka Issaka", "sur avertissement"],
  ] },
  { tour: "3e journée", jour: "2026-12-25", majeur: false, note: "Qualifiés de l'après-midi : Abdoulaye Tambaye, Aïbo Hassane, Mourtala Abdou, Sadou Bagouma et Issiakou Moussa. Le détail de ces combats n'a pas été publié.", combats: [
    ["Zakirou Zakari", "Mansour Issa"],
    ["Kadri Abdou dit Issaka Issaka", "Siradji Tahirou", "49 s"],
    ["Moustapha Altinine", "Sitou Ibrahim", "39 s"],
    ["Lawali Maïgari", "Ali Seyni", "3 min 20 s"],
    ["Bello Illa", "Siradji Batouré"],
  ] },
  { tour: "2e journée", jour: "2026-12-24", majeur: false, note: "Kabirou Gali et Abdoul Salam Soumaila se sont aussi affrontés, mais les sources se contredisent sur le vainqueur.", combats: [
    ["Lawali Maïgari", "Abba Ibrahim, champion 2024"],
    ["Moustapha Altinine", "Noura Hassane, tenant du titre"],
    ["Aïbo Hassane", "Sani Oumarou", "17 s"],
    ["Siradji Batouré", "Massaoudou Zakari"],
    ["Mansour Issa", "Salha Mamane", "aux avertissements"],
    ["Bello Illa", "Tazdine Laminou"],
    ["Zakirou Zakari", "Abdoul Wahid Tamakas", "55 s"],
    ["Kadri Abdou dit Issaka Issaka", "Marwane Maman Bello"],
    ["Ali Seyni", "Oumarou Abdou Hadi"],
    ["Hamissou Hassane", "Matti Souley"],
    ["Sadou Bagouma", "Assoumane Bizo"],
    ["Mourtala Abdou", "Moutari Mamane"],
    ["Abdoulaye Tambaye", "Roufay Goga"],
    ["Issiakou Moussa", "Tsahirou Kalgo"],
    ["Hassane Adamou", "Barham Zakou"],
    ["Sitou Ibrahim", "Silaou Souley"],
    ["Habibou Moussa", "Lawali Moussa"],
    ["Nazifi Ibrahim", "Moussa Ousseini"],
    ["Siradji Tahirou", "Ousseini Maharazou"],
  ] },
  { tour: "1re journée", jour: "2026-12-23", majeur: false, note: "Zakirou Zakari s'est aussi qualifié le matin. Le nom de son adversaire n'a pas été publié.", combats: [
    ["Abba Ibrahim", "Hadi Abdou"],
    ["Nazifi Ibrahim", "Ali Yaro"],
    ["Lawali Moussa", "Abdourahamane Seydou", "18 s"],
    ["Moussa Ousseini", "Baki Oumarou"],
    ["Roufay Goga", "Tassiou Ibrahim"],
    ["Siradji Tahirou", "Habibou Ado Jigo"],
    ["Abdoul Wahid Tamakas", "Rabiou Abdou"],
    ["Sitou Ibrahim", "Idi Yaro"],
    ["Ousseini Maharazou", "Maman Ibrahim"],
    ["Silaou Souley", "Lawali Abdou"],
    ["Abdoulaye Tambaye", "Ali Ado"],
    ["Kadri Abdou dit Issaka Issaka", "Abdourahamane Rabe"],
    ["Sani Oumarou", "Lawali Oumarou"],
    ["Massaoudou Zakari", "Hafissou Hassan"],
    ["Issiakou Moussa", "Massoudou Issoufou"],
    ["Habibou Moussa", "Tsahirou Mai Lele"],
    ["Hassane Adamou", "Nouhou Sahabi"],
    ["Moustapha Altinine", "Chaibou Argi", "disqualification"],
    ["Abdoul Salam Soumaila", "Mamouda Issoufou"],
    ["Marwane Maman Bello", "Ayouba Hassane"],
    ["Barham Zakou", "Ousmane Hassan dit Janvier, ancien champion"],
    ["Matti Souley", "Anass Adamou"],
    ["Salha Mamane", "Hakilou Bouye"],
    ["Oumarou Abdou Hadi", "Kamilou Lawan"],
    ["Noura Hassane", "Aboubacar Soufiane"],
    ["Assoumane Bizo", "Afissou Ayouba"],
    ["Aïbo Hassane", "Ridouane Saidou"],
    ["Lawali Maïgari", "Alio Oumarou"],
    ["Mansour Issa", "Halirou Aminou"],
    ["Sadou Bagouma", "Tassiou Souley"],
    ["Siradji Batouré", "Sani Abou"],
    ["Moutari Mamane", "Hamza Mahamadou"],
    ["Bello Illa", "Idi Chaibou Nabagaoura"],
    ["Mourtala Abdou", "Halirou Talatou"],
    ["Hamissou Hassane", "Jamilou Bokoye"],
    ["Tsahirou Kalgo", "Abdoul Aziz Chago Iyo"],
    ["Kabirou Gali", "Abani Issoufou"],
    ["Ali Seyni", "Abahidou Alio"],
    ["Tazdine Laminou", "Hassane Moutari"],
  ] },
];

const VIDEOS = [
  { id: "Av4-SEpGqs0", titre: "Finale : Aïbo Hassane bat Zakirou Zakari", duree: "24 min" },
  { id: "NEbFEJipl3I", titre: "3e place : Mourtala Abdou bat Lawali Maïgari", duree: "9 min" },
  { id: "8p_a5yDGjCk", titre: "Demi-finale : Aïbo Hassane bat Lawali Maïgari", duree: "7 min" },
  { id: "NtVGd_wznI0", titre: "Demi-finales, 3e place et finale en intégralité", duree: "4 h 22" },
  { id: "Wyusdfuy8XI", titre: "Quarts de finale, Zinder 2026", duree: "2 h 06" },
  { id: "rT7rdJy4x3k", titre: "Cérémonie d'ouverture, Zinder 2026", duree: "2 h 49" },
];

// Palmarès : ANP (1975-2023, 2024, 2025, 2026). [année, vainqueur, région, ville si connue]
const PALMARES = [
  [2026, "Aïbo Hassane", "Maradi", "Zinder"],
  [2025, "Noura Hassane", "Tahoua", "Tahoua"],
  [2024, "Abba Ibrahim", "Niamey", "Dosso"],
  [2023, "Issaka Issaka", "Dosso", "Agadez"],
  [2022, "Issaka Issaka", "Dosso"],
  [2021, "Issaka Issaka", "Dosso", "Niamey"],
  [2020, "Ousmane Hassan", "Tillabéri"], // région déduite du total par région de l'ANP
  [2019, "Issaka Issaka", "Dosso", "Tillabéri"],
  [2018, "Tassiou Sani", "Zinder"],
  [2017, "Yahaya Kaka", "Tahoua"],
  [2016, "Issaka Issaka", "Dosso"],
  [2015, "Issaka Issaka", "Dosso", "Agadez"],
  [2014, "Yacouba Adamou", "Niamey"],
  [2013, "Alio Salaou", "Zinder"],
  [2012, "Laminou Maidabba", "Agadez"],
  [2011, "Oumarou Bindigaou", "Maradi"],
  [2010, "Laminou Maidabba", "Agadez"],
  [2009, "Laminou Maidabba", "Agadez"],
  [2008, "Harouna Abdou", "Tahoua"],
  [2007, "Harouna Abdou", "Tahoua"],
  [2006, "Oumarou Bindigaou", "Maradi"],
  [2003, "Mahamadou Abdoul Karim", "Niamey"],
  [2002, "Balla Harouna", "Zinder"],
  [2001, "Hassane Adamou", "Tahoua"],
  [2000, "Issa Kazagourou", "Tahoua"],
  [1999, "Balla Harouna", "Zinder"],
  [1998, "Mahamadou Idi", "Tahoua"],
  [1996, "Balla Harouna", "Zinder"],
  [1995, "Badamassi Alassane", "Zinder"],
  [1994, "Labo Maïkafo", "Maradi"],
  [1993, "Badamassi Alassane", "Zinder"],
  [1992, "Labo Maïkafo", "Maradi"],
  [1991, "Ada Masko", "Maradi"],
  [1990, "Mahamadou Idi", "Tahoua"],
  [1989, "Sani Moumouni", "Maradi"],
  [1987, "Naroua Sanou", "Niamey"],
  [1986, "Ousseini M. Kataki", "Tahoua"],
  [1984, "Issoufou Aboubacar", "Tahoua"],
  [1983, "Kassou Kazouga", "Tahoua"],
  [1982, "Langa Langa", "Zinder"],
  [1981, "Balla Kado", "Zinder"],
  [1980, "Yacouba A. Kantou", "Maradi"],
  [1979, "Salma Dan Rani", "Dosso"],
  [1978, "Yacouba A. Kantou", "Maradi"],
  [1977, "Yacouba A. Kantou", "Maradi"],
  [1976, "Salma Dan Rani", "Dosso"],
  [1975, "Yacouba A. Kantou", "Maradi"],
];

// Liste publiée par l'ANP le 22 décembre 2026.
const LUTTEURS = {
  matin: ["Mahamadou Zakari Yaou","Abdouramane Rabe","Hassan Adamou","Sittou Ibrahim","Rabiou Aminou Kan Koura","Moustapha Alitinin","Roufay Salissou Goga","Manman Ibrahim","Mamouda Issoufou","Ali Ado","Hafissou Hassan","Abdouramane Seydou","Lawali Oumarou","Moussa Ousseini","Nouhou Sahabi","Hadi Abdou","Abdoul Wahid Tamakas","Tassiou Ibrahim","Abdoulaye Tamaby","Kadri Abdou","Issakou Moussa","Zakirou Zakari","Siraji Tsahirou","Idi Yaro","Habibou Moussa","Abdoul Salam Soumaila","Baki Oumarou","Silaou Souley","Tsahirou May Lele","Abba Ibrahim","Habibou Ado Jigo","Nazifi Ibrahim","Chaibou Argi","Ali Yaro","Lawali Abdou Koumassi","Lawali Moussa","Massaoudou Zakari Yaou","Ousseini Maarazou","Sani Oumarou","Massoudou Issoufou"],
  soir: ["Hamza Mahamadou","Jamilou Bakoy","Hakilou Ngouy","Azaidou Alio","Barham Zakari","Tassiou Souley","Abdoul Aziz Chagon Iyo","Hafissou Ayouba","Sani Abou","Oumarou Abdou Hadi","Mourtala Abdou","Kabirou Ghali","Ayouba Hassan","Idi Chaibou Mani","Assouman Bizo","Alio Oumarou","Hassan Moutari","Hamissou Hassan","Ousmane Hassan","Moutari Abdouramane","Salha Manman","Anas Adamou","Kamilou Lawan","Halirou Aminou","Marwane Manman Bello","Mansour Issa","Sadou Bagouma","Halirou Talatou","Lamine Chaibou","Siraji Batoure","Noura Hassan","Ali Seyni","Tsahirou Kalgo","Abani Issoufou","Lawali Maigari","Ridouane Seydou","Bello Illa","Aboubacar Soufiane","Aibo Hassan","Maty Souley"],
};
