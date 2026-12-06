# Ausprobieren: zwei Zeilen zeigen auf die entfernte Pfadzeile

Auftrag: Noah 05.12.2026 «1a 2a 3a» (Nachtlauf wieder grün machen, Thread «Tests auf den neuen App-Stand bringen»), Verteilung durch den Koordinator. Sichtbar nur in «Was ist neu» (zwei alte Zeilen).

## Was ist neu
- `pfad-zeile.js` (0.321.0) «Jede Seite zeigt Ort, Reiter und Titel als Pfad …» leitete auf `[data-pathline]` von Woche. Seit PR 2078 («Ruhigerer Seitenanfang») hat Woche keine Pfadzeile mehr. Die Zeile bekommt einen `where`-Hinweis mit deutschem Text: die Pfadzeile gibt es noch auf Seiten ohne Reiter oder Chips, zum Beispiel einer Tour oder einem Velo.
- `brotkrume-abenteuer.js` (0.1411.0) «Touren › Abenteuer › Als Nächstes: der Pfad endet bei …» leitete auf `.vhead .crumbs`. Touren › Abenteuer ist eine Reiter- und Chip-Seite und hat seit PR 2078 keine Pfadzeile mehr. Die Zeile bekommt ebenfalls einen `where`-Hinweis.
- Der Wächter «Ausprobieren» (Teil 6 und Teil 95, Handy und Computer) war deshalb mit «nothing lit on …» rot.

## Was fällt weg oder rutscht tiefer
- nichts (die beiden Zeilen verlieren nur ihr Leuchten, sie zeigen jetzt den Hinweis)

## Selbst entschieden
- Keine Ausnahmeliste im Test, die Zeilen stimmen jetzt mit der App überein. Die Pfadzeile auf den Velo-Seiten und die 320-px-Titel auf «Ziele» und «Sportarten» baut der Design-Thread, nicht dieser PR.

## Entscheide (für decisions.md)
- keine

## Stand im Plan (roadmap.md / vorhaben.md)
- unverändert

## Prüfschritte (nach dem Merge)
Was ist neu › «Der Pfad auf jeder Seite» und «Ein Pfad ohne Wiederholung»: die Zeile antippen, unten erscheint der Hinweis, wo es die Pfadzeile noch gibt. Sonst nichts Sichtbares.
