# Backup-Rundlauf (PF16): zwei weitere Merk-Einträge, die Heute selbst anlegt

PR #2014 · 02.12.2026 · Auftrag: Meldung des Bündlers (PR 2003, Teil 3 Handy, PF16 rot im ersten Lauf und im Wiederholen)

## Was ist neu
- Nichts Sichtbares geändert, nur der Test `tests/e2e/pruefaelle-packliste.spec.js` (PF16, Backup-Rundlauf).
- Ursache: Heute legt zwei weitere Einträge in den Einstellungen erst an, wenn die Kachel gezeigt wird: `flow.seed2` (die zweite Vorlage, `src/lib/flowdb.js`) und `home.ideas` (die Zeile «Heute entdecken» merkt sich die erste Idee des Tages, `IdeenZeile.svelte`). Das fiel mal vor, mal nach den Snapshot, und die Einstellungen kamen mit einem Eintrag mehr zurück (gleiche Art wie `home.spruch` und `flow.medSeed`). Lokal am Handy 3 von 22 Läufen rot (vorher), nach der Änderung 16 von 16 grün.
- Behebung: beide stehen in der Liste `LAZY` neben `home.spruch` und `flow.medSeed`: war ein Eintrag schon im Snapshot, muss er zurückkommen; ein Neuzugang danach zählt nicht. Alle anderen Einstellungen werden wie bisher gleich verlangt.
- Dazu meldet der Test jetzt den Namen eines Eintrags, der dazukam oder fehlt («came after the snapshot [home.ideas]»), statt nur «10 Zeilen mehr».
- `docs/wackelliste.md`: neue Zeile «stabil»; dazu die einmal roten Fälle der letzten Tage als «beobachten» (Ursache noch unklar, nicht nachgestellt).

## Was fällt weg oder rutscht tiefer
- nichts.

## Selbst entschieden
- Eine Liste der Merk-Einträge statt eines Präfix-Filters (`home.`), damit ein wirklich vergessener Datensatz weiter auffällt.
- Keine Entscheidungsdatei und kein Neuigkeiten-Eintrag: keine neue Regel, keine App-Änderung.

## Stand im Plan (roadmap.md / vorhaben.md)
- keine Änderung.
