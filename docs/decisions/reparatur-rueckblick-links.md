# Reparatur: die zwei leisen Türen im Rückblick haben volle Tippgrösse

22.12.2026 · PR 2612 (Rückblick beginnt mit der Frage) machte `rueckblick-design.spec.js` T15 rot (Tour-Seite und Reisebuch 32 px hoch, verlangt sind 44 px)

- Vor dem Speichern stehen «Tour-Seite» und «Reisebuch» in einer einfachen Reihe mit normalen Knöpfen (volle Tippgrösse) statt als kleine Chips der `LinkRow`.
- Der Test bleibt unverändert.
