# Wackler dichte-waechter.spec.js: der Wörterzähler zählt nur, was wirklich zu sehen ist

PR #2777 · 29.12.2026 · Auftrag: Koordinator (drei Threads sahen «#/pack: 198 Wörter statt mindestens 204», auf main 224)

## Was ist neu
- Die Seite Packen ist in beiden Fällen dieselbe. Der Wächter «Dichte am Computer» zählt die Wörter auf dem ersten Bildschirm. Dabei zählte er auch den Text im zugeklappten ⋯-Menü der Packliste (Andere Tour öffnen, Neue Tour, Tour bearbeiten, Packorte benennen und so weiter, zusammen 26 Wörter): der Browser überspringt den Inhalt eines zugeklappten Teils beim Zeichnen, meldet für die Textstücke aber je nach Zustand noch einen Platz vom früheren Layout. Allein geöffnet kam 224 heraus, nach sechs anderen Seiten 198; je nachdem, welche Seiten der Lauf vorher besucht hatte (nachgestellt: Packen allein 224, nach Heute, Woche, Touren, Auswerten, Velos und Schnell 198, 3 von 3 Läufen). Unter 204 fällt der Wächter, also sah es nach einem Wackler aus.
- Reparatur: der Zähler zählt nur Text, den der Browser wirklich zeichnet (`checkVisibility()`, wie schon die Gesamttest-Prüfung `cutOff`). Alle elf Seiten danach gemessen, drei Läufe, jedes Mal dieselben Zahlen.
- Eine Basis ändert sich: `#/pack` von 227 auf 198. Das ist eine Korrektur der Messung, keine lockerere Seite: die 26 Wörter des zugeklappten Menüs waren nie zu sehen. Alle anderen zehn Seiten messen mit der neuen Zählung gleich oder höher als vorher und über ihrer Grenze (die Basen bleiben).
- Die App bleibt unverändert.

## Was fällt weg oder rutscht tiefer
- Nichts auf der Seite. Im Wächter fallen die Wörter in zugeklappten Teilen aus der Zählung (sie waren nie sichtbar).

## Selbst entschieden
- Basis `#/pack` auf den gemessenen sichtbaren Wert 198 gesetzt (statt die 226er Zählung mit versteckten Wörtern beizubehalten); der Wächter gilt weiter mit 90 % davon (178).
- Beweis aus Wegwerf-Proben (Textlisten allein gegen nach sechs Seiten), nicht im PR.

## Entscheide (für decisions.md)
- keine neuen

## Stand im Plan (roadmap.md / vorhaben.md)
- unverändert

## Prüfschritte (nach dem Merge)
Nichts von Hand. Wackelliste: neue Zeile `dichte-waechter.spec.js` («#/pack: 198 statt 204 Wörter») mit Ursache und PR-Nummer.
