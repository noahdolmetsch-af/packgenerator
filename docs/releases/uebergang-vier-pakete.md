# Übergang für 4 grosse Pakete, Bilder vorher bei grossen PRs, kurze Prüfung bei News-Bildern

PR (Nummer steht im PR) · 03.12.2026 · Auftrag: Noah 03.12.2026 06:53 «a», 06:59 «1a 2b 3a» und «bilder vorher zu den neuen grossen PR» (Thread «Regeln und Anweisungen auf neuen Stand bringen»)

## Was ist neu
- `docs/regeln.md` Block 4: Übergang. Bis die 4 grossen Pakete online sind, dürfen PRs seitenübergreifend sein; grüne PRs gehen einzeln online; die Warteliste ist auf 5 Punkte verdichtet; nichts Neues startet, bis die Pakete online sind.
- Block 5 und `CLAUDE.md`: Bei grossen PRs kommen die Bilder vorher, vor dem Öffnen.
- Block 7 und `CLAUDE.md`: Ein PR, der nur Bilder für «Was ist neu» ändert, löst die lange Prüfung nicht mehr aus; am Code wird nichts weniger geprüft.
- Nichts Sichtbares geändert, nur Regeln.

## Was fällt weg oder rutscht tiefer
- Für die Dauer des Übergangs: «Bündeln nur innerhalb derselben Seite und desselben Threads». Danach gilt es wieder.

## Selbst entschieden
- Die Fragen hinter «1a 2b 3a» und «a» kenne ich nur aus den Nachrichten des Koordinators; die Regeln folgen seiner Zusammenfassung.
- Die 4 grossen Pakete und die 5 Punkte der Warteliste stehen nicht im Repo, sondern beim Koordinator. Die Regel nennt sie deshalb nicht.
- Die Umsetzung der kurzen Prüfung in `scripts/ci-scope.mjs` mache ich nicht; sie gehört zum Thread «Tests schneller machen».
- Block-Zuordnung: Übergang in Block 4, Bilder in Block 5, kurze Prüfung in Block 7.

## Entscheide (eigene Datei `docs/decisions/<name>.md`)
- 03.12.2026: Übergang für 4 grosse Pakete – siehe `docs/decisions/uebergang-vier-pakete.md`
- 03.12.2026: Kurze Prüfung bei News-Bildern – siehe `docs/decisions/news-bilder-kurze-pruefung.md`

## Stand im Plan (roadmap.md / vorhaben.md)
- unverändert

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Nichts zu prüfen in der App. Auf GitHub `docs/regeln.md` öffnen: Block 4 hat die Zeile «Übergang: seitenübergreifende PRs, bis die 4 grossen Pakete online sind», Block 7 die Zeile «Kurze Prüfung bei reinen News-Bildern».
