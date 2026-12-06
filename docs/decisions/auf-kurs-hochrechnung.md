# «Auf Kurs» bei Challenges nur, wenn die Hochrechnung reicht

06.12.2026 · Auftrag: Noah «Weiter» auf die Frage b des Gesamtklicktests (Fund B4: Heute zeigte bei 2 geschafften und 12 verpassten Tagen «Auf Kurs», dazu «etwa 6 von 40 Tagen»; Thread «Challenges sichtbarer und motivierender machen»)

- «Auf Kurs» steht bei einer Challenge mit Tagesziel (Draussen und eigene Challenges) nur, wenn die Hochrechnung («wenn es so weitergeht») alle Tage der Challenge erreicht. Sonst steht «Etwas dahinter», auch früh am Tag. Nie rot, nie ein Vorwurf (ersetzt «Draussen (3a)» von 29.11.2026 in `docs/decisions/auf-kurs.md`: dort hiess «Etwas dahinter» nur, dass der Rest nicht mehr in den Tag passt).
- Vor der Hochrechnung (weniger als 3 entschiedene Tage) gilt die alte Regel weiter: auf Kurs, solange das Tagesziel heute noch zu schaffen ist. Ein heute erreichtes Tagesziel zeigt «Geschafft», nicht «Auf Kurs».
- Die Regel liegt an der gemeinsamen Stelle `challengeKurs()` in `src/lib/kurs.js` (CLAUDE.md «Neue Zahl nur an der gemeinsamen Stelle»): Heute (Karte Draussen) und Ziele im Blick (Draussen und eigene Challenges) lesen dasselbe Wort aus derselben Rechnung. Die Zeile auf Heute sagt bei «Etwas dahinter» wegen des Tempos «Heute fehlen noch N Min. Jeder Tag, der zählt, hilft.», darunter weiter die Hochrechnung.
