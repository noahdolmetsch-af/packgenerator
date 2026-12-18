# Skitouren: deine Zeit mit der Steilheit der Route

PR · 18.12.2026 · Auftrag: Noah «1, 2, 3 4 und 6 alle» (Idee 6, Thread «Skitouren-Vorschläge»), Datenfrage beantwortet mit «Ja, kleine Ablage»

## Was ist neu
- Auf der Routenseite (Kasten «Aufstieg und Licht») steht unter «In deinem Tempo» eine zweite Zeile: «Bei deinem Tempo, mit der Steilheit dieser Route». Sie erscheint erst, wenn die App aus mindestens vier deiner Skitouren mit Route gelernt hat und diese Routen verschieden steil waren (mindestens 8 % Unterschied im Anteil über 30°). Ohne Netz oder ohne genug Touren bleibt die Zeile weg, die Seite ist wie vorher.
- Neue kleine Ablage: der Eintrag `ski.steilTempo` in den Einstellungen, je vergangener Skitour eine Zeile `{ id, day, hm, min, share }` (Anteil der Route über 30° aus dem Höhenmodell von swisstopo). Pro Öffnen lernt die App höchstens zwei neue Touren (je ein paar Anfragen).
- Rechnung: eine Gerade «Minuten je 100 m Anstieg = a + b × Anteil über 30°» durch die letzten acht Touren, nur zwei freie Zahlen (Lehre aus dem Velo-Tempo: wenige Zahlen sind bei wenigen Fahrten verlässlicher); nie langsamer als dreimal so viel je 100 m.
- Neu: `skivorschlaege/steiltempo.js`, `SkiTempoSteil.svelte`.

## Was fällt weg oder rutscht tiefer
- nichts.

## Selbst entschieden
- Es ist eine Schätzung aus eigenen Touren, nie eine Wertung der Route; die Zeile nennt, aus wie vielen Touren sie kommt.
- Die Ablage ist zusätzlich: bestehende Daten werden nicht verändert; fehlt die Ablage, wird sie beim Öffnen einer Route neu gelernt.
- Nur Touren mit Route, mindestens 300 m Anstieg und einer Stunde Bewegung zählen (wie beim üblichen Tempo).
- Selbst-erklärend geprüft: eine Zeile im bestehenden Kasten, nichts Neues darüber.

## Entscheide (eigene Datei `docs/decisions/skitour-tempo-steil.md`)
- 18.12.2026: Noahs «Ja, kleine Ablage».

## Stand im Plan (roadmap.md / vorhaben.md)
- keine Änderung.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Tourenvorschläge › Skitouren › eine Route öffnen: unter «In deinem Tempo» die Zeile «Bei deinem Tempo, mit der Steilheit dieser Route» (nur mit genug eigenen Skitouren mit Route).
2. Ohne genug Touren fehlt die Zeile, nichts ist kaputt.
