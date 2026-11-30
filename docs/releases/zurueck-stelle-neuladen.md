# Zurück landet an derselben Stelle

PR #1951 · 30.11.2026 · Auftrag: Noah (Thread «Sichtbares Neuladen und Scroll-Sprünge beheben»)

## Was ist neu
- «Zurück» und «Vor» bringen jede Seite an die Stelle, die du verlassen hast, auch Heute, das sich in Schritten aufbaut (390 px: vorher von 1500 auf 3435 px verschoben, jetzt 1500; am Computer unverändert). Die Stelle wird gehalten, bis die Seite wieder ihre alte Höhe hat (`src/lib/nav/scrollmem.js`).
- Seiten, die ihre eigene Adresse umschreiben, behalten die Markierung ihres Verlaufseintrags, ein späteres «Zurück» öffnet sie nicht mehr oben.
- Eine neue Version schaltet sich erst ein, wenn die App 2 Minuten aus dem Blick war, und der Service-Worker nur, wenn kein Fenster der App sichtbar ist (`src/lib/swupdate.js`, `public/update-sw.js`).

## Was fällt weg oder rutscht tiefer
- nichts. Die neue Version kommt bei kurzen Abstechern etwas später (bei der nächsten Pause von 2 Minuten oder beim nächsten Start).

## Selbst entschieden
- Die Pause beträgt 2 Minuten (kurz genug, damit eine längere Pause die Version bringt; lang genug für ein Hin- und Herwechseln zwischen Chat und App).
- Keine Bilder: am Aussehen ändert sich nichts, es ändert sich nur, wo die Seite nach «Zurück» steht. Statt Bildern stehen die Zahlen im Entscheid.
- Das Neuladen konnte ich nicht auf einem echten Gerät nachstellen (ein Browser im Test kann «aus dem Blick» nicht wirklich sein); die Ursachen stammen aus dem Code, die Wirkung ist mit Tests belegt (`tests/swupdate.test.js`, `tests/update-sw.test.js`).

## Entscheide (eigene Datei `docs/decisions/<name>.md`)
- 30.11.2026: Zurück an dieselbe Stelle, Updates erst nach einer Pause von 2 Minuten (`docs/decisions/zurueck-stelle-neuladen.md`)

## Stand im Plan (roadmap.md / vorhaben.md)
- keine Änderung (Reparatur zu «nie spürbar neu laden», Klarheit)

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Am Handy auf Heute bis zur Mitte scrollen, einen Link antippen, «Zurück»: derselbe Block steht in der Mitte, auch nach 2 Sekunden.
2. Eine halbe Minute in eine andere App wechseln und zurückkommen: die App ist wie vorher, nichts wurde neu geladen.
