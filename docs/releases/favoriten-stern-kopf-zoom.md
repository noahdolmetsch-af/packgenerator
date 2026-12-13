# Reparatur: Stern in der Handy-Kopfzeile bei grosser Schrift

Auftrag: Reparatur nach «Favoriten besser sichtbar» (PR 2327); `main` war rot (Hinweis der Threads und des Bündlers, 13.12.2026)

Ein Thema, ein PR. Nur CSS, keine Daten.

## Was ist neu
- Der Stern neben der Suche (`FavButton.svelte`) ist in einer schmalen Kopfzeile ausgeblendet, nicht nur auf einem schmalen Bildschirm (330 px), sondern auch, wenn die App durch «Grösse» (115 % und 130 %) vergrössert ist und die Kopfzeile selbst nur noch etwa 300 px breit ist (Container-Abfrage auf der Kopfzeile, wie bei «Menü» in `App.svelte`). Dort bleiben die Favoriten über das Menü und den Block in der Seitenleiste erreichbar.
- Behebt die roten Tests `tests/e2e/live.spec.js` («zoom 130 %», Zeichen «Ich» ragte auf 437 px) und `tests/e2e/look.spec.js` («Ich › Darstellung» bei 115 %, «Ich» ragte auf 391 px).

## Was fällt weg oder rutscht tiefer
- Weg: der Stern in der Kopfzeile, solange die App vergrössert und das Handy schmal ist (die Favoriten sind im Menü).

## Selbst entschieden
- Prüfregel (Block 1): nichts schlechter, weil vorher die Kopfzeile in diesem Fall über den Bildschirm hinaus ragte und seitlich scrollte. Tests nicht gelockert.
- Gleiche Regel wie schon beim 330-px-Handy (`docs/releases/favoriten-sichtbar.md`), nur jetzt auch nach Breite der Kopfzeile.

## Stand im Plan (roadmap.md / vorhaben.md)
- unverändert.
