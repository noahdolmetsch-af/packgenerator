# Platz am Computer: Favoriten, Woche, Touren

Auftrag: Noah «1-5a» 05.12.2026, Punkt 3a (Dichte-Reihe, Seite für Seite), Seite 2.

## Was ist neu
- **Favoriten** (`Quick.svelte`): die Gruppen stehen in Spalten nach Breite mit mindestens 340 statt 420 px, bei 1440 px also drei statt zwei Spalten. Seite 1478 → 1324 px hoch.
- **Touren** (`PackKarten.svelte`): die Packkarten («Packen») stehen mit Maus nebeneinander, so viele wie passen (mindestens 340 px); «Neue Tour» bleibt eine breite Zeile darunter, die Karten einer Reihe sind gleich hoch. Seite 5774 → 5547 px hoch.
- **Woche** (`Woche.svelte`): ein leerer Tag ist mit Maus mindestens 240 statt 320 px hoch; ein voller Tag wächst wie bisher mit seinen Einträgen. Seite 1755 → 1703 px hoch.
- Gemessen bei 1440×800 mit erfundenen Daten. Wörter auf dem ersten Bildschirm: Favoriten 110 → 125, Woche 165 → 169, Touren 128 → 156. Handy unverändert (die Regeln gelten nur ab 900 px mit Maus; die Favoriten-Spalten bleiben auf dem Handy eine Spalte).

## Was fällt weg oder rutscht tiefer
- nichts

## Selbst entschieden
- Nur Spalten und Mindesthöhen; keine neue Reihenfolge, keine neuen Zeilen. Die Liste der gefahrenen Touren (Zeilen mit Strecke und Kurve) bleibt einspaltig: ihre Zeilen sind für zwei Spalten zu breit, das wäre ein eigener Schritt.
- Ratsche `tests/dichte-basis.json`: Favoriten 110 → 120, Touren 128 → 140 Wörter (etwas unter dem gemessenen Wert, weil beide je nach Daten schwanken). Die Knopfhöhe 57 px bei Favoriten (Zeilen mit zwei Textzeilen) bleibt als Altlast.
- Keine Datenänderung.

## Entscheide (eigene Datei `docs/decisions/dichte-seite2.md`)
- 05.12.2026: Dichte-Reihe, Seite 2 (Noah «1-5a», Punkt 3a).

## Stand im Plan (roadmap.md / vorhaben.md)
- Dichte (Mausmodus): Heute und Favoriten/Woche/Touren gemacht; Auswerten, Velos und Material, Ich folgen.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Am Computer Favoriten: drei Spalten.
2. Touren: die Packkarten nebeneinander, «Neue Tour» darunter.
3. Woche: leere Tage kürzer.
4. Am Handy: alles wie vorher.
