# Der Knopf stellt die Frage, wenn das Datum vorbei ist

PR folgt · 27.12.2026 · Auftrag: Noah «1a 2b 3b» auf die Fragen der Widersprüche-Jagd (Thread «Widersprüche auf der ganzen Live-Seite finden und beheben»)

## Was ist neu
- Eine Tour mit vergangenem Datum, die noch fragt «Hat sie stattgefunden?», hat als Hauptknopf die Frage («Hat sie stattgefunden?»); der Knopf bringt Ja, Nicht gefahren und Anders … ins Bild. Vorher stand «Weiter zum Rückblick» neben «Diese Tour ist noch geplant».
- «Was war dabei» einer Tour, die noch nicht gefahren ist, heisst «Was wird dabei sein» und sagt, dass es eine Vorschau ist.

## Was fällt weg oder rutscht tiefer
- «Weiter zum Rückblick» auf der Tour-Seite und auf Planen und Packen einer Tour, die noch auf ihre Antwort wartet. Den Rückblick erreichst du nach «Ja» wie bisher.

## Selbst entschieden
- Der Knopf bringt die Frage ins Bild und setzt den Fokus auf «Ja»; er antwortet nie selbst.
- Selbsterklärend: ein Knopf, ein Wort, keine neue Karte; nichts wird überladen.
- Nicht hier: der Umbau «nur noch eine Tour-Ansicht» (Noah «2b», der Tour-Pfad fällt weg) kommt nach dem Merge der Änderung zur abgesagten Tour in eigenem PR, mit Bildern vorher.

## Entscheide (eigene Datei `docs/decisions/widersprueche-jagd-2.md`)
- 27.12.2026: Noah «1a» (Hauptknopf = Frage), «2b» (eine Ansicht, Tour-Pfad fällt weg), «3b» (Vorschau bei künftigen Touren).

## Stand im Plan (roadmap.md / vorhaben.md)
- keine Änderung.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Touren öffnen, eine Tour mit vergangenem Datum ohne Antwort wählen: die Karte sagt «Diese Tour wartet auf deine Antwort.», der Knopf «Hat sie stattgefunden?» bringt Ja, Nicht gefahren, Anders … ins Bild.
2. «Was war dabei» einer künftigen Tour öffnen: Titel «Was wird dabei sein» und die Zeile «Vorschau: …».
