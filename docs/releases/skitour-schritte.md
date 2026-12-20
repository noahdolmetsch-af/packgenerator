# Eine Skitour in vier Schritten

Auftrag: Noah 19.12.2026 «1-5a» im Thread «Skitour planen bis Abfahrt vereinfachen», hier Frage 3a: Die Tour-Seite einer Skitour führt in vier Ski-Schritten, gepackt wird im Rucksack-Check. Bilder vorher/nachher (Handy 390, Laptop 1440×800, Computer 1440×900, Kopie von Noahs Backup): `/mnt/project-files/online-bilder/skitour-weg-2026-12-19/paket-b/`.

## Was ist neu
- Tour-Pfad (`src/lib/tourpfad/stand.js`): Eine Skitour hat eigene Zeilen statt der Velo-Zeilen (Wetter, Anreise, Verpflegung, Körper): **Route und Tag**, **Tour planen** (begonnen mit Zeiten, fertig mit eingetragenem Bulletin), **Rucksack packen** (zählt im Rucksack-Check), **Start-Check** (wartet bis zum Tourtag, zählt die fünf Checks), dann Ankommen und «Nach der Tour» (`#/ski/after/<id>`). Jede Zeile führt auf ihre Ski-Seite.
- Damit sagen der Knopf unten auf der Tour-Seite, «Meine Tour» auf Heute, die Karten in Touren und die Seite Tour-Pfad dasselbe, zum Beispiel «Weiter mit Tour planen».
- Tour-Seite einer Skitour (`#/pack`): Unter dem Kopf steht die Karte «Skitour in vier Schritten» mit dem Stand jedes Schritts (`src/lib/pack/SkiSchritte.svelte`).

## Was fällt weg oder rutscht tiefer
- Bei einer Skitour fallen im Tour-Pfad die Zeilen Ziel und Datum, Wetter, Anreise, Verpflegung, Körper und «Letzte 24 Stunden» weg; ihre Inhalte stehen auf «Tour planen» und im Start-Check. Die Abschnitte der Tour-Seite rutschen um die Karte tiefer.

## Selbst entschieden
- Die Packliste (Reiter «Vorbereiten») bleibt, damit man Teile hinzufügen und entfernen kann. Der Weg zum Packen (Karte, Knopf unten, Heute) führt aber in den Rucksack-Check.
- «Tour planen» gilt erst als fertig, wenn das Bulletin eingetragen ist (es erscheint am Vorabend); vorher «begonnen», sobald Zeiten stehen.
- Der Start-Check zählt nur die fünf Checks am Parkplatz und wartet bis zum Tourtag.
- Selbsterklärend, nicht überladen, nichts schlechter: eine Karte mit vier Zeilen ersetzt den Weg über Reiter und Chips; der Knopf unten sagt den nächsten Ski-Schritt.

## Entscheide
- `docs/decisions/skitour-schritte.md`

## Stand im Plan (roadmap.md / vorhaben.md)
- Unverändert. Es folgen 5a («Tour planen» nach Zeitpunkt) und 4a (Tourtag oben auf Heute).

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Die Tour-Seite einer geplanten Skitour öffnen: Unter dem Kopf steht «Skitour in vier Schritten».
2. Auf «Rucksack packen» tippen: Der Rucksack-Check dieser Tour öffnet sich.
3. Zurück: Der Knopf unten heisst «Weiter mit Tour planen», solange das Bulletin nicht eingetragen ist.
