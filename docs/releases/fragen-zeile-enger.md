# Die Zeile «Weitere Fragen» sitzt enger

Reparatur zu `docs/releases/fragen-ein-weg.md` · 03.12.2026 · Auftrag: Bündler 03.12.2026 (Test HA1 in `tests/e2e/heute-a.spec.js` war seit dem PR «Fragen an dich selbst: ein Weg» auf dem Handy rot) · Thread «Wie geht's-Fragen täglich sichtbar machen»

## Was ist neu
- Nichts Sichtbares geändert, nur ein paar Pixel Abstand: die Zeile «Weitere Fragen» im Streifen «Frage des Moments» (`FrageDesMoments.svelte`) sitzt 16 px enger unter der Frage. Die Tippfläche bleibt 44 px hoch. So steht «Heute abhaken» auf dem Handy (390 px) wieder im ersten Bildschirm, wie der Test HA1 es verlangt.

## Was fällt weg oder rutscht tiefer
- Nichts.

## Selbst entschieden
- Den Test nicht gelockert: der Block «Heute abhaken» muss im ersten Bildschirm bleiben (Noah 23.11.2026 «1a 2a»). Die Zeile rückt stattdessen mit einem negativen Aussenabstand näher an die Frage.

## Entscheide
- `docs/decisions/fragen-zeile-enger.md`

## Stand im Plan
- Keine Änderung.
