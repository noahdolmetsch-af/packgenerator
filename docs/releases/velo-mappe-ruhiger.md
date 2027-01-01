# Die Velo-Mappe ist ruhiger

PR folgt · 01.01.2027 · Auftrag: Noah «F1-f5 lösen» (01.01.2027 08:55) (Thread «Velo-Seite Canyon mit impeccable testen»)

## Was ist neu
- **F1 · Aufbau:** `#/bikes?bike=<id>&sheet=all` zeigt oben die Liste der acht Blätter (zweispaltig am Computer), ein Tipp öffnet ein Blatt. Die Seite ist am Handy noch rund 1250 statt 17'950 px lang. «PDF teilen» druckt weiter alle Blätter: sie liegen im Seitentext, sind auf dem Bildschirm aber ausgeblendet (`.forprint`). Bei einem einzelnen Blatt läuft die Blätterliste am Computer mit (sticky).
- **F2 · Spalten:** Velo-Pass und Diebstahl-Blatt fliessen in zwei unabhängigen Spalten (`columns: 2`), ohne Lücke unter der kürzeren.
- **F3 · Gleiche Zeilen:** «die vorherige fuhr n km» steht nur noch ab 50 km. In «Garantie & Belege» sind ersetzte Teile mit gleichem Ende eine Zeile «17 ersetzte Teile» mit den Namen darunter (`groupReplaced`; Erinnerungen, Kalenderdatei und Reklamationsentwurf rechnen weiter mit den einzelnen Teilen). «Anders als ab Werk» im Diebstahl-Blatt steht als Zeilen.
- **F4 · Drücke:** Der Vorschlag steht in einer eigenen Zeile «Vorschlag vorne / hinten» unter beiden Soll-Drücken. Reifenbreite und Laufradgrösse sagen «Zoll» (oder «mm» bei Breiten ab 20).
- **F5 · Kleinigkeiten:** (a) Stand/km/Zahl-Kasten rechts. (b) Die Zeitleiste des Einfahr-Plans hat am Handy Beschriftung («1. Fahrt», «150 km», «500 km»). (c) Das graue «Übernehmen» sagt «Hake zuerst … ab». (d) Hilfe «Velo-Mappe» nennt acht Blätter, «Mappe» statt «Ordner». (e) «Text kopieren» steht in der Liste, nicht mehr lose unter dem letzten Blatt.

## Was fällt weg oder rutscht tiefer
- Auf `sheet=all` stehen die Blätter nicht mehr untereinander auf dem Bildschirm; sie sind einen Tipp entfernt (Noah «F1-f5 lösen», Vorschlag a des Berichts). Im PDF ändert sich nichts.

## Selbst entschieden
- «F1-f5 lösen» ohne a/b gelesen als: meine Empfehlungen (★) aus dem Bericht.
- Die Breite der Papierspalte (F2, das leere rechte Drittel unter der Liste) habe ich nicht angefasst.
- «Diese Seite anpassen» (F5 e) gehört der App-Hülle und bleibt.
- Selbsterklärend: Die Seite wird kürzer und beginnt mit dem, wofür man kommt; nichts wird schlechter.

## Entscheide (eigene Datei `docs/decisions/<name>.md`)
- 01.01.2027: Velo-Mappe zeigt zuerst die Blätterliste (`docs/decisions/velo-mappe-ruhiger.md`)

## Stand im Plan (roadmap.md / vorhaben.md)
- keine Änderung

## Prüfschritte (nach dem Merge auf der echten Seite)
1. `#/bikes?bike=canyon-world-cup&sheet=all`: Liste der Blätter, eine Bildschirmhöhe.
2. Velo-Pass: zwei Spalten ohne Lücke, «Vorschlag vorne / hinten», «2.4 Zoll».
3. Garantie & Belege: «17 ersetzte Teile» mit Namen.
4. «PDF teilen»: alle Blätter im Druck.
