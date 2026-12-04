# Training: eine Wahl statt vier Reihen

Noah «1a 2a 3a» 04.12.2026 (impeccable-Gesamttest, Antwort «1a»: alle sieben Pakete bauen), Paket P-4 Training, und «zeig mir zuerst Bilder zum Freigeben» (04.12.2026).

- Auf Training › Woche steht vor dem Inhalt nur noch **eine** Reihe zum Wählen: Woche, Aktivitäten, Analysen (`src/lib/training/TrainingTabs.svelte`). Die zweite Reihe «Meine Woche / Mein Trainingsplan / Trainingspläne» (Noah «4a» 27.11.2026, `docs/decisions/planen-reiter.md`) entfällt.
- «Mein Trainingsplan» und «Trainingspläne» sind zwei ruhige Links im Kopf von «Meine Woche» (Sec-Kopf, rechts), also dort, wo der Plan der Woche steht («Pläne im Wochenplan» des Berichts). Die Adressen bleiben (`#/flow/trainingsplan`, `#/flow/plans`); beide Seiten lassen «Woche» in der Wahl leuchten und haben den Pfad über dem Titel.
- Die vier Reihen des Berichts: Seiten-Reiter der App, Chip-Reihe von Aktiv, Wahl Woche/Aktivitäten/Analysen, zweite Reihe. Die ersten zwei gehören dem ganzen Bereich und bleiben.
