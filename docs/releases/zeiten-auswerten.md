# Zeiten in Auswerten überall gleich geschrieben

PR · 13.12.2026 · Auftrag: Noah «den Bereich Auswerten verbessern», «mit meinen Daten» (Thread «Bereich Auswerten verbessern», Paket A «gleich zählen und schreiben»)

## Was ist neu
- Stunden stehen in Auswerten wie überall in der App als «5 h 30» oder «34 min» (gemeinsame Stelle `src/lib/dauer.js`, Regel Noah «2a» 07.12.2026). Vorher standen auf sieben Seiten Dezimalstunden («5.1 h bis 7.1 h», «4.7 h von 5 h», «0.9 h») oder eine Stoppuhr («0:23:04»).
  - Was die App weiss: übliche Schlafdauer; Zusammenhänge und «Was mit besseren Tagen zusammengeht»: Schlaf, Sonne und Tageslicht (Schwelle, Bereiche, Unterschied).
  - Meilensteine, Sterne, Belohnungen und «Nächstes Ziel»: Stunden-Ziele («4 h 42 von 5 h»).
  - Sportjahr und Rückblick pro Sportart: Summen, bestes Jahr, Woche, Monat, «ca.»-Zeile.
  - Übersicht: Fokus-Karten von Strava, «Heute aktiv» und die Summen der Sportseite (#/flow/stats).
- Der Schnitt der Wi-gaht's-Antworten auf der Übersicht hat einen Punkt («6.4») wie jede andere Zahl der App, nicht ein Komma.
- Verlauf › «Deine höchsten HFV-Tage»: der Wert steht ganz (225 statt 225.3) und bricht am Handy nicht mehr um.
- Erkenntnisse («Was die App gelernt hat»): die Zeile ohne Tour heisst «eigene Fahrten» und sagt, dass Strava und die Uhr im Wochenblick zählen (vorher «1 Fahrt, 0 km», während der Wochenblick 54 km zeigte). Ohne km steht keine «0 km» mehr.
- Fehler behoben: im Wochenblick stand bei geschätzten Zeiten «etwa 2 h 05 h» (doppeltes h).

## Was fällt weg oder rutscht tiefer
- nichts. Die Zahlen bleiben gleich, nur die Schreibweise ändert sich. Die kurzen Zahlen über den Balken der Diagramme bleiben Dezimalstunden (Achse in h); eine einzelne Fahrt behält ihre Uhrzeit h:mm:ss wie auf ihrer eigenen Seite (Fund 9).

## Selbst entschieden
- Selbsterklärend: eine Schreibweise für Zeit auf allen Auswerten-Seiten, die Erkenntnis-Zeile sagt, was sie zählt. Nicht überladen: nur ein kurzer Satz dazu (Erkenntnisse). Nichts schlechter: gleiche Werte, gleiche Stellen; kein Test gelockert, zwei Tests prüfen jetzt die neue Schreibweise genau (Sportseite-Summe, Fokus-Karte).
- «Schläge pro Minute» in ganzen Sätzen bleibt (gewollt), die Einheit am Wert heisst weiter «bpm».
- «Üblich» auf «Deine Fragen» (mittlere 80 %) bleibt, bis Noah Frage 4 beantwortet.

## Entscheide
- keine neuen (setzt die Regel «Zeiten schreiben», Noah «2a» 07.12.2026, auf den Auswerten-Seiten um).

## Stand im Plan (roadmap.md / vorhaben.md)
- keine Änderung.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Auswerten › Verlauf › Was die App weiss: «Dein üblicher Wert bei Schlaf: 6 h 05 bis 7 h 10 …» (keine Dezimalstunden).
2. Auswerten › Übersicht: eine Strava-Fokus-Karte zeigt «… min» oder «… h …», nicht «0:23:04».
3. Erreicht › Meilensteine: ein Stunden-Ziel steht als «… h … von … h».
