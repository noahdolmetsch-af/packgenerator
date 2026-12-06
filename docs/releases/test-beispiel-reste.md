# Test- und Beispiel-Reste, einzeln löschen

PR (Nummer folgt) · 06.12.2026 · Auftrag: Noah «Ja» (Thread «Gesamtklicktest», Test-Reste aufräumen)

## Was ist neu
- Unter Ich › Mehr gibt es die Zeile «Test- und Beispiel-Reste» mit einer Liste: Touren (auch archivierte), hochgeladene Fahrten und Vorlagen, in deren Namen «test» steckt, dazu die zwei Beispiel-Touren des ersten Starts («(Beispiel)»).
- Jede Zeile hat «⋯ › Löschen» mit der Frage (was geht mit, was bleibt) und «Rückgängig» 8 Sekunden; «Zuletzt gelöscht» behält es 30 Tage.
- Ein Hinweis im Fenster sagt «Mach zuerst ein Backup» und führt zu Daten und Backup.
- Gefunden wird nur am Namen. Strava-Aktivitäten werden nicht angeschaut («FTP Ramp Test» ist eine echte Fahrt).

## Was fällt weg oder rutscht tiefer
- nichts. «Testdaten aufräumen» archiviert wie bisher, «Beispiele entfernen» nimmt wie bisher alle Beispiele auf einmal weg.

## Selbst entschieden
- Eine eigene Liste statt den Aufräumen-Dialog umzubauen: Der alte archiviert nur (nie löschen), die neue löscht nur einzeln, so bleibt jedes Wort eine Sache.
- Das Material (Dinge wie «Test Schloss», schon archiviert) und Strava-Aktivitäten sind nicht dabei; Noah hat nur Touren, Fahrt und Vorlage genannt.
- Selbsterklärend? Ja: ein Satz oben sagt, wie gefunden wird, jede Zeile zeigt Name, Datum und Grund; nichts Neues über dem Inhalt der Seite, die Zeile liegt zugeklappt unter «Mehr».

## Entscheide (eigene Datei `docs/decisions/test-beispiel-reste.md`)
- 06.12.2026: Noah «Ja» zum Aufräumen der Test-Reste mit Bestätigung je Zeile.

## Stand im Plan (roadmap.md / vorhaben.md)
- keine Änderung.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Ich › Mehr › «Test- und Beispiel-Reste» öffnen: Touren, Fahrt und Vorlage mit «test» im Namen und die zwei Beispiel-Touren stehen da, echte Touren nicht.
2. «⋯ › Löschen» an einer Zeile: Fenster mit «Geht mit» und «Bleibt»; löschen, dann «Rückgängig».
3. Ich › Daten und Backup › Zuletzt gelöscht: die gelöschte Zeile wartet dort.
