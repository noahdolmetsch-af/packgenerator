# Eine Tour zeigt ihre Vorlage, Änderungen gehen zurück (Packvorlagen auffindbar)

Auftrag: Noah 19.12.2026 «Ja, so umsetzen» (Gesamtvorschlag nach dem Klicktest, Schritt «Tour-Seite Aus Vorlage»), Thread «Packvorlagen einfach auffindbar machen».

## Was ist neu
- Auf der Tour-Seite heisst das Feld neben dem Wetter bei einer Tour aus einer Vorlage «Aus Vorlage» und führt direkt zu dieser Vorlage (vorher «Start mit» und nur zur Liste aller Vorlagen).
- Weicht die Liste von der Vorlage ab (eigene Teile dazu oder heraus), sagt eine ruhige Zeile darunter «2 Änderungen gegenüber «…»». «In die Vorlage» öffnet das bekannte Fenster mit «Aktualisieren» oder «Neue Vorlage». Was das Wetter oder die Stunden gebracht haben, zählt nicht als Änderung.

## Was fällt weg oder rutscht tiefer
- Nichts.

## Selbst entschieden
- Selbsterklärend-Prüfung: die Zeile erscheint nur, wenn es etwas zu übernehmen gibt, und nennt die Zahl; nichts kommt über den Inhalt, nichts ist schlechter.
- Der Rückblick fragt bereits einmal («Vorlage «…» aktualisieren» unter den Vorschlägen); daran ändert sich nichts.
- Keine Daten: es wird nur gelesen; Speichern geht über das bestehende Fenster (`saveTripAsTemplate`).

## Entscheide (eigene Datei `docs/decisions/aus-vorlage.md`)
- 19.12.2026: Noah «Ja, so umsetzen».

## Stand im Plan (roadmap.md / vorhaben.md)
- Nichts geändert. Weiter: Aufräum-Hilfe (Noah «ja» 19.12.), Bausteine-Seite entschlacken, Suche ordnen.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Eine Tour öffnen, die aus einer Vorlage gemacht wurde: Das Feld neben dem Wetter sagt «Aus Vorlage» und den Namen; ein Tipp öffnet die Vorlage.
2. Zurück, ein Teil dazunehmen: Die Zeile «1 Änderung gegenüber …» erscheint. «In die Vorlage» tippen, «Aktualisieren»: Die Zeile verschwindet.
