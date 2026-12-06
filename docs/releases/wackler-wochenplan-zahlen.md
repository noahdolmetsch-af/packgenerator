# Wackel-Test: Meine Woche wartet auf das Ziel in der Zeile

Auftrag: Noah 05.12.2026 «1a 2a 3a» (Nachtlauf wieder grün machen, Thread «Wackel-Tests zuverlässig machen»); vom Bündler gemeldet (PR 2085, Handy, einmal rot, Wiederholung grün). Nichts Sichtbares geändert, nur Test.

## Was ist neu
- `tests/e2e/wochenplan-woche-zahlen.spec.js` «Meine Woche: geplant zählt …»: Nach dem Neuladen las der Test den Text der Zeile `[data-ws-planned]` einmal und suchte darin «Ziel 15:00 Std». Die Zeile zeigt zuerst das Geplante, das Ziel kommt einen Moment später; der Test sah dann `null` statt 15. Er wartet jetzt mit `toContainText('Ziel 15:00 Std')`, bevor er den Text liest. Nachher 18 von 18 grün bei 6 parallelen Läufern am Handy (nachgestellt wurde der Fehler selbst nicht; die Ursache steht im Fehlertext: der Text ohne «Ziel»).

## Was fällt weg oder rutscht tiefer
- nichts

## Selbst entschieden
- Keine Frist verändert, nichts gelockert.
- `warumregeln.spec.js:50` (im selben Lauf einmal 90 s ohne Fehlermeldung, Wiederholung nach 8 s) bleibt auf der Beobachtungsliste: ein Hänger ohne Aussage, wie bei den anderen Läufern unter Last.

## Entscheide (für decisions.md)
- keine

## Stand im Plan (roadmap.md / vorhaben.md)
- unverändert

## Prüfschritte (nach dem Merge)
Nichts Sichtbares geändert, nur Test.
