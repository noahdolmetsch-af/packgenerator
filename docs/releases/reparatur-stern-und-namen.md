# Reparatur: Stern neben «Touren» und lange Namen in «Alle Aktivitäten»

PR #2710 · 27.12.2026 · Auftrag: Koordinator und Bündler (main rot), Noahs Regel «Reparatur von main geht vor»

## Was ist neu
- Auf Touren liegt der Stern neben dem Titel nicht mehr auf dem Reiter «Alle 9». Auf dem Prüfrechner (breitere Systemschrift) ragte die Tippfläche des Links «Touren gefahren in 12 Monaten» (PR 2700) knapp in den Platz des Sterns; der Stern wich dann nach oben auf die Reiter.
- In «Alle Aktivitäten» brechen lange Namen ohne Leerzeichen nach Silben statt mitten im Wort (`hyphens: auto` in `DatenTabelle.svelte`, die Zeile von Alle Aktivitäten und Meditationsprotokoll).

## Was fällt weg oder rutscht tiefer
- Nichts.

## Selbst entschieden
- Selbsterklärend: ja; überladen: nein; schlechter: nein (ein paar Pixel Lage des Sterns, Namen lesbarer).
- `pinmarks.spec.js` und der Gesamttest bleiben unverändert; neu zwei Einheitstests in `tests/pinmarks.test.js`.
- Gescheitert, nicht übernommen: den Stern nach dem Laden der Schrift neu messen (die Seite verschiebt sich dabei nicht).

## Entscheide (eigene Datei `docs/decisions/reparatur-stern-und-namen.md`)
- 27.12.2026: der Notplatz des Sterns prüft auch «nichts zum Tippen»; lange Namen in der Aktivitätenliste trennen nach Silben.

## Stand im Plan (roadmap.md / vorhaben.md)
- Unverändert.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Handy: Touren öffnen: der Stern neben dem Titel liegt nicht auf «Alle 9».
2. Handy: «Alle Aktivitäten» öffnen: ein langer Name bricht nicht mitten im Wort.
