# Wackler hoehe-ski.spec.js:39: Höhenfelder warten auf ihr Speichern

PR #2713 · 28.12.2026 · Auftrag: Koordinator (einmal rot in der Prüfung von PR 2711, im Wiederholungslauf grün), Wackelliste «beobachten» seit 06.12.

## Was ist neu
- Der Test «Tour planen shows the eight heights …» (Skitour › Tour planen › «Temperaturen nach Höhe») tippte zuerst 4000 m und gleich danach 1500 m in das Feld «Höhe des Gipfels». Das Feld wird nach dem Speichern aus dem gespeicherten Plan neu gesetzt (`SkiHoehe.svelte`, `value={plan.peakM}`). Kommt der Nachhall vom ersten Speichern erst nach dem zweiten Tippen an, setzt er das Feld auf 4000 zurück, das Browser-Ereignis «geändert» kommt dann nie, 1500 wird nie gespeichert und der Hinweis «über null» erscheint nicht. Der erste Schritt (4000 m, «kein Kälte-Hinweis») wartete auf nichts, weil er auf eine Abwesenheit prüfte.
- Nachgestellt unter Last (Prozessor 6-fach gebremst, 4 Läufer): das Feld sprang in den meisten Läufen von 1500 auf 4000 zurück, nur 1 von 12 Läufen blieb grün (3 weitere scheiterten schon beim Einlesen der Testdaten, weil die Bremse so hart war). Der reparierte Test lief unter gleicher Last 7 von 7 Mal durch die Gipfel-Schritte (5 Läufe scheiterten früher beim Einlesen der Testdaten, mit dieser Reparatur unabhängig); danach 12 von 12 grün ohne Bremse (Handy und Computer).
- Reparatur nur im Test: Reihenfolge 1500 m (Hinweis «über null» erscheint), 4000 m (Hinweis verschwindet, kein Kälte-Hinweis), 1500 m (Hinweis wieder da). Jeder Schritt wartet auf eine sichtbare Wirkung, so ist das Speichern samt Nachhall durch, bevor der nächste Wert getippt wird. Nichts gelockert, keine feste Wartezeit.
- Die App bleibt unverändert. Hinweis für einen Besitzer der Skitour-Seite (nur eine Idee, kein Fehler im Alltag): ein Mensch tippt nie so schnell, ein Feld, das während des Tippens aus dem Speicher neu gesetzt wird, könnte es aber bei sehr langsamem Gerät treffen.

## Was fällt weg oder rutscht tiefer
- Nichts.

## Selbst entschieden
- Der Beweis kam aus einer Wegwerf-Kopie des Tests, die alle Feldwerte nach dem Tippen mitschrieb (`1500,4000`); die Kopie ist nicht im PR.

## Entscheide (für decisions.md)
- keine neuen

## Stand im Plan (roadmap.md / vorhaben.md)
- unverändert

## Prüfschritte (nach dem Merge)
Nichts von Hand: Zeile `hoehe-ski.spec.js:39` auf der Wackelliste bleibt «beobachten», bis drei echte grüne Nächte vorbei sind.
