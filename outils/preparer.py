"""Copie les fichiers du site dans un dossier et complète l'adresse de l'image de partage.
Usage : python outils/preparer.py DOSSIER ADRESSE"""
import shutil, sys
from pathlib import Path

racine = Path(__file__).resolve().parent.parent
sortie, adresse = Path(sys.argv[1]), sys.argv[2].rstrip("/")
sortie.mkdir(parents=True, exist_ok=True)
for f in racine.iterdir():
    if f.suffix in {".html", ".css", ".js", ".svg", ".png", ".webmanifest", ".json"}:
        shutil.copy(f, sortie / f.name)
for f in sortie.glob("*.html"):
    page = f.read_text(encoding="utf-8")
    avant = 'property="og:image" content="partage.png"'
    if f.name == "404.html":
        continue  # page de redirection, jamais partagée
    if avant not in page:
        sys.exit(f"Image de partage introuvable dans {f.name}")
    f.write_text(page.replace(avant, f'property="og:image" content="{adresse}/partage.png"'), encoding="utf-8")
print(f"Site prêt dans {sortie}")
