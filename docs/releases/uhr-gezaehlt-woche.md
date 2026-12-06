# «Von der Uhr gezählt» auf Auswerten › Woche

Auftrag: Noah 06.12.2026 (Ausbau der stärksten Funktionen, Idee 4.1 angenommen; Thread «Fitbit-Einheiten mit Puls»). Abgesprochen mit dem Auswerten-Thread (Ort zuerst unter «Haken-Verlauf», eine Einfügestelle; verschoben unter «Diese Woche», weil «Mehr dazu» am Handy zu ist).

## Was ist neu
- Auswerten › Woche zeigt unter «Diese Woche» (über «Mehr dazu») eine ruhige graue Zeile: «3 Trainings von der Uhr gezählt: 2× Gym, 1× Tennis spielen». Gemeint sind die Haken, die die Uhr in der gezeigten Woche von selbst gesetzt hat (`auto`, über Fitbit).
- «Zurücknehmen» nimmt diese Haken weg, mit Rückgängig für 8 Sekunden. Die Trainings der Uhr bleiben als erledigt vermerkt, die Karte «Zählen?» fragt also nicht erneut danach.
- Bei null gezählten Trainings erscheint die Zeile nicht.
- Regel in `autoCounted` (`src/lib/flow/fitbitauto.js`), Anzeige in `src/lib/flow/UhrGezaehlt.svelte`.

## Was fällt weg oder rutscht tiefer
- Nichts.

## Selbst entschieden
- Selbsterklärend / nicht überladen / nicht schlechter: eine ruhige Zeile unter einer bestehenden Karte, nicht über dem Inhalt (Inhalt zuerst); sie fehlt, wenn nichts zu sagen ist; kein Urteil, nur Beobachtung.
- Die Zeile steht neben der Warnung zu zu langen Uhr-Aufzeichnungen unter «Diese Woche», also sichtbar, ohne «Mehr dazu» zu öffnen.
- Es zählt nur, was die Uhr selbst gezählt hat; von Hand gesetzte Haken und Strava-Haken sind nie dabei. Keine neue Wochenzahl: die Zeile nennt Haken der Uhr, nicht Einheiten oder Stunden der Woche.
- Keine neuen gespeicherten Daten.

## Entscheide
- Keine eigene Entscheid-Datei: kleine Entscheidung des Threads (Noah «1-5a» 05.12.2026).

## Stand im Plan (roadmap.md / vorhaben.md)
- Unverändert.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Auswerten › Woche öffnen, in einer Woche, in der die Uhr Trainings gezählt hat.
2. Unter «Diese Woche» steht die graue Zeile mit den Sportarten.
3. «Zurücknehmen» tippen: die Haken sind weg; «Rückgängig» bringt sie zurück.
