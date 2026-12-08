# Zeitsprung-Test bis Juli 2027: zwei Fehler, die ab Januar 2027 sichtbar würden, sind behoben

PR folgt · 08.12.2026 · Auftrag: Noah «Ja, testen» auf der Karte «Zeitsprung-Test machen?» (Thread «Zeitsprung-Test bis Juli 2027», Test 3 im Plan «App bis 21.12. fertig und wartungsfrei»)

## Was ist neu
- `src/lib/flow.js` (`monthStart`): Die Rechnung «ein Monat zurück» gab über den Jahreswechsel hinweg einen unmöglichen Monat zurück («2027--9-01»), weil `%` bei negativen Zahlen negativ bleibt. Folge: Auf Training › Meine Sportarten und Ziele stand ab dem 1. Januar 2027 bis Ende März bei der Saison «Winter seit Invalid Date» (jede Sportart mit Winter-Saison, zum Beispiel Eishockey). Jetzt steht dort «Winter seit 1. Nov.» bzw. das echte Startdatum der Saison. Dazu ein Test in `tests/flow.test.js` (2. Januar, 14. Februar, 15. und 31. März).
- `src/lib/home/OutdoorCard.svelte`: Ist die Draussen-Challenge zu Ende (ab 1. Januar 2027), sagte die Karte «Die Zeit von «Outdoors» ist vorbei». Sie nimmt jetzt wie die Zeile darüber den deutschen Namen «Draussen».

## Was fällt weg oder rutscht tiefer
- nichts

## Selbst entschieden
- Kein «Was ist neu»-Eintrag: Beide Texte waren am Tag des Merge noch nicht sichtbar (sie erscheinen erst ab Januar), die App ändert sonst nichts.
- Selbstprüfung (Block 1): Die Seiten erklären sich wie vorher, nichts ist überladen, nichts ist schlechter geworden: nur zwei falsche Texte werden richtig.
- Wie getestet wurde: Testkopie (`?test`) mit Playwright-Uhr auf 2. und 4. Januar, 15. März und 15. Juli 2027 (Handy 390 und Computer 1440×900), alle rund 290 Adressen je Lauf; dazu 401-Antworten auf Strava, Google und Abgleich in vier Formen. Der ganze Bericht liegt privat in `/mnt/project-files/private/zeitsprung-test-2026-12-08/`.

## Entscheide (eigene Datei `docs/decisions/zeitsprung-test.md`)
- 08.12.2026: Regel für neuen Code zur Monatsrechnung und was der Zeitsprung-Test fand.

## Stand im Plan (roadmap.md / vorhaben.md)
- unverändert

## Prüfschritte (nach dem Merge)
1. Nichts von Hand nötig, bevor der Januar kommt. Wer es sehen will: die Testkopie öffnen (Ich › Mehr › Ausprobieren › Testkopie öffnen), den Rechner auf einen Tag im Februar 2027 stellen und Training › Meine Sportarten öffnen: bei «Saison» steht «Winter seit 1. Nov.», nicht «Invalid Date».
