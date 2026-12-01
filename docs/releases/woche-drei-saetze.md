# Die Woche in drei Sätzen

PR (offen) · 01.12.2026 · Auftrag: Noah «1a 2a 3a 4a 5a» (30.11.2026) auf die Vorschläge zu «vergangene Updates besser dokumentieren» (Thread «Alle Releases mit Testanleitung auflisten»), Paket C von drei

## Was ist neu
- **«Die Woche in drei Sätzen»** in Ich › Was ist neu, zwischen dem neuesten Update und «Alle Versionen»: wie viele Updates kamen, wo am meisten passiert ist, welche die grössten waren. Die letzten drei Wochen stehen geschlossen unter «Frühere Wochen» (`know/WochenBlick.svelte`, `know/woche.js`).
- **`docs/geschichte.md` Woche für Woche:** `node scripts/geschichte.mjs` schreibt die Sätze jeder ganzen Woche seit dem 26.10.2026 zwischen zwei Marken in die Datei (die fünf Wochen bis 29.11. sind jetzt drin); `--woche` druckt die Sätze der letzten ganzen Woche für den Wochenbrief, `--check` prüft den Stand.
- Tests: `tests/woche-saetze.test.js` (Wochen, Sätze, Abschnitt), `tests/e2e/woche-blick.spec.js`.

## Was fällt weg oder rutscht tiefer
- Der erste Abschnitt «Alle Versionen» steht ein Stück tiefer (der neue Abschnitt ist rund 150 px hoch; geschlossen, nur die laufende Woche).

## Selbst entschieden
- Die Sätze sind regelbasiert statt KI-geschrieben: nachzurechnen, gleich in App und Projektdateien, ohne Kosten.
- «Orte» der Updates sind die Orte der Seiten, zu denen die Zeilen führen (Heute, Woche, Touren, Velos und Material, Auswerten, Wetter, Ich); ein Update ohne Link zählt keinen Ort.
- Der Wochenbrief-Thread führt `node scripts/geschichte.mjs` sonntags aus; ein «geschichte ist aktuell»-Test fehlt absichtlich (er würde jeden Montag alle PRs rot machen).
- `docs/namen.md` Zeile 81 «Die Woche in drei Sätzen».

## Entscheide (eigene Datei `docs/decisions/woche-drei-saetze.md`)
- 30.11.2026: Noah «1a 4a»: Wochenrückblick in drei Sätzen und Geschichte Woche für Woche.

## Stand im Plan (roadmap.md / vorhaben.md)
- «Alle Releases in der App»: Paket C gebaut; damit sind die fünf Vorschläge vom 30.11. umgesetzt (Kommentar pro Neuheit bleibt später).
