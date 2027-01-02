# Strom-Bilanz: eine geschlossene Zeile in Packen

01.01.2027 · Noah «1-5a» (Antwort 3a; Reihenfolge 5a: erst «Mein Jahr», dann «Fenster der Woche», dann die Strom-Bilanz) im Thread «Neue Ideen für die App gemeinsam entwickeln»

- **Entscheid (3a):** Die Strom-Bilanz ist nur eine geschlossene Zeile auf der Packseite. Orange und mit Vorschlägen erscheint sie nur, wenn der Strom nicht reicht. Keine Erinnerung (4a: auch keine Mitteilung).
- **Umsetzung:** Es gibt schon die Stromzeile unter «Reicht es für die Tour?» und die Seite «Strom». Die neue Zeile ersetzt die einzeilige Fassung (`src/lib/pack/PowerLine.svelte`); die Rechnung bleibt die eine von `src/lib/power.js` (`powerBudget`), die Zahlen für die Zeile macht `src/lib/pack/bilanz.js` (mAh, Reserve in Handy-Ladungen, was fehlt, zwei Auswege).
- **Was gezählt wird:** Nur die Powerbanks auf der Packliste (`packedGear` in `bilanz.js`); die ältere Zeile wählte aus dem ganzen Besitz und sagte «Nimm … mit», auch wenn die Powerbank zu Hause lag. Reicht es nicht, ist der erste Ausweg die eigene Powerbank, die reichen würde.
- **Woher die Zahlen kommen:** Laufzeit und Akkugrösse aus dem Teil (fehlt sie, schätzt die App und sagt es), Dunkelheit aus Ort und Datum der Tour (`lightTip`), Handy-Verbrauch aus den Ankunfts-Berichten der eigenen Fahrten (Einstellung `power.phoneDrain`, Mitte der letzten acht Proben). Ein eigener Wert am Gerät oder an der Tour (`trip.power`) gewinnt immer.
- **Nicht gebaut:** Erinnerung am Vorabend, Mitteilung, eigene Seite. «Tage ändern» aus der Skizze entfällt: Die Tage gehören der Tour; «Strom ›» führt zu Nächte mit Steckdose, Fahrstunden und Lichtstunden.
