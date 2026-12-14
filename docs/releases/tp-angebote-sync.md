# TrainingPeaks-Angebote auf jedem Gerät

PR #<Nummer> · 14.12.2026 · Auftrag: Noah «ja» 14.12. 04:54 (Thread «Trainingswoche jede Woche leicht anpassen»)

## Was ist neu
- Die Angebote («Aus TrainingPeaks» in «Woche planen») lagen bisher nur im Geräte-Eintrag `trainingpeaks`, der auch den Kalenderlink trägt und deshalb nie synchronisiert wird. Auf dem Samsung fehlte der Block darum.
- Neu: `trainingpeaks.auswahl` (synchronisiert) hält nur `offers`, `declined`, `taken`, `at`. Der Link bleibt allein auf dem Gerät, wo er gespeichert wurde.
- Übernehmen, Ersetzen und Weglassen schreiben in beide (Geräte-Eintrag, falls es ihn gibt, und `trainingpeaks.auswahl`); Rückgängig stellt beides zurück. «Immer alles übernehmen» und «TrainingPeaks entfernen» räumen auch `trainingpeaks.auswahl`.

## Was fällt weg oder rutscht tiefer
- nichts

## Selbst entschieden
- Der Link wird nie in den neuen Schlüssel kopiert (Datenschutz-Regel).
- Wo es keinen Geräte-Eintrag gibt (Handy), legt Übernehmen keinen an; es gibt dort weiter keinen Link.
- Daten: neuer Schlüssel in `settings`, geht ins Backup; ein altes Backup ohne den Schlüssel liest wie bisher aus dem Geräte-Eintrag. Geprüft mit der Kopie von Noahs Backup (nur Zahlen): kein `trainingpeaks`-Eintrag darin (Geräte-Einstellung, wird nicht gesichert), also nichts zu migrieren. Kein `api/`.

## Entscheide (eigene Datei `docs/decisions/tp-angebote-sync.md`)
- 14.12.2026: Angebote auf allen Geräten (Noah «ja»).

## Stand im Plan (roadmap.md / vorhaben.md)
- keine Änderung

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Auf dem Mac TrainingPeaks einmal holen (Woche planen öffnen).
2. Auf dem Samsung Woche planen öffnen: der Block «Aus TrainingPeaks» steht da.
3. Dort eine Einheit übernehmen; auf dem Mac steht sie im Plan und wird nicht mehr angeboten.
