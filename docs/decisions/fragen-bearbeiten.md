# Bearbeiten auf der Seite einer Runde (Noah «2a», 13.12.2026)

Thread «Wi gaht's + Datenanalyse», Auftrag «Morgenfragen besser machen» (Frage editieren, löschen, Reihenfolge ändern, eigene hinzufügen).

- **2a** «Bearbeiten» direkt auf der Morgenseite (und der Abendseite, dieselbe Komponente `RoundQuestions.svelte`): Pfeile zum Ordnen, ⋯ mit Ändern, Ausblenden und Löschen (mit Rückgängig), «Eigene Frage anlegen», Fragen aus «Weitere Fragen» auf die Seite nehmen.
- Die Reihenfolge ist die Einstellung `roundOrder` in der Konfiguration von «Deine Fragen» (neues, additives Feld, `{ morning: [ids], evening: [ids] }`); fehlt sie, gilt die bisherige Reihenfolge. Alle anderen Orte lesen `roundQuestions`, also gilt die Reihenfolge dort mit; auch die Abend-Runde der Tageskarte (`AbendRunde.svelte`) folgt ihr (ohne eigene Reihenfolge: Kernfragen zuerst). «Mittag» und «Woche» haben keine eigene Seite (Mittagszeiten zählen zur Abend-Runde, Wochenfragen kommen in der Runde ihres Tages) und sind damit abgedeckt (Punkt 5a).
- Es ist dieselbe Liste wie «Deine Fragen»: was hier geändert wird, gilt dort, und umgekehrt.
