# Zahlen-Wächter mit Daten in Noahs Form, Regel «Neue Zahl nur an der gemeinsamen Stelle»

PR #2121 · 06.12.2026 · Auftrag: Noah «ja» (Thread «Tests auf den neuen App-Stand bringen», Funde B1 bis B4 des Gesamtklicktests)

## Was ist neu
- Nichts in der App; nur Tests und Regeln.
- `tests/e2e/gesamttest/zahlen-waechter-seiten.spec.js` (Nachtlauf, 3 Tests, Handy und Computer): erfundener Datensatz in der Form von Noahs Daten (kurze Zwift-Fahrt, TrainingPeaks-Einheiten, Wochenplan, geplante Touren mit vergangenem Datum, «Test»-Touren, Daten älter als 12 Monate). Er vergleicht von Hand gezählte Werte gegen Woche, Training, Wochenplan, Ziele, Auswerten, Touren, Rückblick, Vergangene Touren, Tourenbuch, HFV und Schlaf. Heute zeigt er mit dem erfundenen Datensatz dieselben Widersprüche wie Noahs Bericht (Erledigt 4:40 gegen 3:00 und 7 h 40; Geplant 16:45 gegen 15:55; Kopf 2 statt 5 Einheiten; Touren 7 gegen 8; HFV 99 gegen 87; Schlaf 7 h 00 gegen 7 h 01).
- `tests/e2e/gesamttest/zahlen-lib.js`: die gemeinsamen Teile der Zahlen-Wächter (Prüfung `same`, Zeit-Lesen), `zahlen-waechter.spec.js` nutzt sie jetzt ebenfalls.
- `tests/zahlen-stellen.test.js` (Vitest, in jedem PR): jede Familie von Zahlen hat eine gemeinsame Stelle; eine neue Datei, die die rohen Bausteine selber einbindet, wird rot; die Liste `tests/zahlen-bekannt-basis.json` der bekannten Widersprüche darf nur kürzer werden.
- Regel «Neue Zahl nur an der gemeinsamen Stelle» in `CLAUDE.md` und `docs/regeln.md` (Block 7), Entscheid `docs/decisions/zahlen-eine-stelle.md`.

## Was fällt weg oder rutscht tiefer
- nichts

## Selbst entschieden
- Die noch abweichenden Zahlen stehen mit Grund und Thread in `KNOWN` (13 neue Einträge), damit der Nachtlauf grün bleibt, bis der Wochenplan-Thread seine gemeinsame Stelle (`training/wochenzahlen.js`) und die Folge-PRs gemergt hat. Nichts gelockert: der Wächter meldet sie jede Nacht als «bekannt»; die Liste darf nur kürzer werden und der Vitest prüft das.
- Die Schreibweise des Wortes «üblich» (Schnitt der letzten 4 Wochen gegen Bereich) ist keine Rechenfrage; der Wächter prüft nur, dass beide Werte zusammenpassen.
- Plan-Zahlen hängen vom Plan ab, den die App beim Anlegen baut; der Wächter vergleicht darum die Orte untereinander und lässt die Plan-Stunden nicht von Hand zählen.

## Entscheide (eigene Datei `docs/decisions/<name>.md`)
- 06.12.2026: jede Zahl eine Rechenstelle, Wächter mit Daten in Noahs Form, Regel in Block 7 (`docs/decisions/zahlen-eine-stelle.md`)

## Stand im Plan (roadmap.md / vorhaben.md)
- unverändert

## Prüfschritte (nach dem Merge)
Nichts Sichtbares. Am nächsten Morgen im Nachtlauf (Job «gesamttest», Test «Zahlen-Waechter»): grün, mit Hinweisen «bekannt» je Widerspruch.
