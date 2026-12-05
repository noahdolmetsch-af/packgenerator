# Test AG-1: «Verlauf» hat seit PR 2067 zehn Chips

PR 2070 · Auftrag: Bündler 05.12. («Reparatur geht vor», `auswerten-gruppen.spec.js:11` rot auf main). Nichts Sichtbares geändert, nur Test.

## Was ist neu
- `tests/e2e/auswerten-gruppen.spec.js` (AG-1): Unter «Verlauf» stehen jetzt zehn Chips statt neun. PR 2067 («Was die App über dich weiss», Datenfluss Schritt 3) hat `weiss` zu den Chips von «Verlauf» in `src/lib/nav.js` hinzugefügt, der Test wurde dort nicht mitgezogen (im PR lief nur sein eigenes Seiten-Test, AG-1 gehört zu einem anderen Bereich) und war danach auf main rot. Der Zähler steht auf 10, und der Test prüft zusätzlich, dass genau ein Chip `data-sub="weiss"` da ist. Der Test bleibt streng: jede andere Anzahl ist weiter rot.
- Dieser PR hängt an PR 2070 (Nachtlauf-Reparatur), weil ich nur auf einen Zweig pushen darf und 2070 schon darauf offen war; der Bündler legt beide zusammen vor.

## Was fällt weg oder rutscht tiefer
- nichts

## Selbst entschieden
- Keine Ausnahme, nichts gelockert: die neue Seite ist ein bewusstes Chip von Noahs Datenfluss-Entscheid («1-5a», 03.12.2026), nicht ein Fehler der App.

## Entscheide (für decisions.md)
- keine

## Stand im Plan (roadmap.md / vorhaben.md)
- unverändert

## Prüfschritte (nach dem Merge)
Nichts Sichtbares geändert, nur Test.
