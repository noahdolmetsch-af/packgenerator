# Überall dieselben Zahlen (HFV, Schlaf, «üblich»)

PR #<Nummer> · 07.12.2026 · Auftrag: Fund B3 des Gesamtklicktests mit Noahs Backup (07.12.2026), Noah 06.12.2026 «ja» zum Zahlen-Wächter (Thread «HFV in den Vordergrund holen», abgestimmt mit dem Auswerten-Thread)

## Was ist neu
- Heute sagte «höher als an 94 von 100 Tagen», Auswerten «97». Jetzt zählen beide die **letzten 12 Monate** vor dem Tag (die eine Stelle `shareBelow` in `src/lib/auswerten/normal.js`), und die Zahl ist nie 100 (eine Stichprobe kann nicht «höher als jeder Tag» wissen).
- «Üblich» hiess auf derselben Heute-Seite 68 (Körper-Karte, 12 Monate) und 67 (Gestern-Karte, 28 Tage). Jetzt ist «üblich» überall die **Mitte der letzten 12 Monate**, gerechnet in einer Stelle (`normalOf` in `src/lib/auswerten/normal.js`); `health.js` ruft sie nur noch auf. Die Gestern-Karte lädt dafür 12 Monate Körperwerte statt 100 Tage.
- Der Schlaf in «Dein Körper heute» stimmt auf die Minute («7 h 01» statt «7 h 00»), nicht mehr auf 6 Minuten gerundet.
- Der Zahlen-Wächter hat die beiden Einträge «hfv-anteil» und «schlaf-minuten» aus `KNOWN` gestrichen und prüft jetzt dazu, dass «üblich» auf der Körper-Karte und der Gestern-Karte gleich ist und der Mitte der 12 Monate (von Hand gezählt) entspricht.

## Was fällt weg oder rutscht tiefer
- «Üblich» auf der Gestern-Karte war die Mitte der letzten 4 Wochen; jetzt die der 12 Monate (wie überall, Namensliste Nr. 70). «Letzte 4 Wochen» bleibt in Auswerten als eigene, so benannte Zahl.
- Schlaf oder HFV «tief» auf der Gestern-Karte und der Satz «Ein ruhigerer Tag passt» vergleichen mit dem 12-Monate-Üblichen, nicht mehr mit den letzten 28 Tagen.

## Selbst entschieden
- Die Mitte (Median) rechnet überall «nächster Wert» (ein echter Tag von dir), nicht den Durchschnitt der zwei mittleren Werte: ein Wert, eine Rechnung. Der Unterschied ist höchstens eine Einheit (1 ms, 1 Schlafminute).
- Die Mindestzahl Tage bleibt wie sie war (Körper-Karte und Gestern: 7 Tage, Auswerten: 30 Tage); nur die Rechnung ist eine.
- Die Zeit-Schreibweise («7 h 05», «34 min») macht der Auswerten-Thread; hier ändert sich keine Schreibweise.
