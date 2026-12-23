"""Met à jour les actualités du site : python outils/actus.py
On ne reprend que les titres, avec un lien vers l'article d'origine."""
import html, json, re, sys, urllib.request
import xml.etree.ElementTree as ET
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timedelta, timezone
from email.utils import parsedate_to_datetime
from pathlib import Path

FLUX = [("ANP", "https://anp.ne/feed/"), ("Le Sahel", "https://www.lesahel.org/feed/"),
        ("Le Sahel", "https://www.lesahel.org/category/sport/feed/"), ("RTN", "https://news.rtn.ne/feed/")]
SPORT = re.compile(r"\b(sports?|kokowa|lutte traditionnelle|football)\b", re.I)
SORTIE = Path(__file__).resolve().parent.parent / "actualites.js"

def lire(flux):
    source, url = flux
    try:
        req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
        brut = urllib.request.urlopen(req, timeout=25).read(5_000_000)
        if b"<!DOCTYPE" in brut or b"<!ENTITY" in brut:
            raise ValueError("flux refusé")
        items = ET.fromstring(brut.strip()).iter("item")
        res = []
        for i in items:
            titre = re.sub(r"\s+", " ", html.unescape(i.findtext("title") or "")).strip()
            lien = (i.findtext("link") or "").strip()
            if not titre or not lien.startswith("https://"):
                continue
            cats = " ".join(c.text or "" for c in i.findall("category"))
            res.append({"titre": titre, "lien": lien, "source": source,
                        "date": parsedate_to_datetime(i.findtext("pubDate")).astimezone(timezone.utc).isoformat(),
                        "sport": bool(SPORT.search(cats))})
        return res
    except Exception as e:
        print(f"Source ignorée ({url}) : {e}", file=sys.stderr)
        return []

with ThreadPoolExecutor() as ex:
    tous = [a for r in ex.map(lire, FLUX) for a in r]
limite = (datetime.now(timezone.utc) - timedelta(days=14)).isoformat()
uniques = {a["lien"]: a for a in tous if a["date"] >= limite}
articles = sorted(uniques.values(), key=lambda a: a["date"], reverse=True)[:40]
if not articles:
    sys.exit("Aucun article reçu : l'ancien fichier est conservé.")
donnees = {"maj": datetime.now(timezone.utc).isoformat(), "articles": articles}
SORTIE.write_text("const ACTUALITES = " + json.dumps(donnees, ensure_ascii=False, indent=1) + ";\n", encoding="utf-8")
print(f"{len(articles)} titres enregistrés, dont {sum(a['sport'] for a in articles)} de sport.")
