# Verbessern-Knopf kleiner, Ich ruhiger

PR folgt · 07.12.2026 · Auftrag: Noah «ja» zu den Punkten 6 und 7 des Browser-Rundgangs (Thread «App im Browser erkunden und verbessern»)

## Was ist neu
- Am Handy ist der schwebende Knopf «Verbessern» ein rundes Symbol (44 px) am rechten Rand, am Ruhezustand halb durchsichtig, statt einer 125 px breiten Pille links, die auf allen vier angeschauten Seiten Text verdeckt hat. Der Name bleibt für Vorlese-Hilfen. Am Computer bleibt alles wie es war.
- Ich: Die lange Zeile «Suchst du Termine, Notizen …?» ist kurz (Notizen, Termine, Tagebuch unter Woche; Fragen und Gewicht unter Auswerten; Material unter Velos) und endet mit «Alles andere: Karte der App». «Backup: noch keins» steht nur noch in «Wartet auf dich», nicht mehr zusätzlich unter «Daten».

## Was fällt weg oder rutscht tiefer
- In der Ich-Zeile fehlen die Links auf den Werkzeugkasten, Inspiration, Dokumente und Fotoalbum; sie stehen in der «Karte der App» (ein Tipp) und die Suche findet sie. Sonst nichts.
- Die Beschriftung «Verbessern» ist am Handy nicht mehr sichtbar (nur das Symbol), aber für Vorlese-Hilfen da.

## Selbst entschieden
- Selbsterklärend, nicht überladen, nichts schlechter: Das Symbol ist das gleiche wie vorher; der Modus erklärt sich im Banner nach dem Tipp. Es deckt jetzt deutlich weniger ab. Die Ich-Zeile ist kürzer und führt zur Karte.
- Rechts statt links, weil Text links beginnt; der Abschnitte-Knopf sitzt oben rechts und trifft es nicht.
- Fertig-Regel: Seite/Absprung/Inhalt/leerer Zustand/nächster Schritt entfallen (kein neuer Ort); `docs/app-stand.md` bekommt die Änderung in der Ich-Zeile.
- Test `ich-design.spec.js` prüft nun die kurze Zeile und den Link auf die Karte statt des Satzes über Dokumente.

## Entscheide (eigene Datei `docs/decisions/verbessern-rund.md`)
- 07.12.2026: Noah «ja» zu Punkt 6 und 7.

## Stand im Plan (roadmap.md / vorhaben.md)
- Dient Klarheit (Block 1); keine Änderung an `roadmap.md` oder `vorhaben.md`.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Am Handy (390): Heute öffnen und scrollen: Das runde Symbol rechts über der Leiste; kein Text links verdeckt. Tipp darauf: Der Modus startet.
2. Ich öffnen: kurze Zeile mit «Karte der App»; «Backup: noch keins» nur einmal.
3. Am Computer: «Verbessern» unten rechts wie bisher mit Beschriftung.
