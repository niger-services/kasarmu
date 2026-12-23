/* ============================================================
   TOUT CE QUE TU DOIS METTRE À JOUR EST DANS CE FICHIER.

   1. DIRECT : rien à faire. Le site trouve seul le direct Kokowa de la RTN.
      En secours seulement, colle un lien YouTube dans "video" du bon créneau :
         video: "https://www.youtube.com/watch?v=XXXXXXXXXXX"

   2. HORAIRES : corrige "debut" et "fin" (heure du Niger, +01:00) et
      mets confirme: true quand l'heure est officielle.

   3. RÉSULTATS : ajoute une ligne dans RESULTATS, par exemple :
         { jour: "2026-12-23", vainqueur: "Nom", battu: "Nom" },
   ============================================================ */

const ENTREPRISE = {
  nom: "KASARMU", telephone: "+227 91 09 57 42", email: "nigerservices227@gmail.com",
};

// Code GoatCounter pour compter les visites, par exemple "kasarmu". Vide : rien n'est compté.
const COMPTEUR = "kasarmu";

const EDITION = {
  numero: 47, annee: 2026, ville: "Zinder", arene: "Arène Langa-Langa",
  debut: "2026-12-22", fin: "2026-12-27",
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
    debut: "2026-12-23T15:30:00+01:00", fin: "2026-12-23T20:00:00+01:00", confirme: false, video: "" },
  { titre: "2e journée, matin", detail: "De 40 à 20 lutteurs",
    debut: "2026-12-24T08:30:00+01:00", fin: "2026-12-24T13:30:00+01:00", confirme: false, video: "" },
  { titre: "2e journée, après-midi", detail: "De 40 à 20 lutteurs",
    debut: "2026-12-24T15:30:00+01:00", fin: "2026-12-24T20:00:00+01:00", confirme: false, video: "" },
  { titre: "3e journée, matin", detail: "De 20 à 10 lutteurs",
    debut: "2026-12-25T08:30:00+01:00", fin: "2026-12-25T13:30:00+01:00", confirme: false, video: "" },
  { titre: "3e journée, après-midi", detail: "De 20 à 10 lutteurs",
    debut: "2026-12-25T15:30:00+01:00", fin: "2026-12-25T20:00:00+01:00", confirme: false, video: "" },
  { titre: "4e journée, matin", detail: "Deux combats pour compléter les quarts",
    debut: "2026-12-26T08:30:00+01:00", fin: "2026-12-26T13:30:00+01:00", confirme: false, video: "" },
  { titre: "Quarts de finale", detail: "De 8 à 4 lutteurs",
    debut: "2026-12-26T15:30:00+01:00", fin: "2026-12-26T20:00:00+01:00", confirme: false, video: "" },
  { titre: "Demi-finales", detail: "De 4 à 2 lutteurs",
    debut: "2026-12-27T08:30:00+01:00", fin: "2026-12-27T13:30:00+01:00", confirme: false, video: "" },
  { titre: "Finale", detail: "Le sacre du Sarkin Kokowa",
    debut: "2026-12-27T15:30:00+01:00", fin: "2026-12-27T20:00:00+01:00", confirme: false, video: "" },
];

const RESULTATS = [];

const VIDEOS = [
  { id: "rT7rdJy4x3k", titre: "Cérémonie d'ouverture, Zinder 2026", duree: "2 h 49" },
  { id: "RIYomAEHjpw", titre: "Combats de la matinée, Zinder 2026", duree: "11 min" },
  { id: "i-Z16mV9eIs", titre: "Coup d'envoi du Sabre national à Zinder", duree: "12 min" },
  { id: "kwdToFBT288", titre: "Arrivée des autorités à Zinder", duree: "5 min" },
  { id: "Es9velPkGC0", titre: "Championnat national, Niamey, novembre 2026", duree: "1 h 21" },
  { id: "Q2hsWZKL8DE", titre: "Kokowa d'Agadez 2025 : 3e place et finale", duree: "24 min" },
];

// Palmarès : ANP (1975-2023, 2024, 2025). [année, vainqueur, région, ville si connue]
const PALMARES = [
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
