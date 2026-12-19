# Knöpfe in «Was ist neu», die wirklich funktionieren

PR 2487 · 19.12.2026 · Auftrag: Noah «Button funktioniert nicht. Bitte alle release notes buttons prüfen» (Thread «Knöpfe in «Was ist neu» reparieren»)

## Was ist neu
- Ursache: Bei der Neuigkeit «Deine Packliste als Vorlage behalten» (PR 2480) hatten beide Zeilen `go: null` (kein Ziel). Die Karte zeigte trotzdem «Ausprobieren»; der Knopf führte auf dieselbe Seite und tat nichts.
- Durchgezählt: 119 von 1784 Neuigkeiten haben kein Ziel, 113 davon mit Teststeps. Betroffen waren drei Stellen: «Ausprobieren» auf der Karte (Ich › Was ist neu), «Zeig mir» im Update-Fenster und im Fenster der Karte «N Neuheiten seit …», und «Ausprobieren» auf der Kachel «Neu» auf Heute.
- Jetzt zeigen diese Knöpfe sich nur noch, wenn die Neuigkeit ein Ziel hat (`tryOf`, `src/lib/know/newsgo.js`); sonst fehlen sie, statt nichts zu tun. «So testest du es», «Klappt», «Klappt nicht» und «Kommentar» waren nie betroffen und bleiben.
- Die zwei Neuigkeiten zu Packvorlagen (`vorlagen-merken`, `vorlagen-neue-tour`) bekamen echte Ziele (Touren, mit der Zeile, wo der Knopf steht).
- Neuer Test `tests/e2e/neu-knoepfe.spec.js`: «Ausprobieren» auf der Karte gibt es nur mit Ziel und führt dorthin; «Zeig mir» im Fenster steht nur bei Neuigkeiten mit Ziel.
- Zweiter Auftrag im selben PR (Noah 19.12.2026: «Zu jedem release note möchte ich den richtigen link, sodass der nutzer beim klick immer genau an der neuen stelle landet»): 97 Neuigkeiten, die gar kein Ziel hatten, führen jetzt auf die passende Seite (`go: { href }` in ihrer Datei in `src/lib/news/`, die Zeilen der ältesten Versionen ohne Datei in `GO`, `src/lib/know/newsgo-map.js`).
- Nach dem Tippen steht immer die Zeile «Neu hier: …» mit dem Satz der Neuigkeit, auch bei Zielen, die nur eine Seite nennen (`src/lib/know/newsRun.js`).
- 9 Neuigkeiten haben bewusst keine Stelle (ein Test, eine Seite, die es nicht mehr gibt, nichts Sichtbares): sie tragen in ihrer Datei die Zeile `// Ohne Stelle: <Grund>`.
- `tests/newsgo.test.js` prüft jetzt: jede Neuigkeits-Datei hat ein Ziel oder sagt «Ohne Stelle»; die Zeilen der älteren Versionen werden gegen die ganze Liste geprüft (vorher nur gegen die zehn neuesten).
- Zweite Etappe: 253 Neuigkeiten führten nur auf eine Seite. Wo ihr erster Testschritt die Stelle nennt («Öffne Touren › …»), steht er jetzt als Ortszeile beim Tippen (12 Dateien in `src/lib/news/`).
- Dritte Etappe (Noah 19.12.2026 «a»: die Oktober-Neuigkeiten vor Version 0.232, von Hand nummeriert, 849 Zeilen): alle Zeilen durchgesehen.
  - 55 Zeilen führen jetzt zur Funktion von heute (`features.js`): ihr Ort wandert mit, wenn die App umgebaut wird.
  - 134 Zeilen sagen beim Tippen auf Deutsch, wo die Neuerung steht: der Testschritt, der damals für genau diese Zeile geschrieben wurde. Ein Schritt gehört nur der Zeile, zu der er am besten passt; Schritte mit Namen, die es in der App nicht mehr gibt, fallen weg.
  - Das Deutsch dieser Schritte steht in `src/lib/whatsnew-alt-de.js` und lädt mit der Liste aller Versionen. `tests/newsgo.test.js` und der Klicktest `tests/e2e/ausprobieren.spec.js` lesen es jetzt auch von dort (vorher hätte der Klicktest diese Zeilen auf Englisch gesucht).
  - Die übrigen Zeilen mit Seite öffnen ihre Seite und sagen «Neu hier: …». Rund 130 Zeilen ohne eigene Seite (z. B. «Neue Versionen kommen schneller», Fehlerseite) bekommen keinen geratenen Link: ein falscher Link wäre schlechter als keiner.
  - Ein vorheriger Versuch mit «immer der erste Testschritt» gab falsche Ortszeilen (z. B. «Tour vorbereiten» zeigte den Schritt von «Touren nebeneinander»); er ist ersetzt.
## Was fällt weg oder rutscht tiefer
- «Ausprobieren» / «Zeig mir» bei Neuigkeiten ohne Stelle (sie führten nirgends hin; vorher in der Liste nur auf die Seite «Was ist neu»).

## Selbst entschieden
- Knopf weglassen statt ausgegraut zeigen: ein Knopf, der nichts tut, ist schlechter als keiner (Klarheit).
- Neuigkeiten, die mehrere Seiten betreffen (z. B. «Dunkles Design lesbar», «Schneller scrollen»), führen auf die passendste Seite; eine einzelne Stelle gibt es dort nicht.
- «Selbst erklärend»-Prüfung: die Karte wird bei Neuigkeiten ohne Ziel kürzer, nichts kommt dazu, nichts wird schlechter.

## Entscheide (eigene Datei `docs/decisions/neu-knoepfe.md`)
- 19.12.2026: Ein Knopf in «Was ist neu» erscheint nur, wenn er etwas tut.

## Stand im Plan (roadmap.md / vorhaben.md)
- keine Änderung

## Prüfschritte (nach dem Merge auf der echten Seite)
0. Ich › Was ist neu › Suche «0.220»: «Velo-Jahresrückblick» antippen: Velos › Pflege › Jahresrückblick öffnet sich, unten steht, wo er ist.
1. Ich › Was ist neu: unter der neuesten Neuigkeit steht «Ausprobieren» nur, wenn sie eine Stelle hat; ein Tipp führt dorthin.
2. «So testest du es» öffnet die Schritte weiter unten.
3. Nach dem nächsten Update: im Fenster «Neu seit deinem letzten Besuch» steht «Zeig mir» nur bei Neuigkeiten mit Stelle.
