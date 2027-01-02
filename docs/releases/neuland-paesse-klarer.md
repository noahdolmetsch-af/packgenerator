# Neuland: zuerst die gewählte Sammlung (Pässe klarer)

PR offen · 02.01.2027 · Auftrag: Noah «alles lösen. 1a 2a 3a 4a 5a» (Thread «Neuland-Pässe mit impeccable testen»)

## Was ist neu
- **Link landet richtig (F1).** `#/neuland?c=passes` scrollt zu den Chips und der gewählten Sammlung, nicht mehr zur Karte «Ziel: alle Gemeinden». Diese Karte ist eine geschlossene Zeile («Ziel: alle Gemeinden · 850 von 2134 · 40 %»), sobald eine Sammlung gewählt ist (Link, gemerkte Wahl oder Tipp auf einen Chip). Ohne Wahl bleibt sie offen wie bisher. Der gewählte Chip rückt nur noch seitlich in die Zeile, die Seite bewegt er nicht mehr (`Neuland.svelte`).
- **«Dieses Jahr» sagt, was es zählt (F2).** Unter dem Namen steht «Neu in 2027: 0 · Alle Jahre: 39 von 131»; die Zielkarten (Gemeinden, Seen, Pässe und die anderen Sammlungen) sagen dazu «Zählt alle Jahre, nicht nur 2027.». Die Fundliste zeigt bis zum ersten Fund des neuen Jahres das Vorjahr («Noch nichts Neues in 2027. Hier siehst du 2026.»), wie das Gipfelbuch.
- **Länder ausgeschrieben (F3).** «Wo am meisten fehlt» heisst bei den Pässen Italien, Österreich, Frankreich statt I, A, F; die Klappzeile heisst «Alle Länder und Kantone».
- **Ziel-Karte kürzer (F4).** «Wo am meisten fehlt» ist geschlossen; die Karte der Pässe ist am Handy rund 250 px, am Computer rund 225 px niedriger (gemessen: 554 auf 305 und 523 auf 298 px).
- **Ein ⋯ im Fenster (F5).** Das Fenster eines Eintrags hat oben rechts ein ⋯ mit Ändern, Auf der Karte und Ausblenden (eigene Einträge: Löschen), im Zustand «da gewesen» und «noch nicht» gleich; die drei Knöpfe unten sind weg.
- **Worte (F6, F7).** «Von dir abgehakt» heisst überall «Von Hand». «Warum zählt das?» sagt bei einer Tour, von der nur der Start bekannt ist: «Am 4. Sept. 2026 begann eine deiner Touren 0 m von diesem Ort entfernt. Die App kennt nur ihren Start, keine ganze Linie.»
- **Filter «Alle · Offen · Erledigt» (F8).** Über der Liste jeder Sammlung mit mehr als 10 Einträgen.

## Was fällt weg oder rutscht tiefer
- Die drei Knöpfe «Name und Ort», «Auf der Karte», «Aus der Liste ausblenden» unten im Fenster → ins ⋯ oben.
- «Wo am meisten fehlt» (Ziel-Karten der Sammlungen) → hinter einer Klappzeile.
- «Ziel: alle Gemeinden» → eine geschlossene Zeile, sobald eine andere Sammlung gewählt ist.

## Selbst entschieden
- Ohne gewählte Sammlung bleibt die Gemeinden-Karte offen (erste Ansicht von Neuland ändert sich nicht).
- Das zweite Häkchen «Zeile auf Heute zeigen» wandert nicht unter die Liste: es liegt in der geschlossenen Gemeinden-Zeile und ist so nur noch einmal zu sehen.
- Die Zeile «39 von 131» unter dem Sammlungsnamen bleibt (Tests und Jahr-Schalter lesen sie); sie sagt im Modus «Dieses Jahr» jetzt beides.
- F9 (8 bis 9 Sekunden Laden mit dem grossen Backup, gemessen in der Cloud über einen Proxy) ist eine Messung, kein Fehler im Code; offen, bis Noah es auf dem Handy bestätigt.
- Selbsterklärend geprüft: die Seite beginnt mit dem, wofür man kam (die gewählte Sammlung), nichts Neues über dem Inhalt, nichts überladen, nichts schlechter (Regel 1).

## Entscheide (eigene Datei `docs/decisions/<name>.md`)
- 02.01.2027: `docs/decisions/neuland-paesse-klarer.md`

## Stand im Plan (roadmap.md / vorhaben.md)
- nichts

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Handy 390: `#/neuland?c=passes` öffnen: Chips und «Alpenpässe» stehen oben, «Ziel: alle Gemeinden» ist eine Zeile darüber.
2. «Dieses Jahr» tippen: «Neu in 2027: 0 · Alle Jahre: …»; unten in der Fundliste steht das Vorjahr.
3. «Offen» über der Liste tippen; einen Eintrag öffnen und oben auf «…» tippen.
