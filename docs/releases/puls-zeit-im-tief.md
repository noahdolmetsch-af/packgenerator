# Zeit im Tief

PR #2645 · 22.12.2026 · Auftrag: Noah «1b 2c 3a 4a 5a» (Thread «Meditations-Puls speichern und auswerten»), Schritt 4 von 4 (baut auf den Schritten 1 bis 3 auf)

## Was ist neu
- Die Karte «Puls» einer Sitzung zeigt **«Zeit im Tief»**: die Minuten, in denen der Puls höchstens 3 Schläge über dem ruhigen Tiefpunkt blieb.
- In den Mustern der Meditation steht die Liste **«Wo die Ruhe am längsten hält»**: die durchschnittliche Zeit im Tief pro Übung, die längste zuerst (Übungen mit mindestens 3 Sitzungen, ab zwei Übungen).

## Was fällt weg oder rutscht tiefer
- nichts (eine Zahl mehr in der Karte «Puls», eine Karte mehr in den Mustern).

## Selbst entschieden
- Selbsterklärend, nichts überladen, nichts schlechter: eine Zahl im bestehenden Zahlenraster, eine Karte nur bei genug Daten, nichts über dem Inhalt.
- «Nahe am Tiefpunkt» heisst höchstens 3 Schläge darüber; die Zahl wird aus der Kurve gerechnet (kein neues Datenfeld, ältere Sitzungen rechnen mit).
- Beobachtung statt Wertung: kein «besser» oder «schlechter».
- Kleine Reparatur dazu: Beim Live-Test von Schritt 3 hat die Seite bei langsamem Netz gelegentlich für dieselbe Sitzung zweimal gleichzeitig bei der Uhr nachgefragt. `loadMedPuls` teilt sich jetzt eine laufende Abfrage pro Sitzung (Test in `tests/medpuls.test.js`).

## Entscheide (eigene Datei `docs/decisions/puls-zeit-im-tief.md`)
- 21.12.2026: Noah «4a».

## Stand im Plan (roadmap.md / vorhaben.md)
- unverändert.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Eine Sitzung mit Puls öffnen: die Karte «Puls» zeigt «Zeit im Tief» mit Minuten.
2. Meditation › Wann es am tiefsten geht: «Wo die Ruhe am längsten hält» listet die Übungen.
