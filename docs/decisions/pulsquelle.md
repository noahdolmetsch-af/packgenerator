# Eine Pulsquelle pro Training

08.12.2026 · Auftrag: Noah «Genau. Eine Quelle pro Training jetzt» und «a» (graue Linie nur auf Wunsch). Thread «Fitbit-Einheiten mit Puls».

- Zwei Quellen werden nie in einer Kurve gemischt. Gibt es eine Strava-Aktivität mit Puls zur selben Zeit (Garmin Edge mit Brustgurt), zählt sie; sonst die Uhr. Bei unbrauchbaren Werten (Lücken, flache Linie, Werte weit über dem Maximalpuls: Beginn Zone 5 plus 15) gilt die andere Quelle. Unter der Kurve steht klein «Puls: Brustgurt» oder «Puls: Fitbit», bei einem Wechsel mit dem Grund.
- Doppelt gezeigt oder gezählt wird nichts: die Prüfung mit Noahs Backup fand keine Uhr-Einheit, die neben der gleichen Strava-Einheit noch einzeln erscheint (Regel `flow/dieselbe.js`).
- Ehrlich: Ein Brustgurt, der auf keinem Gerät aufgezeichnet wurde, hinterlässt nirgends Werte. «Puls: Brustgurt» steht bei einem Garmin Edge, weil er keinen eigenen Sensor hat.
- Graue Linie «Letztes Mal»: zuerst aus, der Knopf «Mit letztem Mal vergleichen» zeigt sie; die Zahl «Letztes Mal» im Wert verschwindet mit ihr.
- Verworfen: den Garmin-Connect-Zugang direkt anbinden (nur kostenlos möglich, nicht gesichert).
- Zonen (Noah «A» und «Puls 1a 2a 3a» 08.12.2026): eine Tabelle Z1–Z5 mit Minuten und Prozent, Zone 2 hervorgehoben; die Summenzeile heisst «Locker (Z1–Z2) · Tempo (Z3) · Hart (Z4–Z5)» (immer 100 %, überall, auch bei der Leistung); «Grundlage» bedeutet nur noch Zone 2. Der Block der vier Uhr-Zonen entfällt. Die Zonen sind die der App (bei Noah seine eigenen, Z5 ab 163, passend zu Maximalpuls 179); es wird nichts an seinen Daten geändert.
- Eine Rechenstelle `flow/pulszahlen.js` für Minuten, Prozent, Zone 2, Max (Block «Neue Zahl nur an der gemeinsamen Stelle»).
- Pulsskala: nur die Zahl an den Zonenübergängen, ohne Beschriftung (Noah: «die zahl reicht»).
