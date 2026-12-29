# Die neueste Version lädt von selbst

Auftrag: Noah 29.12.2026 12:38 (Thread «Neue Version immer automatisch laden»): «neuste Versionen sollen immer automatisch geladen werden (oftmals wird unter ich, Hilfe, Version erkannt dass neue Version gibt aber diese wird nicht automatisch geladen)». Eine Reparatur, darum ohne Vorab-Frage (Regel 3).

## Was ist neu
- Ich › Hilfe › Version: Steht dort «die neue Version wird geladen …», wird sie jetzt wirklich geladen (`loadNewVersionNow` in `src/lib/swupdate.js`): die App holt sie, schaltet sie ein und die Seite öffnet sich neu. Klappt das nicht (der Service-Worker lehnt ab oder nichts kommt an), lädt sie die App einmal frisch aus dem Internet (`autofresh.js`, einmal pro Version, kein Kreis). Klappt auch das nicht, steht der bekannte Text «Das Laden hat nicht geklappt …».
- Eine gespeicherte neue Version wird beim **Start** der App sofort eingeschaltet, solange noch nichts angetippt ist.
- Kommt die App nach einer Pause von **2 Minuten oder mehr** zurück, fragt sie nach der neuen Version und schaltet sie ein, sobald sie gespeichert ist, solange in den ersten 20 Sekunden nichts angetippt wurde. Die Pause wird mit der Uhr gemessen und nicht mit dem Zeitgeber der versteckten Seite, den ein Handy einfriert (das war die wahrscheinlichste Ursache, warum die Version nie dran kam).
- Der Service-Worker (`public/update-sw.js`) schaltet bei `now: true` auch dann ein, wenn das fragende Fenster selbst im Blick ist; ein anderes sichtbares Fenster der App hält ihn weiter zurück.

## Was fällt weg oder rutscht tiefer
- nichts

## Selbst entschieden
- Die Regel vom 27.11. und 30.11. («eine Seite in Benutzung wird nie neu geladen») bleibt: Geladen wird nur, wenn die Person die Version in Ich ansieht, beim Start und nach einer Rückkehr, bevor etwas angetippt wurde; nie während einer Aufzeichnung (`holdreload.js`) und nie unter einem zweiten sichtbaren Fenster.
- Keine neue Funktion im Katalog und kein neuer Text in der App: die Zeile in Ich behält ihre Worte; die Hilfe-Karte bleibt, wie sie ist (Content first).
- Eigene Idee, nur als Frage an Noah: die Pause von 2 Minuten auf 30 Sekunden kürzen, damit die neue Version noch öfter von selbst kommt (das macht kurze Abstecher wieder spürbar, darum nicht ungefragt).

## Entscheide (eigene Datei `docs/decisions/neue-version-von-selbst.md`)
- 29.12.2026: Neue Versionen warten nicht mehr beliebig lange, sondern kommen an den drei ruhigen Stellen (Start, Rückkehr nach Pause, Ich › Hilfe › Version).

## Stand im Plan (roadmap.md / vorhaben.md)
- Nichts betroffen.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Ich › Hilfe: «Version … auf diesem Gerät» zeigt die Version, die online ist.
2. Nach dem nächsten Merge: App im Hintergrund lassen (länger als 2 Minuten), zurückkommen: die Versionsnummer in Ich › Hilfe ist die neueste.
3. Steht in der Zeile «die neue Version wird geladen …», lädt die Seite von selbst neu (spätestens nach rund 30 Sekunden).
