# Wackelliste: Nachtrag nach PR 2038

Auftrag: Wackel-Thread 04.12. (nach dem Merge von PR 2038). Nichts Sichtbares geändert, nur Doku.

## Was ist neu
- `docs/wackelliste.md`: Die Zeile des Bausteine-Wächters steht jetzt auf `stabil` mit der Nummer 2038 (Ursache: falsche Ruhe, die Seite war stabil, aber noch unvollständig; Fix: Warten bis keine «Lädt …»-Zeile mehr steht, dazu echte Knöpfe statt einer Ausnahme-Liste).
- Neu auf der Liste, Stand `beobachten`: `rundgang.spec.js:21` (Handy, einmal rot in PR 2038, beim Wiederholen grün) und `guard.spec.js` «layout» Gruppe 4 (Computer, Seite Packen, «0 h1», einmal rot unter Last).
- `packenstrom.spec.js:48` bekommt die Notiz vom 04.12.: ein Stresslauf mit 6 parallelen Läufen unter Last war überall grün (14 bis 17 s je Lauf), also nicht nachstellbar.

## Was fällt weg oder rutscht tiefer
- nichts

## Selbst entschieden
- Die Zeile für `heute-doppelt-gewohnheiten.spec.js` steht noch nicht auf der Liste: der Test ist auf frischem main am Handy und am Computer grün; der Heute-Thread nennt erst die Job-Nummer oder den Zweig, wo er rot war.

## Entscheide (für decisions.md)
- keine

## Stand im Plan (roadmap.md / vorhaben.md)
- unverändert

## Prüfschritte (nach dem Merge)
Nichts Sichtbares geändert, nur Doku.
