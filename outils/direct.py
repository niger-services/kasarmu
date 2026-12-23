"""Trouve le direct Kokowa de la RTN et l'associe au bon créneau.
  python outils/direct.py ecrire ADRESSE   crée directs.json pour la publication
  python outils/direct.py veiller ADRESSE  attend un nouveau direct, puis écrit nouveau=oui et suite=oui dans GITHUB_OUTPUT"""
import json, os, re, sys, time, unicodedata, urllib.request
import xml.etree.ElementTree as ET
from datetime import datetime, timedelta, timezone
from pathlib import Path

RACINE = Path(__file__).resolve().parent.parent
FLUX = "https://www.youtube.com/feeds/videos.xml?channel_id=UCgWzoWsF7GFUIE7tiBK9xug"  # chaîne officielle RTN
NIGER = timezone(timedelta(hours=1))
NS = {"a": "http://www.w3.org/2005/Atom", "y": "http://www.youtube.com/xml/schemas/2015"}
AVANCE, ATTENTE = timedelta(minutes=90), 8 * 60

def telecharger(url):
    req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0", "Cache-Control": "no-cache"})
    return urllib.request.urlopen(req, timeout=20).read(3_000_000)

def lire_creneaux(texte):
    motif = r'debut: "([^"]+)", fin: "([^"]+)", confirme: \w+,\s*video: "([^"]*)"'
    return [{"debut": d, "d": datetime.fromisoformat(d), "f": datetime.fromisoformat(f), "video": v}
            for d, f, v in re.findall(motif, texte)]

def lire_flux():
    return [{"id": e.findtext("y:videoId", "", NS), "titre": e.findtext("a:title", "", NS),
             "publie": e.findtext("a:published", "", NS)} for e in ET.fromstring(telecharger(FLUX)).findall("a:entry", NS)]

def simplifier(t):
    return unicodedata.normalize("NFD", t).encode("ascii", "ignore").decode().lower()

def creneau_de(video, creneaux):
    """Seuls les directs (🔴) du Kokowa comptent, jamais les reportages ni les autres directs."""
    t = simplifier(video["titre"])
    if "🔴" not in video["titre"] or not re.search(r"kokowa|sabre national", t) or re.search(r"ceremonie|rediffusion|\bjt\b", t):
        return None
    p = datetime.fromisoformat(video["publie"])
    moment = "matin" if "matin" in t else "soir" if re.search(r"soir|apres-midi", t) else None
    choix = [c for c in creneaux if not moment or (c["d"].astimezone(NIGER).hour < 13) == (moment == "matin")]
    for c in choix:  # mis en ligne pendant la séance
        if c["d"] - AVANCE <= p <= c["f"]:
            return c
    if moment:  # séance annoncée la veille, ou vidéo traitée juste après la fin
        for c in choix:
            if c["f"] < p <= c["f"] + timedelta(hours=4) or c["d"] - timedelta(hours=24) <= p < c["d"]:
                return c
    return None

def associer(videos, creneaux, connus, maintenant):
    res = dict(connus)
    for v in sorted(videos, key=lambda v: v["publie"]):
        if not re.fullmatch(r"[\w-]{11}", v["id"]):
            continue
        c = creneau_de(v, creneaux)
        if not c:
            continue
        ancien = res.get(c["debut"])
        if not ancien or (v["id"] != ancien["video"] and v["publie"] > ancien["publie"]):
            res[c["debut"]] = {"video": v["id"], "publie": v["publie"], "vu": (ancien or {}).get("vu") or maintenant.isoformat()}
    return res

def deja_publies(adresse):
    try:
        d = json.loads(telecharger(f"{adresse.rstrip('/')}/directs.json?t={int(time.time())}"))
        return d if isinstance(d, dict) else {}
    except Exception as e:
        print("Pas de liste précédente :", e)
        return {}

def chercher(connus, creneaux):
    try:
        return associer(lire_flux(), creneaux, connus, datetime.now(timezone.utc))
    except Exception as e:
        print("Flux RTN indisponible :", e)
        return connus

def seance_proche(creneaux, now):
    """Vrai pendant une séance ou dans les deux heures et demie qui la précèdent."""
    return any(c["d"] - AVANCE - timedelta(hours=1) <= now <= c["f"] for c in creneaux)

def principal(mode, adresse):
    creneaux = lire_creneaux((RACINE / "donnees.js").read_text(encoding="utf-8"))
    connus = deja_publies(adresse)
    if mode == "ecrire":
        res = chercher(connus, creneaux)
        (RACINE / "directs.json").write_text(json.dumps(res, indent=1), encoding="utf-8")
        print(f"{len(res)} direct(s) associé(s).")
        return
    fin = time.monotonic() + ATTENTE
    sortie = open(os.environ["GITHUB_OUTPUT"], "a")
    while True:
        now = datetime.now(timezone.utc)
        if not seance_proche(creneaux, now):
            print("Aucune séance en ce moment.")
            return
        if chercher(connus, creneaux) != connus:
            print("Nouveau direct trouvé.")
            sortie.write("nouveau=oui\nsuite=oui\n")
            return
        if time.monotonic() + 60 > fin:
            print("Pas de nouveau direct, la veille continue.")
            sortie.write("suite=oui\n")
            return
        time.sleep(60)

if __name__ == "__main__":
    principal(sys.argv[1], sys.argv[2])
