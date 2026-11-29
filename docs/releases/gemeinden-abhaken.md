# Gemeinden abhaken: Ziel, Touren, Runde und Fahrplan

PR (Nummer folgt) · Auftrag: Noah «1a 2b 3a 4a 5a» (27.11.2026, Thread «Touren vorschlagen, die neue Gemeinden abhaken»). Alle vier Pakete in einem PR (Noah «c» 29.11.2026, Bündeln nach Block 4); jedes Paket hat seine eigene Freigabe von Noah.

## Was ist neu
**Paket 1, Ziel:**
- Neuland beginnt mit der Karte «Ziel: alle Gemeinden» (`src/lib/neuland/GemeindeZiel.svelte`): «849 von 2134», der Anteil mit Balken, «n neu 2026», «Es fehlen noch n» und «Wo am meisten fehlt» (die fünf Kantone mit den meisten offenen Gemeinden, die übrigen hinter «Alle Kantone»). Die Zahlen kommen aus Neuland selbst (`goalOf` in `jagd.js`), nichts wird doppelt gezählt.
- Auf Heute steht eine ruhige Zeile «Gemeinden: 849 von 2134» (`GemeindenZeile.svelte`). Sie liest nur eine kleine gespeicherte Zahl (`db.meta`, Schlüssel `gemeinden.stand`, nicht im Backup), die Neuland schreibt; Heute rechnet nichts durch (Tempo). Ein Tipp öffnet die Seite «Neue Gemeinden».
- Zähl-Kern `freshOnLine()` sagt, durch welche Gemeinden eine Linie führt und welche davon neu sind.

**Paket 2, Seite «Neue Gemeinden»** (Touren › Träume, `#/trips/gemeinden`, `src/pages/NeueGemeinden.svelte`):
- Sie ordnet die Touren der Tourenvorschläge danach, in wie vielen Gemeinden auf ihrer Linie du noch nicht warst. Jede Karte zeigt «+n neue Gemeinden», Start und Ziel, Runde oder Strecke, Zeit, Kilometer, Höhenmeter, die Namen und die Anreise (grobe Schätzung ab Zuhause). Ein Tipp öffnet die Tour.
- Zeitfenster «Halber Tag», «Ganzer Tag», «Wochenende» (wird gemerkt, `gemeinden.fenster`). Einstiege: Knopf «Touren für neue Gemeinden» in der Ziel-Karte, die Zeile auf Heute, Knopf «Neue Gemeinden» auf Touren › Träume. Rechnen in `jagd-touren.js`.

**Paket 3, «Eine Runde für dich»** (`GemeindeRunde.svelte`, `jagd-runde.js`):
- «Runde planen» wählt offene Gemeinden rund um dein Zuhause und fragt den freien Velo-Router (BRouter) **einmal pro Tipp** nach dem echten Weg. Gezählt wird, was auf der Router-Linie wirklich neu ist, nicht der Plan. Dazu «Als Tour planen», «GPX für den Garmin» und «Andere Runde».
- Auswahl «Sport» (Mountainbike, Gravel, Rennvelo; `gemeinden.sport`): bestimmt Router-Profil und Länge (halber Tag 3 Stunden, ganzer Tag 6 Stunden mit durchschnittlichem Tempo samt Anstiegen von 10, 14 und 20 km/h). Bei Gravel und Rennvelo steht nur die Runde, die Liste enthält nur Mountainbike-Touren.

**Paket 4, «Fahrplan zeigen»** (`TourFahrplan.svelte`, `fahrplan.js`):
- Auf jeder Tour-Karte fragt ein Tipp **einmal** den freien Fahrplan (transport.opendata.ch) nach den nächsten Zügen vom Heimbahnhof zum Start, bei einer Strecke auch zurück vom Ende. Die Schätzung bleibt stehen; Fehler zeigen «Nochmals».

Tests: `tests/jagd.test.js`, `jagd-touren.test.js`, `jagd-runde.test.js`, `fahrplan.test.js`, `tests/e2e/gemeinden-ziel.spec.js`, `tests/e2e/neue-gemeinden.spec.js` (Router und Fahrplan nachgebaut, kein echtes Netz).

## Was fällt weg oder rutscht tiefer
- Nichts fällt weg. Auf Neuland rutschen die Zeile «Neu 2026: …» und die Fundliste eine Karte tiefer. Auf der Seite «Neue Gemeinden» steht die Liste der Touren unter der Runden-Karte («Touren aus unserer Liste»). In der Ziel-Karte steht «Weisse Flecken in der Nähe» als zweiter Knopf.

## Selbst entschieden
- Die Zeile auf Heute erscheint erst, wenn Neuland einmal geöffnet wurde (Tempo-Regel); «Ausblenden» und das Kästchen in der Ziel-Karte schalten sie aus und ein (`gemeinden.heute`).
- Gezählt wird, was die Linie durchquert (Schritte von höchstens 300 m), wie in Neuland; versteckte Touren bleiben weg; Reihenfolge: meiste neue, dann meiste pro Stunde; 12 Touren, «weitere zeigen» lädt mehr.
- Rennvelo und Gravel sind zwei Knöpfe (verschiedene Router-Profile). «Wochenende» hat keine frei geplante Runde (zwei Tage und eine Übernachtung); «Egal» plant einen ganzen Tag. Ohne Wohnort starten Runde und Anreise-Schätzung am Zürcher Hauptbahnhof und sagen das.
- Der Router und der Fahrplan werden nur auf den Tipp gefragt, nie im Hintergrund; der Fahrplan nennt die nächsten Züge ab jetzt, von Bahnhof zu Bahnhof, und bleibt für den Tag gemerkt. Für frei geplante Runden gibt es keinen Fahrplan (sie beginnen und enden zu Hause).
- Fertig-Regel: Einträge `f.gemeindenziel` und `f.gemeindentouren` (featreg), Absprung (Karte, Zeile, Träume), Gut zu wissen in `wissen/zurueck.js`, leere Ansichten mit Hinweis, app-stand-Zeilen, Namen-Zeile 68 in `docs/namen.md`.

## Entscheide (eigene Datei `docs/decisions/gemeinden-abhaken.md`)
- 27.11.2026: Noah «1a 2b 3a 4a 5a»; Freigaben der vier Pakete am 27.11. und 29.11.2026 (siehe Datei).

## Stand im Plan
Dient «Klarheit» und «Auffindbarkeit» und dem Leitfaden (Aus Touren lernen, Neuland weiterziehen). Kein Plan geändert.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Neuland öffnen: oben steht «Ziel: alle Gemeinden»; auf Heute steht danach die Zeile «Gemeinden: … von …».
2. «Touren für neue Gemeinden» antippen: eine Liste, die erste bringt die meisten neuen Gemeinden; «Wochenende» lässt nur Touren aus mehreren Etappen.
3. «Fahrplan zeigen» bei einer Tour (zum Beispiel Grächen → Sierre): Hin und Zurück stehen da.
4. «Runde planen»: eine Runde mit «+n neue Gemeinden»; «Andere Runde», «Rennvelo» und «Als Tour planen» ausprobieren.
