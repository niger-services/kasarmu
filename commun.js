const $ = (s) => document.querySelector(s);
const esc = (t) => String(t).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const ZONE = "Africa/Niamey";

// En local seulement : ?simuler=2026-12-23T16:00 pour voir le site à une autre heure.
const simule = ["localhost", "127.0.0.1"].includes(location.hostname)
  ? new URLSearchParams(location.search).get("simuler") : null;
const decalage = simule ? new Date(simule + ":00+01:00") - Date.now() : 0;
const maintenant = () => new Date(Date.now() + decalage);

const jourCle = (d) => new Intl.DateTimeFormat("en-CA", { timeZone: ZONE }).format(d);
const jourTexte = (d) => new Intl.DateTimeFormat("fr-FR", { timeZone: ZONE, weekday: "long", day: "numeric", month: "long" }).format(d);
const heure = (d) => new Intl.DateTimeFormat("fr-FR", { timeZone: ZONE, hour: "2-digit", minute: "2-digit" }).format(d).replace(":", " h ");
const idYoutube = (lien) => (String(lien).match(/(?:v=|youtu\.be\/|\/live\/|\/embed\/)([\w-]{11})/) || [])[1] || "";

function etat(now) {
  const enCours = CRENEAUX.find((c) => now >= ouverture(c) && now < new Date(c.fin));
  const prochain = CRENEAUX.find((c) => ouverture(c) > now);
  return { enCours, prochain };
}

// Une séance s'ouvre à l'heure prévue, ou jusqu'à 90 minutes plus tôt si le direct a déjà commencé.
function ouverture(c) {
  const prevu = new Date(c.debut), vu = c.vu && new Date(c.vu);
  return vu && vu < prevu ? new Date(Math.max(vu, prevu - 90 * 60000)) : prevu;
}

// Directs trouvés automatiquement sur la chaîne de la RTN (outils/direct.py). Un lien mis à la main reste prioritaire.
const manuels = new Set(CRENEAUX.filter((c) => c.video).map((c) => c.debut));
async function chargerDirects() {
  try {
    const r = await fetch(`directs.json?t=${Date.now()}`, { cache: "no-store" });
    if (!r.ok) return;
    const directs = await r.json();
    CRENEAUX.forEach((c) => {
      const d = directs[c.debut];
      if (!d || manuels.has(c.debut) || !/^[\w-]{11}$/.test(d.video)) return;
      c.video = `https://www.youtube.com/watch?v=${d.video}`;
      c.vu = d.vu;
    });
  } catch { /* hors connexion : on garde les données déjà chargées */ }
}

function quand(c, now) {
  const d = new Date(c.debut);
  const demain = new Date(now.getTime() + 86400000);
  const jour = jourCle(d) === jourCle(now) ? "Aujourd'hui" : jourCle(d) === jourCle(demain) ? "Demain" : jourTexte(d);
  return `${jour} ${c.confirme ? "à" : "vers"} ${heure(d)}`;
}

const lien = (url, texte, second) => `<a class="bouton${second ? " second" : ""}" href="${url}" target="_blank" rel="noopener">${texte}</a>`;
const lienPartage = (texte, page = "") => "https://wa.me/?text=" + encodeURIComponent(`${texte} ${new URL(page || ".", location.href).href}`);

const lecteur = (id, titre, demarrer) =>
  `<div class="lecteur"><iframe src="https://www.youtube-nocookie.com/embed/${id}?rel=0&playsinline=1${demarrer ? "&autoplay=1" : ""}" title="${esc(titre)}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe></div>`;

const boutonPartage = () => `<a class="bouton second" href="${lienPartage(`Kokowa ${EDITION.annee} : retransmissions, calendrier et résultats du Sabre national.`, "kokowa.html")}" target="_blank" rel="noopener">Partager sur WhatsApp</a>`;

// Le direct, en grand : sur l'accueil et sur la page Kokowa.
function vueSession(c, titre = "h1") {
  const id = idYoutube(c.video);
  return `<div><p class="etat${id ? " direct" : ""}">${id ? "En direct" : "Session en cours"}</p>
      <${titre}>Kokowa : ${esc(c.titre)}</${titre}>
      <p class="chapo">${esc(c.detail)}. ${esc(EDITION.arene)}, ${esc(EDITION.ville)}.</p>
      ${id ? `<div class="actions">${lien(RTN.teleSahel, "Suivre sur Télé Sahel", true)}${boutonPartage()}</div>` : ""}</div>
    ${id ? `<div>${lecteur(id, c.titre)}<p class="petit">Images de la Radio Télévision du Niger.</p></div>` : `<div><p class="chapo">La retransmission est assurée par la Radio Télévision du Niger. Choisissez votre chaîne.</p>
      <div class="actions">${lien(RTN.teleSahel, "Regarder Télé Sahel")}${lien(RTN.talTv, "Regarder Tal TV", true)}</div>
      <p class="petit">Les chaînes s'ouvrent sur les sites officiels de la RTN.</p></div>`}`;
}

// Pendant une séance, le menu et l'onglet du navigateur le signalent aussi.
const titrePage = document.title;
function signalerDirect(seance) {
  const enCours = !!seance?.video;
  document.querySelector('nav a[href="kokowa.html"], nav a[href="#haut"]')?.classList.toggle("en-direct", enCours);
  document.title = enCours ? `🔴 Kokowa en direct | KASARMU` : titrePage;
}

const ligneActu = (a) => `<li><a href="${esc(a.lien)}" target="_blank" rel="noopener">${esc(a.titre)}</a>
    <span>${esc(a.source)}, ${esc(jourTexte(new Date(a.date)))}</span></li>`;
const texteMaj = () => {
  const maj = new Date(ACTUALITES.maj);
  return `Titres de l'Agence Nigérienne de Presse, du Sahel et de la RTN. Mise à jour : ${jourTexte(maj)} à ${heure(maj)}.`;
};

function afficherContact() {
  const { telephone, email } = ENTREPRISE;
  $("#coordonnees").innerHTML = `<div><dt>Téléphone</dt><dd><a href="tel:${telephone.replace(/\s/g, "")}">${esc(telephone)}</a></dd></div>
    <div><dt>E-mail</dt><dd><a href="mailto:${esc(email)}">${esc(email)}</a></dd></div>`;
}

afficherContact();

// Compteur de visites, sans cookies. Les visites faites en local ne sont pas comptées.
if (COMPTEUR) {
  let provenance = null;
  try { provenance = sessionStorage.getItem("provenance"); sessionStorage.removeItem("provenance"); } catch {}
  window.goatcounter = {
    path: location.pathname.replace(/index\.html$/, "").replace(/\/kokowa$/, "/kokowa.html"), title: titrePage,
    ...(provenance === null ? {} : { referrer: () => provenance }),
  };
  const s = document.createElement("script");
  s.async = true;
  s.src = "https://gc.zgo.at/count.js";
  s.dataset.goatcounter = `https://${COMPTEUR}.goatcounter.com/count`;
  document.head.append(s);

  document.addEventListener("click", (e) => {
    const b = e.target.closest("button[data-id], a.bouton[target=_blank]");
    if (!b) return;
    const nom = b.dataset.id ? `Vidéo : ${b.dataset.titre}` : `Bouton : ${b.textContent.trim()}`;
    window.goatcounter.count?.({ path: nom, title: nom, event: true });
  });
}
