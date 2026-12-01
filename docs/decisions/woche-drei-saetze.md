# Die Woche in drei Sätzen, Geschichte Woche für Woche

Noah 30.11.2026 (Thread «Alle Releases mit Testanleitung auflisten»), Antwort «1a 2a 3a 4a 5a» auf die fünf Vorschläge zu «vergangene Updates besser dokumentieren»: **1a** ein Wochenrückblick in drei Sätzen oben in Was ist neu und im Wochenbrief, **4a** `docs/geschichte.md` wird jede Woche mit demselben Rückblick fortgeschrieben.

- Die drei Sätze entstehen **ohne KI und ohne Handarbeit** aus den Updates (`src/lib/know/woche.js`): wie viele Updates kamen (mit den Versionen), an welchen Orten am meisten passiert ist (der Ort der Seiten, zu denen die Zeilen der Updates führen) und welche drei Updates die meisten Zeilen hatten. Dasselbe Ergebnis in der App und in den Projektdateien, jede Woche gleich nachzurechnen.
- In der App steht der Abschnitt zwischen dem neuesten Update und «Alle Versionen» (die laufende Woche, die drei vorigen geschlossen unter «Frühere Wochen»). Das ist keine neue Karte über dem Inhalt (Content first), sondern ein Abschnitt der Seite.
- `node scripts/geschichte.mjs` schreibt die ganzen Wochen seit dem 26.10.2026 zwischen zwei Marken in `docs/geschichte.md` (idempotent, `--check` prüft, `--woche` druckt die Sätze der letzten ganzen Woche für den Wochenbrief). Der Wochenbrief-Thread führt es sonntags aus und schickt die Änderung als kleinen Doku-PR.
- Verworfen: ein Wochentext, den eine KI jede Woche frei schreibt (nicht nachzurechnen, kostet und kann etwas erfinden); der Test «geschichte.md ist aktuell» in jedem PR (würde jeden Montag alle PRs rot machen).
