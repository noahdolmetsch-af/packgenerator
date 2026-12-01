# Kommende Rennen: die Neu-Zeile leuchtet wieder auf

PR (Nummer folgt beim Öffnen) · 01.12.2026 · Auftrag: Bündler (roter Wächter «ausprobieren» part 2 auf main, Vorrang vor dem Update-Doku-PR)

## Was ist neu
- Nichts Sichtbares geändert, nur die Neu-Zeile «Kommende Rennen» (Ich › Was ist neu) führt jetzt auf den Reiter «Kommende» in Touren › Rennen und lässt ihn aufleuchten. Vorher suchte der Schritt einen Knopf «Kommende öffnen», den es nicht gibt, darum leuchtete nichts auf und der Wächter-Test `tests/e2e/ausprobieren.spec.js` wurde rot.

## Was fällt weg oder rutscht tiefer
- nichts. Der Text «Open Coming» (nur für den Schritt) fällt aus `src/lib/news/kommende-rennen.js` weg.

## Selbst entschieden
- Der Schritt zeigt auf den Reiter (`Coming|races`), weil er immer da ist; das nächste Rennen oben gibt es nur, wenn schon Rennen in der Liste stehen.
- Der Test wurde nicht angefasst, die Zeile wurde richtiggestellt.

## Stand im Plan (roadmap.md / vorhaben.md)
- nichts.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Ich › Was ist neu › «Kommende Rennen» › eine der drei Zeilen antippen: Touren › Rennen öffnet sich, der Reiter «Kommende» leuchtet auf.
