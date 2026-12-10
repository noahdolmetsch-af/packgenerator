# «Fast geschafft» und «Ziel erreicht» in der einen Rückmeldung (Schritt 2)

08.12.2026 · Auftrag: Noah «3a» (07.12.2026, Thread «App reagiert auf jeden Haken»), Fortsetzung von `docs/decisions/app-reagiert-haken.md`

- **Gelesen, nicht gerechnet:** Die Zahlen kommen aus «Ziele im Blick» (`src/lib/ziele/quellen.js`, `itemsOf`), derselben Stelle wie Seite und Karte auf Heute. Es gibt keine neue Rechnung (Regel «Neue Zahl nur an der gemeinsamen Stelle»).
- **Wann:** nur für eine Aktivität von heute («das hat dich nah herangebracht»), als Hinweis, nie als Auftrag. Das Ziel steht ab 80 % und vor 100 %; ein Jahresziel erst ab 95 %, sonst stünde die Zeile den ganzen Dezember. Quellen: Stunden der Woche, Wochenziele einer Sportart, eigene Challenges, Jahresziele. «Draussen» fehlt, weil «Für heute» schon sagt, was fehlt («Jede Sache nur einmal», Noah 07.12.2026). Verworfen: Sterne (die Zeile «Heute entdecken» sagt das schon).
- **«Einmal pro Tag und Ziel»:** Die Zeile wird bei der Aktivität von heute immer neu berechnet und steht nur in der Karte «Letzte Aktivität», so oft sie dort steht, nie als Meldung oder Mitteilung dazu. Eine Merkdatei wäre dafür nur Ballast (verworfen); sie kommt erst mit «Neu für dich» (Schritt 4).
- **Folgeangebot:** Hat die Aktivität das Wochenziel gerade erreicht, sagt die Zeile «Damit hast du die … der Woche erreicht.» mit «Nächstes Ziel setzen» (gleicher Text und gleiches Ziel wie auf «Geschafft», `weekReached`). Das Wochenziel steht in der Rangfolge vor der Serie, «Fast geschafft» nach der Serie und vor «erstes Mal», Pause und Häufigkeit.
- **Eine Lese-Stelle:** `ziele/daten.svelte.js` teilt eine einzige Lese-Abfrage für alle, die «Ziele im Blick» brauchen (Karte, Seite, «Letzte Aktivität»); vorher startete jede ihre eigene.
