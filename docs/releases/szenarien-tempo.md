# Drei Tempi nebeneinander (Szenarien, Paket 1)

Auftrag: Noah 17.12.2026 06:18 («Gross: Szenarien vergleichen»), P2 des UX-Entwurfs «Rennplanung Soll–Ist». Thread «Routenbuch für das Hope1000 erstellen».

## Was ist neu
- Im Kasten «Szenarien» (Rennen › Plan) steht oben die Tabelle «Drei Tempi nebeneinander»: Vorsichtig, Wie geplant, Ehrgeizig, mit Tempo, Stopps, Tagen, Ziel, Fahren pro Tag, Schlaf gesamt und Risiken.
- «Dieses Tempo nehmen» übernimmt ein Tempo als Plan (mit Rückgängig).

## Was fällt weg oder rutscht tiefer
- Die gespeicherten Szenarien rutschen im Kasten unter die neue Tabelle (Überschrift «Gespeicherte Szenarien»).

## Selbst entschieden
- Die Schritte für vorsichtig und ehrgeizig sind fest (Tempo ±10 %, Stopps und Müdigkeit ±5 Punkte, Fahrstunden ±1); Noah kann sie später anpassen lassen.
- Prüfregel (Block 1): die Tabelle liegt im Kasten, der schon da ist; nichts über dem Inhalt; die Seite verliert nichts.

## Entscheide (eigene Datei `docs/decisions/szenarien-tempo.md`)
- 17.12.2026: Noah «Gross: Szenarien vergleichen».

## Stand im Plan (roadmap.md / vorhaben.md)
- Nichts geändert. Offen: Gewicht, Energie, Schlaf-Folgen und Wächter (weitere Pakete).

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Rennen › Plan › Kasten «Szenarien»: Tabelle mit drei Spalten; Vorsichtig braucht mindestens so viele Tage wie Ehrgeizig.
2. Unter «Ehrgeizig» «Dieses Tempo nehmen» tippen: Tempo und Stopps in den Annahmen ändern sich; «Rückgängig» holt den alten Stand.
