# Pulszonen zählen nur die Zeit in Bewegung

30.12.2026 · Auftrag: Noah «alle befunde lösen» 29.12.2026 (Fund 7 des Impeccable-Tests der Strava-Fahrten; Thread «Fahrten-Seite mit impeccable testen»)

- **Ursache:** `trimStreams` in `api/strava.js` zählte jede Pulsmessung mit höchstens 30 Sekunden Abstand, auch wenn Strava sie als «in Ruhe» (`moving` false) markiert hatte. Zeichnet das Gerät durch eine Pause weiter auf (Skitour: Pause am Gipfel, Felle abziehen), standen die Zonen länger da als die Fahrzeit (Beispiel mit erfundenen Zahlen: Dauer 3 h 03, Zonen zusammen 4 h 48).
- **Neu:** Messungen mit `moving` false zählen nicht mehr (Detail-Art 7, `DETAIL_KIND` und `DETAIL_V`). Liefert ein Gerät keinen Bewegungs-Strom, bleibt alles wie vorher.
- **Alte Fahrten ohne Massenabruf:** die App holt nur die Fahrten nochmals, deren Zonen länger sind als die Fahrzeit um ein Zehntel und zwei Minuten (`zonesTooLong`); alle anderen Fahrten der Art 6 bleiben, wie sie sind. An einer Kopie von Noahs Backup vom 29.12.2026 sind das wenige Prozent der Fahrten mit Puls (rund 4 %), also gut doppelt so viele Abrufe bei Strava, langsam im Hintergrund wie bisher (`needDetail`).
- **Nicht angefasst:** die Wochen-Zonen (`weekNumbers`) teilen die Zonen schon auf die Fahrzeit auf und zeigten den Fehler nicht.
- **Selbst entschieden:** Wahl «nur die betroffenen Fahrten nochmals holen» statt «alle 803» (Strava-Limit) oder «Zonen auf der Seite nur herunterrechnen» (würde die Pause auf die Zonen verteilen, was nicht stimmt). Nach dem Deploy von `api/` (Vercel «packgen») muss die Seite die betroffenen Fahrten einmal öffnen oder im Hintergrund nachholen lassen.
