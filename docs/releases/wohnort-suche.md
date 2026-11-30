# In der Suche zuerst deine eigenen Sachen

PR #<Nummer> · 30.11.2026 · Auftrag: Noah «5a» (UX-Gesamttest, Thread «Wohnort einheitlich, Suche zeigt Eigenes zuerst»)

## Was ist neu
- Suche: Deine Touren, Fahrten, Orte, Velos, Pflege, Notizen, Tagebuch, Logbuch und Vorlagen stehen über den Seiten und Funktionen (`OWN`, `splitOwn` in `src/lib/suche/ordnung.js`, Anzeige in `src/lib/nav/Search.svelte`). «Gotthard» zeigt zuerst die Tour, dann die Funktion «Pässe».
- Suche: Eine Notiz ist ein starker Treffer, wenn das Wort unter ihren ersten drei Wörtern steht (`src/lib/search.js`). «Kette» zeigt die Notiz «Kette am Rennvelo bald wechseln» oben statt unter «Weiter unten erwähnt».
- Ein Wort «Wohnort» in allen deutschen Texten (vorher auch «Heimat», «Heimort», «Heimatort»); neue Zeile 78 in `docs/namen.md`.
- Die Suche findet «Wohnort» (auch «Heimat», «Heimort»): die Zeile «Wohnort» öffnet Ich mit dem Fenster des Wohnorts (`#/me?wohnort`, `src/pages/Me.svelte`, Zeile `homeplace` in `src/lib/nav/menu.js`).
- Heute ohne Wohnort: nur noch die Zeile «Wohnort festlegen für das Wetter»; der doppelte Link «Wetter-Seite ›» ist weg (`src/lib/home/heute/Gruss.svelte`).

## Was fällt weg oder rutscht tiefer
- Seiten und Funktionen rutschen in der Suche unter deine eigenen Treffer, wenn es solche gibt.
- Der Link «Wetter-Seite ›» unter der Begrüssung (ohne Wohnort) fällt weg; die Datumszeile «Wetter für deinen Wohnort ›» führt zur selben Seite.

## Selbst entschieden
- Material bleibt zugeklappt und zuletzt (Entscheid 24.11.2026), sonst stünde bei «Schlaf» der Schlafsack vor Form und Erholung. Einstellungen bleiben bei den Seiten.
- Nur die ersten drei Wörter einer Notiz zählen als ihr Name (sie sagen, worum es geht); «Matte zu dünn, nachts kalt» bleibt für «kalt» ein schwacher Treffer, wie `tests/e2e/suche-klug.spec.js` prüft.
- Alte «Was ist neu»-Texte (frühere Versionen) bleiben unverändert, sie beschreiben, was damals galt.
- Englisch bleibt «home place».

## Entscheide (eigene Datei `docs/decisions/wohnort-suche.md`)
- 30.11.2026: ein Wort «Wohnort»; eigene Sachen zuerst in der Suche.

## Stand im Plan (roadmap.md / vorhaben.md)
- UX-Gesamttest 30.11.2026, Punkt 5: erledigt mit diesem PR.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Suche öffnen, den Namen einer eigenen Tour tippen: die Tour steht vor «Seiten» und «Funktionen».
2. «Wohnort» tippen, die Zeile «Wohnort» öffnen: Ich öffnet sich mit dem Fenster des Wohnorts.
3. Ich › Einstellungen: die Zeile heisst «Wohnort».
