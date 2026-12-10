# Gipfelbuch: Zahlen stimmen, Knopf frei

PR (Nummer folgt) · 08.12.2026 · Auftrag: Noah «weitere vorschläge laden und andere verbesserungen?» (Thread «Gipfelbuch ausbauen», Bild vom Gipfelbuch; zwei Reparaturen aus fünf Beobachtungen)

## Was ist neu
- Gipfelbuch: Die Kennzahlen (Orte, höchster Punkt, Höhenmeter) und die Liste lesen den Sportfilter nur noch, wenn sein Chip existiert (`shown` in `src/pages/flow/Gipfelbuch.svelte`). Ein Link `?sport=ski` von einer Sportseite ohne Orte liess vorher einen unsichtbaren Filter zurück («0 Orte, 0 neu», «–», «–» neben «Alle · 13»).
- Unten rechts auf dem Computer steht der schwebende Knopf «Verbessern» neben dem Hauptknopf der Leiste (`MainBar.svelte`: mehr Platz rechts, solange der Knopf an ist) und nicht mehr darüber.

## Was fällt weg oder rutscht tiefer
- Nichts. Auf dem Handy bleibt alles, wie es war.

## Selbst entschieden
- Der Filter bleibt als Absicht in `sport` (neue Orte bekommen weiter die Sportart des Links); gezählt und angezeigt wird `shown`.
- Die Leiste bekommt 168 px mehr Platz rechts nur, wenn der Knopf «Verbessern» an ist (`html[data-improve-fab]`). Gemeinsamer Teil: die Wächter aller Seiten laufen mit.
- Die anderen drei Beobachtungen («Weitere 10 zeigen», Name statt «814 m · Cross Country», Sammel-Aktion bei 136 Vorschlägen) sind neue Funktionen und gehen als Fragen an Noah; gebaut wird erst nach seiner Antwort.
- Selbsterklärend geprüft: nichts kommt dazu, die Seite wird eindeutiger.

## Entscheide (eigene Datei `docs/decisions/<name>.md`)
- 08.12.2026: Reparaturen sofort, neue Funktionen als Fragen – `docs/decisions/gipfelbuch-zahlen-knopf.md`

## Stand im Plan (roadmap.md / vorhaben.md)
- Gipfelbuch ausbauen: zwei Reparaturen; Vorschläge an Noah offen.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Gipfelbuch öffnen: die erste Kachel zählt gleich viele Orte wie «Alle» in den Chips.
2. Auf dem Computer: «Ort von Hand eintragen» ist ganz lesbar, «Verbessern» steht rechts davon.
