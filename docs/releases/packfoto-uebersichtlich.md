# Packliste per Foto, übersichtlicher

PR · 29.12.2026 · Auftrag: Noah «alle Funde» (Thread «Packfoto-Werkzeug mit impeccable testen»)

## Was ist neu
- Am Computer stehen das Foto und das Erkannte nebeneinander; am Handy springt die Seite nach dem Foto so, dass Foto und Liste im Bild sind, und eine Statuszeile (nur für Screenreader) sagt, wie viel erkannt wurde.
- In der Packliste einer Tour steht ein Chip «Per Foto abhaken» in der Kopfzeile, solange noch Teile offen sind.
- «Packliste von» zeigt kommende Touren zuerst und frühere als eigene Gruppe; «Was ist das?» bietet nur noch offene, nicht schon erkannte Teile an.
- Nach dem Abhaken: «Noch x von y offen.» und «Zur Packliste».
- Weniger Text vor «Foto machen»; der Hinweis auf die 30 MB steht nur bis zum ersten Laden.
- Reparaturen: grössere Tippfläche bei den Häkchen in «Neu erfassen», «Nochmals» nach einem Fehler, ohne Tour ist «Foto machen» nicht der Hauptknopf und «Neue Tour» steht da.

## Was fällt weg oder rutscht tiefer
- Die Einleitung in der Karte und die Zeile unter dem Schalter «Abhaken / Neu erfassen» fallen weg (der Inhalt steht im «?»-Fenster unter «Gut zu wissen»).
- Der Hinweis «Privat und offline … 30 MB» steht nach dem ersten Laden nicht mehr vollständig da (nur noch «Privat und offline: das Foto bleibt auf diesem Gerät.»).

## Selbst entschieden
- Die Auswahl bei «Was ist das?» ist alphabetisch statt nach Tasche geordnet (die Taschennamen kennt die Seite nicht).
- Selbsterklärend? Ja: der Hauptknopf steht höher, das Ergebnis ist ohne Scrollen sichtbar, nichts Neues steht über dem Inhalt; die Handbuch-Zeile im «?»-Fenster trägt jetzt den Einleitungssatz. Nichts ist schlechter geworden.
- Fertig-Regel: Seite, Absprung (neu: Chip in der Packliste), Gut zu wissen (angepasst), Leerzustand («Neue Tour»), nächster Schritt («Zur Packliste») und App-Stand sind erfüllt.

## Entscheide (eigene Datei `docs/decisions/packfoto-uebersichtlich.md`)
- 29.12.2026: Noah «alle Funde» zum Impeccable-Test (F1 bis F6)

## Stand im Plan (roadmap.md / vorhaben.md)
- keine Änderung

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Touren › Werkzeugkasten › Packliste per Foto: Tour und Foto wählen; am Computer stehen Foto und Liste nebeneinander, am Handy ist der Knopf «… abhaken» ohne langes Scrollen erreichbar.
2. Abhaken: darunter «Noch x von y offen.» und «Zur Packliste».
3. Packliste einer Tour: der Chip «Per Foto abhaken» steht in der Kopfzeile.
