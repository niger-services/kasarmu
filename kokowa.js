const lecteur = (id, titre, demarrer) =>
  `<div class="lecteur"><iframe src="https://www.youtube-nocookie.com/embed/${id}?rel=0&playsinline=1${demarrer ? "&autoplay=1" : ""}" title="${esc(titre)}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe></div>`;

const boutonPartage = () => `<a class="bouton second" href="${lienPartage(`Kokowa ${EDITION.annee} : retransmissions, calendrier et résultats du Sabre national.`, "kokowa.html")}" target="_blank" rel="noopener">Partager sur WhatsApp</a>`;

function vueSession(c) {
  const id = idYoutube(c.video);
  return `<div><p class="etat">Session en cours</p>
      <h1>${esc(c.titre)}</h1>
      <p class="chapo">${esc(c.detail)}. ${esc(EDITION.arene)}, ${esc(EDITION.ville)}.</p>
      ${id ? `<div class="actions">${lien(RTN.teleSahel, "Suivre sur Télé Sahel", true)}${boutonPartage()}</div>` : ""}</div>
    ${id ? lecteur(id, c.titre) : `<div><p class="chapo">La retransmission est assurée par la Radio Télévision du Niger. Choisissez votre chaîne.</p>
      <div class="actions">${lien(RTN.teleSahel, "Regarder Télé Sahel")}${lien(RTN.talTv, "Regarder Tal TV", true)}</div>
      <p class="petit">Les chaînes s'ouvrent sur les sites officiels de la RTN.</p></div>`}`;
}

function vueAttente(prochain, now) {
  const p = PROCHAINE_EDITION, [annee, nom, reg] = PALMARES[0];
  const bloc = prochain
    ? `<strong>${esc(quand(prochain, now))}</strong>${esc(prochain.titre)}. ${esc(prochain.detail)}.`
    : `<strong>${p.numero}e édition${p.ville ? ` à ${esc(p.ville)}` : ""}</strong>${p.dates ? esc(p.dates) : "Les dates et la ville hôte seront publiées dès leur annonce officielle."}`;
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
  $("#haut").classList.toggle("session", !!enCours);
  $("#haut-contenu").innerHTML = enCours ? vueSession(enCours) : vueAttente(prochain, now);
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
  $("#liste-resultats").innerHTML = RESULTATS.length
    ? RESULTATS.map((r) => `<li><strong>${esc(r.vainqueur)}</strong> bat ${esc(r.battu)}<span>${esc(jourTexte(new Date(r.jour + "T12:00:00+01:00")))}</span></li>`).join("")
    : `<li class="vide">Les résultats seront publiés ici après vérification.</li>`;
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

afficherHaut();
afficherResultats();
afficherVideos();
afficherPalmares();
afficherTitres();
afficherLutteurs();
setInterval(afficherHaut, 15000);
const actualiser = () => chargerDirects().then(afficherHaut);
actualiser();
setInterval(actualiser, 60000);
