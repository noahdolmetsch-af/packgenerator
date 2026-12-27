# Alle Aktivitäten: deutsche Namen für Uhr-Trainings (Reparatur)

Reparatur · 24.12.2026 · Auftrag: Gesamttest der Live-App 24.12.2026 (Fund C, Anzeige)

## Was ist neu
- In den Filtern von **Alle Aktivitäten** stehen «Schwimmen» und «Rudergerät» statt «SWIMMING» und «ROWING_MACHINE». Ein Training, das nur die Uhr kennt und zu keiner eigenen Aktivität gehört, trägt jetzt den Namen, den die Uhr geschrieben hat. Der Schlüssel des Filters bleibt der Typ, Zählung und Summen ändern sich nicht.

## Was fällt weg oder rutscht tiefer
- nichts

## Selbst entschieden
- Nur die Beschriftung geändert, nicht die Zuordnung: Strava-Zeilen und Zeilen ohne Namen zeigen weiter ihren Typ.
- `docs/app-stand.md` bleibt unverändert: die Seite kann dasselbe, nur der Chip heisst anders.

## Entscheide (eigene Datei `docs/decisions/<name>.md`)
- keine neue

## Stand im Plan (roadmap.md / vorhaben.md)
- keine Änderung

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Alle Aktivitäten öffnen: kein Filter unter der Suche ist in Grossbuchstaben mit Unterstrich geschrieben.
2. Auf «Schwimmen» tippen: die Tabelle zeigt nur diese Trainings.
