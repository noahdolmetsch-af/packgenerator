# Kommende Rennen: die Rennkarte passt auch mit langer Packzeile auf 320 px

PR (Nummer folgt) · 05.12.2026 · Auftrag: Noah «1a» zum Nachtlauf-Fund (Thread «Rennen»)

## Was ist neu
- Im Reiter «Kommende» (Touren › Rennen) ragte die Rennkarte am 320-px-Handy 6 px seitwärts heraus (Name, «In 10 Tagen», Meta-Zeile, «Packliste 0/30 · Velo-Countdown»). Der Textbereich der Karte (`.cm-body`) bekommt eine Spalte `minmax(0, 1fr)`, so schrumpft er mit der Karte statt an seinen längsten Zeilen zu hängen (gleiche Ursache wie in PR 2062 bei den anderen Kästen).
- PR 2061 («Platz am Computer: Heute», langer Zweig) hat beim Merge fünf weitere Zeilen aus PR 2062 still zurückgedreht: `.cm`, `.cm-hero`, `.cm-hero-name`, `.cm-ticks` und `.cm-tx` haben wieder eine Spalte `minmax(0, 1fr)` (Patch des Wackel-Threads), und der 320-px-Test mit der langen Rennkarte in `tests/e2e/rennen-kommende.spec.js` steht wieder. Die Zeile `part={where?.part}` in `Race.svelte` kommt mit PR 2080.

## Was fällt weg oder rutscht tiefer
- nichts.

## Selbst entschieden
- Der Test für die Karte ist der aus PR 2062, den 2061 zurückgedreht hatte; dazu der Gesamttest `alle-seiten` («#/race de» am Handy, 320 px). Er war mit dem Fund rot (326 px, `div.cm-line`) und ist mit dem Fix grün; die Desktop-Variante bleibt grün.

## Entscheide (eigene Datei `docs/decisions/<name>.md`)
- keine

## Stand im Plan (roadmap.md / vorhaben.md)
- Kommende Rennen: unverändert.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Touren › Rennen › Kommende am schmalen Handy (320 px): die Rennkarten stehen ganz im Bild, nichts schiebt seitwärts.
