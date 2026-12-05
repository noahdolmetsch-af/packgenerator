# Kommende Rennen: Rennkarte passt wieder auf 320 px, kein Konsolenfehler beim Verlassen

PR (Nummer folgt beim Öffnen) · 05.12.2026 · Auftrag: Koordinator (Nachtlauf vom 05.12.: Gesamttest «alle Seiten» `#/race` rot, Konsolenfehler in `rennen-hilfe`)

## Was ist neu
- Nichts Sichtbares geändert bei normalen Handys und am Computer. Auf sehr schmalen Bildschirmen (320 px) war die Karte eines Rennens der App in Touren › Rennen › «Kommende» 6 px zu breit und die Seite liess sich seitwärts schieben. Die Textspalte der Karte und der Kopf-Kasten des nächsten Rennens passen sich jetzt der Breite an, lange Namen brechen um.
- Beim Verlassen einer Renn-Seite gab es manchmal die Konsolen-Meldung «Cannot read properties of null (reading 'part')»; sie ist weg (`src/pages/Race.svelte`).

## Was fällt weg oder rutscht tiefer
- nichts.

## Selbst entschieden
- Ursache der 6 px: `.cm-body` ist ein Raster mit der Spalte `auto`; sie wurde so breit wie die breiteste Zeile (Name plus «In 10 Tagen»). Die Spalte heisst jetzt `minmax(0, 1fr)`, wie schon bei den Abschnitten (PR 1971).
- Der Test bei 320 px in `tests/e2e/rennen-kommende.spec.js` prüft jetzt auch ein Rennen der App in der Zeitleiste und einen Namen mit einem sehr langen Wort; ohne die Reparatur ist er rot (135 px zu breit), mit ihr grün. Derselbe Fehler steckte auch im Kopf-Kasten des nächsten Rennens (Raster-Spalte `auto`), er ist mitrepariert.
- Kein Test wurde gelockert oder aus der Liste «bekannt» genommen.

## Stand im Plan (roadmap.md / vorhaben.md)
- nichts.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Ein Rennen in Touren › Rennen vorbereiten, dann «Kommende» auf einem schmalen Handy (320 px) öffnen: die Karte hat rechts denselben Rand wie links, die Seite lässt sich nicht seitwärts schieben.
