# Reparatur: «Kein Wetter» bleibt, die Vorbelegung nach dem Monat ist still

PR folgt · 22.12.2026 · Auftrag: Koordinator, Noahs Regel «Reparatur von main geht vor»

## Was ist neu
- Wählst du im Fenster einer Tour selbst ein Wetter oder «Kein Wetter», setzt die App später nichts anderes ein (weder den Monat noch die Vorhersage).
- Das Wetter nach dem Monat erscheint still: kein «Rückgängig» und keine Zeile «Geändert: …», weil du nichts geändert hast.

## Was fällt weg oder rutscht tiefer
- Nichts.

## Selbst entschieden
- Selbsterklärend: ja; überladen: nein, es verschwindet eine Zeile; schlechter: nein.
- Die drei roten Tests (`pruefaelle-packliste` PF14, `pack-calm` «Add material with tick boxes», `packenstrom`) bleiben unverändert.

## Entscheide (eigene Datei `docs/decisions/reparatur-monatswetter.md`)
- 22.12.2026: Vorbelegung ohne Rückgängig, Handwahl gewinnt immer.

## Stand im Plan (roadmap.md / vorhaben.md)
- Klicktest Tour-Reise 3.5 repariert.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Neue Tour anlegen, «Kein Wetter» wählen: bleibt «Kein Wetter gesetzt».
2. Neue Tour ohne Wahl: Wetter nach dem Monat, ohne Rückgängig-Zeile.
