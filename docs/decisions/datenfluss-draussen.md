# Datenfluss: eine berechnete Tageszeile, zuerst «Zeit draussen»

03.12.2026 · Noah «1-5a» auf die Datenfluss-Skizze; Freigabe der Bilder von Schritt 1 am 04.12.2026 22:35 (Karte «Freigeben»); 05.12.2026: Schritt 1 kam über die Challenge (Pull Request «Challenge Draussen aus einem Guss») online, hier bleibt der Zahlen-Wächter

- **Berechnet, nicht gespeichert:** eine Zeile pro Tag mit den Zahlen aus den Rohdaten; keine neue Tabelle, kein Backup-Teil.
- **Seite für Seite:** zuerst «Was mir gut tut», dann «Für heute», dann die Challenge. Schritt 1 ist «Zeit draussen» in «Was mir gut tut».
- **Eine Zahl für Draussen:** die Minuten, die die Challenge zählt (Strava, Uhr, von Hand); die grobe Antwort der Tagesfrage gilt nur, wenn es keine Challenge-Minuten gibt.
- **Zahlen-Wächter:** ein Test vergleicht alte und neue Zahl (`tests/tageszeile.test.js`).
- **Später, nach Auftrag:** Ort «Was die App über dich weiss», zentrale Rückmeldungen, Wetter und Wochentag nur als Hinweis.
- **Eine Rechnung:** die Minuten draussen rechnet nur `outdoor.js` (`dayOf`, `minutesByDay`); es gibt keine zweite Tageszeilen-Datei dafür. Der Wächter `tests/tageszeile.test.js` hält die Orte gleich.
