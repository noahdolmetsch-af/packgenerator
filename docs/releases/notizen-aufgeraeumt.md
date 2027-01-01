# Notizen aufgeräumt

Auftrag: Noah «1-5a» (01.01.2027), Thread «Notizen-Seite mit impeccable testen». Entscheid: `docs/decisions/notizen-aufgeraeumt.md`.

## Was ist neu
- **Checkliste (1a):** Enter in einer «- »-Zeile beginnt den nächsten Punkt, Enter auf einem leeren Punkt beendet die Liste, eine Hinweiszeile erklärt es. Ein einzelner «-» bleibt nicht mehr als Text in der Notiz.
- **Handy (2a, 3a):** «Gesichert unter …» steht gleich unter den Knöpfen; die Vorlagen sind eine Zeile «Aus Vorlage starten»; die Suche steht über der Liste (in einer Spalte, also unter 1000 px).
- **Vorlagen (4a):** «Vorlagen auswählen» enthält auch die Vorlagen ohne Felder mit Umbenennen und Löschen; die Zeile «Vorlagen 3» weiter unten ist weg; «Tagebuch» ist keine Textvorlage mehr.
- **Notizfenster (5a):** eine Reihe kleiner Chips statt sieben Linkzeilen, ein Knopf «Foto» statt Kamera und Foto.
- Der Filter «Verknüpft» heisst «Mit Tour oder Velo».

## Was fällt weg oder rutscht tiefer
- Die zugeklappte Zeile «Vorlagen» in der rechten Spalte (Seite Notizen): ihr Inhalt steht jetzt in «Vorlagen auswählen».
- Der Kamera-Knopf neben «Foto» im Fenster einer Notiz.
- Die Textvorlage «Tagebuch» (nur wer die Liste nie geändert hat).

## Selbst entschieden
- Selbstprüfung (Regel 1): die Seite erklärt sich besser (Hinweiszeile bei der Checkliste, Meldung sichtbar), nichts Neues über dem Inhalt, am Handy beginnen die Notizen höher; nichts schlechter.
- Der Filter «Verknüpft» → «Mit Tour oder Velo» (Wortfehler, Reparatur).
- Nicht gebaut: «Thema Allgemein» ausblenden, Titel ohne «#» (F7), Kleinigkeiten (F8): kommen nur als Frage.

## Entscheide (eigene Datei `docs/decisions/<name>.md`)
- `docs/decisions/notizen-aufgeraeumt.md`

## Stand im Plan (roadmap.md / vorhaben.md)
- nichts

## Prüfschritte (nach dem Merge)
1. Notizen › Checklisten-Knopf, «Regenjacke», Enter, «Ladegerät»: zwei Punkte; Enter auf leerem Punkt beendet die Liste.
2. Am Handy: «Speichern»: «Gesichert unter …» steht sofort unter dem Knopf. Suche über der Liste.
3. «Vorlagen auswählen» unten: Vorlagen ohne Felder.
