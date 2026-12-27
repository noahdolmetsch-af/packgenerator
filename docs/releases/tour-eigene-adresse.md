# Jede Tour öffnet ihre eigene Seite

PR (offen) · 27.12.2026 · Auftrag: Noah (zwei Handy-Bilder, Thread «Planungsseite zeigt falsche Tour reparieren»)

## Was ist neu
- Im Tour-Pfad öffnet «Anreise und Unterkunft» (und Ziel, Route, Wetter, Etappen, Essen und Trinken, Packen) die Seite der Tour, deren Pfad du ansiehst, nicht mehr die zuletzt geöffnete Tour.
- Erinnerungen zu einer Tour (Regen, Wetter, Licht, Wetter-Wecker), der Chip einer Tour in einer Notiz und die Packliste im Fenster auf Heute öffnen ebenfalls diese Tour.
- Jede Tour hat dafür eine Adresse mit ihrem Namen (`#/pack?trip=<id>`); in der Adresszeile bleibt die saubere Adresse stehen.

## Was fällt weg oder rutscht tiefer
- nichts

## Selbst entschieden
- Selbsterklärend: nichts Neues sichtbar, nur die richtige Seite; keine Änderung an Daten oder `api/`.
- Nur die Stellen ohne eigenen Weg (Tour-Pfad, Erinnerungen, Notiz-Chip, Heute-Fenster) tragen die Tour in der Adresse; die Stellen, die die Tour schon beim Tippen merken, bleiben.
- Die weiteren Auffälligkeiten aus Nutzersicht gehen als a/b-Fragen an Noah.

## Entscheide (eigene Datei)
- 27.12.2026: `docs/decisions/tour-eigene-adresse.md`

## Stand im Plan (roadmap.md / vorhaben.md)
- keine Änderung

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Eine andere Tour öffnen, dann den Tour-Pfad von La Gloria: «Anreise und Unterkunft» zeigt La Gloria.
2. Eine Erinnerung zu einer Tour antippen: es öffnet sich diese Tour.
