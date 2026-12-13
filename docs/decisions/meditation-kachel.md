# Meditation bei «Heute abhaken»

13.12.2026 · Noah (Thread «Meditation mit YouTube-Playlist ausbauen»): «Meditation auch bei heute abhaken» (Bild: unter den 17 fehlt sie).

- Ändert die Regel vom 30.11.2026 «2a» (Meditation nur in «Für heute», `docs/decisions/heute-entdoppeln.md`): die Kachel ist wieder im Block. Der Vorschlag in «Für heute» bleibt.
- Die Tests, die das alte Verhalten festhielten (`tests/haken.test.js`, `heute-haken-block.spec.js`, `heute-entdoppeln.spec.js`), sagen jetzt «eine Kachel» statt «keine».
- Offene Haken im Menü: unverändert ohne Meditation.
