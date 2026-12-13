# Tour-Karte etwas kleiner (Reparatur)

PR folgt · 13.12.2026 · Auftrag: Reparatur nach Karte des Koordinators (Handy-Dichte-Wächter auf `main` rot: «#/trips@390: 87 Wörter, Basis 97»)

## Was ist neu
- Die Symbol-Kachel vor dem Tournamen ist 22 statt 28 px gross (Symbol 14 px), der Ring für das Gepackte 20 statt 22 px; ein voll gepackter Ring ist gefüllt mit Häkchen. Die Tour-Karte (Pull Request 2331) war dadurch einige Pixel höher geworden, so passten weniger Touren auf den ersten Bildschirm.

## Was fällt weg oder rutscht tiefer
- Nichts. Gemessen mit dem Wächter (`handy-dichte-waechter.spec.js`): `#/trips@390` 98 Wörter (Basis 97), `@330` 76 (Basis 79 mit Spielraum, Wächter grün). Basis und Wächter sind unverändert.

## Selbst entschieden
- Reparatur statt Basis senken: die Seite ist nicht ruhiger geworden, nur höher; also Inhalt kleiner machen, Test nicht anfassen.
- Selbsterklärend-Prüfung: Symbol und Ring bleiben erkennbar (Symbol 14 px, Ring mit Häkchen); nichts überladen; nichts schlechter als vor Pull Request 2331.

## Entscheide
- Keine neuen Entscheide; gehört zu `docs/decisions/velo-tour-karte-symbole.md`.

## Stand im Plan (roadmap.md / vorhaben.md)
- Ändert keinen Plan.

## Prüfschritte (nach dem Merge)
1. Touren am Handy öffnen: die geplanten Touren haben Symbol und, mit Packliste, einen kleinen Ring.
2. Eine Tour ganz gepackt: der Ring ist gefüllt mit Häkchen.
