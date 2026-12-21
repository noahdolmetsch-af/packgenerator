# Material in Ordnung bringen

PR #2580 · 20.12.2026 · Auftrag: Noah «1-5a» (Thread «Materialverwaltung einfacher machen»), Schritt 4 von 4

## Was ist neu
- «Material in Ordnung bringen» im «…» von Material: eine Hilfe, ein Ding nach dem anderen, nur was fehlt oder unklar ist (Gewicht, Kategorie, lange nicht dabei, noch nie geprüft).
- Jede Antwort mit Rückgängig, «Später» schiebt ein Ding ans Ende, «Fertig» führt zurück zur Liste.
- Die Zeile unter der Suche («… nicht gewogen: jetzt wiegen») startet dieselbe Hilfe.

## Was fällt weg oder rutscht tiefer
- Die Einträge «Gewichte erfassen», «Inventur» und «Lange nicht gebraucht» im «…» → «Material in Ordnung bringen». Die Adressen `?tab=weigh`, `?tab=check` und `?unused=1` bleiben (Heute, Packen, Suche).

## Selbst entschieden
- Seite erklärt sich selbst, nichts überladen, nichts schlechter: ein Eintrag statt drei, die Hilfe sagt in einem Satz, was sie tut, und zeigt oben, wie viel von jeder Frage offen ist.
- Die Zahl am Eintrag zählt nur Gewichte und Kategorien (Probe mit Backup-Kopie: 91 statt 267 oder mehr).
- «Bleibt zu Hause» nur bei «lange nicht dabei» (wie die Rückblick-Frage), bei «noch nie geprüft» nur «Noch da» und «Weg».
- «Ersetzt durch …» der alten Inventur ist nicht in der Hilfe: das macht «Ersetzen durch …» im ⋯ eines Teils; die Inventur bleibt unter `?tab=check`.
- Keine eigene Zeile in `features.js`: die drei alten Werkzeuge hatten keine; der Weg hin ist das «…» und die Zeile unter der Suche.

## Entscheide (eigene Datei `docs/decisions/material-in-ordnung.md`)
- 20.12.2026: Noah «1-5a», Antwort 5a.

## Stand im Plan (roadmap.md / vorhaben.md)
- Material einfacher: Schritt 4 von 4, damit fertig.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Material › «…» › «Material in Ordnung bringen»: das erste Ding ohne Gewicht steht da.
2. Gramm tippen, «Speichern und weiter», dann «Rückgängig»: dasselbe Ding steht wieder vorne.
3. «Später» bis «Hast du es noch?», «Noch da», «Rückgängig».
