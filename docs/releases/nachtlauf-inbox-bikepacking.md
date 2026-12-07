# Nachtlauf: Inbox-Zählung wartet auf die Zeilen, «Bikepacking» bricht am Handy nicht mehr

Auftrag: Reparatur mit Vorrang (Volle Prüfung vom 07.12., Handy). Kein Test gelockert, keine Frist erhöht.

## Was ist neu
- `tests/e2e/gesamttest/consistency.spec.js` («notes, gear and past trips: the same counts everywhere»): Der Test klappte die Gruppe «Früher · n Notizen» auf und zählte die Zeilen sofort (3 statt 25). Das Attribut `open` des aufgeklappten Feldes steht zuerst da, die Zeilen kommen erst nach dem Ereignis `toggle` (`bind:open` und `{#if olderOpen}` in `Inbox.svelte`). Der Test wartet jetzt mit `expect.poll`, bis die Zahl der Zeilen stimmt, statt einmal zu lesen.
- `src/pages/flow/MySports.svelte`: Die Liste «Sportarten deiner Touren» hatte rechts 8 px mehr Rand als die Liste der Aktivitäten darüber (der Menüknopf bringt seinen Platz selbst mit). Am Handy mit 320 px Breite blieben dem Namen «Bikepacking» 84 statt der nötigen 92 px, das Wort brach in der Mitte («Bikepackin|g», Wächter «Wörter in der Mitte gebrochen» auf `#/flow/sports` und `#/flow/goals`). Der rechte Rand ist jetzt wie bei der Liste darüber, und der Abstand zwischen Symbol, Name und Pfeil ist 8 statt 12 px (zusammen 16 px mehr Platz für den Namen).

## Was fällt weg oder rutscht tiefer
- nichts

## Selbst entschieden
- Selbstcheck «Selbsterklärend, nie überladen, nie schlechter»: nichts Neues, die Liste der Tour-Sportarten hat 16 px mehr Platz für den Namen am Handy, am Computer sieht man den Unterschied kaum.
- Die Zeile «Mehr Filter» im Ausprobieren (Touren) bekommt eine Zeile «Wo» in `docs/releases/ausprobieren-mehr-filter.md`.

## Entscheide (für decisions.md)
- keine neuen

## Stand im Plan (roadmap.md / vorhaben.md)
- unverändert

## Prüfschritte (nach dem Merge)
Am Handy (schmal, 320 px) Training › Meine Aktivitäten öffnen und nach unten zu «Sportarten deiner Touren» gehen: «Bikepacking» steht in einer Zeile.
