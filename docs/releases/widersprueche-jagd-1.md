# Zwei Widersprüche auf Tour-Seiten behoben

PR folgt · 27.12.2026 · Auftrag: Noah «ich möchte dass du selbst einen prompt schreibst, der die gesamte live seite genau auf solche widersprüche und fehler aufdeckt und diese behebt» (Thread «Widersprüche auf der ganzen Live-Seite finden und beheben»)

## Was ist neu
- Eine Tour mit vergangenem Datum, die noch fragt «Bist du gefahren?», bleibt offen, auch wenn du nur ihren Rückblick öffnest; vorher zählte sie dann still als abgeschlossen und gefahren.
- Das Diagramm «Ruhepuls und NP» einer Tour ohne eigene Fahrt hebt keinen Punkt einer fremden Fahrt mehr hervor.

## Was fällt weg oder rutscht tiefer
- nichts. Der Tagebuch-Entwurf wird erst gespeichert, wenn du schreibst oder etwas antippst (bei einer schon gefahrenen Tour wie bisher beim Öffnen).

## Selbst entschieden
- Die Regel «ein angefangener Rückblick heisst Ja» bleibt; nur das blosse Öffnen gilt nicht als Anfangen.
- Selbsterklärend: keine neue Stelle, kein neuer Text auf der Seite; nichts wird überladen, die Seite sagt wieder nur, was stimmt.

## Entscheide (eigene Datei `docs/decisions/widersprueche-jagd-1.md`)
- 27.12.2026: Nur ansehen entscheidet nichts (Grund: Zahlen sprangen beim blossen Öffnen).

## Stand im Plan (roadmap.md / vorhaben.md)
- keine Änderung (Reparatur, kein Plan-Punkt).

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Touren öffnen, eine Tour mit vergangenem Datum ohne Antwort wählen, «Weiter zum Rückblick» tippen, zurückgehen: die Tour fragt noch «Bist du gefahren?».
2. Seite einer geplanten Tour, Reiter «Werte»: im Diagramm steht kein hervorgehobener Punkt mit fremdem Datum.
