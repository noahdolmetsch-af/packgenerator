# Wackler: vier Tests, die in PR 2105 einmal rot waren (und beim zweiten Versuch grün)

Auftrag: Noah «1a 2a 3a» 05.12.2026 (Nachtlauf wieder grün machen, jeder Test mit seiner Ursache) und die Meldung des Bündlers 06.12. Nichts Sichtbares in der App geändert, nur vier Tests.

## Was ist neu
- `tests/e2e/integrations.spec.js` (Sicherung und Wiederherstellen): der Merk-Eintrag «was dieses Gerät geöffnet hat» (`quickLinks.used.phone`, PinMarks) wird nur manchmal und etwa eine Sekunde nach einer stehenden Seite geschrieben und tauchte einmal zwischen Abbild und Datei auf. Der Test legt beide Einträge (Handy und Computer) vorher selbst an; die App ändert sie später nur noch, die Menge der Schlüssel bleibt gleich.
- `tests/e2e/ich-ideen.spec.js` (36, Vorschläge nach Art): der Schalter wurde schon beim Neuladen geprüft, bevor `suggestOff` gespeichert war; ein Neuladen mitten im Schreiben schneidet das Speichern ab, und alle weiteren Neuladungen zeigten dann «an» (46 s verloren). Der Test wartet jetzt, bis der Eintrag in der Datenbank steht.
- `tests/e2e/heute-menue-material-pflege.spec.js` (Material, Wischen): nach «Favorit» schliesst die Zeile mit einem kurzen Gleiten; ein Wisch, der währenddessen beginnt, startete am falschen Ort und das Fenster «Archivieren» kam nie (90 s). `swipe` wartet jetzt, bis die Zeile still steht (zwei gleiche Messungen hintereinander).
- `tests/e2e/gt20-touren.spec.js` (c, langer Tourname): der rechte Rand des Titels wurde einmal gelesen (396 statt höchstens 390); er wird jetzt gelesen, bis er steht.

## Was fällt weg oder rutscht tiefer
- nichts

## Selbst entschieden
- Kein Zeitlimit erhöht, keine Ausnahme, kein Test gelockert: jeder Test wartet auf den Zustand, den er danach liest. Am Ende gilt dieselbe Aussage wie vorher.
- Unter Last lokal (6 Läufer gleichzeitig): das Wischen war in 1 von 8 Läufen rot (das Bild zeigte die Seite «Bausteine», der Wisch traf also «Zuordnen …»), mit der Änderung 10 von 10 grün; Sicherung 16 von 16 grün (vorher 8 von 12 rot beim Versuch, auf den Eintrag zu warten, deshalb der Weg über das Anlegen); Vorschläge nach Art 10 von 10 und langer Tourname 10 von 10 grün. Die letzten beiden liessen sich lokal vorher nicht nachstellen (einmal in der CI rot).

## Entscheide (für decisions.md)
- keine neuen

## Stand im Plan (roadmap.md / vorhaben.md)
- unverändert

## Prüfschritte (nach dem Merge)
Nichts Sichtbares geändert. In der nächsten vollen Prüfung sind diese vier Tests beim ersten Versuch grün.
