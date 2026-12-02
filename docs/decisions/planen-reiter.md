# Trainingspläne und Mein Trainingsplan werden Reiter von Planen

30.11.2026 · Auftrag: Noah «1b 2b 3a 4a 5a» vom 27.11.2026 auf «Planen und Rückschau an einem Ort» (Thread «Abhaken auf einen Blick verbessern»), Schritt 2

- **4a** Trainingspläne und Mein Trainingsplan werden Reiter von Planen (verworfen: die drei Seiten bleiben, von Planen aus verlinkt). **5a** Reihenfolge: Aktiv-Links und Wochenrückblick zuerst (Schritt 1, online), dann Planen (dieser Schritt), zuletzt Geschafft (Schritt 3).
- Umsetzung: «Planen» ist der Reiter «Woche» in Training (Name «Meine Woche», `docs/namen.md` Zeile 24). Eine zweite Reihe `TrainingTabs.svelte` («Meine Woche», «Mein Trainingsplan», «Trainingspläne») steht auf den drei Seiten; die Adressen bleiben. Aktiv hat unter «Diese Woche» zwei Links, «Meine Woche» und «Wochenrückblick», dazu «Geschafft» bis Schritt 3. «Woche planen» (`#/week`) wird nicht als Linkname benutzt, weil es der Ort Planen › Woche ist.
