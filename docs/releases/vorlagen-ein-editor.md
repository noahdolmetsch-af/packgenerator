# Eine Seite für die Vorlage, Bausteine dort ändern, Sportart (Packvorlagen auffindbar)

Auftrag: Noah 19.12.2026 «Ja, so umsetzen» (Gesamtvorschlag nach dem Klicktest mit seinen Daten), «Ja, Sportart mitspeichern», Thread «Packvorlagen einfach auffindbar machen».

## Was ist neu
- «Neue Vorlage» fragt nur noch Name und Sportart (dieselben Sportarten wie «Neue Tour»: Fahrrad, Gravel, Cross Country, Downhill, Bikepacking, Skitour, Wandern, deine eigenen Bereiche). «Vorlage anlegen» öffnet die eine Seite, auf der eine Vorlage gebaut und geändert wird. Vorher waren es drei Schritte mit denselben Fragen wie auf der Vorlagen-Seite.
- Auf dieser Seite sagt ein Satz, was ein Baustein ist. Jeder Baustein hat «Umbenennen», «Teile ändern» (✕ nimmt ein Teil heraus, die Suche legt eines hinein) und «Löschen» (fragt, wohin die Teile gehen), «Baustein» macht einen neuen. Alles mit «Rückgängig».
- Mehr als 8 weitere Bausteine stehen unter «Weitere Bausteine» (zugeklappt).
- Die Sportart steht im Rahmen der Vorlage und lässt sich ändern; «Als Vorlage merken» nimmt die Sportart der Tour mit; «Neue Tour» schlägt bei sonst gleichem Stand die Vorlage der gewählten Sportart vor.

## Was fällt weg oder rutscht tiefer
- Der 3-Schritte-Assistent von «Neue Vorlage» fällt weg.
- Bausteine zum Dazunehmen stehen ab 9 Stück eine Zeile tiefer (unter «Weitere Bausteine»).

## Selbst entschieden
- Daten: die Vorlage bekommt ein freiwilliges Feld `sport` (Noah «Ja, Sportart mitspeichern»); ältere Vorlagen bleiben unverändert und zeigen ihren Bereich. Getestet mit der Kopie von Noahs Backup vom 18.12.2026.
- Bausteine ändern geht über dieselben Funktionen wie die Seite «Bausteine» (`gear/assign.js`), nicht über neue.

## Entscheide (eigene Datei `docs/decisions/vorlagen-ein-editor.md`)
- 19.12.2026: Noah «Ja, so umsetzen», «Ja, Sportart mitspeichern».

## Stand im Plan (roadmap.md / vorhaben.md)
- Nichts geändert. Weitere Schritte des Vorschlags: Tour-Seite «Aus Vorlage», Bausteine-Seite entschlacken (Chip «Automatik»), später Taschen-Setup und Vorlage zusammenführen (nur mit Ja und Backup-Kopie).

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Velos und Material › Vorlagen › «Neue Vorlage»: Name schreiben, Sportart «Gravel» wählen, «Vorlage anlegen». Die Seite der Vorlage öffnet.
2. Dort «Einzelne Teile der Bausteine» öffnen: Jeder Baustein hat «Umbenennen», «Teile ändern», «Löschen».
3. «Baustein» tippen, Namen schreiben: Ein neuer Baustein kommt in die Vorlage, das Teile-Fenster öffnet sich.
4. Im Rahmen auf die Sportart tippen und eine andere wählen.
