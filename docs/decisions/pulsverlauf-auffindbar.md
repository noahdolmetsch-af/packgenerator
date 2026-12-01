# Pulsverlauf einer Einheit auffindbar

01.12.2026 · Auftrag: Noahs Fund vom 01.12.2026 13:03 («Puls über die Zeit zeigt die App heute nur bei Aktivitäten von Strava … ich sehe den Link nicht»), Steckbrief «Paket 2b» freigegeben am 01.12.2026 18:08 (Thread «App aus einem Guss umsetzen»)

- Die Kurve «Puls über die Zeit» einer Einheit ist in zwei Tipps erreichbar: Suche «Puls» (erster Treffer) und die Einheit öffnen. Gebaut: die bestehende Funktion «Fahrt mit allen Werten» (`f.ridepage`) heisst jetzt «Puls über die Zeit einer Einheit» und führt zu Training › Aktivitäten; für «Puls», «Pulsverlauf», «Herzfrequenz» und «Puls über die Zeit» steht sie an erster Stelle, vor den Körper-Treffern (`asksPulseCurve`). «Ruhepuls» zählt nicht.
- Ein Satz unter dem Titel von Training › Aktivitäten: «Jede Einheit öffnen: Puls über die Zeit, Zonen, Strecke.»
- Auf «Geschafft» ein Link «Alle Einheiten mit Puls ansehen» zur Liste; nur wenn es Einheiten gibt (Noah ★ 2b-1a: ein Link statt einer Zeile je Einheit).
- Wort: «Aktivitäten» und «Analysen» (so heissen die Reiter), nicht «Leistungsanalysen» (`docs/namen.md` Zeile 88, `docs/app-stand.md`).
- Verworfen: eine Zeile «Einheit ansehen» je erledigter Einheit auf «Geschafft» (mehr Abfragen, mehr Zeilen); Anspringen der Kurve auf der Einheiten-Seite (Hash-Adressen kennen kein sauberes Anspringen).
