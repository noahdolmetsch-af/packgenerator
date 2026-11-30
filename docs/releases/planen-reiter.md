# Mein Trainingsplan und die Trainingspläne werden Reiter der Woche

PR (Nummer nach dem Öffnen eintragen) · 30.11.2026 · Auftrag: Noah «1b 2b 3a 4a 5a» vom 27.11.2026 (Planen und Rückschau vereinen; Thread «Abhaken auf einen Blick verbessern»), Schritt 2 von drei

## Was ist neu
- In **Training › Woche** steht unter dem Schalter «Woche · Aktivitäten · Analysen» eine zweite Reihe: **«Meine Woche · Mein Trainingsplan · Trainingspläne»**. Dieselbe Reihe steht oben auf den Seiten «Mein Trainingsplan» und «Trainingspläne» (Liste der Pläne), sodass man zwischen den dreien wechselt, ohne zurückzugehen (`src/lib/training/TrainingTabs.svelte`).
- Auf **Aktiv** unter «Diese Woche» bleiben zwei Links statt fünf (plus «Geschafft» bis Schritt 3): **«Meine Woche»** (führt nach Training › Woche) und **«Wochenrückblick»**.

## Was fällt weg oder rutscht tiefer
- Die Links «Trainingspläne», «Wochenplan» und «Mein Trainingsplan» auf Aktiv entfallen. Trainingspläne und Mein Trainingsplan sind jetzt ein Tipp tiefer (Aktiv › Meine Woche › Reiter); der Wochenplan ist über «Bearbeiten ›» der Karte «Meine Woche» in Training › Woche erreichbar (so blieb es auch von dort aus schon).
- In der Linkreihe «Auf dieser Seite» von Training › Woche entfällt der Chip «Trainingspläne» (er stünde doppelt neben dem neuen Reiter); «Meine Woche», «Wochenrückblick» und «Leistung und Analysen» bleiben.
- Die Adressen `#/flow/trainingsplan`, `#/flow/plans` und `#/flow/wochenplan` bleiben unverändert. Eine einzelne Planseite (`#/flow/plans/<id>`) zeigt die Reihe nicht.

## Selbst entschieden
- Die Seiten behalten ihre Adressen und ihren Inhalt; nur die Reihe verbindet sie. So bleiben Lesezeichen, Links und Tests gültig, und nichts muss verschoben werden.
- Der Wochenplan bekommt keinen eigenen Reiter (er hat schon «Woche · Standardwoche» und ist von «Meine Woche» aus ein Tipp entfernt).
- «Geschafft» bleibt als Link auf Aktiv, bis es in Schritt 3 ein Fenster über Aktiv wird; sonst gäbe es keinen Weg dorthin.
- Fertig-Regel: keine neue Funktion, daher kein neuer Eintrag in `features.js`; `docs/app-stand.md` ist nachgeführt.

## Entscheide (eigene Datei `docs/decisions/planen-reiter.md`)
- 27.11.2026: 4a, Trainingspläne und Mein Trainingsplan werden Reiter von Planen (Training › Woche).

## Stand im Plan (roadmap.md / vorhaben.md)
- Planen und Rückschau vereinen: Schritt 1 (Wochenrückblick) online, Schritt 2 (Reiter, Aktiv-Links) in diesem PR, offen: Schritt 3 (Geschafft als Fenster über Aktiv).

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Aktiv › «Diese Woche» › «Meine Woche»: Training › Woche öffnet sich, darunter die Reihe mit den drei Seiten.
2. «Trainingspläne» antippen: die Liste der Pläne, die Reihe bleibt oben; «Mein Trainingsplan»: Plan und Gemachtes.
3. Am Handy (390): die Reihe bricht sauber um, nichts läuft über den Rand.
