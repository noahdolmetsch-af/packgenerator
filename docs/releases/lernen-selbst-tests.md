# Die App lernt selbst: zwei Tests nachgezogen

PR folgt · 06.12.2026 · Auftrag: Bündler «go» nach dem Live-Test von «Die App lernt selbst» (Thread «Wi gaht's + Datenanalyse»)

## Was ist neu
- Nichts Sichtbares. Zwei Tests folgen dem echten Aufbau der App, ohne gelockert zu werden:
  - `tagessatz.spec.js`: ab 1100 px mit Maus steht «Für heute» neben der Frage und damit über «Heute abhaken» (Dichte Heute, Noah «ja» 05.12.2026); am Handy bleibt es darunter. Vorher prüfte der Test nur die Handy-Reihenfolge und war am Computer rot.
  - `erinnerung-lernt-zeit.spec.js`: bei 17 Uhr geht das Abendfenster «Bereit für morgen?» manchmal spät auf und deckt die Karte ab. Der Test wartet darauf und legt es mit «Später» weg.
- Die Zeile «Der leise Knopf unter dem Satz von «Für heute» …» in `docs/namen.md` bekommt die Nummer 111.

## Was fällt weg oder rutscht tiefer
- Nichts.

## Selbst entschieden
- Keine Prüfung entfernt: die Reihenfolge wird am Computer und am Handy je einzeln geprüft.

## Entscheide
- Keine neuen.

## Stand im Plan (roadmap.md / vorhaben.md)
- Unverändert.
