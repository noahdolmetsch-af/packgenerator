# Velo-Karte und Tour-Karte mit Symbolen

PR folgt · 13.12.2026 · Auftrag: Noah «1-5a» (13.12.2026), Ideen 3 und 4, Thread «App stylisher machen mit Symbolen»

## Was ist neu
- **Velos:** Die Velo-Karte zeichnet je nach Art ein Rennrad, ein Gravelbike, ein Hardtail oder ein Fully (Reifenbreite und Rahmen ändern sich). Statt der Pille «nichts fällig» stehen drei Chips: Kette, Reifen, Bremsen, je mit Symbol; bei «bald» oder «fällig» steht das Wort dabei. Die ganze Reihe führt wie die Pille in die Pflegeliste des Velos. Ein Velo ohne Pflege-Daten behält die Pille.
- **Touren:** Jede geplante Tour hat vor dem Namen eine Kachel mit einem Symbol (Ski, Anlass, mehrere Tage, Wandern, Tagestour). Der Balken «n von m gepackt» ist ein kleiner Ring; fertig gepackt zeigt ein Häkchen. Hat die Tour eine gespeicherte Vorhersage, steht die Temperatur (zum Beispiel «6–13°») in der Planzeile.

## Was fällt weg oder rutscht tiefer
- Die Pille «nichts fällig» auf der Velo-Karte (wenn Daten da sind) und der Balken auf der Tour-Karte (ersetzt durch Ring); die Zahl bleibt dieselbe, die Karten werden nicht höher.

## Selbst entschieden
- Selbsterklärend-Prüfung: Die Chips tragen das Wort und das Symbol, nicht nur Farbe; nichts liegt über dem Inhalt, nichts Neues ausser den Chips und dem Ring. Nichts schlechter: Tap-Fläche der Chip-Reihe bleibt 44 px, die Planzeile bleibt eine Zeile.
- Bernstein statt Rot für «fällig», wie bisher bei der Pille.
- Kein Wetter-Abruf neu: nur die schon gespeicherte Vorhersage der Tour.

## Entscheide (eigene Datei `docs/decisions/velo-tour-karte-symbole.md`)
- 13.12.2026: Noah «1-5a», Fragen 2a und 3a.

## Stand im Plan (roadmap.md / vorhaben.md)
- Dient dem Leitsatz («wann deine Kette Öl will»); ändert keinen Plan.

## Prüfschritte (nach dem Merge)
1. Öffne Velos: Rennrad und Fully sehen verschieden aus; auf jeder Karte stehen Kette, Reifen, Bremsen.
2. Tippe auf die Chips: du landest in der Pflegeliste dieses Velos.
3. Öffne Touren: jede geplante Tour hat ein Symbol vor dem Namen; eine Tour mit Packliste hat einen Ring.
