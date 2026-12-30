# Die Tour-Seite eines Rennens beginnt, wenn das Rennen beginnt (La-Gloria-Klicktest, Paket 2)

30.12.2026 · Auftrag: Noah «löse alle probleme» zum Bericht über das Durchklicken von La Gloria (Thread «La-Gloria-Rennplanung live durchklicken»)

## Was ist neu
- Auf der Tour-Seite eines Rennens fährt das Wetter ab der Startzeit des Plans («Start am Morgen» der Strategie, 06:00), nicht mehr ab 08:00 («Wetter pro Fahrtag») oder 09:00 («Wetter entlang der Route»). Die Zeile «Bester Start für … h» entfällt bei Rennen: ein Rennen hat seinen Start.
- Das Licht eines Tages über 16 Stunden wird nicht mehr gezählt («Dunkel auf dieser Tour 13 h 30, Licht reicht nicht»). Die Grenze ist dieselbe wie bei Essen und Trinken (`MAX_DAY_H` in `src/lib/energie.js`).

- Nachgebessert aus Paket 1: La Gloria zählt für die App als Rennen über die Rennen-Liste (kein `event` an der Tour). Darum fehlten bei ihr «Als Starttag übernehmen» und der Link «Ziel öffnen» noch nicht. Jetzt gilt überall `isRaceTrip` (Tour, `event`, Set «Rennen» oder Eintrag in der Rennen-Liste).

## Was fällt weg oder rutscht tiefer
- Bei Rennen die Zeile «Bester Start für … h Fahrt» (fällt weg).

## Selbst entschieden
- Seiten-Check «erklärt sich selbst, nichts überladen, nichts schlechter»: es kommt nichts dazu, zwei Zeilen werden gleich zur Strategie (Startzeit) oder entfallen (Licht eines nicht fahrbaren Tages).
- Die eigentliche Ursache (Ziel «2 Tage» gegen Zeitplan «4 Tage») bleibt: das Ziel ist Noahs Wahl in der Strategie. Die Tour-Seite sagt seit Paket 1 «Gib der Tour mehr Tage».
- Keine neue Funktion im Katalog; `docs/app-stand.md` bleibt unverändert.

## Entscheide (eigene Datei `docs/decisions/rennen-klicktest-2.md`)
- 30.12.2026: Startzeit eines Rennens kommt aus der Strategie, nicht aus festen 08:00/09:00.

## Stand im Plan (roadmap.md / vorhaben.md)
- Keine Änderung.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Packliste eines Rennens öffnen, «Wetter pro Fahrtag»: «Jeder Tag startet um 06:00».
2. In der Strategie «Start am Morgen» auf 07:00 stellen: die Notiz sagt 07:00.
