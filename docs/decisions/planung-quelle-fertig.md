# Quelle und «fertig» je Punkt der Rennplanung

17.12.2026 · Noah 17.12. 06:02 («es ist viel liegen geblieben, bitte überall checken und fortfahren») nach dem UX-Entwurf «Rennplanung Soll–Ist» (P1 «Jeder Schritt zeigt Ist-Wert, Quelle … und eine klare Definition von fertig»). Der Funktionsstopp ist seit 16.12. aufgehoben (`docs/decisions/funktionsstopp-aufgehoben-16-12.md`). Zuvor: Noah «4a» (Quelle und fertig auf die Liste) gilt damit als «jetzt», weil nichts mehr zurückgestellt wird.

- Im Fenster jedes der 21 Punkte stehen zwei Zeilen: **Quelle** (woher der Stand kommt: Rennliste, Strategie, Packliste, Fahrten …) und **Fertig, wenn** (was erfüllt sein muss, damit du abhakst). Die Wörter stehen fest in `SOURCE_DONE` (`planung-lib.js`); der Stand selbst bleibt in `autoOf`.
- Hat jemand den Punkt abgehakt, steht dahinter «Dein Haken zählt».
- Keine Daten geändert, nichts gespeichert.
