# Knöpfe in «Was ist neu», die wirklich funktionieren

PR folgt · 19.12.2026 · Auftrag: Noah «Button funktioniert nicht. Bitte alle release notes buttons prüfen» (Thread «Knöpfe in «Was ist neu» reparieren»)

## Was ist neu
- Ursache: Bei der Neuigkeit «Deine Packliste als Vorlage behalten» (PR 2480) hatten beide Zeilen `go: null` (kein Ziel). Die Karte zeigte trotzdem «Ausprobieren»; der Knopf führte auf dieselbe Seite und tat nichts.
- Durchgezählt: 119 von 1784 Neuigkeiten haben kein Ziel, 113 davon mit Teststeps. Betroffen waren drei Stellen: «Ausprobieren» auf der Karte (Ich › Was ist neu), «Zeig mir» im Update-Fenster und im Fenster der Karte «N Neuheiten seit …», und «Ausprobieren» auf der Kachel «Neu» auf Heute.
- Jetzt zeigen diese Knöpfe sich nur noch, wenn die Neuigkeit ein Ziel hat (`tryOf`, `src/lib/know/newsgo.js`); sonst fehlen sie, statt nichts zu tun. «So testest du es», «Klappt», «Klappt nicht» und «Kommentar» waren nie betroffen und bleiben.
- Die zwei Neuigkeiten zu Packvorlagen (`vorlagen-merken`, `vorlagen-neue-tour`) bekamen echte Ziele (Touren, mit der Zeile, wo der Knopf steht).
- Neuer Test `tests/e2e/neu-knoepfe.spec.js`: «Ausprobieren» auf der Karte gibt es nur mit Ziel und führt dorthin; «Zeig mir» im Fenster steht nur bei Neuigkeiten mit Ziel.

## Was fällt weg oder rutscht tiefer
- «Ausprobieren» / «Zeig mir» bei Neuigkeiten ohne Stelle (sie führten nirgends hin; vorher in der Liste nur auf die Seite «Was ist neu»).

## Selbst entschieden
- Knopf weglassen statt ausgegraut zeigen: ein Knopf, der nichts tut, ist schlechter als keiner (Klarheit).
- Die übrigen 117 Neuigkeiten ohne Ziel nicht nachträglich mit Zielen versehen: viele sind Reparaturen ohne feste Stelle (`go: null` ist dafür gedacht, `src/lib/news/README.md`).
- «Selbst erklärend»-Prüfung: die Karte wird bei Neuigkeiten ohne Ziel kürzer, nichts kommt dazu, nichts wird schlechter.

## Entscheide (eigene Datei `docs/decisions/neu-knoepfe.md`)
- 19.12.2026: Ein Knopf in «Was ist neu» erscheint nur, wenn er etwas tut.

## Stand im Plan (roadmap.md / vorhaben.md)
- keine Änderung

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Ich › Was ist neu: unter der neuesten Neuigkeit steht «Ausprobieren» nur, wenn sie eine Stelle hat; ein Tipp führt dorthin.
2. «So testest du es» öffnet die Schritte weiter unten.
3. Nach dem nächsten Update: im Fenster «Neu seit deinem letzten Besuch» steht «Zeig mir» nur bei Neuigkeiten mit Stelle.
