# Gipfelbuch: Zeiten hoch als eine Linie

01.01.2027 · Auftrag: Noah «alles umsetzen» und «1-5a» (01.01.2027 14:41, Thread «Gipfelbuch mit impeccable testen»), Idee b «Schneller als letztes Mal».

- **Eine Rechnung:** `timesUp()` in `src/lib/gipfelbuch.js` liest die Steigungen aller Besuche eines Ortes, ältester zuerst. `fastestUp()` (Kachel «schnellste Zeit hoch») und `timeLine()` (die neue Linie) bauen darauf; beide Stellen zeigen dieselbe schnellste Zeit. Der Jahresrückblick (Paket 4) soll dieselbe Rechnung lesen.
- **Die Linie:** erst ab zwei Zeiten, unter «Besuche» auf der Ortsseite (kein neuer Block über dem Inhalt, Content first). Jede Zeit mit Jahr (oder Kurzdatum, wenn zwei Zeiten im selben Jahr liegen), die schnellste grün. Darunter ein Satz: «Deine schnellste bisher: 1:22 schneller als die Zeit davor.» oder «Letztes Mal 2:09 langsamer als deine schnellste.»
- **Nicht gebaut:** ein Liniendiagramm. Bei zwei bis fünf Zeiten sagt die Zeile mehr auf weniger Raum als ein Bild.
