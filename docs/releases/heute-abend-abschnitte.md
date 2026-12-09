# Ruhigeres Heute: Abschnitte-Zeile und Frage am Abend

PR folgt · 08.12.2026 · Auftrag: Noah «2a 3a 4a» und «d» zum impeccable-Test Heute

## Was ist neu
- «Abschnitte» schwebt nicht mehr über der Seite, sondern steht als ruhige Zeile direkt unter dem Gruss (auf Velos und der Tour-Seite unter dem Kopf) und scrollt mit dem Inhalt weg.
- Am Handy steht abends «Heute abhaken» auf dem ersten Bildschirm; die Frage am Abend folgt direkt darunter.

## Was fällt weg oder rutscht tiefer
- Der schwebende Knopf «Abschnitte» fällt weg. Die Zeile «Abschnitte» steht neu unter dem Gruss und schiebt Heute um eine Zeile nach unten.
- Am Handy rutscht abends die Frage unter «Heute abhaken».

## Selbst entschieden
- Nur die Frage am Abend zieht um; am Morgen bleibt sie oben (Noah «1» 07.12.2026), am Computer bleibt alles wie es war.
- Die Zeile schaltet sich nicht mehr nach dem Scrollen ein, sie steht immer da und geht mit der Seite weg; wieder oben ist «Heute» in der unteren Leiste.
- Fertig-Regel: Seite, Absprung, Inhalt, leerer Zustand, nächster Schritt entfallen (keine neue Funktion); Stand-Zeile in `docs/app-stand.md` angepasst.

## Entscheide (eigene Datei `docs/decisions/abschnitte-zeile.md`)
- 08.12.2026: Noah «d» (Abschnitte als Zeile) und «4a» (Frage am Abend unter «Heute abhaken»).

## Stand im Plan (roadmap.md / vorhaben.md)
- Dient Klarheit und Auffindbarkeit (Block 1); keine Änderung an `roadmap.md` oder `vorhaben.md`.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Öffne Heute: Unter dem Gruss steht die Zeile «Abschnitte»; scrolle nach unten: Sie geht mit der Seite weg und deckt nichts zu.
2. Tippe sie an und wähle «Meine Tour»: Die Seite springt dorthin. Tippe unten auf «Heute»: Du bist wieder oben.
3. Am Handy am Abend: «Heute abhaken» steht auf dem ersten Bildschirm, «Frage am Abend» direkt darunter.
