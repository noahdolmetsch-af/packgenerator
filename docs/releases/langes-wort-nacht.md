# Nacht-Rundgang «Langes Wort»: zwei Seiten breiter als der Bildschirm repariert

Auftrag: Reparatur mit Vorrang (Wochenbrief: der Nacht-Rundgang war seit 30.11. jede Nacht rot, die volle Prüfung war grün). Test `tests/e2e/nachtrundgang/lang-wort.spec.js` (Nacht-Roboter «Langes Wort», Noah 06.11.2026 «4a»), nicht gelockert.

## Was ist neu
- `src/lib/suche/SearchHere.svelte`: Auf Seiten mit dem Suchfeld unter dem Titel (Auswerten) bricht der Knopf «Überall suchen nach «…» ›» ein sehr langes Wort um (`overflow-wrap: break-word`, `max-width: 100%`). Vorher wurde die ganze Seite so breit wie das Wort (1662 statt 390 px am Handy, 1932 statt 1440 am Computer).
- `src/lib/tourenpass/Stempel.svelte`: Der frisch gedrückte Stempel (Tourenpass, am Handy rechte Spalte) kam mit Grösse 1,35 und wuchs für die Dauer des Aufdrückens über den rechten Rand (bis 405 statt 390 px). Er kommt jetzt von etwas weiter oben und nur 6 Prozent grösser. Dazu bricht ein langer Ortsname im Ring um (`grid-template-columns: minmax(0, 1fr)`, `min-width: 0`).

## Was fällt weg oder rutscht tiefer
- nichts

## Selbst entschieden
- Selbstcheck «Selbsterklärend, nie überladen, nie schlechter»: nichts Neues sichtbar, nichts Zusätzliches auf der Seite; das Aufdrücken des Stempels ist weiter kurz und ruhig (ein sanfterer Start), und «Bewegung: Aus» hält ihn wie bisher still.
- Der Fehler am Tourenpass war eine Zeitfrage (nur während des Aufdrückens), darum wechselte der Wert zwischen den Nächten (397 bis 405 px). Die Ursache wurde mit einer Wegwerf-Kopie des Roboters gefunden, die jedes Element einzeln ausblendet.
- Kein Zeitlimit und keine Ausnahme im Test geändert.

## Entscheide (für decisions.md)
- keine neuen

## Stand im Plan (roadmap.md / vorhaben.md)
- unverändert

## Prüfschritte (nach dem Merge)
Auswerten öffnen, ins Suchfeld unter dem Titel ein sehr langes Wort ohne Leerzeichen tippen: die Seite bleibt so breit wie der Bildschirm, der Knopf «Überall suchen» bricht das Wort um. Tourenpass: einen neuen Stempel mit sehr langem Ortsnamen anlegen: er drückt sich auf, ohne seitlich zu schieben.
