# Abenteuer: Reiter, Los, Festhalten, Träume mit Auslöser

29.11.2026 · Auftrag: Noah «1b 2b 3b 4a, alles als 1 Paket» (Thread «Abenteuer wieder aufnehmen»)

- Der Reiter «Träume» von Touren heisst «Abenteuer». Er hat drei Chips: «Erlebt» (zuerst, Standard), «Als Nächstes» und «Träume» (die bisherige Seite). Alle alten Adressen (`#/trips/dreams`, `#/trips/vorschlaege`, `#/trips/gemeinden`) und alle Inhalte bleiben; der Schlüssel des Reiters bleibt `dreams`, damit nichts bricht (Grund: Noah wollte nichts verlieren).
- «Los» ersetzt viele Schritte durch einen: ein guter Tag wird mit einem Tipp zur Velotour mit Packliste fürs Wetter, einer Erinnerung am Vorabend und, bei einem Traum, dessen Markierung als geplant. Das Fenster zeigt vorher, was angelegt wird; jeder Teil ist abwählbar; gespeichert wird erst bei «Anlegen» (Noah «1b»).
- «Festhalten» ist die ruhige Art, ein Abenteuer zu behalten (Name, Foto, eine Zeile, «Würdest du das wieder machen?»). Kein automatisches «Abenteuer erkannt», keine Stimmungsbeobachtung (Noah «2b»).
- Träume mit Auslöser (Nebel, freie Stunden, früh frei, Form); Heute sagt es nur dann, wenn ein Traum passt, in einer ruhigen Zeile (Noah «3b»).
- Verworfen für dieses Paket: die witzige Statistik (zurückgestellt), «Felder» und ein neuer Kalender als Heatmap (Einheit sind die Gemeinden, das Sportjahr wird nur verlinkt), der Zug hin im «Los» (der Fahrplan bleibt in «Neue Gemeinden»).
- Ein Tag wird an einer Stelle gerechnet (`src/lib/abenteuer/tageslage.js`: Wetter, freie Zeit, Licht, Nebel, Form), damit «Als Nächstes» und die Tagesempfehlung auf Heute dieselbe Regel lesen; Absprache mit dem Thread «Tagesempfehlung auf Heute».
- Regel «1 Thema = 1 PR» (Noah 29.11.2026 18:17): das ganze Thema wurde lokal gebaut und geprüft, erst nach Freigabe der Bilder kommt genau ein PR.
