# Pflanzenpass: leerer Zustand hat wieder einen nächsten Schritt

Auftrag: Reparatur (Koordinator 30.12.2026): `tests/e2e/sackgassen-waechter.spec.js` meldete auf `#/calendar/pflanzen` «neue Seite ohne nächsten Schritt am Ende», seit PR 2746 («Ruhigere Seiten») den Satz mit dem Link auf Merken durch den Knopf «Neue Pflanze» ersetzt hat.

## Was ist neu
- Der leere Pflanzenpass hat unter dem Knopf «Neue Pflanze» wieder eine leise Zeile mit dem Link «Merken» (`#/calendar`), wie vorher.

## Was fällt weg oder rutscht tiefer
- Nichts.

## Selbst entschieden
- Der Link steht in der leisen Zeile des Leer-Bausteins (`Empty`, `children`), nicht als neuer Block; so bleibt «Content first» gewahrt. Keine eigene «Was ist neu»-Zeile, weil es nur den alten Link zurückbringt.

## Entscheide
- Keine neuen.

## Stand im Plan (roadmap.md / vorhaben.md)
- Nichts betroffen.
