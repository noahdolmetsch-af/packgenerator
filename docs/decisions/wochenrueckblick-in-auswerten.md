# Der Wochenrückblick zieht nach Auswerten › Woche

29.11.2026 · Auftrag: Noah «1b 2b 3a 4a 5a» vom 27.11.2026 auf «Planen und Rückschau an einem Ort» (Thread «Abhaken auf einen Blick verbessern»), Schritt 1

- Noah 27.11.2026: «Geschafft, Wochenrückblick, Trainingspläne, Wochenplan und Mein Trainingsplan am besten vereinen? Irgendwie ist es mir zu verstreut.»
- **3a** Der Wochenrückblick zieht in Auswerten › Woche (verworfen: eigene Seite, in Auswerten verlinkt). **5a** Reihenfolge: zuerst Aktiv-Links und Wochenrückblick, dann Planen, zuletzt Geschafft. Noch offen aus der Frage: **1b** (Reiter Planen und Rückblick), **2b** (Geschafft wird ein Fenster über Aktiv), **4a** (Trainingspläne und Mein Trainingsplan werden Reiter von Planen).
- Umsetzung: Die Seite wird ein Baustein (`src/lib/flow/WochenRueckblick.svelte`) am Ende von `AuswertenWoche.svelte`, mit eigenem Wochen-Schalter (`?w=<Tag>`, `weekHref` in `src/lib/weekreview.js`). Die Adresse `#/flow/review` führt über `redirectOf` (`src/lib/nav.js`) dorthin, mit `?w=`. `#/flow/review/obs` und `/tile` bleiben eigene Seiten.
- Alle Links zum Wochenrückblick zeigen direkt auf `#/auswerten/woche`; wer eine Lesezeichen-Adresse benutzt, landet über die Weiterleitung am selben Ort. Nichts fällt ersatzlos weg.
