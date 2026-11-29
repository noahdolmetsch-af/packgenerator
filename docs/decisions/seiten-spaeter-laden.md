# Seiten im Hintergrund später laden

29.11.2026 · Auftrag: Noah «a» 29.11.2026 16:32 (Thread «App doppelt so schnell machen», Paket 1; Ziel «schneller, so schnell als möglich»)

- `App.svelte` rief beim Aufbau sofort `warmUp(...)` für sieben grosse Seiten auf (Material, Packen, Touren, Velos, Ich, Flow, Rückblick). Im Browser-Leerlauf, also schon während Heute gebaut wird, wurden rund 200 weitere Programmdateien geholt und ausgeführt (gemessen lokal: etwa 600 statt 400 Dateien in den ersten 4 Sekunden).
- Neu: `WARM_UP_MS` (12 s, `src/lib/nav/lazy.js`): das stille Laden beginnt erst 12 Sekunden nach dem Start. Wer vorher eine Seite öffnet, lädt sie beim Öffnen wie bisher (aus dem Offline-Speicher; der Service Worker hält alle Seiten schon bereit).
- **Korrektur (29.11.2026 abends):** Die erste Messung («Touren» 4.0–4.4 s → 0.7–1.3 s) war vom Zeitpunkt abhängig und hielt der Wiederholung nicht stand (Referenz-Bau, live und drei Varianten, je 2–3 Läufe, Noahs Backup privat, Handy 390 × 4). Die Startzeit von Heute ist in allen Varianten gleich; das stille Laden **hilft** dem ersten Besuch einer Seite (mit: Touren 0.6–0.7 s, ohne: 2.3–5.6 s). Darum bleibt das stille Laden, die 12 Sekunden Wartezeit sind neutral. Der Erstbesuch einer frischen Installation ändert sich nicht (20.4–21.2 s lokal in beiden), dort bestimmen die deutschen Texte (1 MB) und der Start die Zeit (Paket 1b).
- Lehre: Eine Messung, die eine Seite zu einem festen Zeitpunkt nach dem Start öffnet, ist nur dann vergleichbar, wenn auch das stille Laden zu diesem Zeitpunkt gleich weit ist. Gewinne erst nennen, wenn die Wiederholung in einer zweiten Reihenfolge dasselbe zeigt.
- Regel für neuen Code: nichts Grosses im Hintergrund laden, bevor Heute fertig ist.
