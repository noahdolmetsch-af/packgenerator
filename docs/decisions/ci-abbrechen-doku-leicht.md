# Prüfungen: veraltete Läufe abbrechen, leichte PRs leicht prüfen

06.12.2026 · Auftrag: Noah «a und b» (Frage «Wie sparen wir Rechner?», Thread «App doppelt so schnell machen»; a = veraltete Läufe abbrechen, b = Doku-PRs nur leicht prüfen; c «weniger gleichzeitig» nicht gewählt)

- Jeder Handy-Teil der PR-Prüfung hat die Gruppe `e2e-part-<PR-Nummer>-<Teil>` mit `cancel-in-progress: true` (Aufgaben-Ebene in `deploy.yml`). Ein neuer Lauf desselben PR ersetzt den alten Teil, auch einen, den das Label `ok` oder `voll` gestartet hat. Ein Label, das keinen Teil startet, hat eine eigene Gruppe und bricht nichts ab.
- Was nie abgebrochen wird: `main` (Online-Gehen), der Nachtlauf, die Wächter-Läufe (`waechter.yml`, `live.yml`, `nacht.yml`, `volle-pruefung.yml`).
- Die Aufgabe `scope` (leicht, ohne Container) führt `scripts/ci-scope.mjs` aus und nennt `mode`, `parts`, `specs`, `news`, `shards`. Die Handy-Teile starten nur bei `mode != none` und nur für `shards`. «e2e (phone)» ist grün, wenn alle Teile grün sind oder (kein Teil lief und `scope` «none» sagt). `schwer` und die Regel «voll» bleiben wie bisher.
- Kein Test wird gelockert; die Auswahl der Specs ist dieselbe wie vorher.
