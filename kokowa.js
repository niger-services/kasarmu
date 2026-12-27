const texteProchaine = () => {
  const p = PROCHAINE_EDITION;
  return `<strong>${p.numero}e édition${p.ville ? ` à ${esc(p.ville)}` : ""}</strong>${p.dates ? esc(p.dates) : "Les dates et la ville hôte seront publiées dès leur annonce officielle."}`;
};

function vueChampion() {
  const c = CHAMPION, titre = `Finale : ${c.nom} bat ${c.battu}`;
  return `<div><h1>${esc(c.nom)}, roi des arènes ${EDITION.annee}</h1>
      <p class="chapo">Le lutteur de ${esc(c.region)} a battu ${esc(c.battu)} en finale de la ${EDITION.numero}e édition du Sabre national, à ${esc(EDITION.ville)}. ${esc(c.texte)}</p>
      <div class="actions"><button type="button" class="bouton" data-id="${c.video}" data-titre="${esc(titre)}">Revoir la finale</button><a class="bouton second" href="#resultats">Tous les résultats</a></div>
      <p class="prochain">${texteProchaine()}</p></div>
    <div class="arene"><button type="button" data-id="${c.video}" data-titre="${esc(titre)}"><img src="https://i.ytimg.com/vi/${c.video}/hq3.jpg" class="sacre" alt="Remise du sabre après la finale à ${esc(EDITION.ville)}" width="480" height="360"><span class="lire">Finale, ${esc(c.duree)}</span></button></div>`;
}

function vueAttente(prochain, now) {
  const [annee, nom, reg] = PALMARES[0];
  const bloc = prochain
    ? `<strong>${esc(quand(prochain, now))}</strong>${esc(prochain.titre)}. ${esc(prochain.detail)}.`
    : texteProchaine();
  return `<div><h1>${prochain ? "Le Sabre national en direct de Zinder" : "Le Sabre national du Niger"}</h1>
      <p class="chapo">${prochain ? "Suivez les combats de la 47e édition du Kokowa à l'arène Langa-Langa, avec les images de la Radio Télévision du Niger."
        : `Revivez les combats du Kokowa et consultez le palmarès depuis 1975. Dernier champion enregistré : ${esc(nom)} (${esc(reg)}), en ${annee}.`}</p>
      <p class="prochain">${bloc}</p>
      ${prochain && !prochain.confirme ? `<p class="petit">Horaire indicatif, heure du Niger.</p>` : ""}
      <div class="actions"><a class="bouton" href="#programme">Voir le calendrier</a>${boutonPartage()}</div></div>
    <div class="arene"><button type="button" id="arene" data-id="RIYomAEHjpw" data-titre="Combats de la matinée, Zinder 2026"><img src="https://i.ytimg.com/vi/RIYomAEHjpw/hq1.jpg" alt="L'arène Langa-Langa de Zinder" width="480" height="360"><span class="lire">Revoir la matinée</span></button></div>`;
}

// Les vidéos s'ouvrent par-dessus la page. Le bouton Fermer et le retour du téléphone ramènent au même endroit.
const fenetre = $("#fenetre-video");
function viderFenetre() {
  $("#video-cadre").innerHTML = "";
  if (fenetre.open) fenetre.close();
}
function fermerVideo() {
  if (history.state?.video) history.back();
  else viderFenetre();
}
document.addEventListener("click", (e) => {
  const b = e.target.closest("button[data-id]");
  if (!b) return;
  $("#video-titre").textContent = b.dataset.titre;
  $("#video-cadre").innerHTML = lecteur(b.dataset.id, b.dataset.titre, true) + `<p class="aide">Si la vidéo ne démarre pas, touchez l'image.</p>`;
  fenetre.showModal();
  history.pushState({ video: true }, "");
});
$("#video-fermer").addEventListener("click", fermerVideo);
fenetre.addEventListener("cancel", (e) => { e.preventDefault(); fermerVideo(); });
fenetre.addEventListener("click", (e) => { if (e.target === fenetre) fermerVideo(); });
window.addEventListener("popstate", viderFenetre);
if (history.state?.video) history.replaceState(null, ""); // page rechargée pendant une vidéo

let dernierEtat = null;
function afficherHaut() {
  const now = maintenant();
  const { enCours, prochain } = etat(now);
  // On ne redessine qu'au changement, pour ne pas couper la vidéo.
  const cle = `${enCours?.debut}|${enCours?.video}|${prochain?.debut}|${jourCle(now)}`;
  if (cle === dernierEtat) return;
  dernierEtat = cle;
  signalerDirect(enCours);
  $("#haut").classList.toggle("session", !!enCours);
  $("#haut-contenu").innerHTML = enCours ? vueSession(enCours) : !prochain && CHAMPION ? vueChampion() : vueAttente(prochain, now);
  afficherProgramme(now);
}

function afficherProgramme(now) {
  const jours = {};
  CRENEAUX.forEach((c) => (jours[jourCle(new Date(c.debut))] ||= []).push(c));
  $("#liste-programme").innerHTML = Object.values(jours).map((cs) => `<li class="${cs.every((c) => now >= new Date(c.fin)) ? "passe" : ""}">
    <h3>${esc(jourTexte(new Date(cs[0].debut)))}</h3>
    ${cs.map((c) => {
      const fini = now >= new Date(c.fin), live = !fini && now >= ouverture(c), id = idYoutube(c.video);
      return `<div class="creneau${live ? " live" : ""}">
        <span class="h">${c.confirme ? "" : "vers "}${heure(new Date(c.debut))}</span>
        <strong>${esc(c.titre)}</strong><p>${esc(c.detail)}</p>
        ${live ? `<a href="#haut">Suivre la session</a>` : fini && id ? `<button type="button" class="revoir" data-id="${id}" data-titre="${esc(c.titre)}">Revoir en vidéo</button>` : ""}</div>`;
    }).join("")}</li>`).join("");
}

function afficherResultats() {
  const combat = ([v, b, info]) => `<li><strong>${esc(v)}</strong> bat ${esc(b)}${info ? `<span>${esc(info)}</span>` : ""}</li>`;
  const corps = (r) => `<ul class="resultats">${r.combats.map(combat).join("")}</ul>${r.note ? `<p class="petit">${esc(r.note)}</p>` : ""}`;
  const jour = (r) => esc(jourTexte(new Date(r.jour + "T12:00:00+01:00")));
  $("#liste-resultats").innerHTML = RESULTATS.length
    ? RESULTATS.map((r) => r.majeur ? `<section class="tour"><h3>${esc(r.tour)}</h3><p class="petit">${jour(r)}</p>${corps(r)}</section>`
      : `<details class="tour"><summary>${esc(r.tour)}<span>${jour(r)}, ${r.combats.length} combats</span></summary>${corps(r)}</details>`).join("")
    : `<p>Les résultats seront publiés ici après vérification.</p>`;
}

function afficherVideos() {
  $("#liste-videos").innerHTML = VIDEOS.map((v) => `<li><button type="button" data-id="${v.id}" data-titre="${esc(v.titre)}">
    <img src="https://i.ytimg.com/vi/${v.id}/mqdefault.jpg" alt="" width="320" height="180" loading="lazy">
    <span class="titre">${esc(v.titre)}</span><span class="duree">Durée : ${esc(v.duree)}</span></button></li>`).join("");
}

function afficherTitres() {
  const n = {};
  PALMARES.forEach(([, nom]) => (n[nom] = (n[nom] || 0) + 1));
  $("#titres").innerHTML = Object.entries(n).filter(([, x]) => x >= 3).sort((a, b) => b[1] - a[1])
    .map(([nom, x]) => `<li><span>${esc(nom)}</span><b>${x} titres</b></li>`).join("");
}

let region = null;
function afficherPalmares() {
  const totaux = {};
  PALMARES.forEach(([, , r]) => (totaux[r] = (totaux[r] || 0) + 1));
  const tri = Object.entries(totaux).sort((a, b) => b[1] - a[1]);
  $("#regions").innerHTML = tri.map(([r, n]) => `<button type="button" aria-pressed="${r === region}" data-r="${esc(r)}">
    <span>${esc(r)}</span><i style="width:${(n / tri[0][1]) * 100}%"></i><b>${n}</b></button>`).join("");
  $("#liste-palmares").innerHTML = PALMARES
    .map((p, i) => [...p.slice(0, 3), p[3], PALMARES.length - i])
    .filter((p) => !region || p[2] === region)
    .map(([a, nom, r, ville, num]) => `<li><span class="an">${a}</span><span><strong>${esc(nom)}</strong><br><span class="reg">${esc(r)}</span></span>
      <span class="ed">${num}e édition${ville ? `<br>à ${esc(ville)}` : ""}</span></li>`).join("");
  $("#filtre").textContent = region ? `Vainqueurs de la région de ${region}. Sélectionnez-la à nouveau pour afficher tout le palmarès.` : "Tous les vainqueurs depuis 1975. Sélectionnez une région pour filtrer la liste.";
}

function afficherLutteurs() {
  const q = $("#recherche").value.trim().toLowerCase();
  const bloc = (titre, noms) => {
    const l = noms.filter((n) => n.toLowerCase().includes(q));
    return l.length ? `<div><h3>${titre}</h3><ul>${l.map((n) => `<li>${esc(n)}</li>`).join("")}</ul></div>` : "";
  };
  $("#liste-lutteurs").innerHTML = bloc("Groupe du matin", LUTTEURS.matin) + bloc("Groupe de l'après-midi", LUTTEURS.soir)
    || `<p>Aucun lutteur ne correspond à cette recherche. Vérifiez l'orthographe du nom.</p>`;
}

$("#regions").addEventListener("click", (e) => {
  const b = e.target.closest("button");
  if (!b) return;
  region = region === b.dataset.r ? null : b.dataset.r;
  afficherPalmares();
  document.querySelector(`#regions [data-r="${b.dataset.r}"]`).focus();
});
$("#recherche").addEventListener("input", afficherLutteurs);

// Les derniers titres sur la lutte d'abord, complétés par le reste de l'actualité.
function afficherActus() {
  // Si le fichier des actualités ne charge pas, on masque la rubrique sans bloquer la page.
  if (typeof ACTUALITES === "undefined") { $("#actualites").hidden = true; return; }
  const lutte = (a) => /kokowa|lutte traditionnelle|sabre national|lutteur/i.test(a.titre);
  const titres = new Set(), uniques = ACTUALITES.articles.filter((a) => !titres.has(a.titre) && titres.add(a.titre));
  const choix = [...uniques.filter(lutte).slice(0, 4), ...uniques.filter((a) => !lutte(a))].slice(0, 8);
  $("#liste-actus").innerHTML = choix.map(ligneActu).join("");
  $("#maj").textContent = texteMaj();
}

afficherHaut();
afficherActus();
afficherResultats();
afficherVideos();
afficherPalmares();
afficherTitres();
afficherLutteurs();
setInterval(afficherHaut, 15000);
const actualiser = () => chargerDirects().then(afficherHaut);
actualiser();
setInterval(actualiser, 60000);
