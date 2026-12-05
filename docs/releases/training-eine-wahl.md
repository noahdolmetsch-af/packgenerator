# Training: eine Wahl statt vier Reihen

PR #NNNN · 04.12.2026 · Auftrag: Noah «1a 2a 3a» (impeccable-Gesamttest, Punkt 4, Paket P-4), Thread «Wochenplan-Vorschläge verlässlich machen»

## Was ist neu
- **Eine Reihe statt zwei** (`src/lib/training/TrainingTabs.svelte`): Auf Training › Woche (und auf «Mein Trainingsplan» und «Trainingspläne») steht nur noch die Wahl Woche, Aktivitäten, Analysen. Die Karte «Diese Woche» rückt am Handy um eine Reihe nach oben.
- **Die zwei Seiten im Kopf von «Meine Woche»** (`src/pages/flow/TrainingWeek.svelte`, `Sec` mit `edit` und `more`): «Mein Trainingsplan ›» und «Trainingspläne ›» als ruhige Links rechts der Überschrift.

## Was fällt weg oder rutscht tiefer
- Die zweite Reihe «Meine Woche / Mein Trainingsplan / Trainingspläne» entfällt. «Mein Trainingsplan» und «Trainingspläne» stehen nicht mehr am Seitenanfang, sondern bei «Meine Woche» etwas weiter unten.

## Selbst entschieden
- Beide Seiten bleiben mit ihren Adressen; «Woche» leuchtet dort in der Wahl.
- Kein neuer Text: die Namen kommen aus den bestehenden Texten.
- Fertig-Regel: keine neue Funktion; die Absprünge (Links) bleiben auf der Woche selbst, nicht nur auf Finder-Seiten.
- Tests angepasst, nicht gelockert: `woche-wege.spec.js` und `mein-trainingsplan.spec.js` prüfen jetzt die Links im Kopf von «Meine Woche» statt der Reihe, und dass die zweite Reihe fehlt.

## Entscheide (eigene Datei `docs/decisions/training-eine-wahl.md`)
- 04.12.2026: eine Wahl statt vier Reihen (Noah «1a»).

## Stand im Plan (roadmap.md / vorhaben.md)
- Impeccable-Gesamttest 04.12.: P-4 erledigt.
