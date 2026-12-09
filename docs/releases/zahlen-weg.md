# Keine Zahlen im Menü

PR #2245 · 09.12.2026 · Auftrag: Noah «ich möchte keine nummern haben bei velos (1), woche (1) und ich (6)» und «Jetzt weg (zahlen)»

## Was ist neu
- Die Zahl-Abzeichen an «Woche» (Plan), «Velos und Material» und «Ich» sind weg, in der Seitenleiste am Computer und in Leiste und Menü-Blatt am Handy.
- «Woche» behält einen ruhigen Punkt, solange heute noch Haken offen sind (wie «Touren»); er ist in Ich › Darstellung › Bedienung abschaltbar.
- Wo keine Marke mehr steht, sagt auch der Screenreader nichts dazu; nur der Name des Knopfs «Ich» nennt weiter den Eingang.

## Was fällt weg oder rutscht tiefer
- Die Zahlen am Menü (offene Haken, fällige Pflegepunkte, Notizen im Eingang). Sie stehen weiter auf den Seiten: Velos › Pflege, Heute › Heute abhaken, Ich › Eingang (Zahl am Reiter bleibt).

## Selbst entschieden
- «Velos» und «Ich» bekommen keinen Ersatzpunkt (Noah wollte keine Marke ohne Aufgabe). Der kleine Sync-Punkt am Knopf «Ich» bleibt, er ist keine Zahl.
- Der Schalter «dotplan» bleibt, sein Text sagt jetzt «Ein kleiner Punkt bei «Plan», solange heute noch Haken offen sind».
- Tests: drei Tests, die die Zahl prüften, prüfen jetzt, dass keine Zahl am Knopf steht (`bedienregeln`, `v0471`, `consistency`); es wurde nichts gelockert, der Name des Knopfs «Ich» mit dem Eingang bleibt geprüft (`abgleich-punkt.spec.js`).

## Entscheide (eigene Datei `docs/decisions/<name>.md`)
- `docs/decisions/zahlen-weg.md`

## Stand im Plan (roadmap.md / vorhaben.md)
- Menü klarer machen: kleine Nacharbeit; nichts im Plan ändert sich.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Am Handy und am Computer das Menü ansehen: bei «Plan», «Velos und Material» und «Ich» steht keine Zahl.
2. Ich › Darstellung › Bedienung: der Schalter für den Punkt bei «Plan» ist da und schaltet den Punkt ab.
