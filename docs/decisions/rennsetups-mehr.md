# Rennsetups, zweites Paket (Thread «Bikepacking-Setups und beste Ausrüstung sammeln»)

Noah 01.01.2027 21:07 (Zürich 22:07) «1a 2a 3a 4a», auf vier Vorschläge des Threads (Ideen zuerst als a/b-Fragen, Regel 3):

1. **a**: Teile eines Setups aus einer eingefügten Liste eintragen (ein Teil pro Zeile, Tasche und Gewicht dürfen in der Zeile stehen).
2. **a**: Zwei Rennsetups vergleichen: Gesamtgewicht, Gewicht je Bereich, was nur eines hat.
3. **a**: Ein Setup mit dem eigenen Rennen verbinden; die Rennseite zeigt als ruhige Zeile, wie viele Teile fehlen.
4. **a**: Bei Bestes Material eine Summe der Teile auf der Wunschliste, je Bereich und insgesamt.

## Wie es gebaut ist (Selbst entschieden)

- Das Lesen der Liste (`src/lib/rennsetup/einfuegen.js`) ist rein und getestet: «Tasche:» und «# Tasche» setzen die Tasche der folgenden Zeilen, Trenner `;` `|` Tabulator oder Komma, Gewicht in g oder kg, der Bereich kommt vom Teil in Material mit gleichem Namen. Das Fenster zeigt vor dem Übernehmen, was es verstanden hat; es wird nichts überraschend geschrieben.
- Vergleichen rechnet je Bereich von Bestes Material (Taschen heissen von Video zu Video anders); «gleiches Teil» = gleicher Name (gefaltet).
- «Für mein Rennen» = Feld `tripId` am Setup (ein Rennen ist eine Tour, `raceTrips`). Die Zeile auf der Rennseite erscheint nur, wenn ein Setup mit Teilen verbunden ist.
- Die Summe nimmt den Preis der Karte, sonst den des Teils in Material; ein Teil ohne Preis zählt als «ohne Preis», es wird nie ein Preis geschätzt.
