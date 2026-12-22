# Weit weg von der Strecke rät die Live-Karte nicht

PR folgt · 22.12.2026 · Auftrag: Noah «einverstanden mit allem 1-5» 21.12.2026 (Klicktest 5.3 und 5.4, Thread «Ganze Tour-Reise live durchklicken»)

## Was ist neu
- Live-Karte: mehr als 500 m neben der Strecke (und ohne Ziel gewählt) zeigen alle Zahlen, die zur Strecke gehören (km bis zum Ziel, Ankunft, Höhe, Steigung, nächster Gipfel, gegen den Plan), einen Strich statt die Werte des nächsten Streckenpunkts.
- Eine Zeile sagt «Du bist 29 km von der Strecke …» und bietet «Zur Strecke navigieren» (Google Maps zum nächsten Punkt der Strecke).
- Auch die Stopps im Blatt sind dann die in deiner Nähe (Luftlinie), nicht die auf der Strecke.
- Das Feld heisst jetzt «Nächster Gipfel» (war abgeschnitten); die Taste «In der Nähe» ist weg, solange die Pause-Karte offen ist (sie deckte die Karte zu; «In der Nähe» bleibt im Blatt).

## Was fällt weg oder rutscht tiefer
- «In der Nähe» als Taste während der Pause (bleibt im Blatt unter «Nearby: what do you need?»).

## Selbst entschieden
- Selbsterklärend: ja; überladen: nein, die Zeile erscheint nur weit weg von der Strecke; schlechter: nein.
- Ziel des Links ist der nächste Streckenpunkt (nicht der Start), weil das auch mitten auf der Tour stimmt.
- Nicht gebaut: Symbole unter Zoom 14 bündeln («12»); das braucht eine Änderung der Kartenebene; ich frage Noah.

## Entscheide (eigene Datei `docs/decisions/klicktest-paket5c.md`)
- 22.12.2026: Strich statt falscher Streckenzahlen (Klicktest 5.3).

## Stand im Plan (roadmap.md / vorhaben.md)
- Klicktest Tour-Reise: Paket 4, 5.3 und 5.4 (Teil).

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Eine Fahrt mit Strecke weit weg von ihr starten: Striche, Zeile, Link.
2. Pausieren: die Pause-Karte ist frei.
