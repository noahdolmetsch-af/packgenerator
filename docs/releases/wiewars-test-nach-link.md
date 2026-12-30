# Test «Wie war's?» passt zum neuen Link

PR folgt · 30.12.2026 · Auftrag: Koordinator (Reparatur, Handy-Test auf `main` rot nach PR 2748; Thread «Flow-Startseite mit impeccable testen»)

## Was ist neu
- Der Test `tests/e2e/wiewars-nutzen.spec.js` («Aktiv: after hart …») prüft jetzt, dass unter der Karte «Wie war's?» der ruhige Link «Wohin deine Antworten fliessen» steht. Er erwartete noch den langen Absatz, den PR 2748 durch diesen Link ersetzt hat (Noah «1-5a» 29.12.2026).
- Keine Änderung an der App.

## Was fällt weg oder rutscht tiefer
- nichts

## Selbst entschieden
- Der Satz «reist mit dem Abgleich und der Sicherung» wird nicht mehr in der Karte geprüft; er steht weiter in den Texten der Antwort-Seite. Der Test prüft weiter, dass «Nur auf diesem Gerät» nicht dasteht und dass der Link zu `#/me/weiss` führt.
- Lehre: vor dem Entfernen eines Textes in `tests/` nach seinem Wortlaut suchen (`grep -rn`), nicht nur nach den Specs der Seite.

## Entscheide
- keine neuen

## Stand im Plan (roadmap.md / vorhaben.md)
- unverändert

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Nichts zu prüfen in der App; `e2e (phone)` auf `main` ist wieder grün.
