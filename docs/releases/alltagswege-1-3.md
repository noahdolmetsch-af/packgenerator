# Alltagswege 1 bis 3

PR #<Nummer> · 26.11.2026 · Auftrag: Noah «1-8» (Thread «Tests auf den neuen App-Stand bringen», Schritt 2)

Nichts Sichtbares geändert, nur drei neue Browser-Tests, die Landkarte kennt jetzt Etage 1, und `docs/tests.md` nennt die zwölf Alltagswege.

## Was ist neu
- `tests/e2e/alltagsweg-morgen.spec.js`: Heute öffnen, eine Einheit abhaken (Meldung mit «Rückgängig»), über Plan zu Mein Tag, den Tag sehen, zurück auf Heute: der Haken steht noch.
- `tests/e2e/alltagsweg-tag-planen.spec.js`: Mein Tag ansehen, einen eigenen Eintrag anlegen, «Tag planen» übernehmen, mit «Rückgängig» zurücknehmen, auf den Tag von morgen und auf einen leeren Tag wechseln (er sagt, warum er leer ist), zurück auf heute, Neuladen.
- `tests/e2e/alltagsweg-wi-gahts.spec.js`: Heute sagt, was wartet, «Los» öffnet das Fenster, eine Frage pro Bildschirm, Hauptknopf und Fenster liegen auch bei 1440×800 ganz im Bild, beantworten, speichern, nach dem Neuladen wird nicht noch einmal gefragt, die Antwort steht im Verlauf.
- `tests/e2e/alltagsweg-suchen.spec.js`: von Heute aus «Erholung» suchen, die Seite öffnen (Titel, nichts schiebt zur Seite), ein unbekanntes Wort lässt einen Weg offen, zurück auf Heute.
- `tests/e2e/alltagsweg-challenge.spec.js`: Challenge «Draussen» +30 Minuten mit «Rückgängig» auf Heute, die Meditation über die Suche, die Meditations-Challenge starten und ihre Karte sehen, zurück auf Heute.
- `tests/e2e/alltagsweg-auswerten.spec.js`: von Heute über die Navigation zu Auswerten (die Antwort des Tages steht vorn), Reiter Woche (Stunden, Diagramm), Reiter Verlauf (drei Kurven, Jahre), zurück auf Heute.
- `tests/e2e/alltagsweg-selbst-aendern.spec.js`: in Mein Tag einen Eintrag anlegen, ändern, löschen und mit «Rückgängig» zurückholen (übersteht das Neuladen), bei Gelernt eine Erkenntnis löschen (die App fragt zuerst) und zurücknehmen.
- `scripts/test-landkarte.mjs` zählt `alltagsweg-*`, `ablauf-*` und `flow` als Etage 1 (Alltagswege); die Tabelle hat eine Spalte dafür.
- `docs/tests.md`: die zwölf Alltagswege mit Stand (neu, Durchspiel, offen).

## Was fällt weg oder rutscht tiefer
- nichts. Es wird kein Test gelöscht, gelockert oder übersprungen. `flow.spec.js` zählt in der Landkarte neu als Alltagsweg statt als Wächter.

## Selbst entschieden
- Die Durchspiele von 22.10.2026 (`ablauf-packen`, `ablauf-nachdertour`, `ablauf-alltag`, `ablauf-aktiv`) und `flow` werden zu Etage 1 gezählt, statt dieselben Wege noch einmal zu schreiben (Weg 4 bis 6, 10 und 12 stehen als «Durchspiel»). Weg 7 bis 9 und 11 sind offen und kommen als Nächstes.
- Die neuen Tests prüfen Aussagen (der Eintrag steht in der Zeitleiste, ein leerer Tag sagt, warum er leer ist, der Haken überlebt den Seitenwechsel), nicht Wortlaut und Lage. Texte kommen aus den deutschen Texten der App (`DE[...]`), Titel sind ASCII.
- Die Tests stehen noch nicht in der Kern-Liste (`CORE_SPECS`, `scripts/ci-scope.mjs`): das ist Schritt 5 (Thread «Tests schneller machen»), weil `scripts/` als «schwer» gilt. Bis dahin laufen sie, wenn ein PR eine der Seiten berührt, und nachts.
- «Wi gaht's» läuft hier nur um 09:00; die vier Tageszeiten spielt der Gesamttest nach (Schritt 3, Gesamttest-Thread). Der Test benutzt `saveRound` aus `tests/e2e/runde-fixture.js`; dessen feste Wartezeit (250 ms) fällt in Schritt 4.

## Entscheide (eigene Datei `docs/decisions/tests-neu-aufsetzen.md`)
- 26.11.2026: ganzer Plan Schritt 1 bis 8 freigegeben (Noah «1-8»).

## Stand im Plan (roadmap.md / vorhaben.md)
- Tests auf den neuen App-Stand bringen: Schritt 1 erledigt (PR 1800), Schritt 2 zur Hälfte (Wege 1 bis 3 neu).

## Prüfschritte
1. `npx playwright test tests/e2e/alltagsweg-morgen.spec.js tests/e2e/alltagsweg-tag-planen.spec.js tests/e2e/alltagsweg-wi-gahts.spec.js tests/e2e/alltagsweg-suchen.spec.js tests/e2e/alltagsweg-challenge.spec.js tests/e2e/alltagsweg-auswerten.spec.js tests/e2e/alltagsweg-selbst-aendern.spec.js` ist auf Handy und Computer grün (lokal je 3 bis 8 Läufe grün).
2. `node scripts/test-landkarte.mjs` zeigt in der Zeile «Ganze App» die Alltagswege.
