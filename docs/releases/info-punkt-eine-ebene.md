# Das «i» der Reiter bleibt am Computer (Reparatur nach «Eine Ebene»)

PR NNNN · 07.12.2026 · Auftrag: Reparatur des Nachtlaufs 07.12. (Meldung des Wackel-Threads), Folge von «Eine Ebene» (Noah «1a» 06.12.2026)

### Was ist neu
- Am Computer steht das «i» eines Reiters (Pfad, Text, was dazugehört) wieder auf der Seite: in der kleinen Zeile über dem Titel, wo auch sonst bei Reitern ohne Chipreihe (`src/lib/nav/PathLine.svelte`). Seit «Eine Ebene» fiel die Chipreihe weg, an deren Ende das «i» stand, und es zeigte sich nirgends mehr.
- Am Handy ändert sich nichts.
- Der Hilfe-Wächter (`hilfe-waechter.spec.js`) zählt am Computer auch die Zeile des Reiters in der Seitenleiste als Weg weiter: auf `#/bikes?tab=shop` (Pflege › Werkstatt) ist sie der Weg zurück zu «Pflege».

### Was fällt weg oder rutscht tiefer
- Nichts.

### Selbst entschieden
- Das «i» kommt in die vorhandene kleine Zeile über dem Titel statt in die Seitenleiste: derselbe Platz wie bei jedem Reiter ohne Chips, kein neues Element.
- Kein Test wurde gelockert: `pfad-zeile.spec.js` und die Zeile in `ausprobieren` finden das «i» wieder; der Hilfe-Wächter zählt einen echten Link mehr (die Zeile des Reiters).

### Entscheide (eigene Datei `docs/decisions/info-punkt-eine-ebene.md`)
- 07.12.2026: Reparatur ohne neue Entscheidung von Noah; die Platzwahl des «i» ist hier festgehalten.

### Stand im Plan (roadmap.md / vorhaben.md)
- Unverändert.

### Prüfschritte (nach dem Merge)
1. Am Computer Woche › Woche öffnen: über dem Titel steht ein kleines «i»; antippen, das Fenster öffnet.
2. Dasselbe in Auswerten › Woche und Touren › Abenteuer; am Handy steht das «i» am Ende der Chips.
