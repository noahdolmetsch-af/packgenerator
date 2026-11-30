# Testkopie

PR (Nummer folgt) · 29.11.2026 · Auftrag: Noah «a» (Thread «Testkopie der App zum Ausprobieren»)

## Was ist neu
- Die App hat eine ganze **Testkopie** zum freien Spielen: dieselbe App unter `…/packgenerator/?test`.
- Eigene, getrennte Datenbank (`pack-generator-test`) und eigene Schlüssel im Browser-Speicher (Vorsilbe `test:`). Die echten Daten werden nie gelesen oder geschrieben.
- Erfundene Daten beim ersten Start: 3 Velos, 33 Material-Teile, 7 Touren (geplant und gefahren, zwei mit Rückblick), 18 Fahrten mit Puls und Watt, 3 Notizen, die Wochen-Ticks der Beispiele.
- Der Server (`api/`) ist ausgeschaltet: jede Anfrage dorthin schlägt fehl wie ohne Netz, auch ein Login (Strava, Google, Fitbit) oder ein Link dorthin kommt nicht durch. Push, Ordner-Backup und das Backup nach einem Update sind aus.
- Oben steht ein Balken «Testkopie» mit «Zurücksetzen» (löscht alles und legt die erfundenen Daten neu an) und «Zur echten App».
- Gefunden wird sie unter Ich › Mehr › Ausprobieren: die Zeile «Eine ganze Kopie zum Spielen» mit «Testkopie öffnen» (eigener Tab).
- Eine Backup-Datei aus der Testkopie trägt `-testkopie` im Namen und wird von der echten App abgelehnt.

## Was fällt weg oder rutscht tiefer
- nichts. Ohne `?test` verhält sich die App wie bisher.

## Selbst entschieden
- Der Tab merkt sich «Testkopie» (sessionStorage), weil App-Seiten die Adresse ohne `?test` neu schreiben; sonst würde ein Neuladen in die echte App führen. «Zur echten App» löscht die Merkung.
- Die Testkopie ist **kein** Eintrag in `features.js` (es ist kein Alltagsfeature, sondern ein Werkzeug); die Fertig-Regel-Teile Seite, «Gut zu wissen» und Moment entfallen darum. Der Absprung ist die Zeile unter «Ausprobieren».
- Die Spielwiese «Ausprobieren» bleibt unverändert (anderer Zweck: geführter Test mit den eigenen Daten daneben).
- Daten der Testkopie veralten mit der Zeit (Daten sind vom Tag des ersten Starts gerechnet): «Zurücksetzen» macht sie wieder frisch.
- Die Bar ist fest dunkel (`--ink`) statt in der Farbe des Ortes, damit man sie nie übersieht.

## Entscheide (eigene Datei `docs/decisions/testkopie.md`)
- 29.11.2026: Testkopie als eigene Datenbank auf derselben Adresse (`?test`), nicht als zweite Adresse und nicht als Staging-Zweig.

## Stand im Plan (roadmap.md / vorhaben.md)
- keine Änderung (Werkzeug, kein Vorhaben)

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Ich › Mehr › Ausprobieren › «Testkopie öffnen»: ein neuer Tab mit Balken «Testkopie» und erfundenen Touren.
2. In der Testkopie eine Tour löschen, im Balken «Zurücksetzen» bestätigen: die Tour ist zurück.
3. Im Tab der echten App ist nichts verändert (Touren, Velos wie vorher).
