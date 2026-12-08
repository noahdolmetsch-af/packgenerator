# Reparatur: «Starte hier» steht nach «Letzte Aktivität», Woche steht in der Seitenleiste einmal

08.12.2026 · Auftrag: Reparatur nach dem ersten Start (PR 2215) und dem Menü-Umbau (PR 2198): main war rot (`letzte-aktivitaet.spec.js` Zeile 68 auf Handy und Computer, `navigation-schlank.spec.js` Zeile 41 auf dem Computer)

## Was ist neu
- Heute: Wer in letzter Zeit etwas getan hat, sieht «Letzte Aktivität» wieder als ersten Block unter dem Gruss. «Starte hier» folgt direkt danach. Eine neue Person ohne Aktivität sieht «Starte hier» wie bisher direkt unter dem Gruss. Dafür kann ein Block-Platz (`Bausteine.svelte`, Eigenschaft `mark`) eine Karte nach dem Block mit der Ordnung 2 zeigen.
- Seitenleiste am Computer (Auswerten und Woche, «Eine Ebene»): Die erste Seite einer Gruppe steht für die Zeile der Gruppe, auch wenn der Menü-Umbau sie anders nennt («Woche» und «Diese Woche»). «Woche» steht darum einmal; darunter folgen «Mein Tag» und «Termine». Vorher erschien «Diese Woche» als dritte Zeile darunter.

## Was fällt weg oder rutscht tiefer
- Die Zeile «Diese Woche» unter «Woche» in der Seitenleiste am Computer fällt weg (die Zeile «Woche» führt dorthin).

## Selbst entschieden
- Selbsterklärend ja, nichts überladen, nichts schlechter: Wer Daten hat, sieht wieder dieselbe Reihenfolge wie vor dem ersten Start; neue Personen sehen «Starte hier» oben wie freigegeben.
- Kein Test wurde gelockert: beide Tests prüfen unverändert. Die Ursache lag in der App, nicht in den Tests. Ein Quelltest zu «Starte hier» (`tests/erster-einstieg.test.js`) kennt den neuen Platz.

## Entscheide (eigene Datei `docs/decisions/reparatur-start-neben-letzte.md`)
- 08.12.2026: «Letzte Aktivität» geht «Starte hier» vor; die erste Seite einer Gruppe steht in der Seitenleiste für die Zeile der Gruppe.

## Stand im Plan (roadmap.md / vorhaben.md)
- Unverändert.
