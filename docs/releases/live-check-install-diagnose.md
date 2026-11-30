# Live-Check: zeigt, warum die Offline-Installation nicht fertig wird

PR #1914 · 30.11.2026 · Auftrag: Live-Check (`tests/e2e/live/live.spec.js`, Handy) war am 30.11. um 09:28 und 10:06 (UTC) rot, um 08:34 und 10:32 grün, bei gleicher App

## Was ist neu
- Nichts Sichtbares geändert, nur der Test `tests/e2e/live/live.spec.js`. Er wartet wie bisher bis 180 Sekunden darauf, dass der Offline-Dienst (Service Worker) der echten Seite bereit ist.
- Neu: Wird er nicht bereit, steht in der Fehlermeldung der Zustand der Anmeldung (installing, waiting, active) und welche Dateien der Seite während der Installation nicht mit «OK» antworteten (Statuscode oder Netzfehler, ohne abgebrochene Anfragen).
- Die Prüfung selbst ist nicht lockerer: gleiche Wartezeit, gleiche Bedingungen.

## Warum
- Die Läufe sind mit gleichem Stand mal grün, mal rot. Das Protokoll zeigt nur «läuft ins Zeitlimit», nicht warum. Lokal kam das Problem 1 von 5 Mal, ein einzelnes Installationsskript 5 von 5 grün (25 bis 30 Sekunden).
- Vermutung (nicht bewiesen): Der Offline-Dienst lädt rund 1685 Dateien (etwa 33,6 MB) vor. Fällt eine einzige aus, schlägt die ganze Installation fehl und «ready» kommt nie. Bei einer Probe über alle Dateien kam einmal ein kurzer Fehler 503 auf einer Schriftdatei.
- Mit der neuen Meldung sieht man beim nächsten roten Lauf sofort, ob das stimmt. Erst dann lohnt ein Fix an der Seite oder ein neuer Versuch im Test.

## Was fällt weg oder rutscht tiefer
- nichts.

## Selbst entschieden
- Nur Diagnose, kein Raten am Fix: keine längere Wartezeit, kein Überspringen.
- Eintrag in der Wackelliste mit Stand «beobachten».

## Entscheide
- keine.

## Stand im Plan (roadmap.md / vorhaben.md)
- keine Änderung.
