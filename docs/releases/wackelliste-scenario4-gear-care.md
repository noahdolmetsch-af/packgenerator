# Wackelliste: «Scenario 4 gear care» (pruefaelle-packliste.spec.js:1262) beobachten

PR #2888 · 02.01.2027 · Auftrag: Koordinator (Hinweis des Wackel-Threads: im Lauf von PR 2879 einmal nach 90 s rot, im Wiederholen nach 7,4 s grün)

## Was ist neu
Nichts Sichtbares in der App. Eine Zeile mehr in `docs/wackelliste.md`.

- Der Test hängt am Klick auf die Zeile «Velomech & Jahr» nach dem Öffnen von `#/bikes?tab=care&bike=…&open=1`. Die Ursache ist nicht belegt; Verdacht: Velopflege-PR 2829 hat am selben Tag `PartsTable`/`YearPage` geändert. Lokal war der Test in den Läufen dieser Woche nie rot.
- Stand «beobachten». Beim nächsten Rot gehen Job-Nummer und Fehlermeldung an den Wackel-Thread, dann wird nachgestellt. Der Test bleibt unverändert.

## Was fällt weg oder rutscht tiefer
Nichts.

## Selbst entschieden
Keine Bilder nötig: nur Doku.

## Entscheide (für decisions.md)
Keine.

## Stand im Plan (roadmap.md / vorhaben.md)
unverändert

## Prüfschritte (nach dem Merge)
Nichts von Hand.
