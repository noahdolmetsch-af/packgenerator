# Kursblick: Dividenden im echten Gewinn

Auftrag: Noah «A» (28.12.2026), Entscheid in `docs/decisions/kursblick-dividenden.md`. Baut auf `docs/releases/kursblick-bank.md` auf.

## Was ist neu
- **Dividenden in «Echter Gewinn»** (`echtgewinn.js`: Feld `dividenden`; `EchterGewinn.svelte`): die eingetragenen Dividenden der Titel, die noch gehalten werden, stehen in einer eigenen Zeile «Erhaltene Dividenden» und zählen zum echten Gewinn. Ohne Dividenden sieht die Karte aus wie bisher.

## Was fällt weg oder rutscht tiefer
- nichts.

## Selbst entschieden
- **Selbsterklärend, nicht überladen:** eine Zeile in der bestehenden Karte, nur wenn es Dividenden gibt; kein neuer Block.
- Nur Dividenden gehaltener Titel (wie die übrige Karte); keine Gebühr auf Dividenden abgezogen, weil die Bank-App keine zeigt.
- Fertig-Regel: Absprung und Eintragen bestehen («Eintragen › Dividende»); leerer Zustand: ohne Dividenden keine Zeile; Zeile in `docs/app-stand.md` ergänzt.

## Entscheide
- 28.12.2026: Noah «A» (`docs/decisions/kursblick-dividenden.md`).

## Backup
- Keine neue Einstellung, keine neue Art Eintrag: Dividenden stehen im Journal wie bisher.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Kursblick › Meine Anlagen › Depot › «Eintragen» › «Dividende»: Betrag eintragen, speichern.
2. «Echter Gewinn» zeigt eine Zeile «Erhaltene Dividenden», die Summe ist um den Betrag höher.
