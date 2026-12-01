# Kommende Rennen: kein seitliches Wackeln auf schmalen Handys

PR (Nummer folgt beim Öffnen) · 01.12.2026 · Auftrag: Koordinator (Nachtlauf-Befund, Run 46621552865: Touren › Rennen liess sich bei 320 px Breite seitwärts schieben)

## Was ist neu
- Nichts Sichtbares geändert bei normalen Handys, nur bei sehr schmalen Bildschirmen (320 px): Die Karte «Als Nächstes fällig» auf der Seite «Kommende» war dort 15 px breiter als der Bildschirm, darum rutschte die ganze Seite nach rechts. Die Karte passt sich jetzt der Breite an, der Text bricht um.

## Was fällt weg oder rutscht tiefer
- nichts.

## Selbst entschieden
- Ursache: Die Spalte der Abschnitte («Als Nächstes fällig», «Rennjahr») durfte nicht kleiner werden als ihr breitester Inhalt (Raster-Spalte `auto`). Die Spalten heissen jetzt `minmax(0, 1fr)`, wie bei den anderen Listen der App; die Karten und Zeilen der Zeitleiste haben dieselbe Regel.
- Ein neuer Test prüft die Seite bei 320 px (`tests/e2e/rennen-kommende.spec.js`), damit es nicht wiederkommt.

## Stand im Plan (roadmap.md / vorhaben.md)
- nichts.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Touren › Rennen › «Kommende» auf einem schmalen Handy (320 px) öffnen: die Seite lässt sich nicht seitwärts schieben, die Karte «Als Nächstes fällig» hat rechts denselben Rand wie links.
