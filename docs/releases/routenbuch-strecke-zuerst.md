# Planung beginnt mit der Strecke

Auftrag: Noah 14.12.2026 18:51 «Strecke hochladen sollte bei der Rennplanung immer als erster Schritt vorgeschlagen werden» und 19:01 «ok so» zur Reihenfolge. Thread «Routenbuch für das Hope1000 erstellen». Folge von «Routenbuch baut sich selbst».

## Was ist neu
- Der erste Punkt der Rennplanung ist **«Route laden und studieren»** (`src/lib/race/planung-lib.js`, der bisherige Punkt «Route studieren» rückt an die erste Stelle). Ohne Strecke sagt er «Zuerst die Strecke laden: alles andere baut darauf auf» und führt zu «Vorbereiten»; mit Strecke zeigt er die Kilometer und führt zur Karte.
- **«Strecke geändert, Buch neu bauen?»**: Das selbst gebaute Routenbuch merkt sich Länge und Punktezahl der Strecke (`meta.auto.km`, `meta.auto.n`). Ändert sich die Strecke, fragt die Buchseite «Buch neu bauen?» (`BookBuild.svelte`, `only="changed"`); der Knopf baut neu und lädt die Orte der neuen Strecke.

## Was fällt weg oder rutscht tiefer
- «Anmeldung» steht jetzt an zweiter Stelle der Gruppe «Entscheiden» (vorher erste). Die Zahl der Punkte (21) und alle gespeicherten Haken bleiben gleich, der Schlüssel `route` ist derselbe.

## Selbst entschieden
- Kein 22. Punkt: der bestehende Punkt «Route» wurde nach vorn gesetzt und umbenannt, damit die Zähler «x von 21», die Haken und die gespeicherte Summe unverändert bleiben.
- Keine neue Datenart: `meta.auto` des Gerätebuchs bekommt zwei Zahlen.
- Das Buch wird nie ohne Tipp neu gebaut (Netz nur auf Tipp).
- Prüfregel (Block 1): erklärt sich selbst (ein Satz, ein Knopf), nichts überladen, nichts schlechter.

## Entscheide (eigene Datei `docs/decisions/routenbuch-strecke-zuerst.md`)
- 14.12.2026: Noah «ok so» zu Reihenfolge Buch, dann Planungspunkt, dann Neu-bauen-Frage.

## Stand im Plan (roadmap.md / vorhaben.md)
- Nichts geändert.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Rennen ohne Strecke: erster Planungspunkt sagt «Zuerst die Strecke laden» und führt zu «Vorbereiten».
2. Strecke laden: Punkt zeigt die Kilometer.
3. Routenbuch bauen, dann eine Strecke anderer Länge laden: Buchseite fragt «Buch neu bauen?».
