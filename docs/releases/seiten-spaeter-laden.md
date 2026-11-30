# Seiten im Hintergrund etwas später laden (neutral gemessen)

PR #1879 · 29.11.2026 · Auftrag: Noah «a» 29.11.2026 16:32 (Thread «App doppelt so schnell machen», Ziel «schneller, so schnell als möglich», Paket 1)

## Was ist neu
- **Nichts Sichtbares geändert, nur die Reihenfolge des Ladens.** Sieben grosse Seiten wurden schon in den ersten Sekunden im Hintergrund geladen und gebaut, während Heute noch aufgebaut wurde. Jetzt beginnt das erst 12 Sekunden nach dem Start (`WARM_UP_MS`, `src/lib/nav/lazy.js`; `src/App.svelte`).
- **Gemessen, mit Korrektur (29.11.2026 abends):** In der ersten Messung sah es so aus, als öffne «Touren» nach dem Start 4.0–4.4 s → 0.7–1.3 s schneller. Die Wiederholung nach dem Merge (Referenz-Bau und live, je 2–3 Läufe, dann drei Varianten: sofort laden, nach 12 s, gar nicht) zeigte: Dieser Unterschied war Zufall des Zeitpunkts (die Messung öffnet die Seite 28 s nach dem Start, mal während, mal nach dem stillen Laden). Die Startzeit (Blockierzeit in den ersten 10 s) ist in allen Varianten gleich (3.0–4.2 s), und der erste Besuch einer Seite ist **mit** stillem Laden schneller (Touren 0.6–0.7 s) als **ohne** (2.3–5.6 s). Das stille Laden bleibt also; die 12 Sekunden sind neutral bis leicht nützlich. Der PR bringt **keinen messbaren Gewinn**.
- **Offen (Paket 1b):** der Erstbesuch einer frisch installierten App wird von den deutschen Texten (1 MB von 2 MB) bestimmt; dafür braucht es einen eigenen, grösseren Schritt.

## Was fällt weg oder rutscht tiefer
- nichts (die Seiten liegen weiter im Offline-Speicher bereit)

## Selbst entschieden
- 12 Sekunden Wartezeit; wer früher eine Seite öffnet, lädt sie beim Öffnen wie bisher.
- Keine neue Funktion, daher keine Fertig-Regel-Teile; keine Bilder (nichts Sichtbares).

## Entscheide (eigene Datei `docs/decisions/seiten-spaeter-laden.md`)
- 29.11.2026: das stille Laden der grossen Seiten beginnt erst nach dem Start von Heute.

## Stand im Plan (roadmap.md / vorhaben.md)
- Tempo «so schnell als möglich»: Paket 1a (dieser PR), Paket 2 (Rechnen, eigener PR), offen Paket 1b (deutsche Texte nach Bedarf), Paket 3 (Datenbank beim Start), Paket 4 (späte Fitbit-Zeile, `#/features`).

## Prüfschritte (nach dem Merge auf der echten Seite)
1. App ganz schliessen, öffnen und sofort «Touren» tippen: die Seite öffnet sich (wie vorher).
2. Eine halbe Minute warten, dann «Material», «Packen» und «Velos» öffnen: sie öffnen sich sofort.
3. Die App offline (Flugmodus) öffnen: alle Seiten gehen weiter auf.
