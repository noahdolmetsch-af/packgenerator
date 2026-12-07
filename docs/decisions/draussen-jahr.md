# Dein Draussen-Jahr: der Rückblick auf die Challenge am 31.12.

06.12.2026 · Auftrag: Noah «1.1 1.2 2.1 2.2 2.3 3.1 4.1 4.2 4.3 5.1» (Thread «Die 5 stärksten Funktionen ausbauen»; Idee 5.1 «Jahresabschluss zum 31.12.», zuerst, weil die Challenge am 31.12. endet; 5.2 und 5.3 gestrichen)

- Am letzten Tag der Challenge «Draussen» und danach zeigt die Karte den Knopf «Dein Draussen-Jahr». Das Fenster nennt Tage geschafft, Zeit draussen, die längste Serie, den längsten Tag und die Regentage, an denen du trotzdem draussen warst; dazu ein Bild zum Speichern oder Teilen (auf dem Gerät gezeichnet, nichts verlässt das Handy) und ein Vorschlag fürs nächste Ziel.
- **Jede Zahl hat ihre Stelle:** Tage und Minuten kommen von `standing()` und `allMin()` in `src/lib/outdoor.js`, die Regeln des Rückblicks (`yearOf`, `nextGoalOf`, `nextSpan`) stehen in `src/lib/outdoor-year.js`. Nichts wird gespeichert; Regentage kommen aus dem schon gehaltenen Tageswetter (`daydata.js`, nur ein Blick) und fehlen, wenn kein Wetter bekannt ist.
- **Beobachtung, kein Urteil:** Ein verpasster Tag wird nicht genannt; die Regenzeile erscheint nur, wenn mindestens ein Regentag geschafft wurde. Der Vorschlag ist ein Angebot: ab 90 % der Tage «etwas mehr» (+15 Min), ab der Hälfte «dasselbe wieder», darunter die Hälfte (auf 15 gerundet) als leichterer Start. Er braucht mindestens 7 entschiedene Tage.
- Der Titel bleibt «Dein Draussen-Jahr», wie Noah ihn gewählt hat, auch wenn die Challenge 40 Tage umfasst (22.11. bis 31.12.).
- Der Knopf «Mit … Min starten» öffnet das bekannte Startfenster mit Ziel und 30 Tagen (ab dem Tag nach dem Ende) vorausgefüllt; alles bleibt änderbar. Die neue Challenge ersetzt die alte (Draussen kennt nur einen Eintrag): das Bild vorher speichern.
- Nach «Schliessen» bleibt der Rückblick auf Challenges › «Vorbei» auffindbar (dort ohne den Startknopf).
