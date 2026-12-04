# Merken: deine To-dos zuerst

PR #<Nummer> · 04.12.2026 · Auftrag: Noah «1a 2a 3a» (Thread «Merken und Kleinkram aufräumen»), Punkt 6 des impeccable-Gesamttests

## Was ist neu
- **Merken** (`#/calendar`): das To-do-Feld steht jetzt gleich unter dem Titel und der geschlossenen Hilfszeile. Die Zeile «Erinnerungen · To-dos in Mein Tag · Lange nicht gesehen» steht am Seitenende (`src/pages/Merken.svelte`, `data-merken-links`).

## Was fällt weg oder rutscht tiefer
- Die drei Links rutschen von oben ans Ende der Seite. Der Link «Trello» fällt weg; die Trello-Box steht direkt über der Zeile (er scrollte nur dorthin).

## Selbst entschieden
- **Eine Zeile am Ende statt Chip-Reihe oben:** der Bericht schlug «eine Chip-Reihe» vor; sie stünde aber immer noch vor dem Inhalt. Regel «Inhalt zuerst» geht vor.
- **Link «Trello» entfernt statt behalten:** die Box liegt direkt darüber, ein Sprunglink wäre sinnlos.

## Entscheide (eigene Datei `docs/decisions/merken-inhalt-zuerst.md`)
- 04.12.2026: Noah «1a 2a 3a» (alle Pakete des impeccable-Gesamttests bauen)

## Stand im Plan (roadmap.md / vorhaben.md)
- impeccable-Gesamttest 04.12.2026: Paket P-6, Merken-Teil erledigt (der Touren-Teil, Punkt 7, gehört dem Touren-Thread).

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Woche › Merken öffnen: das Feld «Neues To-do …» steht gleich unter dem Titel.
2. Ganz nach unten scrollen: die Zeile mit «Erinnerungen», «To-dos in Mein Tag» und «Lange nicht gesehen»; jeder Link öffnet seine Seite.
