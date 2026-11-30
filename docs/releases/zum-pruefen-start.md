# Zum Prüfen: nur, was dich braucht

PR (Nummer folgt) · 30.11.2026 · Auftrag: Noah «warum sind diese fahren auf "zum prüfen"?», Antwort «1a 2b» (Thread «Abhaken auf einen Blick verbessern»)

## Was ist neu
- **Fahrten vor dem Startwert sind «schon drin»**, auch lange. Vorher hielt die Prüfung «ungewöhnlich lang» viele davon in «Zum Prüfen» fest, obwohl ihre km längst im Startwert stecken.
- **«Ungewöhnlich lang» erst ab 10 eigenen Fahrten:** ein Velo, dessen km-Buch erst vor ein paar Wochen begann, kennt nur wenige kurze Fahrten; fast jede ältere Fahrt wirkte lang.
- **Kopien warten nur einmal:** eine Fahrt, die mehrfach im km-Buch steht (mehrere vollständige Strava-Abrufe), wartet nur einmal; die anderen Kopien bleiben als «Kopie» draussen, nichts wird gelöscht. Die Zeile «Automatisch zugeordnet» nennt die Zahl, «Rückgängig» holt sie zurück.
- Mit deinem Backup vom 29.11.: von 1368 offenen Zeilen bleibt 1 Fahrt.

## Was fällt weg oder rutscht tiefer
- Fahrten vor dem Startwert und Kopien stehen nicht mehr unter «Zum Prüfen». Ihre km zählen weiter wie bisher (Startwert).

## Selbst entschieden
- Keine neue Funktion mit eigener Seite: Fertig-Regel nur über `docs/app-stand.md` (Zeile «Strava verbinden») und die Neuigkeiten.
- Schwerer PR (km-Buch, Daten): Label `voll` vor dem Merge. Getestet mit einer Kopie von Noahs Backup (privat, nicht im Repo).

## Entscheide (eigene Datei `docs/decisions/zum-pruefen-start.md`)
- 30.11.2026: 1a, 2b.

## Stand im Plan (roadmap.md / vorhaben.md)
- Unverändert.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Velo › Pflege › Strava › Zum Prüfen öffnen: eine Zeile sagt, wie viele Fahrten weggeräumt wurden, mit Rückgängig.
2. Die Liste zeigt nur noch Fahrten, die wirklich deine Entscheidung brauchen.
