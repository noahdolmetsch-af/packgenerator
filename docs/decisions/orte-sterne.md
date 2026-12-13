# Stern am Ort und Wegpunkte für den Edge

13.12.2026 · Noah im Thread «Routenbuch für das Hope1000 erstellen»: «im alltag und im rennen … die orte einfach in der app pflegen und markieren können, bsp. alle mit einem stern markierten orte kommen auf garmin», dann «1a 2a 3a 4a 5a» (fünf Zusatzideen) und der Tipp auf die Datenkarte «Ja, Stern und Edge-Export bauen» (13.12.2026 06:53 UTC).

- **Ein Stern für jeden Ort** (Essen, Wasser, Bett, Laden), nicht «immer alle» auf den Garmin: nur die markierten Orte werden Wegpunkte (rund 600 Stopps pro Rennen wären auf dem Edge unlesbar).
- Gespeichert in den Einstellungen unter `ort-sterne` (`src/lib/orte/sterne.js`, `starstore.js`), also im Backup und auf allen Geräten gleich. Der Stern trägt eine **Kopie** von Name, Art, Lage und Telefon, damit er bleibt, wenn die Orte eines Rennens neu geladen werden, und damit der Export keine Ortsliste braucht.
- Idee 1 **Sternarten**: «Muss» (!), «Wenn ich zu müde bin» (Z), «Vielleicht» (?); das Zeichen steht vor dem Namen auf dem Gerät (Symbolfarben hängen vom Gerät ab und sind nicht getestet).
- Idee 2 **Vor einer Lücke**: der letzte Stopp vor 40 km und mehr ohne Essen oder Wasser, ein Tipp setzt den Stern.
- Idee 3 **Telefon und Notiz** im Wegpunkt-Text (`desc`).
- Idee 4 **Aufräumen in «Danach»**: «Gut, behalten» (Daumen hoch in «Meine Einkehr-Orte»), «Nicht nochmal» (Daumen runter, Stern weg), «Stern weg».
- Idee 5 **Vorschau vor dem Senden**: Zahl der Wegpunkte, nach Art, mit Telefon und Notiz, Warnung bei mehr als 250 und bei Betten ohne Telefonnummer.
- Zusage: «Alle Komfort-Hotels mit Stern» in einem Tipp (Art «Wenn ich zu müde bin»).
- Der Live-Navigations-Thread liest den Stern nur (Hervorheben, «Rast suchen» zuerst Sterne, Stern direkt in der Live-Karte setzen über `toggleStar`); der Einkehr-Thread ergänzt den Knopf in den Einkehr-Zeilen der Tourenvorschläge. Es gibt keinen zweiten Speicher.
- Nicht am Gerät getestet: wie der Edge die Namen kürzt und wie viele Wegpunkte er verträgt (Grenze 250 wie `WPT_MAX` in `gpxout.js`).
