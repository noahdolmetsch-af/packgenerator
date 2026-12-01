# Rückblick mit Zahlen

PR siehe Titel · 01.12.2026 · Auftrag: Noah «1a 2a» (Thread «Packen nach Taschen am Bike ausbauen»)

## Was ist neu
- Gespeicherter Rückblick, Zeile von «Gepäck und Velo»: bei nicht gebrauchten Teilen steht auch ihr Gewicht («2 Teile nicht gebraucht, 205 g umsonst mitgetragen»).
- Zeile von «Unterwegs»: «Essen: 5 von 8 Teilen gegessen», nur wenn du bei «Verbrauch buchen» etwas eingetragen hast.

## Was fällt weg oder rutscht tiefer
- nichts

## Selbst entschieden
- Die Essen-Zeile zählt Teile statt Gramm Kohlenhydrate: die Teile haben keine Kohlenhydrat-Werte (Entscheid in `docs/decisions/rueckblick-zahlen.md`).
- Kein Plan-Wert in der Essen-Zeile, solange es keine Kohlenhydrat-Werte pro Teil gibt.

- Beim Prüfen der Bilder gefunden und gleich behoben: bei einer einzigen Tasche stand «0.9 kg in 1 Taschen», jetzt «in 1 Tasche».

## Entscheide (eigene Datei `docs/decisions/rueckblick-zahlen.md`)
- 01.12.2026: «1a 2a» Zahlen in den Zeilen des Rückblicks

## Stand im Plan (roadmap.md / vorhaben.md)
- Nichts geändert.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Rückblick einer Tour öffnen, auf der Teile als nicht gebraucht markiert sind: Zeile «Gepäck und Velo» nennt die Gramm.
2. «Verbrauch buchen» ausfüllen: Zeile «Unterwegs» sagt «Essen: x von y Teilen gegessen».
