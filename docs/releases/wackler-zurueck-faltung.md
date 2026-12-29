# Wackler zurueck-faltung.spec.js:27: der Test wartet, bis der aufgeklappte Teil gemerkt ist

PR #2741 · 29.12.2026 · Auftrag: Koordinator (einmal rot in PR 2739, Wiederholung grün; Wackelliste «beobachten» seit 21.12.)

## Was ist neu
- Der Test «ein aufgeklappter Teil ist nach Zurueck wieder aufgeklappt …» (Ich) tippte auf den Teil «Ausprobieren und Aufräumen» und wechselte sofort die Seite. Der Browser meldet das Aufklappen (`toggle`) erst einen Moment nach dem Tippen, und die App merkt den Teil unter der Adresse, auf der sie in diesem Moment steht (`src/lib/nav/uimem.js`, `onToggle`). Auf einem langsamen Rechner kommt die Meldung erst nach dem Adresswechsel: der Teil wird nicht unter `#/me` gemerkt, «Zurück» hat nichts zurückzustellen, der Teil bleibt zu (Fehlerbild: Zeile 27, 10 Sekunden Wartezeit).
- Nachgestellt im gleichen Schritt (Tippen und Adresse wechseln in einer Aufgabe): der Speicher `pg.uimem` bleibt leer, der Teil nach «Zurück» zu. Mit Warten auf den Eintrag: offen. Das Wiederherstellen selbst ist nicht langsam (9 von 9 Läufen mit 6-fach gebremstem Prozessor grün, Teil sofort offen).
- Reparatur nur im Test: vor dem Adresswechsel wartet er, bis der Eintrag für `#/me` im Speicher steht. Nichts gelockert, keine feste Wartezeit.
- Die App bleibt unverändert: ein Mensch wechselt nicht innerhalb weniger Millisekunden nach dem Aufklappen die Seite.

## Was fällt weg oder rutscht tiefer
- Nichts.

## Selbst entschieden
- Beweis aus einer Wegwerf-Kopie (nicht im PR). Gleiches Muster in anderen Tests gesucht (`goBack` zusammen mit Faltungen): keines.

## Entscheide (für decisions.md)
- keine neuen

## Stand im Plan (roadmap.md / vorhaben.md)
- unverändert

## Prüfschritte (nach dem Merge)
Nichts von Hand. Wackelliste: Zeile `zurueck-faltung.spec.js:13` bekommt die Ursache und die PR-Nummer; Stand «beobachten», bis drei echte grüne Nächte vorbei sind.
