# Die Frage der Tageskarte fällt auf

PR #<Nummer> · 28.12.2026 · Auftrag: Noah «b» (Thread «Frage in der Tageskarte sichtbarer machen»)

## Was ist neu
- Eine offene Frage der Mittags- und der Abend-Runde in der Tageskarte steht in einem grün getönten Feld, gross, mit klarem Namen der Runde und kräftigem Balken (`TagesKarte.svelte`, `AbendRunde.svelte`).
- Die fünf Antworten füllen die ganze Breite als grosse weisse Felder; bei Stimmung und Zufriedenheit steht über jeder ein Gesicht, dieselben fünf wie im Gruss (`AnswerInput.svelte`, `FACE_QIDS` in `skala.js`).
- Am Handy bricht «Schlecht» nicht mehr an den Rand seines Knopfes (kleinere Schrift, keine Silbentrennung).
- Ist die Runde fertig, steht die Zelle wieder ruhig wie vorher.

## Was fällt weg oder rutscht tiefer
- nichts

## Selbst entschieden
- Linien-Gesichter des Grusses statt der bunten Emoji der Skizze (gleiche Stufe, gleiches Gesicht; gleich auf jedem Gerät).
- Die Gesichter nur bei Stimmung und Zufriedenheit, andere Fragen behalten Wörter oder Zahlen.
- Selbst-erklärend-Prüfung: die Karte ist eher ruhiger geworden (eine getönte Fläche statt Zelle mit Rand), nichts kommt über den Inhalt, nichts ist schlechter.

## Entscheide (eigene Datei `docs/decisions/tageskarte-frage-sichtbar.md`)
- 28.12.2026: Vorschlag b) Gesichter gewählt (Noah).

## Stand im Plan (roadmap.md / vorhaben.md)
- keine Änderung

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Heute öffnen zwischen 11 und 18 Uhr (Handy 390 und Computer): Mittags-Runde grün getönt, Frage gross, fünf Gesichter-Antworten.
2. Ein Gesicht tippen: Antwort gespeichert, nächste Frage (Akku) steht ohne Gesichter, mit Wörtern.
3. Ab 18 Uhr dasselbe in der Abend-Runde.
