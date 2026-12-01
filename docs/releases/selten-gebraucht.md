# Selten gebraucht

PR (Nummer folgt beim Öffnen) · 01.12.2026 · Auftrag: Noah «1-9» und Steckbrief «Vereinfachen 9», «Mit lokalem Zähler» (Thread «Zu Kompliziertes in der App vereinfachen», Punkt 9)

## Was ist neu
- **Ich › Mehr › «Selten gebraucht»** (`#/me/selten`): die App merkt sich pro Seite den letzten Tag, an dem du sie geöffnet hast (nur den Tag, nur auf diesem Gerät). Nach 30 Tagen Zählen zeigt die Liste, was du 90 Tage lang nicht geöffnet hast.
- Zu jeder Zeile gehört «Nicht für mich» (das bestehende Zeichen aus «Ruhig und persönlich»): Die App schlägt es nicht mehr vor. Seite, Adresse und Suche bleiben.
- Der Zähler lässt sich ausschalten und leeren (mit Rückgängig).

## Was fällt weg oder rutscht tiefer
- Nichts. Es ist eine neue Seite unter «Mehr»; kein Eintrag verschwindet.

## Selbst entschieden
- «Ausblenden» heisst hier das bestehende «Nicht für mich»: es stoppt Vorschläge, Menüs bleiben (nichts fällt ersatzlos weg).
- Der Zähler liegt in der App-internen Tabelle `meta`: nicht im Backup, nicht im Geräteabgleich, nie im Repo.
- Funktionen ohne eigene Seitenadresse (Aktionen, Platzhalter) werden nicht gezählt.
- Die Liste hat eine Zeile pro Seite (nicht pro Funktion; sonst wären es fast 480 Zeilen): Öffnen einer Seite zählt für alle ihre Funktionen, «Nicht für mich» gilt für alle Funktionen der Seite. Sortiert nach Name, 20 auf einmal.

## Entscheide (eigene Datei `docs/decisions/selten-gebraucht.md`)
- 01.12.2026: lokaler Zähler statt Schätzung aus Daten (Noah, Karte «Mit lokalem Zähler»).

## Stand im Plan (roadmap.md / vorhaben.md)
- Vereinfachen: Punkt 9 von 10 gebaut.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Ich › Mehr › Selten gebraucht: «Gezählt wird seit heute; erste Ergebnisse nach 30 Tagen».
2. «Meine Nutzung zählen» ausschalten: «Das Zählen ist aus».
3. Wieder einschalten, «Zähler leeren»: «Rückgängig» stellt ihn wieder her.
