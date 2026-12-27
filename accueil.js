const CHAINES = [
  { nom: "Télé Sahel", texte: "La chaîne de télévision nationale", url: RTN.teleSahel, action: "Regarder" },
  { nom: "Tal TV", texte: "La chaîne satellitaire de la RTN", url: RTN.talTv, action: "Regarder" },
  { nom: "Voix du Sahel", texte: "La radio nationale", url: "https://rtn.ne/ecouter.php", action: "Écouter" },
];
$("#liste-chaines").innerHTML = CHAINES.map((c) => `<li><h3>${esc(c.nom)}</h3><p>${esc(c.texte)}</p>${lien(c.url, `${c.action} ${esc(c.nom)}`)}</li>`).join("");
$("#partage").href = lienPartage("KASARMU : la télévision, la radio, l'actualité et le sport du Niger, où que vous soyez.");

// L'événement du moment prend place dans l'accueil, puis disparaît une fois terminé.
let dernier = null;
function afficherEvenement() {
  const now = maintenant();
  const { enCours, prochain } = etat(now);
  const cle = `${enCours?.debut}|${enCours?.video}|${prochain?.debut}|${jourCle(now)}`;
  if (cle === dernier) return;
  dernier = cle;
  // Après la finale, le champion reste à l'honneur jusqu'à la date choisie dans CHAMPION.
  const sacre = !prochain && !enCours && CHAMPION && now < new Date(CHAMPION.accueil + "T23:59:59+01:00");
  const actif = !!(enCours || prochain || sacre);
  signalerDirect(enCours);
  // Pendant une séance, le direct passe tout en haut de l'accueil et remplace le bandeau.
  const une = $("#une");
  une.hidden = !enCours;
  une.firstElementChild.innerHTML = enCours ? vueSession(enCours, "h2") : "";
  $("#embleme").innerHTML = `<svg viewBox="0 0 128 120" aria-hidden="true"><path d="M12 14h23v92H12zM74 14h31L61 60l44 46H74L35 65V55z"/></svg>
    ${actif ? `<a class="soleil" href="kokowa.html"><img src="https://i.ytimg.com/vi/${sacre ? `${CHAMPION.video}/hq3` : "RIYomAEHjpw/hq1"}.jpg"${sacre ? ` class="sacre"` : ""} alt="Kokowa : le Sabre national à ${esc(EDITION.ville)}" width="480" height="360"></a>` : `<span class="soleil"></span>`}`;
  const bloc = $("#evenement");
  bloc.hidden = !!enCours || !(prochain || sacre);
  if (bloc.hidden) return;
  if (sacre) {
    bloc.firstElementChild.innerHTML = `<div><h2>Kokowa : ${esc(CHAMPION.nom)} est le nouveau roi des arènes</h2>
      <p>Le lutteur de ${esc(CHAMPION.region)} a battu ${esc(CHAMPION.battu)} en finale du Sabre national ${EDITION.annee}, à ${esc(EDITION.ville)}.</p></div>
    <a class="bouton" href="kokowa.html">Finale et résultats</a>`;
    return;
  }
  bloc.firstElementChild.innerHTML = `<div><h2>Kokowa : le Sabre national à ${esc(EDITION.ville)}</h2>
      <p><strong>${esc(quand(prochain, now))}</strong>, heure du Niger. ${esc(prochain.titre)}. ${esc(prochain.detail)}.${prochain.confirme ? "" : " Horaire indicatif."}</p></div>
    <a class="bouton" href="kokowa.html">Voir le programme</a>`;
}

const PAS = 12;
let filtre = "tout", nombre = PAS;
function afficherActus() {
  const liste = ACTUALITES.articles.filter((a) => filtre === "tout" || a.sport);
  $("#liste-actus").innerHTML = liste.slice(0, nombre).map((a) => `<li><a href="${esc(a.lien)}" target="_blank" rel="noopener">${esc(a.titre)}</a>
    <span>${esc(a.source)}, ${esc(jourTexte(new Date(a.date)))}</span></li>`).join("") || `<li>Aucun titre récent dans cette rubrique.</li>`;
  $("#plus").hidden = liste.length <= nombre;
}
const maj = new Date(ACTUALITES.maj);
$("#maj").textContent = `Titres de l'Agence Nigérienne de Presse et du Sahel. Mise à jour : ${jourTexte(maj)} à ${heure(maj)}.`;
document.querySelector(".filtres").addEventListener("click", (e) => {
  const b = e.target.closest("button");
  if (!b) return;
  filtre = b.dataset.f;
  nombre = PAS;
  document.querySelectorAll(".filtres button").forEach((x) => x.setAttribute("aria-pressed", x === b));
  afficherActus();
});
$("#plus").addEventListener("click", () => {
  const debut = nombre;
  nombre += PAS;
  afficherActus();
  document.querySelectorAll("#liste-actus a")[debut]?.focus();
});

afficherEvenement();
afficherActus();
setInterval(afficherEvenement, 15000);
const actualiser = () => chargerDirects().then(afficherEvenement);
actualiser();
setInterval(actualiser, 60000);
