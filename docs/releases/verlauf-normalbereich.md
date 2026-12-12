# Normalbereich je Sportart

Auftrag: Noah 09.12.2026 («Analysen 1 2 3 7»). Thread «Alle Auswertungen mit allen Daten sicherstellen».

## Was ist neu
- Rückblick pro Sportart, Karte «Wie dein Körper antwortet» beginnt mit «Was bei dir üblich ist»: Dauer, mittlerer Puls und mittlere Leistung als mittlere Hälfte der letzten 12 Monate (ab 9 Einheiten), dazu ein ruhiger Satz, wenn die neueste Einheit darüber oder darunter lag (`normalRange` in `src/lib/flow/sportverlauf.js`).

## Was fällt weg oder rutscht tiefer
- Nichts.

## Selbst entschieden
- Selbsterklärend / nicht überladen / nicht schlechter: in der bestehenden Karte, nur wo Daten reichen, ohne Bewertung und ohne Ziel.
- Die neueste Einheit zählt nicht in die Spanne, damit sie nicht an sich selbst gemessen wird.

## Entscheide
- `docs/decisions/verlauf-normalbereich.md`.

## Stand im Plan (roadmap.md / vorhaben.md)
- Unverändert.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Auswerten › Sportjahr › eine Sportart, die du oft machst, ganz nach unten: «Was bei dir üblich ist» mit Dauer und Puls.
2. Liegt deine letzte Einheit ausserhalb, steht darunter ein ruhiger Satz.
