# Touren, Fahrten und Aktivitäten dort löschen, wo man sie sieht

PR (Nummer folgt) · 01.12.2026 · Auftrag: Noah «der nutzer soll aktivitäten (hier touren) auch löschen können. hier und an allen sinnvollen stellen» (Thread «Touren und Fahrten löschen können»)

## Was ist neu
- Jede Zeile einer Tour, Fahrt oder Aktivität hat «⋯ › Löschen»: Rückblick › Fahrten, «Touren im Vergleich», «Meine Touren», Touren › Fahrten (mit «Löschen» in «Auswählen»), Vergangene Touren, Logbuch.
- Ein gemeinsames Fenster sagt «Geht mit» und «Bleibt»; Rückgängig 8 Sekunden und «Zuletzt gelöscht» 30 Tage.
- Eine Tour, die aus einer Fahrt entstand und sonst nichts hat, geht mit ihrer Fahrt (und umgekehrt); bei einer Tour mit Fahrten fragt das Fenster, vorgewählt «Fahrten behalten».
- Eine Tour löschen nimmt jetzt ihren Rückblick und, bei einem Rennen, den Rennen-Eintrag mit; ein Traum wird wieder frei. «Zurück» in «Zuletzt gelöscht» bringt auch das wieder.

## Was fällt weg oder rutscht tiefer
- nichts. Der Link «Fahrt löschen» unten auf der Fahrt-Seite und das Menü der Tour-Seite bleiben. Die Zeilen sind am Ende einen Knopf schmaler.

## Selbst entschieden
- Fotos der Tour bleiben unberührt (nur auf dem Handy, nie in der Sicherung).
- Zusammengelegte Touren und Touren mit Packliste in der Aktivitätsliste bekommen dort kein «Löschen» (zusammengelegte: «Auseinandernehmen» auf der Tour-Seite; Touren mit Packliste: «Meine Touren»).
- Beim Zurückholen aus «Zuletzt gelöscht» liegt eine Aktivität wieder einzeln, auch wenn sie vorher in einer zusammengelegten Tour war; die Fahrten einer Tour, die «behalten» wurden, bleiben einzeln.

## Entscheide (eigene Datei `docs/decisions/touren-loeschen.md`)
- 01.12.2026: Steckbrief «Touren und Fahrten löschen» mit allen Empfehlungen freigegeben.

## Stand im Plan (roadmap.md / vorhaben.md)
- keine Änderung.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Touren › Rückblick › Fahrten: «⋯» einer Zeile › «Löschen»: Fenster mit «Geht mit» und «Bleibt»; «Löschen», dann «Rückgängig».
2. «Touren im Vergleich»: eine Zeile löschen: sie ist auch aus «Gespeicherte Fahrten» weg, wenn die Tour aus der Fahrt entstand.
3. Ich › Daten und Backup › Zuletzt gelöscht › «Zurück»: Tour, Fahrt und Anteil an «Dein Tempo» sind wieder da.
