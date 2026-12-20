# Wackler live.spec.js:62 («Live map on the sample race»): Messung direkt nach dem Zoom

PR 2579 · Auftrag: Wackel-Thread, Meldung aus dem Thread von PR 2565 (Handy-Teil 2 einmal rot, Retry grün). Nur Test, keine App-Änderung. Kein Test wird gelockert, kein festes Warten, keine Frist verlängert.

## Was ist neu
- **`live.spec.js` Zeile 134 («zoom 130 %»: Kachelleiste, `.lvf-band` 494 statt 390 px):** Auf 130 % gestellt meldet der Browser direkt danach kurz ein Fenster, das so breit ist wie die vergrösserte Seite (`innerWidth` 494 statt 390), und die feste Live-Fläche (`.lvf`, `position: fixed; inset: 0`) folgt ihm; ein paar Bilder später ist das Fenster wieder 390 breit. Gemessen Bild für Bild: sofort 494, nach 8 Bildern 390. Der Test wartete nur drei Bilder; unter Last dauert der Übergang länger (3 von 18 Läufen rot, Fehlerbild genau so, `scrollWidth − clientWidth = 104`). Jetzt wartet der Test, bis das Fenster drei Bilder in Folge wieder seine echte Breite hat (`innerWidth === clientWidth`), und misst dann streng wie zuvor; eine Seite, die wirklich zu breit ist, bleibt zu breit und fällt durch (obere Grenze 300 Bilder, danach misst er trotzdem und schlägt fehl). Dasselbe nach dem Zurückstellen der Grösse.

## Was fällt weg oder rutscht tiefer
- nichts

## Selbst entschieden
- Nur der Test ändert sich; in der App läuft nichts falsch (der Übergang kommt vom Browser, die Seite selbst ist im Ruhezustand 390 breit).
- Die Prüfung wird nicht lockerer: gleiche Messung, gleicher Grenzwert, nur erst nach dem Übergang.
- Keine sichtbare Änderung, deshalb keine Bilder.

## Entscheide (für decisions.md)
- keine neuen

## Stand im Plan (roadmap.md / vorhaben.md)
- unverändert

## Prüfschritte (nach dem Merge)
Nichts von Hand: `live.spec.js` läuft in jedem PR mit Sichtbarem und in der Nacht grün.
