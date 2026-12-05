# Ausprobieren: zwei Zeilen zeigen auf Stellen, die es nicht immer gibt

Auftrag: Noah 05.12.2026 «1a 2a 3a» (Nachtlauf wieder grün machen, Thread «Wackel-Tests zuverlässig machen»). Sichtbar nur in «Was ist neu» (zwei alte Zeilen).

## Was ist neu
- `wg-reihenfolge.js`: Die Zeile «Ganz oben: «Heute noch offen» mit «Starten» …» leitete auf den Block `[data-ab-today]` von Ich › Deine Fragen. Den Block gibt es seit dem Umbau der Seite nicht mehr (nur noch die Taste «Nicht heute» trägt das Merkmal, nur bei offener Frage). Die Zeile hat jetzt kein Ziel mehr (`go: null`, wie in der Anleitung für «gibt es nicht mehr»). Ausprobieren Teil 8 (Handy und Computer) war deshalb mit «nothing lit on …» rot.
- `touren-sitemap.js`: Die Zeile «Mit einer geplanten Tour zeigt die Übersicht von Touren «Unterwegs ›» …» leuchtet nur, wenn der Link da ist. Seit dem Gesamttest vom 04.12. fehlt er, sobald das blaue Band «Unterwegs · Tag 2 von 3» steht. Die Zeile bekommt dazu `where` (mit deutschem Text): fehlt der Link, steht der Hinweis, wo die Zeile gilt. Ausprobieren Teil 28 war rot.

## Was fällt weg oder rutscht tiefer
- nichts (die erste Zeile verliert nur ihren «Ausprobieren»-Knopf)

## Selbst entschieden
- Keine Ausnahmeliste im Test, die Zeilen selbst stimmen jetzt mit der App überein.

## Entscheide (für decisions.md)
- keine

## Stand im Plan (roadmap.md / vorhaben.md)
- unverändert

## Prüfschritte (nach dem Merge)
Was ist neu › Eintrag «Touren: Rennen als Reiter …»: die dritte Zeile antippen, mit blauem Band erscheint der Hinweis, ohne Band leuchtet «Unterwegs ›». Sonst nichts Sichtbares.
