# Reparatur: «Alle zeigen» an den Hörbuch-Regalen ist wieder sichtbar, «Für die Tour laden» passt bei 320 px

Auftrag: Koordinator 22.12.2026 aus dem täglichen impeccable-Test (Fund F-22 und abgeschnittener Knopf auf `#/pack` und `#/ride`), Thread «Hören und Hörbücher ausbauen».

## Was ist neu
- Hören › Hörbücher: Die Knöpfe «Alle zeigen» rechts neben den Regalen (Abenteuer und Reisen, Schweiz und Berge, Krimis, Märchen und Sagen) hatten die Farbe des Hintergrunds (Kontrast 1,0). Sie sind jetzt grün und unterstrichen wie ein ruhiger Link.
- Der Knopf im Fenster eines Buchs und in der Karte «Bereit für heute?» heisst kürzer «Für die Tour laden» (vorher «Für die Tour aufs Handy laden»). Bei 320 px ragte er rund 30 px über den Rand; jetzt bleibt er in der Karte. Die Zeile darüber sagt weiter, wie viele Kapitel für die Fahrt aufs Handy kommen, und der Hinweis beim Knopf erklärt es.

## Was fällt weg oder rutscht tiefer
- nichts (nur die Wörter «aufs Handy» im Knopf; die Zeile darüber und der Hinweis sagen es weiter)

## Selbst entschieden
- Farbe `var(--accent)` mit Unterstrich statt `var(--brand-ink)` (das ist die Schrift auf der dunklen Markenfläche). Gleiche Grösse, keine neue Zeile.
- Kürzerer Text statt umbrechendem Knopf: Knöpfe brechen in der App nie um (Regel in `Btn.svelte`). Die Neuigkeit «Hörbuch für die Tour» und `docs/app-stand.md` nennen den neuen Namen.
- Selbsterklärend, nichts überladen, nichts schlechter: ja; zwei Prüfungen kamen dazu (Kontrast von «Alle zeigen» mindestens 4,5; Knopf bei 320 px in der Karte).

## Entscheide (eigene Datei)
- keine neuen

## Stand im Plan (roadmap.md / vorhaben.md)
- nichts

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Hören › Hörbücher öffnen: Rechts neben «Krimis» steht gut lesbar «Alle zeigen»; ein Tipp zeigt alle Krimis.
2. Mit einer Tour heute: Unterwegs › «Bereit für heute?» aufklappen, bei 320 px Breite: «Für die Tour laden» steht ganz in der Karte.
