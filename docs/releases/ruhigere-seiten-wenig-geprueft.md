# Ruhigere Seiten: Pflanzen, Mail, Backup, Erinnerungen, Verbindungen, Stopps

Auftrag: Noah «1-5a» 29.12.2026 18:38 (Thread «Wenig geprüfte Bereiche mit impeccable testen»), nach dem Impeccable-Test der wenig geprüften Bereiche (Bericht `/mnt/project-files/notes/impeccable-wenig-geprueft-2026-12-29/bericht.md`). Alle fünf Funde in **einem** PR, weil dieser Thread nur einen Zweig hat.

## Was ist neu
- Der leere Pflanzenpass (`#/calendar/pflanzen`) hat statt des Satzes «unter Kalender › Merken › Pflanze» den Knopf **«Pflanze hinzufügen»**; er öffnet dasselbe Fenster «Pflanze» wie in Merken (`PlantPass.svelte`, `KindSheet`), mit «Gespeichert» und Rückgängig.
- Der Satz «Dieses Gerät braucht einmal den App-Schlüssel. Er kommt mit der Strava-Anmeldung» steht auf drei Seiten (Mail, Trello in Termine und Aufgaben, Termine). Jede sagt jetzt in ihren Worten, wofür das Freischalten ist, dass es über eine Strava-Anmeldung geht und was man antippt.
- Die Warnkarte «Backup fehlt / fällig» in Ich › Daten und Backup (`DataPanel.svelte`) hat **einen** Hauptknopf «Backup speichern» und «Einzelheiten». «Backup prüfen», sein Erklärsatz und das Ergebnis stehen jetzt in der Karte «Backup-Datei» neben «Backup importieren».
- Solange die Warnung steht, ist «Backup speichern» in der Karte «Backup-Datei» ein einfacher Knopf; ohne Warnung bleibt er dort der Hauptknopf.
- Ich › Erinnerungen › Aufs Handy (`Push.svelte`): jede der täglichen Erinnerungen zeigt ihren **ersten Satz**, der Rest steht hinter «Mehr» (`data-push-more`). Der Weckruf für den Server (cron-job.org) sitzt in einer zugeklappten Zeile **«Einmal einrichten»** («Ohne ihn kommen die Erinnerungen nicht pünktlich»).
- Ich › Verbindungen (`Connections.svelte`): Spielerplus, TrainingPeaks, Kalender-Datei, Fitbit-Datei und Apple Health stehen in **einer** zugeklappten Zeile «Weitere Quellen und Dateien»; sie geht von selbst auf bei `#/me/connections?mehr` (der Link «Plan in TrainingPeaks?» im Wochenplan nutzt das).
- Die Liste in Touren › Stopps in der Nähe (`Stops.svelte`) zeigt höchstens **zwei Stopps je Art, zusammen zehn**, die nächsten zuerst; **«Alle n Stopps»** zeigt den Rest (`data-stops-all-rows`).
- Jede Zeile hat **einen** Knopf für die Karte (Google Maps); OsmAnd ist ein leiser Link daneben.
- «Dann zu, öffnet 11:00» steht nicht mehr in Rot, sondern fett und grau.

## Was fällt weg oder rutscht tiefer
- Der Satz mit dem nicht mehr vorhandenen Ort «Kalender» im leeren Pflanzenpass.
- «Backup prüfen» wandert aus der Warnkarte in die Karte «Backup-Datei».
- Die Einrichtung des Weckrufs und der selten genutzten Quellen rutscht eine Zeile tiefer (zugeklappt).
- Die lange Liste mit allen Treffern rutscht hinter «Alle n Stopps».

## Selbst entschieden
- Der Pflanzenpass legt keine eigene Eingabe an; er öffnet das bestehende Fenster aus Merken. So gibt es eine Stelle, die Pflanzen anlegt.
- Kein neuer Funktionseintrag im Katalog, nur zwei Stellen mit neuem Wortlaut (Leerzustand und Hilfesatz).
- «Einzelheiten» bleibt in der Warnkarte (die Liste der Lichter gehört zu der einen Zeile oben); Noahs Auftrag nannte es auch als Umzug, aber die Liste lässt sich nicht trennen, ohne die Karte zu zerreissen.
- Die Selektoren `data-status-save`, `data-check-file`, `data-check-result` bleiben, damit alle Backup-Prüfungen ihre Stellen finden.
- Der Vorschlag «zweite Seite umbenennen» entfällt: `#/me/reminders` und `#/me/push` sind zwei Reiter **einer** Seite «Erinnerungen» (Noah «2a» 19.12.2026), der gleiche Titel ist Absicht. Der Fehler lag in meinem Bericht, nicht in der App.
- Die Zürisee-Kachel bleibt auf Verbindungen: die Zeile «Seetemperatur» in der Liste zeigt auf sie (`#lake`).
- Die Strava-Einstellungen (hakt ab, Indoor, Kalender «Packgenerator», Notizen in Google Aufgaben) bleiben sichtbar; sie gehören zu den Verbindungen oben.
- Die Tests, die Spielerplus, TrainingPeaks, Apple Health und den Weckruf öffnen, gehen jetzt über `?mehr` oder öffnen die Zeile zuerst; keine Prüfung wurde gelockert.
- Statt «Brunnen zu einer Zeile zusammenfassen» zeige ich je Art nur die nächsten zwei: das beantwortet «wo ist der nächste Brunnen?» genauso und braucht keine Gruppenzeile.
- Rot ist weg, weil bei Ankunft geschlossen fast immer dasselbe heisst und Rot dann jede zweite Zeile warnt.
- Eine Zeile bleibt ein Tipp auf einen Knopf; ein ⋯-Menü ist hier nicht nötig, weil Treffer nicht Noahs eigene Dinge sind (Regel «Jedes Ding hat ein ⋯»).
- Die Überschriften «Alte Fitbit-Daten» und «Apple Health» in der offenen Zeile «Weitere Quellen und Dateien» sind etwas grösser als die der anderen Karten (sie kamen aus der rechten Spalte); angleichen wäre eine eigene Kleinigkeit.

## Entscheide (eigene Datei `docs/decisions/ruhigere-seiten-wenig-geprueft.md`)
- 29.12.2026: Noah «1-5a»: alle fünf Funde jeweils mit a gebaut.

## Stand im Plan (roadmap.md / vorhaben.md)
- Nichts betroffen.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Pflanzenpass ohne Pflanze öffnen: «Pflanze hinzufügen» antippen, Namen eingeben, speichern; die Pflanze erscheint und «Gespeichert» bietet Rückgängig.
2. Ich › Mail auf einem nicht freigeschalteten Gerät: der Text nennt die Strava-Anmeldung und den Knopf «Gerät freischalten (einmal)».
3. Ich › Daten und Backup ohne Backup öffnen: die rote Warnkarte hat «Backup speichern» und «Einzelheiten»; darunter in «Backup-Datei» steht «Backup prüfen».
4. «Backup prüfen» antippen und eine Backup-Datei wählen: das Ergebnis steht in der Karte «Backup-Datei».
5. Ich › Erinnerungen › Aufs Handy: jede tägliche Erinnerung hat einen Satz; «Mehr» zeigt den Rest; unten steht «Einmal einrichten», und ein Tipp öffnet den Weckruf.
6. Ich › Verbindungen: unter der Liste steht «Weitere Quellen und Dateien»; ein Tipp öffnet Spielerplus, TrainingPeaks, Kalender-Datei, Fitbit-Datei und Apple Health.
7. Touren › Stopps in der Nähe öffnen: höchstens zehn Zeilen, zwei je Art, darunter «Alle n Stopps».
8. «Alle n Stopps» antippen: die ganze Liste erscheint; «Dann zu …» steht grau.
