# Tourenvorschläge: ruhigerer Anfang, Kanton zuerst

Auftrag: Impeccable-Test «Touren» (Thread «Touren mit impeccable prüfen», 24.12.2026), Punkt 4, Noah «1-5a» (24.12.2026 14:27).

## Was ist neu
- Der Absatz «Die App schlägt Touren vor …» über den Filtern ist weg; Titel, Untertitel und die Filter sagen dasselbe, die Funktionen der Seite stehen im «?»-Fenster.
- Der Hinweis «Nur schwere Touren» mit dem Knopf «Alle Fitnessstufen zeigen» braucht noch zwei kurze Zeilen statt drei (der Grund steht als Tipp-Text am Hinweis).
- Der Kanton ist der erste Filter; «Gespeicherte Suchen» steht gleich darunter in einer Zeile (ohne Name der Zeile, solange keine Suche gemerkt ist, nur der Knopf «Diese Suche merken»; der Satz «Stell die Filter ein …» ist der Tipp-Text des Knopfs).
- Neuer Test `tests/e2e/vorschlaege-kopf-ruhig.spec.js` (Bereich Touren); `vorschlaege-stand-suchen.spec.js` prüft den Knopf statt der alten Hinweiszeile.

## Was fällt weg oder rutscht tiefer
- Der Erklärabsatz fällt weg; die Hinweiszeile unter «Gespeicherte Suchen» fällt weg (sie ist der Tipp-Text des Knopfs); «Gespeicherte Suchen» rutscht unter den Kanton.

## Selbst entschieden
- Der Grund von «Nur schwere Touren» (zweite Zeile) steht nur noch als Tipp-Text; der Hinweis und der Knopf sagen es schon.
- Selbst-erklärend-Prüfung: nichts überladen, nichts schlechter; der Inhalt beginnt früher (Content first).
- Kein Eintrag in `docs/app-stand.md`: keine Funktion ändert sich.

## Entscheide (eigene Datei `docs/decisions/<name>.md`)
- Noah «1-5a» 24.12.2026: Punkt 4 (diese Änderung).

## Stand im Plan (roadmap.md / vorhaben.md)
- unverändert.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Touren › Abenteuer › Vorschläge: kein Absatz unter dem Titel.
2. Filter öffnen: Kanton zuerst, dann «Gespeicherte Suchen» in einer Zeile.
