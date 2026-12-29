# Erinnerungen aufs Handy und Verbindungen ruhiger

Auftrag: Noah «1-5a» 29.12.2026 18:38 (Thread «Wenig geprüfte Bereiche mit impeccable testen»), nach dem Impeccable-Test der wenig geprüften Bereiche (Bericht `/mnt/project-files/notes/impeccable-wenig-geprueft-2026-12-29/bericht.md`).

## Was ist neu
- Ich › Erinnerungen › Aufs Handy (`Push.svelte`): jede der täglichen Erinnerungen zeigt ihren **ersten Satz**, der Rest steht hinter «Mehr» (`data-push-more`). Der Weckruf für den Server (cron-job.org) sitzt in einer zugeklappten Zeile **«Einmal einrichten»** («Ohne ihn kommen die Erinnerungen nicht pünktlich»).
- Ich › Verbindungen (`Connections.svelte`): Spielerplus, TrainingPeaks, Kalender-Datei, Fitbit-Datei und Apple Health stehen in **einer** zugeklappten Zeile «Weitere Quellen und Dateien»; sie geht von selbst auf bei `#/me/connections?mehr` (der Link «Plan in TrainingPeaks?» im Wochenplan nutzt das).

## Was fällt weg oder rutscht tiefer
- Die Einrichtung des Weckrufs und der selten genutzten Quellen rutscht eine Zeile tiefer (zugeklappt).

## Selbst entschieden
- Der Vorschlag «zweite Seite umbenennen» entfällt: `#/me/reminders` und `#/me/push` sind zwei Reiter **einer** Seite «Erinnerungen» (Noah «2a» 19.12.2026), der gleiche Titel ist Absicht. Der Fehler lag in meinem Bericht, nicht in der App.
- Die Zürisee-Kachel bleibt auf Verbindungen: die Zeile «Seetemperatur» in der Liste zeigt auf sie (`#lake`).
- Die Strava-Einstellungen (hakt ab, Indoor, Kalender «Packgenerator», Notizen in Google Aufgaben) bleiben sichtbar; sie gehören zu den Verbindungen oben.
- Die Tests, die Spielerplus, TrainingPeaks, Apple Health und den Weckruf öffnen, gehen jetzt über `?mehr` oder öffnen die Zeile zuerst; keine Prüfung wurde gelockert.

## Entscheide (eigene Datei `docs/decisions/erinnerungen-verbindungen-ruhiger.md`)
- 29.12.2026: Selten gebrauchte Einrichtung steht zugeklappt hinter einer Zeile, die sagt, was darin ist (Noah «1-5a», Funde 1 und 2).

## Stand im Plan (roadmap.md / vorhaben.md)
- Nichts betroffen.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Ich › Erinnerungen › Aufs Handy: jede tägliche Erinnerung hat einen Satz; «Mehr» zeigt den Rest; unten steht «Einmal einrichten», und ein Tipp öffnet den Weckruf.
2. Ich › Verbindungen: unter der Liste steht «Weitere Quellen und Dateien»; ein Tipp öffnet Spielerplus, TrainingPeaks, Kalender-Datei, Fitbit-Datei und Apple Health.
