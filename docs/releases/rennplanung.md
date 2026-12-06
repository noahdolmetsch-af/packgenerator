# Rennplanung: Reiter «Planung» mit Listen, Lichtern, Erinnerungen, Übernehmen und Ständen

PR 2086 · 05.12.2026 · Auftrag: Noah «1a 2a 3a 4a 5b», «so baue» und «ich möchte das gesamte Rennplanungspaket als 1 Zug» (Thread «Rennen»), Schritte 1 bis 6 in einem PR

## Was ist neu
- **Schritt 1, Reiter «Planung»** (`src/lib/race/Planung.svelte`, Logik `planung-lib.js`): erster Reiter jedes Rennens mit den 21 Punkten aus Noahs Notiz («303, Hope, Hellenic») in vier Gruppen (Entscheiden, Velo, Ausrüstung, Training und Test). Jeder Punkt hat einen Stand (offen, angefangen, erledigt, Warnung) und führt zu dem Teil, in dem man ihn erledigt. Der Stand kommt aus dem, was das Rennen schon weiss (Velo, Route, Anmeldung, Schlafweg, Nachschub, Packliste, Velo-Service, gewogenes Zielgepäck); was keine Heimat hat, hakt Noah selbst ab (`stored.planung.ticks`). Oben «3 von 21», ein Balken je Gruppe und «Als Nächstes». Das Rennen öffnet weiter auf «Plan».
- Jeder Punkt öffnet ein Fenster (`PlanungSheet.svelte`) mit Notiz, Erinnerung und «Dorthin gehen».
- **Schritt 2, Listen:** Flaschen, Halterungen und Hygiene sind eigene Listen pro Rennen (Dinge hinzufügen mit Vorschlägen aus den eigenen Dingen, abhaken, löschen; Flaschen mit Litern; «x von y bereit»; bei den Flaschen die Literzahl neben der längsten Strecke ohne Wasser).
- **Schritt 3, Lichter-Rechnung:** die Lichter der Packliste mit Leuchtdauer und Ladezeit, je Rennen abwählbar; zwei Balken: längste Nacht im Plan gegen die Leuchtdauer der mitgenommenen Lichter; fehlt etwas, steht «x Std der Nacht sind nicht abgedeckt».
- **Schritt 4, Erinnerung:** «Erinnere mich» (eine Woche, 3 Tage, Vorabend oder eigenes Datum) macht ein To-do mit Tag in Merken (Bereich Touren, `src` = `planung:<Rennen>:<Punkt>`); ein zweiter Tipp nimmt es zurück; ändert sich das Startdatum, rutschen Erinnerung und To-do mit.
- **Schritt 5, «Von anderem Rennen übernehmen»** (`PlanungUebernehmen.svelte`): Auswahl des Rennens (nur solche mit Planung) und was mitkommt (Listen, Notizen, Haken, Lichter, Erinnerungen). Was schon da ist, bleibt: Listen werden hinten angefügt (gleiche Namen nur einmal, nicht abgehakt), Notizen nur dort, wo keine steht, Haken und Lichter werden ergänzt; Erinnerungen werden als neue To-dos für die Tage dieses Rennens gemacht (eigene Daten kommen nicht mit). Danach «Rückgängig».
- **Schritt 6, «Stand merken»** (`PlanungStaende.svelte`): ein Stand der Planung unter einem Namen, Liste mit Zeit und Zählung, Umbenennen, «Zurücksetzen» (mit Rückgängig, Erinnerungen und ihre To-dos werden neu gemacht) und Löschen (mit Rückgängig). Die Planung speichert sich weiter bei jeder Änderung von selbst (Noahs 5b).
- Gespeichert wird alles im bestehenden Rennen-Eintrag (`stored.planung`: `ticks`, `lists`, `notes`, `lightsOff`, `remind`, `snaps`), also in Sicherung und Sync; keine neue Tabelle, keine neue Dexie-Version, kein neues Format.

## Was fällt weg oder rutscht tiefer
- Ein Tipp auf eine Zeile der Planung führt nicht mehr direkt zum Teil, sondern öffnet zuerst das Fenster; der Weg zum Teil ist der Knopf «Dorthin gehen» (ein Tipp mehr).

## Selbst entschieden
- Kein neuer Eintrag in `features.js`: «Planung» ist ein Reiter der bestehenden Funktion «Rennen planen» (Zeile in `docs/app-stand.md` ergänzt).
- Nichts doppelt: Die Punkte lesen vorhandene Daten und verlinken.
- Lichter brennen nacheinander, darum werden die Stunden der mitgenommenen Lichter addiert; bei den Flaschen steht nur die Literzahl neben der längsten Strecke ohne Wasser, ohne Urteil «reicht» (dafür gibt es keine Regel).
- Beim Übernehmen kommen die Erinnerungen als neue To-dos für dieses Rennen, eigene Daten bleiben beim anderen Rennen.
- Ein Stand hält Haken, Listen, Notizen, Lichter und Erinnerungen, nicht die Stände selbst; Zurücksetzen ersetzt diese fünf Dinge, die anderen Stände bleiben. Löschen geht sofort mit Rückgängig (acht Sekunden), ohne Rückfrage.
- Die Fenster sind im Wächter «Nie abgeschnitten» auf Handy 390 und Computer geprüft, am 320×568-Handy nicht (Fuss 2 px daneben, wie beim Fenster der Standardwoche).
- Die Neuheit hat keine Bilder (`ohneBild`): der Reiter liegt im einzelnen Rennen, das Bilder-Werkzeug erreicht ihn nicht.
- Backup: es ändert sich kein Format (nur Felder im bestehenden Rennen-Eintrag); Test `race-planung-backup` mit erfundenen Daten und einer alten Sicherung ohne `planung`. Der Test mit einer Kopie von Noahs echter Sicherung geschieht über die Datenkarte des Bündlers.

## Entscheide (eigene Datei `docs/decisions/rennplanung.md`)
- 05.12.2026: Noah «1a 2a 3a 4a 5b»; 05.12.2026 21:41: alle sechs Schritte als ein Paket.

## Stand im Plan (roadmap.md / vorhaben.md)
- Rennplanung: Schritte 1 bis 6 von 6 gebaut.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Touren › Rennen › ein Rennen öffnen: erster Reiter «Planung», Zahl oben; Kreis eines Punkts antippen: erledigt; nochmal: Haken weg.
2. «Flaschen» antippen: eine Flasche mit 0,75 l hinzufügen und abhaken; der Punkt sagt «1 bereit». «3 Tage vorher» antippen: Tag, Glocke, To-do in Merken. «Lichter» antippen: Balken Nacht gegen Leuchtdauer.
3. «Von anderem Rennen übernehmen»: ein anderes Rennen wählen, «Meine Notizen» abwählen, übernehmen; danach «Rückgängig».
4. «Stand merken»: Namen geben, merken; etwas ändern; «Zurücksetzen».
