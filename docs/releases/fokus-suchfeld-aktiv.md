# Fokusrahmen am Suchfeld «Aktivität suchen»

Auftrag: Noah «Freigeben» auf der better-interface-Karte, Fund B-02 (07.12.2026). Belege: `/mnt/project-files/better-interface-woechentlich/2026-12-07/`. Entscheid: `docs/decisions/fokus-suchfeld-aktiv.md`.

## Was ist neu
- **Sichtbarer Rahmen im Suchfeld unter Aktiv › Meine Aktivitäten:** Wer mit der Tastatur (Tab) ins Feld kommt oder hineintippt, sieht jetzt denselben Rahmen wie bei der Suche in Auswerten. Vorher gab es keinen sichtbaren Unterschied (`outline: none` am Feld, nichts an der Hülle).

## Was fällt weg oder rutscht tiefer
- Nichts. Es ändert sich nur die Darstellung beim Fokus; Grösse und Platz bleiben gleich.

## Selbst entschieden
- Der Rahmen sitzt an der ganzen runden Hülle (`.srch:focus-within`), nicht am inneren Feld, damit er zur Form des Suchfelds passt. Er nutzt den gemeinsamen Ring `var(--focus-ring)`.
- Die 32 anderen Stellen mit `outline: none` wurden nicht angefasst (nur diese eine war gemessen); sie bleiben ein möglicher späterer Fund.
- Selbsterklärend, ruhiger, nicht schlechter: gleiches Aussehen wie die anderen Suchfelder, kein neuer Text.

## Stand im Plan
- better-interface 07.12., Fund B-02. Offen aus dem Bericht: B-01, B-03 bis B-05.
