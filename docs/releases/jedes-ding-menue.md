# Jedes Ding hat ein ⋯

PR # (noch offen, lokal gebaut) · 06.12.2026 · Auftrag: Noah «1b 2a 3a 4b» (Thread «Alles mit einem Klick anpassen»)

## Was ist neu
- Die Wörter der Karte «Heute baden oder Sauna?» (Baden, Sauna, Spaziergang am See und alles, was du dazugeschrieben hast) haben ein **Menü**: Ändern, Ersetzen durch …, Löschen. Das ⋯ sitzt im gewählten Wort; Rechtsklick und langes Drücken öffnen dasselbe Menü bei jedem Wort.
- **Haken und Vorhaben gehen mit**, wenn ein Wort sich ändert oder ersetzt wird. Jede Änderung und jedes Löschen bietet Rückgängig an; ein Wort mit Haken oder laufendem Vorhaben fragt vor dem Löschen.
- Die **Standardwörter** sind wie eigene änder- und löschbar; «Standardwörter zurückholen» (⋯ im Kopf der Karte) bringt fehlende wieder.
- **Zwölf Wörter** statt acht. Ist es voll, sagt die Karte es und bietet an, eines zu ersetzen oder zu löschen (vorher wurde das neunte Wort still abgeschnitten).
- Dasselbe Menü für die **eigenen Wörter** der Vorschläge in Aktiv und Meditation.
- Neu für alle Orte: der Baustein `ItemMenu` mit den festen Verben in fester Reihenfolge, das rote «Löschen» im Menü, ein **Wächter** (`ITEM_PLACES`, `tests/itemplaces.test.js`) und die Basisliste der Dateien, die noch kein Menü haben (326, darf nur kürzer werden).

## Was fällt weg oder rutscht tiefer
- Die Liste «Challenge-Ideen» in Ich › Listen und Typen (kein Editor, keine Karte las sie): die Wörter werden jetzt auf der Karte selbst geändert.
- sonst nichts.

## Selbst entschieden
- ⋯ immer sichtbar, dazu Rechtsklick und langes Drücken; bei Wörtern nur das gewählte mit sichtbarem ⋯.
- Aus «Jedes Ding hat ein ⋯» im ersten Paket nur die Orte mit Wörtern/Chips und der Baustein; die übrigen Orte (Heute-Karten, Woche, Touren, Velos, Auswerten, Ich) folgen in einem Folge-PR je Ort, gesteuert von der Basisliste. Grund: ein Paket mit 326 Dateien ist nicht prüfbar, und der Wächter hält die Reihenfolge fest.
- Die Ersetzen-Ideen: zuerst deine eigenen Aktivitäten, dann die Ideen für Erholung und Spass (ohne Wörter, die schon da sind).
- «Kopieren» gibt es bei Wörtern nicht (ein zweites Wort mit denselben Haken ergibt keinen Sinn); der Baustein kennt es für andere Orte.
- Texte: «Ändern», «Ersetzen durch …», «Kopieren», «Verschieben …», «Ausblenden», «Löschen» (`docs/namen.md`).

## Entscheide (eigene Datei `docs/decisions/jedes-ding-menue.md`)
- 06.12.2026: Noah «1b 2a 3a 4b» (ein Paket, Wächter mit Ratsche, Standardwörter änderbar, Grenze 12).

## Stand im Plan (roadmap.md / vorhaben.md)
- Klarheit und Auffindbarkeit: ein Ort für alle Verben eines Dings; Leitfaden «alles ist ein Vorschlag, immer änderbar»: Schritt 1 (Baustein, Wächter, Wörter-Karte) fertig, Folgeorte offen.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Heute › «Heute baden oder Sauna?»: das gewählte Wort hat ein ⋯; tippen: Ändern, Ersetzen durch …, Löschen.
2. «Ersetzen durch …»: eine Idee antippen, «Ersetzen»: Das Wort ändert sich, die Haken bleiben; «Rückgängig» bringt das alte zurück.
3. Rechtsklick (Computer) oder gedrückt halten (Handy) bei einem anderen Wort: dasselbe Menü.
4. Ein Standardwort löschen, dann ⋯ im Kopf der Karte › «Standardwörter zurückholen».
5. Zwölf Wörter anlegen: die Karte sagt «Alle 12 Plätze sind belegt …».
