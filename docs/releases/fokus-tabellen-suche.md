# Fokusrahmen am Suchfeld der Tabellen-Seiten

PR #<Nummer> · 28.12.2026 · Auftrag: Koordinator «Reparatur, geht ohne Frage» zu Fund B-06 des better-interface-Laufs vom 28.12.2026 (Thread «Täglichen impeccable-Test um 4:40 einrichten»). Belege: `/mnt/project-files/better-interface-woechentlich/2026-12-28/`. Entscheid: `docs/decisions/fokus-tabellen-suche.md`.

## Was ist neu
- **Sichtbarer Rahmen im Suchfeld von «Alle Aktivitäten» und vom Meditationsprotokoll:** Wer mit der Tastatur (Tab) ins Feld kommt oder hineintippt, sieht jetzt denselben Rahmen wie bei den anderen Suchfeldern. Vorher gab es keinen sichtbaren Unterschied (`outline: 0` am Feld, nichts an der Hülle in `TabellenLeiste.svelte`).

## Was fällt weg oder rutscht tiefer
- Nichts. Es ändert sich nur die Darstellung beim Fokus; Grösse und Platz bleiben gleich.

## Selbst entschieden
- Der Rahmen sitzt an der ganzen runden Hülle (`.find:focus-within`), nicht am inneren Feld, genau wie beim Fund B-02 (`MySports.svelte`); er nutzt den gemeinsamen Ring `var(--focus-ring)`.
- Der Baustein `TabellenLeiste` ist nur auf diesen zwei Seiten im Einsatz, darum reicht die eine Regel; ein neuer e2e-Test (`tests/e2e/alle-aktivitaeten.spec.js`) prüft, dass der Rahmen beim Fokus erscheint.
- Selbsterklärend, ruhiger, nicht schlechter: gleiches Aussehen wie die anderen Suchfelder, kein neuer Text auf der Seite.

## Entscheide (eigene Datei `docs/decisions/fokus-tabellen-suche.md`)
- 28.12.2026: Das Suchfeld der Tabellen-Leiste bekommt den Fokusrahmen als Reparatur ohne Frage (Koordinator).

## Stand im Plan
- better-interface 28.12., Fund B-06: behoben mit diesem PR. B-01 und B-02 bleiben behoben; offen B-03 bis B-05 (LOW).

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Training › Alle Aktivitäten: mit Tab ins Suchfeld gehen: ein Rahmen steht um das ganze Feld.
2. Meditation › Sitzungen › Protokoll: dasselbe.
