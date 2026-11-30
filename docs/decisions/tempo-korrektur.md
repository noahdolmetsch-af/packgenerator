# Tempo: Gewinne erst nach Wiederholung nennen

29.11.2026 · Auftrag: Noah «a» 29.11.2026 16:32 (Thread «App doppelt so schnell machen»)

- Die erste Messung zum stillen Laden der Seiten (PR 1879) zeigte «Touren 4 s → 1 s». Die Wiederholung nach dem Merge (Referenz-Bau, live und drei Varianten, Noahs Backup privat, Handy 390 × 4) zeigte keinen Gewinn: der Unterschied kam vom Zeitpunkt, an dem die Messung die Seite öffnet.
- Regel für Tempo-PRs: Eine Zahl kommt erst in den PR-Text, in die Neuigkeit und in die Meldung an Noah, wenn die Messung in einer zweiten Reihenfolge (Referenz zuerst, dann neu, dann wieder Referenz) dasselbe zeigt; Zeitpunkte, an denen die Messung eine Seite öffnet, müssen für alle Varianten gleich sein (stilles Laden gleich weit). Das CPU-Profil der ersten 28 s (Summe ohne Leerlauf) ist verlässlicher als LCP.
