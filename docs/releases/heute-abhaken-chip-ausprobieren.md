# Neuigkeiten-Zeile «Chip Abhaken»: «Ausprobieren» sagt, wann der Chip da ist

PR #1910 · 30.11.2026 · Auftrag: Nachtlauf 30.11., «Ausprobieren» (Handy Teil 3 und 2 von 3, Computer Teil 3) rot an 0.1043.0, `heute-abhaken.js`

## Was ist neu
- Nichts Sichtbares geändert, nur eine Neuigkeiten-Zeile in `src/lib/news/heute-abhaken.js` («Heute: der Chip «Abhaken» neben «Heute fahren» öffnet «Heute abhaken»»): Sie zeigt nicht mehr auf den Chip `[data-goal="tick"]`, sondern nennt den Ort in Worten, wie die anderen Zeilen ohne festen Platz. Der Chip steht seit der Änderung «Heute abhaken: alle Aktivitäten als Raster, der Chip «Abhaken» entfällt» (Noah 27.11.2026 «2a») nur noch dort, wo der Block «Heute abhaken» nicht auf Heute steht; in den Testdaten steht der Block, also fand die Zeile nichts («nothing lit on /»).
- Neuer deutscher Text dazu: «Nur solange der Block «Heute abhaken» nicht auf Heute steht (er zeigt dieselben Kacheln).»
- Der Test bleibt unverändert.
- Lokal: `NEWS_ONLY="heute-abhaken.js"` am Handy und am Computer grün (4 von 4); `de-luecken`, `whatsnew`, `wackelliste` grün.

## Was fällt weg oder rutscht tiefer
- nichts.

## Selbst entschieden
- Kein Wackler: die Zeile war seit der Änderung von 27.11. in jedem «Ausprobieren»-Lauf durchgefallen, der alle Zeilen antippt (Nachtlauf), nicht von zufälligen Zeiten abhängig. Steht deshalb als Zeile «kein Wackler» in der Wackelliste.
- Die zwei Zeilen von 0.1347.0 («Zählen?», «Zusammenlegen») fehlen hier, weil sie schon im offenen PR 1909 stehen; Rennatlas (PR 1903) und Aktivzonen-Minuten (PR 1901) sind schon online.
- Kein Neuigkeiten-Eintrag: es ändert sich für den Nutzer nichts.

## Entscheide
- keine.

## Stand im Plan (roadmap.md / vorhaben.md)
- keine Änderung.
