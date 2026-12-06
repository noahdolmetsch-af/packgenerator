# Tourvorschlag: Originalroute, Passt zu mir, Einkehr

- 06.12.2026, Noah (Karte «Tour-Seite»): «können wir den link zur originalroute in der app zeigen? und was können wir zusätzlich noch verbessern?» Danach «1-3 unbedingt mit einkehrmöglichkeiten. mein neues lieblingsfeature. das muss super gut funktionieren, evtl unter anderem kombinieren mit SAC hütten die wir bereits haben etc».
  1. **Original ansehen:** Knopf neben «GPX speichern» und Link in der Quellenzeile unter der Karte (`originalOf` in `planen.js`).
  2. **Passt die Tour zu mir?:** die Tour neben die längste Fahrt der letzten 90 Tage, das eigene Tempo und die Form (`passtmir.js`).
  3. **Einkehr unterwegs:** Orte entlang der Tour mit Zeit bis dorthin, Lücken, Karte, kurze Variante mit Umkehr bei einer Einkehr, nie länger als 85 % der Tour (`einkehr.js`).
- Kosten und Daten: nichts kostet. Die SAC-Hütten kommen aus der App (`neuland/data/huts.js`), Restaurants, Cafés und Hütten von OpenStreetMap über dieselben freien Overpass-Server wie «Brunnen und Werkstätten an der Strecke». Eine Anfrage pro Tour, danach 30 Tage auf dem Gerät gemerkt (`db.meta`, nicht in Backups, nicht synchronisiert). Gesendet wird nur die Linie der vorgeschlagenen Tour, nichts Persönliches.
- Öffnungszeiten sind nur, was in OpenStreetMap steht; die Seite sagt das und rät im Winter (November bis April) zum Anrufen.
- Die Link-Adresse der Originalroute (`veloland.ch/de/mountainbikeland/route-<Nummer>`) konnte aus der Entwicklungsumgebung nicht geöffnet werden (Netz gesperrt); sie stammt aus einer Suche. Nach dem Merge am echten Gerät prüfen.
- 06.12.2026, Noah: «Ich möchte mehr als nur Brunnen und SAC-Hütten haben. Unbedingt richtige Restaurants mit Öffnungszeiten.» Darum: Restaurants, Cafés, Biergärten, Pubs und Hütten bis 500 m neben der Tour, Öffnungszeiten gelesen und für die Ankunftszeit als offen/zu gezeigt (`oeffnung.js`), kein bezahlter Dienst (Google Places kostet).
