# Mehr Filter bei den Tourenvorschlägen

PR folgt · 17.12.2026 · Auftrag: Noah «1a und b» (Thread «Beste Tourenplanung aller Welten skizzieren»)

## Was ist neu
- Tourenvorschläge › Filter: neue geschlossene Zeile «Mehr Filter: Länge, Anstiege, Untergrund» (`src/lib/vorschlaege/mass.js`). Sechs Gruppen mit je einer Wahl: Länge, Höhenmeter, Höhenmeter je km (flach, wellig, steil), höchster Punkt, Anstiege (kein Anstieg steiler als 12 %, längster Anstieg bis 3 km, ein Anstieg über 5 km) und Untergrund (viel Singletrail, wenig Asphalt, meist Schotter und Wege).
- Eine Stufe nimmt man mit einem zweiten Tipp zurück; «Zurücksetzen» löscht alle. Stufen, zu denen keine Tour passt, werden nicht angeboten. Die Wahl bleibt wie die anderen Filter auf dem Gerät.
- Die Zeile über der Liste nennt die gewählten Stufen.
- Vier neue Reihenfolgen im Feld «Sortieren»: längste Tour, meiste Höhenmeter, im Schnitt am steilsten, höchster Punkt.
- Keine neuen Daten: alles wird aus Zahlen gerechnet, die jede Tour schon hat (Länge, Höhenmeter, höchster Punkt, Untergrund, die Anstiege aus dem Höhenprofil).

## Was fällt weg oder rutscht tiefer
- nichts. Die bisherigen Filter bleiben, wo sie waren; die neue Zeile steht ganz unten in den Filtern.

## Selbst entschieden
- Eine Wahl je Gruppe (nicht mehrere), damit die Stufen sich nicht überschneiden und «Zurücksetzen» klar bleibt.
- Die Gruppe ist geschlossen und nennt in der Zeile, was drin ist; sie öffnet sich von selbst, wenn schon etwas gewählt ist (nichts Gewähltes versteckt sich).
- Prüfung (Block 1): erklärt sich selbst, ja (die Zeile nennt den Inhalt); nichts überladen, ja (geschlossen, 18 Stufen erst nach dem Aufklappen); nichts schlechter, ja (bestehende Filter und Standardwerte unverändert).
- Gespeicherte Suchen (Baustein C der Skizze) gehören zu den neuen Daten und kommen mit den Sammlungen in Paket 3.

## Entscheide (eigene Datei `docs/decisions/vorschlag-anstiege.md`, gilt für alle Pakete der Skizze)
- 17.12.2026: Noah «1a und b», Baustein C.

## Stand im Plan (roadmap.md / vorhaben.md)
- «Beste Tourenplanung»: Paket 2 gebaut (ohne gespeicherte Suchen).
