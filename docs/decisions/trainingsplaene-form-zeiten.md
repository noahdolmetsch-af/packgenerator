# Trainingspläne: Reparatur nach zwei gleichzeitigen Merges

- **08.12.2026**, Reparatur zu «Der Plan kennt deine Form» (`docs/decisions/trainingsplaene-form.md`): PR 2204 («Zeiten überall») entfernte die Funktion `hmm` aus dem Import der Seite, PR 2197 benutzte sie noch; die Seite zeigte «Hier ist etwas schiefgelaufen». Die Form-Texte nutzen jetzt `dauerSek` (`src/lib/dauer.js`). Lehre: nach dem Merge einer Seite prüft der Thread die echte Seite sofort, auch wenn beide PRs einzeln grün waren.
