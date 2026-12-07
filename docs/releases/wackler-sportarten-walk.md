# Haupt-Zweig rot: «Meine Sportarten» wartet auf das Laufen

Auftrag: Reparatur mit Vorrang (main war rot wegen `tests/e2e/sportarten-menue.spec.js`, erster Test). Der Test wird nicht gelockert, er wartet auf den Zustand statt ihn einmal zu lesen.

## Was ist neu
- `tests/e2e/sportarten-menue.spec.js`: Seit dem Paket «Grösse» (PR 2128) startet das Öffnen von «Meine Sportarten» das zweite Beispiel-Paket (`seedIfNeeded`, Sportart «Laufen»). Die Zeile «Laufen» erscheint darum erst nach dem ersten Zeichnen der Liste. Der Test las die Liste einmal und griff daneben. Jetzt wartet er zuerst auf die Zeile «Laufen» (`li[data-id="walk"]`), erst dann öffnet er das Menü.
- `tests/e2e/gesamttest/lib.js` (Nacht-Rundgang und Gesamttest): Das Wort «English» (Sprache in der eigenen Sprache: Sprach-Schalter in Ich, Sprechhilfe in den Werkzeugen, Fahrt-Seite) galt seit dem Paket «Hören» (PR 2133) als «englischer Text mit deutschem Eintrag», weil dort die deutsche Beschriftung «Englisch» für den Podcast-Filter steht. Sprachen in der eigenen Sprache (English, Français, Italiano) werden bei der Englisch-Prüfung nicht mehr als Fund gezählt. Die App bleibt unverändert.

## Was fällt weg oder rutscht tiefer
- nichts

## Selbst entschieden
- Nichts Sichtbares geändert (nur Tests), kein Selbstcheck nötig.
- Die zehn «Funde» im Nacht-Rundgang vom 07.12. waren keine fehlenden Übersetzungen: überall stand nur das Wort «English» als Sprachname. Ein Wort pro Sprache in einer Liste, kein Zeitlimit und keine Prüfung gelockert.

## Entscheide (für decisions.md)
- keine neuen

## Stand im Plan (roadmap.md / vorhaben.md)
- unverändert

## Prüfschritte (nach dem Merge)
Nichts von Hand: der Nacht-Rundgang zeigt in der nächsten Nacht «Alles in Ordnung» (oder nur echte Funde).

## Nachtrag: gleicher Grund bei «Ziele» (`pfeile-ziehen.spec.js:70`)
Auch die Seite Ziele (`#/flow/goals`) startet beim Öffnen das zweite Beispiel-Paket, «Spaziergang» (`walk`) kommt erst nach dem ersten Zeichnen; der Test «Aktiv › Ziele: arrows next to the handle» las die Liste einmal und meldete «walk» als zusätzliche Zeile (zweimal rot in PR 2164, Teil 3). Er wartet jetzt zuerst auf `li[data-id="walk"]`. Nichts gelockert.
