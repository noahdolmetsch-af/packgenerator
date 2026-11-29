# Seiten im Hintergrund später laden

29.11.2026 · Auftrag: Noah «a» 29.11.2026 16:32 (Thread «App doppelt so schnell machen», Paket 1; Ziel «schneller, so schnell als möglich»)

- `App.svelte` rief beim Aufbau sofort `warmUp(...)` für sieben grosse Seiten auf (Material, Packen, Touren, Velos, Ich, Flow, Rückblick). Im Browser-Leerlauf, also schon während Heute gebaut wird, wurden rund 200 weitere Programmdateien geholt und ausgeführt (gemessen lokal: etwa 600 statt 400 Dateien in den ersten 4 Sekunden).
- Neu: `WARM_UP_MS` (12 s, `src/lib/nav/lazy.js`): das stille Laden beginnt erst 12 Sekunden nach dem Start. Wer vorher eine Seite öffnet, lädt sie beim Öffnen wie bisher (aus dem Offline-Speicher; der Service Worker hält alle Seiten schon bereit).
- Gemessen (Noahs Backup, privat; Handy 390 × 4; Referenz-Bau im selben Lauf, 2 Läufe): erster Besuch von «Touren» nach dem Start 4.0–4.4 s → 0.7–1.3 s, Blockierzeit dabei 2.7–3.1 s → 0.2–0.4 s; die Startzeit von Heute selbst ändert sich nicht (3.5–4.1 s Blockierzeit in beiden), und der Erstbesuch einer frisch installierten App (leerer Speicher, langsames Netz) ändert sich nicht (20.4–21.2 s lokal in beiden), weil dort die deutschen Texte (1 MB) und der Start die Zeit bestimmen. Das ist Paket 1b (Entwurf unten).
- Regel für neuen Code: nichts Grosses im Hintergrund laden, bevor Heute fertig ist.
