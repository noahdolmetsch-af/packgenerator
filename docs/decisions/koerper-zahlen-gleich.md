# «üblich» und «von 100 Tagen»: eine Rechenstelle (Fund B3)

07.12.2026 · Auftrag: Gesamtklicktest mit Noahs Backup (Bericht privat), Fund B3; Noah 06.12.2026 «ja» («jede Zahl eine Rechenstelle», `docs/decisions/zahlen-eine-stelle.md`)

- **Befund:** HFV 122 ms: Heute «höher als an 94 von 100 Tagen», Auswerten «97»; «üblich» 68 (Körper-Karte), 67 (Gestern-Karte, gleiche Heute-Seite); Schlaf «7 h 00» gegen «7 h 01». Ursachen: vier Rechnungen für «üblich» (Auswerten `normalOf`, `health.js` `normalOf`, die 28 Tage der Gestern-Karte, «Letzte 4 Wochen»), ein Anteil über 12 Monate und einer über alle Jahre, Schlaf auf 0,1 Stunde gerundet.
- **Entscheid:** Die eine Stelle ist `src/lib/auswerten/normal.js` (`normalOf`, `shareBelow`). «Üblich» und «Normal» heissen überall die 12 Monate (Namensliste Nr. 70), der Anteil zählt dieselben 12 Monate und sagt höchstens 99. `health.js` `normalOf` und die Gestern-Karte rufen diese Stelle auf. Der Schlaf auf Heute ist auf die Minute genau.
- **Bleibt, benannt:** «Letzte 4 Wochen» in Auswerten ist eine eigene Zahl mit eigenem Namen (`normal28`). Sie wird nicht mit «üblich» gleichgesetzt.
- **Wächter:** `KNOWN` und `tests/zahlen-bekannt-basis.json` verlieren «hfv-anteil» und «schlaf-minuten»; `tests/e2e/gesamttest/zahlen-waechter-seiten.spec.js` prüft neu «ueblich-heute-gestern» (von Hand: die Mitte der 12 Monate); Einheitstests in `tests/auswerten-normal.test.js`, `tests/gestern.test.js`, `tests/body.test.js`.
- **Abgelehnt:** 4 Wochen als «üblich» auf Heute (Noah: Normal = 12 Monate, 29.11.2026 «1 a»); den Anteil über alle Jahre in Auswerten (Heute wäre dann das Fenster, das abweicht, und alte Jahre verwässern den Wert).
