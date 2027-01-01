# Mein Jahr

PR (Nummer folgt beim Öffnen) · 01.01.2027 · Auftrag: Noah «1-5a» (Thread «Mein Jahr 2026 bauen», Idee a aus «Neue Ideen für die App gemeinsam entwickeln»)

## Was ist neu
- Neue Seite «Mein Jahr» (`#/flow/jahr`, Auswerten › Erreicht, vor «Jahr»): Kilometer, Höhenmeter, Fahrzeit (Strava) und Fahrten des Velo-Jahres, darunter das Vorjahr mit einem ruhigen Satz. Im Januar und Februar öffnet sie auf dem Vorjahr, sonst auf dem laufenden Jahr; Chips wechseln das Jahr.
- Die Monate als Balken mit dem stärksten Monat, die längste Fahrt und die mit den meisten Höhenmetern (mit Link zur Fahrt).
- Eine Karte für das Sportjahr (es öffnet auf diesem Jahr) und der Baustein «Gipfelbuch 2026» des Gipfelbuch-Threads (`GipfelJahr.svelte`, PR 2871, Gipfelbuch im Jahresrückblick); die Seite rechnet das Gipfelbuch nicht selbst.
- Im gerade vergangenen Jahr am Ende «Ziele für 2027»: bis zu drei Vorschläge (Velo-km, Höhenmeter, Sommer-Lücke) mit «Übernehmen». Ein Tipp schreibt ein Jahresziel in Aktiv › Ziele und bietet «Rückgängig» an.
- Aktiv › Ziele: das vierte Jahresziel «Mindestens km pro Sommermonat» (April bis Oktober), beginnt ohne Zahl, sagt «n von m Sommermonaten bisher erreicht».

## Was fällt weg oder rutscht tiefer
- nichts

## Selbst entschieden
- Siehe `docs/decisions/mein-jahr.md`: das Sommer-Ziel als viertes Jahresziel, Vorschläge nur im gerade vergangenen Jahr, Zahlen wie die Jahresziele (mit Rolle), keine Tage und anderen Sportarten (gehören dem Sportjahr), kein Ruhepuls.
- Selbsterklärend: die Seite beginnt mit den Zahlen, Hilfe nur als geschlossene Zeile («Was du hier tun kannst»); nichts oben drauf, nichts überladen; ohne Fahrten sagt sie, warum sie leer ist, und führt zu Strava.
- Das Gipfelbuch kommt vom Baustein `GipfelJahr.svelte`; dieser Pull Request baut auf PR 2871 auf (Abstimmung mit dem Gipfelbuch-Thread 01.01.2027). Zahlen-Wächter: neue Datei `zahlen-waechter-jahr.spec.js` (Velo-km in Mein Jahr gegen Aktiv › Ziele, Gipfelbuch-Block gegen die Zahlenzeile des Gipfelbuchs).
- Die Januar-Chips auf Heute («Dein Sportjahr», «Ziele für 2027») gehören dem Flow-Startseite-Thread; sie zeigen auf `#/flow/jahr`, sobald beide Seiten online sind.

## Entscheide (eigene Datei `docs/decisions/<name>.md`)
- 01.01.2027: Mein Jahr als eigene Seite mit drei Ziel-Vorschlägen (Noah «1-5a»), siehe `docs/decisions/mein-jahr.md`.

## Stand im Plan (roadmap.md / vorhaben.md)
- Idee a der Ideenrunde vom 01.01.2027 (Reihenfolge a, c, b): Schritt a gebaut; c «Das Fenster der Woche» und b «Strom-Bilanz» folgen in eigenen Threads.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Auswerten › Erreicht › Mein Jahr: Zahlen oben, Monate als Balken, das Beste des Jahres.
2. Ein Jahres-Chip wechselt das Jahr; die Vorschläge stehen nur im Vorjahr.
3. «Übernehmen» bei einem Vorschlag: Aktiv › Ziele zeigt die neue Zahl; «Rückgängig» stellt die alte wieder her.
4. «Sportjahr öffnen»: das Sportjahr steht auf dem Jahr der Seite.
