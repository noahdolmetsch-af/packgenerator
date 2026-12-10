# Frühaufsteher und Zone-2-Woche

09.12.2026 · Auftrag: Noah «Challenges 13 15 17 Meilensteine 18, 19, 20, 21, 22» (Thread «Alle Auswertungen mit allen Daten sicherstellen»); hier Paket 4 mit 13 und 15

- **Zwei Wochenziele** (`src/lib/challenges/woche.js`, Einstellung `challenges.woche`, im Backup und im Abgleich wie die übrigen): Frühaufsteher = Trainings der Woche mit Start vor 8 Uhr (Zürcher Zeit); Zone-2-Woche = Minuten in Zone 2, die Woche zählt nur bei höchstens 20 harten Minuten (Zone 4 und 5).
- **Nur mit echten Daten:** Startzeit von Uhr oder Strava, Pulskurve von Strava; ein Haken ohne Zeit (Mittag als Vorgabe) zählt nie als früh, ein Training ohne Kurve gibt keine Zonenminuten. Keine Schätzung.
- **Gemeinsame Stellen:** die Trainings der Woche aus `weekCalc` (`items.sessions` trägt jetzt `at`), die Zonen aus `zonesWeek` und `flow/pulszahlen.js`; keine neue Zählung aus Rohdaten.
- **Beobachtung statt Urteil:** eine Woche, die nicht reicht, ist nur eine Woche; die Zone-2-Karte nennt den Grund, wenn harte Minuten die Woche nicht zählen lassen.
