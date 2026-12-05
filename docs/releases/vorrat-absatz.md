# Vorrat: ruhige Zeile als zwei kurze Absätze

PR #<Nummer> · 05.12.2026 · Auftrag: Bündler-Meldung zum Hilfe-Wächter (Lauf 47549627438 auf PR 2068), Thread «Merken und Kleinkram aufräumen»

## Was ist neu
Nichts Sichtbares geändert, nur der Aufbau: die ruhige Zeile unter Velos und Material › Vorrat (`data-supplies-calm`, `src/pages/Supplies.svelte`) ist kein einzelner Absatz von 180 Zeichen mehr, sondern ein Kasten mit zwei kurzen Absätzen (63 und 122 Zeichen). Der Hilfe-Wächter (`tests/e2e/hilfe-waechter.spec.js`, Art ABSATZ) erlaubt höchstens 160 Zeichen je Absatz im ersten Bildschirm.

## Was fällt weg oder rutscht tiefer
Nichts.

## Selbst entschieden
- Den Wächter nicht angefasst und die Seite nicht in die Liste `ABSATZ_OFFEN` eingetragen: die Seite wird richtig geschrieben (Noah: Tests nie lockern).
- Text und Aussehen bleiben gleich; nur `<p>` mit `<small>` wurde zu zwei `<p>` in einem `<div>`.

## Entscheide (eigene Datei `docs/decisions/vorrat-absatz.md`)
- 05.12.2026: Reparatur nach Meldung des Bündlers, kein neuer Entscheid von Noah.

## Stand im Plan (roadmap.md / vorhaben.md)
Unverändert.
