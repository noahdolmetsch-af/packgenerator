# Woche bei 320 px: die geschlossenen Filter-Knöpfe liegen nicht mehr im Bild

05.12.2026 · PR #2074 · Auftrag: Koordinator, Vorrang-Fund 2 des Nachtlaufs vom 05.12.2026 (Noahs «1a», `notes/nachtlauf-2026-12-05/befunde.md`); Thread «Wochenplan-Vorschläge verlässlich machen»

## Was ist neu
- **Ursache** (`src/pages/Woche.svelte`): Die Filterzeile «Filter» auf Woche (#/week) steht in einer Reihe und hat nur die Breite ihres Wortes. Die Filter-Knöpfe darin («Sport + Trainingsplan» und die anderen) wurden auch geschlossen mit ihrer eigenen Breite gelegt und ragten bei 320 px rechts aus dem Bild (Knopf von 206 bis 339 px). Sehen konnte man sie nicht, aber der Wächter zählte sie.
- **Behebung:** Geschlossen nimmt die Knopfgruppe keinen Platz mehr ein (`.wfold:not([open]) > .chips`). Offen ändert sich nichts: alle fünf Knöpfe liegen bei 320 px ganz im Bild.

## Was fällt weg oder rutscht tiefer
- nichts.

## Selbst entschieden
- Kein Eintrag in «Was ist neu»: geschlossen war nichts zu sehen, offen sieht es aus wie vorher.
- Kein Test gelockert: ein neuer Test (`tests/e2e/woche-filter-320.spec.js`, 320 px) prüft geschlossen und offen, dass kein Filter-Knopf aus dem Bild ragt.
- Kein Datenformat geändert, kein Backup nötig.

## Entscheide
- keine neuen

## Stand im Plan
- Nachtlauf 05.12.: Fund «Sport + Trainingsplan» bei 320 px behoben.
