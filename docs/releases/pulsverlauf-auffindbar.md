# Den Pulsverlauf einer Einheit finden

PR folgt · 01.12.2026 · Auftrag: Noahs Fund vom 01.12.2026 13:03 und Freigabe des Steckbriefs «Paket 2b» (Thread «App aus einem Guss umsetzen»)

## Was ist neu
- **Suche «Puls»** (auch «Pulsverlauf», «Herzfrequenz», «Puls über die Zeit»): der erste Treffer ist «Puls über die Zeit einer Einheit» und führt zu Training › Aktivitäten. Er steht vor den Körper-Treffern (Verlauf, Form …). «Ruhepuls» zählt nicht. Die Funktion «Jede Fahrt mit allen Werten» heisst jetzt so (gleiche Seite, gleiche Adresse).
- **Ein Satz unter dem Titel** von Training › Aktivitäten: «Jede Einheit öffnen: Puls über die Zeit, Zonen, Strecke.» (nur wo es Einheiten gibt; ohne Einheiten bleibt der bisherige Satz und der Leerzustand).
- **Link auf «Geschafft»**: «Alle Einheiten mit Puls ansehen ›» zur Liste der Aktivitäten, nur wenn es Einheiten gibt. Ein Link, keine Zeile je Einheit.
- **Wort**: «Aktivitäten» und «Analysen» (so heissen die Reiter); «Leistungsanalysen» steht nicht mehr in `docs/app-stand.md` (`docs/namen.md` Zeile 88).

## Was fällt weg oder rutscht tiefer
- nichts. Der Titel der Funktion «Jede Fahrt mit allen Werten» wird zu «Puls über die Zeit einer Einheit»; die Seite bleibt, alle Werte stehen weiter darauf.

## Selbst entschieden
- Der Suchtreffer ist die bestehende Funktion `f.ridepage` (umbenannt), nicht eine zweite Funktion mit gleichem Ziel: ein Wort pro Sache, keine doppelten Treffer. Das Ranking ist eine kleine Regel in `findFeatures` und `searchAll` (`asksPulseCurve`), getestet in `tests/puls-suche.test.js`.
- Der Satz unter dem Titel gilt nur in der Ansicht «Aktivitäten» (nicht für «Woche» und «Analysen»).
- Das Anspringen der Kurve auf der Einheiten-Seite fehlt bewusst (Hash-Adressen kennen kein sauberes Anspringen).

## Entscheide (eigene Datei `docs/decisions/pulsverlauf-auffindbar.md`)
- 01.12.2026: Ein Link auf «Geschafft» statt einer Zeile je Einheit; Suche «Puls» führt zuerst zu den Aktivitäten (Noah, Steckbrief Paket 2b).

## Stand im Plan (roadmap.md / vorhaben.md)
- «App aus einem Guss»: Paket 2b «Pulsverlauf einer Einheit auffindbar» gebaut (eigener PR); Pakete 2, 3 und 4 folgen.

## Prüfschritte (nach dem Merge, am Handy)
1. Suche «Puls»: der erste Treffer ist «Puls über die Zeit einer Einheit»; ein Tipp öffnet Training › Aktivitäten, der Satz steht unter dem Titel.
2. Eine Strava-Einheit öffnen: «Puls über die Zeit» steht auf der Seite.
3. Auf Aktiv etwas abhaken: auf «Geschafft» führt «Alle Einheiten mit Puls ansehen» zur Liste.
