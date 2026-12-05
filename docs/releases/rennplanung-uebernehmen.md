# Rennplanung: von anderem Rennen übernehmen und Stand merken

PR (Nummer folgt) · 05.12.2026 · Auftrag: Noah «1a 2a 3a 4a 5b» und «ich möchte das gesamte Rennplanungspaket als 1 Zug» (Thread «Rennen»), Schritte 5 und 6 von 6

## Was ist neu
- **Schritt 5, «Von anderem Rennen übernehmen»** (Knopf oben im Reiter «Planung», `PlanungUebernehmen.svelte`): Auswahl des Rennens (nur solche mit Planung) und was mitkommt: Listen (Flaschen, Halterungen, Hygiene), Notizen, Haken, Auswahl der Lichter, Erinnerungen. Was du im Rennen schon hast, bleibt: Listen werden hinten angefügt (gleiche Namen nur einmal, nicht abgehakt), Notizen nur dort, wo du keine hast, Haken und Lichter werden ergänzt. Erinnerungen werden nicht kopiert, sondern als neue To-dos für die Tage dieses Rennens gemacht (eigene Daten kommen nicht mit). Danach «Rückgängig» (stellt das Rennen und die To-dos wieder her).
- **Schritt 6, «Stand merken»** (Knopf oben im Reiter, `PlanungStaende.svelte`): ein Stand der Planung unter einem Namen (leer: «Stand vom 5. Dez»), Liste der Stände mit Zeit und Zählung, Umbenennen, «Zurücksetzen» (mit Rückgängig, Erinnerungen und ihre To-dos werden neu gemacht) und Löschen (mit Rückgängig). Die Planung speichert sich weiter von selbst bei jeder Änderung (Noahs 5b: Zwischenstände von selbst UND benannte Stände).
- Gespeichert wird im bestehenden Rennen-Eintrag (`stored.planung.snaps`), also in Sicherung und Sync; kein neues Format, keine Dexie-Version.

## Was fällt weg oder rutscht tiefer
- nichts

## Selbst entschieden
- Beim Übernehmen kommen die Erinnerungen als neue To-dos für dieses Rennen (aus der Art «3 Tage vorher»), nicht mit dem alten Tag; eigene Daten bleiben beim anderen Rennen.
- Ein Stand merkt Haken, Listen, Notizen, Lichter und Erinnerungen, nicht die Stände selbst (keine Verschachtelung). Beim Zurücksetzen ersetzt er diese fünf Dinge des Rennens, die anderen Stände bleiben.
- Löschen eines Standes geht sofort mit Rückgängig (acht Sekunden), ohne Rückfrage: er ist in einem Tipp neu gemerkt.

## Entscheide (eigene Datei `docs/decisions/rennplanung.md`)
- 05.12.2026: Noah «4a» (übernehmen mit Auswahl und Rückgängig) und «5b» (auch benannte Stände); 05.12.2026 21:41: alles als ein Paket.

## Stand im Plan (roadmap.md / vorhaben.md)
- Rennplanung: Schritte 1 bis 6 von 6 gebaut.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Rennen › Planung › «Von anderem Rennen übernehmen»: ein anderes Rennen wählen, «Meine Notizen» abwählen, übernehmen. Danach «Rückgängig».
2. «Stand merken»: Namen geben, merken; etwas ändern; «Zurücksetzen».
