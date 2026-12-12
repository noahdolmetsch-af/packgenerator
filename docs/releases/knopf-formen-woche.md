# Knopf-Formen: Wochenpfeile und «Ändern» in der Form der App

Auftrag: Noah «3 4 jetzt» (12.12.2026, Fund F-07 des täglichen Tests; Thread «Kleine Funde aus dem Nachtlauf reparieren»)

## Was ist neu
- Woche: Die beiden Pfeile neben «14.–20. Dez.» (eine Woche zurück und vor) waren ungestaltete Standard-Knöpfe, eckig und grau. Jetzt sind sie rund mit dünnem Rand, wie der «…»-Knopf der App. Dasselbe gilt für die Pfeile in der Wochenleiste von Training › Woche.
- Auf jeder Seite mit «Alles hier» (am Seitenende): «Ändern» (danach «Fertig») ist ein Knopf in der Form der App; «Wie am Anfang» ist ein leiser Knopf. Vorher waren beide Standard-Knöpfe des Browsers.

## Was fällt weg oder rutscht tiefer
- nichts. Die Pfeile sind am Handy 44 px hoch (vorher 29 px), so wie jeder andere Knopf; die Zeile wird dadurch um etwa 15 px höher.

## Selbst entschieden
- Die Pfeile nehmen die bestehende Form `btn dots` (runder Icon-Knopf), keine neue Form.
- **F-06 «Pin-Knöpfe mehrfach» habe ich nur gemessen, nicht geändert:** Alle 244 Pins der 215 Seiten sind gleich gross (26 px, Tippfläche 44 px). 202 Seiten haben genau einen Pin, nur 13 haben zwei (ein Pin für die Seite und einer für eine Funktion der Seite, so gewollt: «Quick Links»). Wo der Pin steht, richtet sich nach freiem Platz, damit er keinen Text überdeckt. Ich sehe keinen Fehler; ein anderer Ort für die Pins wäre ein Umbau der Seitenköpfe.
- Selbsterklärend, nicht überladen, nicht schlechter: nichts Neues auf der Seite, nur die Form von drei Knöpfen.

## Entscheide (eigene Datei `docs/decisions/knopf-formen-woche.md`)
- 12.12.2026: Noah schreibt «3 4 jetzt» (Punkt 4: Knopf-Formen in Woche und Pin-Knöpfe).

## Stand im Plan (roadmap.md / vorhaben.md)
- nichts

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Woche öffnen: Die Pfeile neben dem Datum sind rund wie der «…»-Knopf, nicht eckig und grau; ein Tipp blättert um eine Woche.
2. Ans Ende der Seite gehen, «Alles hier» (oder «Alle Funktionen von …») öffnen: «Ändern» ist ein runder Knopf mit Rand; nach dem Tippen steht dort «Fertig».
