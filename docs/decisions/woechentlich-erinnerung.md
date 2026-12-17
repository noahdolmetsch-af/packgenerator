# Wöchentlich: Sonntags-Erinnerung «Nächste Woche planen»

Teil 2c der Trainingswoche (Noah «1-5a» 13.12.2026; «ja» 16.12.2026, der Funktionsstopp entfällt). Ein Eintrag `weekly` in `DAILY` (`src/lib/push/taeglich.js`) mit `weekday: 0` und `skip` (nächste Woche schon geplant, aus `week.planned`, im Push-Client als `weekPlanned` gelesen); Schalter `weekplan` in `KINDS`/`PUSH_GROUPS`. Die Heute-Seite bekommt keine neue Karte: die Wochenkarte (`home/WochenKarte.svelte`) sagt den Planstand.
