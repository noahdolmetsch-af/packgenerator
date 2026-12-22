# Reparatur: eine News-Datei statt zwei für Vergleich und Wunschtag

PR folgt · 22.12.2026 · Auftrag: Noahs Regel «Reparatur von main geht vor»

## Was ist neu
- «Was ist neu» nennt Tourenvergleich und Wetter am Wunschtag in einem Eintrag. Beides ist inhaltlich schon online; der Deploy von main war nur wegen der doppelten Versionsnummer rot.

## Was fällt weg oder rutscht tiefer
- Der eigene Eintrag «Wetter am Wunschtag» fällt weg; sein Punkt steht im Eintrag zum Vergleich.

## Selbst entschieden
- Selbsterklärend: ja; überladen: nein (ein Eintrag weniger); schlechter: nein.

## Entscheide (eigene Datei `docs/decisions/reparatur-news-doppelt.md`)
- 22.12.2026: gestapelte PRs nie in einem Merge.

## Stand im Plan (roadmap.md / vorhaben.md)
- Klicktest Tour-Reise 2.4 und 2.5 online, sobald dieser Deploy durch ist.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. «Was ist neu» öffnen: ein Eintrag «Touren vergleichen und das Wetter deines Tages sehen» mit zwei Punkten.
2. Tourenvorschläge: ⋯ einer Karte zeigt «Vergleichen»; jede Karte hat eine Wetter-Zeile mit einem Tag.
