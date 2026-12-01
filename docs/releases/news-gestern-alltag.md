# Reparatur: Zeile «Alltag» der Gestern-Karte in «Neu» ohne festen Ort

PR (Nummer folgt beim Öffnen) · 01.12.2026 · Auftrag: Wackel-Thread / Koordinator (main-Test rot)

## Was ist neu
- Nichts Sichtbares geändert, nur: Der zweite Punkt der Neuigkeit «Alltag» (`alltag-kategorie`) verweist auf Heute mit einem Satz («Zeigt sich auf Heute in der Karte «Gestern», sobald eine Gewohnheit auf «Alltag» steht.») statt auf ein Feld, das es nur mit passenden Daten gibt. Der Test «every line of What is new goes to its exact place» fand das Feld ohne diese Daten nicht und machte jeden PR rot.

## Was fällt weg oder rutscht tiefer
- Nichts.

## Selbst entschieden
- Reparatur wie bei den Neuigkeiten, die auf Daten warten (Satz `where` statt `steps`).

## Entscheide (eigene Datei `docs/decisions/news-gestern-alltag.md`)
- 01.12.2026: Koordinator, Reparatur mit Vorrang.

## Stand im Plan (roadmap.md / vorhaben.md)
- Unverändert.
