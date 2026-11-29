# Ziel: alle Gemeinden

PR (Nummer folgt) · Auftrag: Noah «1a 2b 3a 4a 5a» (27.11.2026, Thread «Touren vorschlagen, die neue Gemeinden abhaken»). Paket 1 von 4.

## Was ist neu
- Neuland beginnt mit der Karte «Ziel: alle Gemeinden» (`src/lib/neuland/GemeindeZiel.svelte`): «849 von 2134», der Anteil mit Balken, «n neu 2026», «Es fehlen noch n» und «Wo am meisten fehlt» (die fünf Kantone mit den meisten offenen Gemeinden, die übrigen hinter «Alle Kantone»). Die Zahlen kommen aus Neuland selbst (`goalOf` in `src/lib/neuland/jagd.js`), nichts wird doppelt gezählt.
- Auf Heute steht eine ruhige Zeile «Gemeinden: 849 von 2134» (`GemeindenZeile.svelte`), ein Tipp öffnet Neuland. Sie liest nur eine kleine gespeicherte Zahl (`db.meta`, Schlüssel `gemeinden.stand`, nicht im Backup), die Neuland schreibt; Heute rechnet nichts durch (Tempo).
- Zähl-Kern für die nächsten Pakete: `freshOnLine()` sagt, durch welche Gemeinden eine Linie führt und welche davon neu sind.

## Was fällt weg oder rutscht tiefer
- Nichts fällt weg. Die Zeile «Neu 2026: …» und die Fundliste bleiben, rutschen aber eine Karte tiefer.

## Selbst entschieden
- Die Zeile auf Heute erscheint erst, wenn Neuland einmal geöffnet wurde (oder nach einer Fahrt «Neu heute» gerechnet hat); so kostet Heute nichts. «Ausblenden» schaltet sie aus, das Kästchen «Zeile auf Heute zeigen» in der Ziel-Karte schaltet sie wieder ein (`gemeinden.heute`).
- Der Knopf der Karte führt zu «Weisse Flecken in der Nähe»; ab Paket 2 kommt «Touren für neue Gemeinden».
- Fertig-Regel: Seite = Eintrag `f.gemeindenziel`; Absprung = Karte auf Neuland und Zeile auf Heute; Gut zu wissen in `wissen/zurueck.js`; leere Ansicht: ohne Sammlung «Gemeinden» zeigt die Karte nichts (Neuland zeigt dann seinen Leerzustand); nächster Schritt = Knopf der Karte.

## Entscheide (eigene Datei `docs/decisions/gemeinden-abhaken.md`)
- 27.11.2026: Noah «1a 2b 3a 4a 5a».

## Stand im Plan
Dient «Klarheit» und «Auffindbarkeit» und dem Leitfaden (Aus Touren lernen, Neuland weiterziehen). Kein Plan geändert.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Neuland öffnen: oben steht «Ziel: alle Gemeinden» mit Zahl, Balken und den Kantonen.
2. «Alle Kantone» antippen: die übrigen Kantone mit offenen Gemeinden erscheinen.
3. Heute öffnen: die Zeile «Gemeinden: … von …» steht da; «Ausblenden» nimmt sie weg, das Kästchen auf Neuland bringt sie zurück.
