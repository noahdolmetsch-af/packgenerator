# Fahrten: ein ruhigerer Kopf

Auftrag: Impeccable-Test «Touren» (Thread «Touren mit impeccable prüfen», 24.12.2026), Punkt 2, Noah «1-5a» (24.12.2026 14:27).

## Was ist neu
- Touren › Fahrten (Rückblicke): Ansicht (Rückblicke, Tourenbuch, Tabelle), Zeitraum und «Mehr» stehen in einer Zeile (am Computer in einer einzigen, am Handy in höchstens zwei). Der Zeitraum ist ein kleines Auswahlfeld (12 Monate, Jahr, Alle) statt einer eigenen Zeile mit drei Knöpfen.
- Die zweite Chip-Reihe (Sammel-Wand, Heatmap, Neuland, Chronik, Dein Jahr als Bildgeschichte, Quiz, Erkenntnisse, Pässe, Tourenpass) ist weg; «Mehr» führt zur Seite `#/debrief/mehr`, die alle schon aufführt (und im Reiter «Mehr» der Chip-Zeile und in der Seitenleiste steht).
- Die erste Fahrt steht am Computer rund 35 px höher, am Handy rund 75 px.
- Neuer Test `tests/e2e/fahrten-kopf-ruhig.spec.js`; `sn-b.spec.js` und `v0490.spec.js` lesen den Zeitraum jetzt am Auswahlfeld.

## Was fällt weg oder rutscht tiefer
- Die Chip-Reihe «Mehr im Rückblick» fällt weg und rutscht hinter «Mehr»; der Zeitraum ist nicht mehr oben rechts neben dem Titel.

## Selbst entschieden
- «Pässe» und «Tourenpass» stehen als zwei ruhige Links am Ende der Seite Fahrten (normale 44-px-Knöpfe): hinter «Mehr» wären sie vier Tipps von Heute entfernt, der Test «höchstens 3 Tipps» (`tippzahl.spec.js`) verlangt es anders. Der Test `aktiv-bereich.test.js` prüft jetzt die Seite hinter «Mehr».
- Nur die Seite Fahrten (Rückblicke) bekommt das Auswahlfeld; «Vergangene Touren» (Tabelle) hat ihren eigenen Zeitraum-Schalter mit «Art» in einer Zeile und bleibt, damit der Eingriff klein ist.
- Am Handy bleiben es zwei Zeilen (Ansicht, dann Zeitraum und Mehr): sechs Wörter plus «Mehr» passen auf 390 px nicht nebeneinander.
- Der Satz «Auf dieser Seite» mit den Sprungchips bleibt, wie er war.
- Selbst-erklärend-Prüfung: nichts überladen, nichts schlechter; die Wege zu Sammel-Wand und Co. bleiben über «Mehr» und die Seitenleiste.

## Entscheide (eigene Datei `docs/decisions/<name>.md`)
- Noah «1-5a» 24.12.2026: Punkt 2 (diese Änderung).

## Stand im Plan (roadmap.md / vorhaben.md)
- unverändert.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Touren › Fahrten: eine Zeile mit Ansicht, Zeitraum und «Mehr», keine zweite Chip-Reihe.
2. Zeitraum «Alle» wählen: die Zahlen ändern sich; «Mehr» antippen: Sammel-Wand, Heatmap und die anderen stehen da.
