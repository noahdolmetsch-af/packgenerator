# Material: ein Weg und ein Wort pro Sache

PR #2574 · 20.12.2026 · Auftrag: Noah «1-5a» (Thread «Materialverwaltung einfacher machen»), Schritt 3 von 4

## Was ist neu
- «Ansicht» zeigt nur noch die Ansichten dieser Liste: Alle, Bewährt, Favoriten, Nie gebraucht, Bleibt zu Hause, Ungewogen.
- «Bewährt» enthält jetzt auch «Meist genutzt»: was du auf den meisten Touren gebraucht hast.
- Das Seitenende ist eine Zeile «Mehr zu Material» mit Chips: Werkzeuge, Vorlagen, Packen, Arbeit am Material (nur wenn etwas wartet), Alle Funktionen.
- «Arbeit am Material» (Schuhe, Cleats) steht in Velos und Material › Werkstatt.

## Was fällt weg oder rutscht tiefer
- Die Zeilen Wunschliste, Vorrat, Leihliste in «Ansicht» → ihre Chips (Seitenleiste, Chipreihe).
- «Gewicht nach Kategorie» in «Ansicht» → «…».
- Die Ansicht «Meist genutzt» → «Bewährt» (`?view=most` öffnet «Bewährt»).
- «Bausteine →» und «Kleider →» im «…» → Chips «Vorlagen» und «Kleider».
- Die Blöcke «Werkzeuge hier», «Arbeit am Material», die Kachelreihe und die Zeile «Alle Funktionen von Material» am Seitenende → eine Zeile mit Chips; jeder Teil öffnet sich unter der Zeile.

## Selbst entschieden
- Seite erklärt sich selbst, nichts überladen, nichts schlechter: das Seitenende ist eine Zeile statt fünf Blöcken, jeder Weg von vorher ist ein Chip.
- Die Kacheln der Seite bleiben änderbar (Rechtsklick oder langes Drücken auf einen Chip, «Diese Seite anpassen»); auf anderen Seiten bleiben es Kacheln (`PageTiles` mit `line`).
- «Arbeit am Material» oben in der Werkstatt, weil man von dort Arbeiten erledigt; der Chip in Material nur, wenn etwas offen ist.
- Ein Tipp neben das offene «Ansicht» schliesst es jetzt (vorher blieb es offen, auch wenn man «…» öffnete).
- `tests/dichte-basis.json`: #/gear Wörter 278 → 232 (wie der Test-Kommentar es nach einem geplanten Umbau vorsieht). Gezählt Wort für Wort auf dem ersten Bildschirm (Gesamttest-Daten, 1440×800): der Unterschied kommt aus Schritt 1 (PR 2550: vier Kacheln und die zweite Knopfzeile weg), Knopf- und Zeilenhöhe bleiben.
- «Ungewogen» bleibt der Name der Ansicht (`docs/namen.md`), Schritt 4 schaut das Wiegen als Ganzes an.

## Entscheide (eigene Datei `docs/decisions/material-ein-weg.md`)
- 20.12.2026: Noah «1-5a», Antwort 4a.

## Stand im Plan (roadmap.md / vorhaben.md)
- Material einfacher: Schritt 3 von 4.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Material › «Ansicht»: sechs Ansichten, keine Links.
2. Ans Seitenende scrollen: «Mehr zu Material» mit Chips; «Werkzeuge» öffnet die Werkzeuge darunter.
3. Velos und Material › Werkstatt: «Arbeit am Material», wenn ein Schuh- oder Cleat-Auftrag offen ist.
