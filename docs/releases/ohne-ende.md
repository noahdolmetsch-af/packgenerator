# Meditation ohne Ende und die Sanduhr

PR (nach Freigabe) · 01.12.2026 · Auftrag: Noah «1a 2a 3a 4a 5a» (Thread «Meditation mit YouTube-Playlist ausbauen»)

## Was ist neu
- «Neue Sitzung» hat neben den Dauern den Chip **«Ohne Ende»**: keine Zeitgrenze, die Uhr zählt hoch, ein Gong alle N Minuten (Standard 10), die App zählt die gesessene Zeit und speichert sie bei «Beenden».
- **«Gong am Start»** an oder aus für jede Sitzung. Eine feste Sitzung von 20 Minuten mit der Sanduhr und «Gong am Start: aus» gongt nur am Schluss.
- **Uhr** (Ring, Sanduhr, Mond, Zahl, Zeit ausblenden) und **Vorlauf** (aus, 10, 20, 30 Sekunden) gehören zur Vorlage.
- Die laufende Sitzung zeigt bei «Ohne Ende» «läuft seit» und «nächster Gong in …»; Ring, Sanduhr und Mond zeigen eine Gong-Runde. Nach langer Abwesenheit der App fragt «Läuft noch?».
- Zwei Vorlagen kommen einmal von selbst: «Sanduhr 20» und «Ohne Ende · alle 10».
- Reparatur: Die Sanduhr schneidet auf dem Laptop (1440×800) «Pause» und «Beenden» nicht mehr ab.

## Was fällt weg oder rutscht tiefer
- nichts. Auf «Neue Sitzung» kommen «Gong am Start», «Uhr» und «Vorlauf» als Zeilen dazu; die Seite wird etwas länger (auf dem Handy scrollt sie).

## Selbst entschieden
- Offene Vorlagen: «zufällig» und «an Minute» gibt es ohne Ende nicht (sie brauchen ein Ende); sie fallen auf «Keine».
- Eine offene Sitzung zählt weder als Bestzeit noch für die Challenge «Schaffst du heute …».
- Die Uhr einer Vorlage wird beim Start zur gezeigten Uhr (die bisherige globale Einstellung bleibt der Standard für Vorlagen ohne Uhr).
- Gongs werden bis 3 Stunden und höchstens 48 Schläge im Voraus geplant und nachgeladen; ein Gong, den die Seite um mehr als 5 Sekunden verpasst hat, wird nicht nachgeholt.
- Die englische Bezeichnung der Vorlage «Sand timer 20» (nicht «Hourglass»), damit «Morgen 20» beim Sortieren für neue Nutzer die erste Vorlage bleibt.
- Sprungstelle (Fertig-Regel 2): Die Meditationsseite führt mit «Uhr einstellen» und der Kachel dahin; kein eigenes «Passt hier».
- Die Funktion heisst in der Funktionsliste kurz «Ohne Ende» (wie der Knopf auf der Seite), damit der Wächter «jede Funktion ist auf ihrer Seite sichtbar» sie dort findet.
- Der Merker «flow.medSeed2» steht beim ersten Anlegen der Vorlagen zusammen mit «flow.medSeed» (ein Schritt), und im Sicherungs-Test (pf.spec) steht er wie «flow.medSeed» auf der Liste der von Heute selbst angelegten Merker, weil er kein Datensatz ist, der zurückkommen muss.
- Kopf der Seite «Neue Sitzung»: die eigene Zeile «‹ Meditation» ist durch die gemeinsame Kopfzeile mit dem Pfad ersetzt (wie bei den anderen Meditations-Seiten), damit der Titel am Handy nicht tiefer als 200 px steht (Kopf-Wächter); der Weg zurück zu «Meditation» bleibt als Stufe des Pfads.

## Entscheide (eigene Datei `docs/decisions/<name>.md`)
- 01.12.2026: Ohne Ende, Gong am Start, Uhr und Vorlauf in der Vorlage, Läuft-noch-Frage (siehe `docs/decisions/ohne-ende.md`)

## Stand im Plan (roadmap.md / vorhaben.md)
- Meditation stärker nach vorn (Leitfaden): Timer nach Noahs ursprünglichen Wünschen ausgebaut; eigene Audiodateien auf der Warteliste.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Meditation › «Uhr einstellen»: «Ohne Ende» wählen, «Gong alle» 1 Minute, «Starten · ohne Ende»: Die Zeit zählt hoch, «nächster Gong in …» steht da. «Beenden»: Die gesessene Zeit steht im Protokoll.
2. 20 Minuten, «Gong am Start» aus, Uhr «Sanduhr», als Vorlage speichern und von der Seite starten: Start leise, Gong am Schluss.
3. Auf dem Samsung: «Ohne Ende · alle 10» eine halbe Stunde mit gesperrtem Bildschirm laufen lassen; kommen die Gongs, stimmt die gespeicherte Zeit (±1 Minute)?
