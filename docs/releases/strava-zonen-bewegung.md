# Pulszonen zählen nur die Fahrzeit

PR folgt · 30.12.2026 · Auftrag: Noah «alle befunde lösen» 29.12.2026 (Fund 7; Thread «Fahrten-Seite mit impeccable testen»)

## Was ist neu
- Bei einer Fahrt, die dein Gerät durch eine Pause weiter aufgezeichnet hat (zum Beispiel Skitour), sind die Zeiten in den Pulszonen zusammen nicht mehr länger als die Fahrzeit («Dauer»). Vorher: Dauer 3 h 03, Zonen zusammen 4 h 48; jetzt gleich lang.
- Die App holt die betroffenen älteren Fahrten (an deinem Backup rund 4 % der Fahrten mit Puls) einmal nochmals bei Strava und rechnet sie neu; alle anderen bleiben unberührt.

## Was fällt weg oder rutscht tiefer
- nichts

## Selbst entschieden
- Nur die betroffenen Fahrten nochmals holen, nicht alle (Strava-Limit); Begründung in `docs/decisions/strava-zonen-bewegung.md`.
- Selbstprüfung: die Seite wird nicht lauter, nur die Zahlen stimmen; keine neue Fläche.
- Daten-PR (`api/`): getestet mit Einheitentest und an einer Kopie des Backups (nur lesend, nichts davon im Repo).

## Entscheide
- 30.12.2026: Zonen nur aus Bewegungs-Sekunden, gezieltes Nachholen (`docs/decisions/strava-zonen-bewegung.md`).

## Stand im Plan (roadmap.md / vorhaben.md)
- nichts betroffen

## Prüfschritte (nach dem Merge und dem Deploy von Vercel «packgen»)
1. Auswerten › Strava-Fahrten: eine ältere Skitour öffnen (Tipp auf die Zeile), danach zurück: die Summe der Zonen ist nicht länger als die «Dauer».
