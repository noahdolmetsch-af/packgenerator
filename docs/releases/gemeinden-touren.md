# Neue Gemeinden: Touren nach neuen Gemeinden

PR (Nummer folgt) · Auftrag: Noah «1a 2b 3a 4a 5a» (27.11.2026, Thread «Touren vorschlagen, die neue Gemeinden abhaken»). Paket 2 von 4. Baut auf Paket 1 (Ziel-Karte, Zeile auf Heute).

## Was ist neu
- Neue Seite «Neue Gemeinden» unter Touren › Träume (`#/trips/gemeinden`, `src/pages/NeueGemeinden.svelte`). Sie ordnet die Touren der Tourenvorschläge (die 470 Etappen von «Mountainbikeland Schweiz» und die 2- bis 3-Tages-Touren daraus) danach, in wie vielen Gemeinden auf ihrer Linie du noch nicht warst.
- Jede Karte zeigt «+n neue Gemeinden», Titel, Region, Runde oder Strecke, Zeit, Kilometer, Höhenmeter, Singletrail-Anteil, Start und Ziel, die Namen der neuen Gemeinden und die Anreise (grobe Schätzung ab Zuhause, wie in den Tourenvorschlägen). Ein Tipp öffnet die Tour in den Tourenvorschlägen.
- Zeitfenster «Halber Tag» (mit Anreise höchstens 5 Stunden), «Ganzer Tag» und «Wochenende» (Tour aus zwei oder drei Etappen), mit der Zahl der Touren; die Wahl wird gemerkt (Einstellung `gemeinden.fenster`).
- Einstiege: der Knopf «Touren für neue Gemeinden» in der Ziel-Karte auf Neuland, die Zeile auf Heute (führt jetzt hierher statt zu Neuland) und der Knopf «Neue Gemeinden» auf Touren › Träume.
- Rechnen: `src/lib/neuland/jagd-touren.js` (`countTours`, `rankTours`, `windowOf`), die Zählung ist dieselbe wie in Neuland (`freshOnLine`), Tests `tests/jagd-touren.test.js` und `tests/e2e/neue-gemeinden.spec.js`.

## Was fällt weg oder rutscht tiefer
- Nichts fällt weg. In der Ziel-Karte steht «Weisse Flecken in der Nähe» jetzt als zweiter Knopf neben dem neuen Hauptknopf.

## Selbst entschieden
- Die Sportart-Auswahl (Mountainbike, Rennvelo/Gravel) kommt erst mit Paket 3: die Liste enthält nur Mountainbike-Touren, ein Knopf ohne Wirkung wäre unklar.
- Gezählt wird nur, was die Linie der Tour durchquert (Schritte von höchstens 300 m), genau wie in Neuland. Versteckte Touren («Nicht für mich» in den Tourenvorschlägen) bleiben auch hier weg.
- Reihenfolge: zuerst die meisten neuen Gemeinden, bei Gleichstand die meisten pro Stunde. Es werden 12 Touren gezeigt, «12 weitere zeigen» lädt mehr.
- Fertig-Regel: Seite = Eintrag `f.gemeindentouren` (`featreg/gemeinden-touren.js`); Absprung = Neuland-Karte, Heute-Zeile, Träume; Gut zu wissen: die Seite hat keine Karte «Was du hier tun kannst», die Hilfe steht im Handbuch; leere Ansicht = Hinweis mit Knopf (ohne Treffer, alle Gemeinden erreicht, Fehler); nächster Schritt = Zeile unter der Liste; app-stand-Zeile ergänzt.

## Entscheide (eigene Datei `docs/decisions/gemeinden-abhaken.md`)
- 27.11.2026: Noah «1a 2b 3a 4a 5a» (siehe Datei).

## Stand im Plan
Dient «Klarheit» und «Auffindbarkeit» und dem Leitfaden (Aus Touren lernen, Neuland weiterziehen). Kein Plan geändert.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Neuland öffnen, «Touren für neue Gemeinden» antippen: eine Liste von Touren, die erste bringt die meisten neuen Gemeinden.
2. «Wochenende» antippen: nur Touren aus mehreren Etappen bleiben. «Alle» bringt die Liste zurück.
3. Eine Karte antippen: die Tour öffnet sich in den Tourenvorschlägen.
