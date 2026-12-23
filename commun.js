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
  const enCours = CRENEAUX.find((c) => now >= new Date(c.debut) && now < new Date(c.fin));
  const prochain = CRENEAUX.find((c) => new Date(c.debut) > now);
  return { enCours, prochain };
}

function quand(c, now) {
  const d = new Date(c.debut);
  const demain = new Date(now.getTime() + 86400000);
  const jour = jourCle(d) === jourCle(now) ? "Aujourd'hui" : jourCle(d) === jourCle(demain) ? "Demain" : jourTexte(d);
  return `${jour} ${c.confirme ? "à" : "vers"} ${heure(d)}`;
}

const lien = (url, texte, second) => `<a class="bouton${second ? " second" : ""}" href="${url}" target="_blank" rel="noopener">${texte}</a>`;
const lienPartage = (texte, page = "") => "https://wa.me/?text=" + encodeURIComponent(`${texte} ${new URL(page || ".", location.href).href}`);

function afficherContact() {
  const { telephone, email } = ENTREPRISE;
  $("#coordonnees").innerHTML = `<div><dt>Téléphone</dt><dd><a href="tel:${telephone.replace(/\s/g, "")}">${esc(telephone)}</a></dd></div>
    <div><dt>E-mail</dt><dd><a href="mailto:${esc(email)}">${esc(email)}</a></dd></div>`;
}

afficherContact();
