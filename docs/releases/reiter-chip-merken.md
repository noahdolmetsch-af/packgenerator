# Ein Reiter merkt sich auch seinen Chip (Reparatur Nachtlauf)

Auftrag: Nachtlauf 20.12.2026 (main edaebbc, e2e-part desktop 1) rot, Reparatur mit Vorrang (Koordinator), Thread «Packvorlagen einfach auffindbar machen».

## Was ist neu
- Ein Ort öffnet weiter den Reiter, der zuletzt offen war, und jetzt auch dessen Chip. Beispiel: Wer zuletzt unter Velos und Material › Vorlagen auf «Bausteine» war, kommt mit einem Tipp auf «Velos und Material» (oder mit «g v») wieder zu den Bausteinen. Vorher öffnete der Reiter seit «Vorlagen zuerst» immer bei den Vorlagen.
- Ohne frühere Wahl startet der Reiter «Vorlagen» weiter bei den Vorlagen (Noah «Ja, Vorlagen zuerst»). Reiter ohne Chip-Zeile (Meine Velos) öffnen wie bisher bei ihrer Übersicht.

## Was fällt weg oder rutscht tiefer
- Nichts.

## Selbst entschieden
- Selbsterklärend-Prüfung: man landet dort, wo man zuletzt war; nichts Neues auf der Seite.
- `dazu-noetig.spec.js:105` (das x am Chip im Teil-Fenster) war im Nachtlauf nur einmal rot und beim zweiten Versuch grün; lokal 22 von 22 grün. Er steht jetzt mit vermuteter Ursache auf `docs/wackelliste.md` (beobachten), nichts gelockert.

## Entscheide
- Keine neuen; Folge von «Ja, Vorlagen zuerst» (19.12.2026).

## Stand im Plan (roadmap.md / vorhaben.md)
- Nichts geändert.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Velos und Material › Vorlagen › Chip «Bausteine» öffnen, dann zu Heute wechseln.
2. In der Seitenleiste auf «Velos und Material» tippen (oder am Computer «g» und dann «v»): die Bausteine sind wieder offen.
