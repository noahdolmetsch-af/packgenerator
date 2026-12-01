# «Alltag» als vierte Kategorie: Zähneputzen zählt nicht mehr als Sport

01.12.2026 · Noah «zähneputzen ist keine sportart» (Heute › «Dein Gestern in drei Zahlen» zeigte «Sport: Zähneputzen ca. 60 Min.») und Wahl auf der Entscheidungskarte «Wie soll ‹Zähneputzen› nicht mehr als Sport zählen?»

- **Entscheid:** neue Kategorie **«Alltag»** (Schlüssel `everyday` in `RINGS`, `src/lib/flow.js`). Eine Gewohnheit darin wird abgehakt und hat ihre Serie, zählt aber weder als Sport noch als Aktivminuten noch als Erholung. Nicht gewählt: Zähneputzen einfach zu «Erholung» schieben oder eine Unterart innerhalb von «Bewegen».
- **Wo es wirkt:** `einheiten.js` schätzt für «Alltag» keine Minuten (kein «ca. 60 Min.»); `gestern.js` `groups` führt eine eigene Gruppe «Alltag», `training()` und `perDay` lassen sie ohnehin aus; `summary()` (Wortzeile unter den Ringen) lässt sie aus; die drei Ringe zählen sie nicht; `Auswerten › Haken-Verlauf` und `Reiter «Haken»` zeigen sie unter eigener Überschrift «Alltag».
- **Keine Datenänderung:** das Feld `ring` einer Sportart war schon frei; ältere Stände der App behandeln den neuen Wert wie «Bewegen» (`normAct`). Noahs vorhandenes «Zähneputzen» bleibt «Bewegen», bis er es unter Aktiv › Meine Sportarten › Zähneputzen › «Kategorie · Ring» auf «Alltag» stellt. Es wird nichts von selbst umgestellt.
