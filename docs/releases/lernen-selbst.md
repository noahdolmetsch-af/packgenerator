# Die App lernt selbst: fünf Stellen

PR folgt · 05.12.2026 · Auftrag: Noah «1a 2a 3a 4a 5a», «alles als 1 PR»

## Was ist neu
- **«Stimmt nicht» wirkt überall:** ein abgelehnter Hebel verschwindet aus Ich › Zusammenhänge und aus der Heute-Zeile («N ausgeblendet», Link zu «Was die App über dich weiss», dort «Zurücknehmen»).
- **«Hat gepasst»** bei «Für heute» (Nachmittag und Abend, einmal pro Tag); die Zeile steht in «Was die App über dich weiss».
- **Velo-Vorschlag lernt:** «Weil: Samstag früh, meist dieses Velo» bei «Zum Prüfen», wenn die Lage mindestens 4-mal zu demselben Velo führte.
- **Erinnerung lernt die Zeit:** die Draussen-Karte bietet an, die Erinnerung auf die Zeit zu verschieben, zu der du meist losgehst.
- **Packen lernt Mengen:** im Rückblick «Wie viel hast du gebraucht?» (Essen und Trinken), in «Packen lernt» der Vorschlag «N einpacken».

## Was fällt weg oder rutscht tiefer
- Nichts. Es kommen nur geschlossene Zeilen und Zeilen in bestehenden Karten dazu, kein Block über dem Inhalt.

## Selbst entschieden
- «Hat gepasst» zählt nicht an einem Tag, an dem schon «Zu viel» oder «Zu wenig» gesagt wurde.
- Mengen nur für Essen und Trinken (Kategorie «food»); eine von Hand gesetzte Menge wird nicht mehr vorgeschlagen; aufgerundet, damit nie weniger vorgeschlagen wird, als gebraucht wurde.
- Ein «Nein, danke» bei der Erinnerungszeit wird gemerkt, die Frage kommt nicht zurück.
- Keine neue Seite, darum keine neue Funktion in `features.js`; die Texte stehen in den bestehenden Hilfen.

## Entscheide (eigene Datei `docs/decisions/lernen-selbst.md`)
- 05.12.2026: Noah «1a 2a 3a 4a 5a», «alles als 1 PR».

## Stand im Plan (roadmap.md / vorhaben.md)
- Unverändert.

## Prüfschritte (nach dem Merge)
1. Ich › Was die App weiss: bei einer Zeile über deine besseren Tage «Stimmt nicht» tippen; Ich › Zusammenhänge zeigt sie nicht mehr, «Zurücknehmen» bringt sie zurück.
2. Heute am Nachmittag: unter dem Satz von «Für heute» «Hat gepasst» tippen.
3. Tour-Rückblick einer Tour mit Riegeln × 6: «Wie viel hast du gebraucht?» öffnen, mit «−» eintragen.
4. Packliste einer gleichartigen Tour nach 3 solchen Rückblicken: «Packen lernt» nennt die Menge, «N einpacken» und «Rückgängig» funktionieren.
5. Draussen-Karte und «Zum Prüfen» zeigen die Lern-Sätze nur bei genug Daten; sonst bleibt alles wie bisher.
