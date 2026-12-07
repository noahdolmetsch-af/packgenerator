# Test- und Beispiel-Reste einzeln löschen

06.12.2026 · Auftrag: Noah «Ja» am 06.12.2026 16:02 (Thread «Gesamtklicktest», Bericht privat unter `/mnt/project-files/private/gesamtklicktest-2026-12-06/`, offener Punkt «Test-Reste aufräumen»).

- **Was:** Ich › Mehr › «Test- und Beispiel-Reste»: eine Liste von Touren, Fahrten und Vorlagen, deren Name «test» enthält (gleiche Regel wie überall, `src/lib/testname.js`), und der zwei Beispiel-Touren des ersten Starts. Strava-Aktivitäten sind nie dabei.
- **Wie:** Jede Zeile einzeln mit «⋯ › Löschen»: eigene Frage, Rückgängig 8 Sekunden, «Zuletzt gelöscht» 30 Tage. Touren und Fahrten laufen über `src/lib/touren/loeschen.js` (Rückblick, Rennen, Traum, «Dein Tempo»), Vorlagen über `src/lib/testdata/reste.js`.
- **Nichts von selbst:** Das Fenster archiviert und löscht nichts allein; ohne Tipp von Noah bleibt jede Zeile.
- **Backup:** Ein Hinweis im Fenster sagt «Mach zuerst ein Backup»; ein Knopf führt zu Daten und Backup.
- **Nicht dabei:** Material mit «test» im Namen (bleibt archiviert), Notizen, Termine und Aktivitäten.
