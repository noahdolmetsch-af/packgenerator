# Das Routenbuch baut sich von selbst

Auftrag: Noah 20.12.2026 «wird das Routenbuch für jedes Rennen automatisch erstellt?» und «ja» (prüfen und fertig online bringen). Thread «Routenbuch für jedes Rennen automatisch». Letzter Schritt der Reihenfolge vom 14.12.2026 («Rennen anlegen, Strecke laden»).

## Was ist neu
- **Strecke laden baut das Buch:** Lädst du unter «Vorbereiten › Route und Stopps» eine Strecke, startet «Routenbuch bauen» von selbst (`bookAfterRoute` in `src/lib/routenbuch/autorun.svelte.js`). Unter den Kilometern steht «Das Routenbuch baut sich aus dieser Strecke: Orte Teil n von m» und der Link «Zum Routenbuch».
- **Neues Rennen mit Strecke:** Das Fenster «Neues Rennen» hat das Feld «Strecke (GPX, freiwillig)». Mit Strecke wird das Rennen mit Route, Sektoren als Kontrollpunkten und Buch angelegt. Strecke speichern an einer Stelle: `src/lib/race/routefiles.js` (auch von «Vorbereiten» benutzt).
- **Ohne Internet:** Der Teil aus der Strecke (Höhen, Anstiege, Zeitplan, Licht) entsteht trotzdem; die Orte folgen mit «Den Rest laden». Vorher kam ohne Internet gar kein Buch.

## Was fällt weg oder rutscht tiefer
- nichts. Der Knopf «Routenbuch bauen» bleibt für Rennen, deren Strecke schon vorher geladen war.

## Selbst entschieden
- Kein Bau beim blossen Öffnen eines Rennens: das Netz startet nur durch den Tipp, der die Strecke lädt.
- Eine eigene Buchdatei bleibt immer; die Box sagt dann «Deine eigene Routenbuch-Datei bleibt, wie sie ist».
- Lädt man während eines laufenden Baus eine neue Strecke, hält der alte Lauf an und der neue startet.
- Prüfregel (Block 1): erklärt sich selbst (eine Zeile mit Link, ein freiwilliges Feld), nichts überladen, nichts schlechter.

## Entscheide (eigene Datei `docs/decisions/routenbuch-von-selbst.md`)
- 20.12.2026: Noah «ja» zu prüfen und fertig online bringen.

## Stand im Plan (roadmap.md / vorhaben.md)
- Nichts geändert.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Touren › Rennen › «Neues Rennen», Name, Strecke wählen, «Erstellen»: Meldung «Das Routenbuch baut sich selbst», Reiter «Routenbuch» zeigt das Buch.
2. In einem Rennen unter «Vorbereiten» eine Strecke laden: Zeile «Das Routenbuch baut sich aus dieser Strecke» mit Fortschritt.
3. Ein Rennen mit eigener Buchdatei: neue Strecke laden lässt das Buch unverändert.
