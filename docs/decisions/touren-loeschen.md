# Touren, Fahrten und Aktivitäten selbst löschen

01.12.2026 · Auftrag: Noah 01.12.2026 17:24 «der nutzer soll aktivitäten (hier touren) auch löschen können. hier und an allen sinnvollen stellen» (Thread «Touren und Fahrten löschen können»); Steckbrief `/mnt/project-files/steckbriefe/steckbrief-touren-fahrten-loeschen.md` freigegeben mit allen Empfehlungen (★) am 01.12.2026 16:37.

- **Wo:** Jede Zeile einer Tour, Fahrt oder Aktivität hat ein «⋯»-Menü mit «Löschen»: Touren › Rückblick › Fahrten («Gespeicherte Fahrten»), «Touren im Vergleich», «Meine Touren», Touren › Fahrten (Aktivitäten; «Auswählen» hat dazu «Löschen»), Vergangene Touren, Logbuch. Die Seite der Tour, das Pack-Fenster und die Tabellen laufen über denselben Baustein (`src/lib/touren/loeschen.js`, Fenster `loeschenfluss.js`).
- **Eine Sache:** Eine Tour, die aus einer hochgeladenen Fahrt entstand (`fromRide`) und weder Packliste noch eigenen Rückblick hat, ist mit ihrer Fahrt eine Sache: ein Löschen entfernt beide, von welcher Zeile aus auch.
- **Tour mit Fahrten:** Das Fenster fragt, vorgewählt «Fahrten behalten» (sie bleiben als einzelne Fahrten); «Tour und Fahrten löschen» ist die zweite Wahl.
- **Rennen und Träume:** Der Rennen-Eintrag geht mit der Tour (kommt mit Rückgängig und «Zurück» wieder); ein Traum, der die Tour gemacht hat, wird wieder frei.
- **Aktivität:** Löschen bleibt möglich (kommt nicht wieder, Strava behält sie); das Fenster nennt die Zahlen, die aus Woche, Training, Meilensteinen und Zielen gehen. Haken und km am Velo bleiben.
- **Geht mit / Bleibt:** Jedes Fenster nennt in je einer Zeile, was mitgeht und was bleibt. Erkenntnisse, Fotos auf dem Handy, Tourenpass-Stempel und die km am Velo werden nie mitgelöscht.
- **Zuletzt gelöscht:** bringt jetzt auch die Teile aus den Einstellungen zurück (Rennen-Eintrag, Traum-Verbindung, Anteil an «Dein Tempo», Strava-Sperre).
- **Nicht dabei:** Fotos der Tour (nur auf dem Handy, nie in der Sicherung), «Alles löschen», Löschen bei Strava selbst, automatisches Aufräumen, Menü in Rennen-Liste, Heute, Abenteuer «Erlebt» und Einzelanalysen.
