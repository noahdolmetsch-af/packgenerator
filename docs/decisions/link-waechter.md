# Link-Wächter: jeder Link in «Was ist neu» führt an eine Stelle, die es gibt

Noah 30.11.2026 (Thread «Alle Releases mit Testanleitung auflisten»), Antwort «1a 2a» auf die Frage nach den zwei offenen Teilen des Plans vom 27.11.: **1a** der Kommentar pro Neuheit kommt später, **2a** der Link-Wächter wird jetzt gebaut.

Teil 4 der Release-Liste (27.11.2026): «Wächter-Test: jeder Testschritt hat ein Ziel, das ankommt.» Was es schon gab: `tests/links.test.js` (eine ausgeschriebene Adresse, die still Heute öffnet), `tests/newsgo.test.js` (jede Zeile sagt, wohin sie führt) und `tests/e2e/ausprobieren.spec.js` (die neuesten 200 Zeilen im Browser). Was fehlte: der Teil nach dem «?» (`tab=`, `view=`, `open=`, ein Schalter) und die Links aller älteren Zeilen und der Funktionsadressen.

- Neuer Test `tests/news-links.test.js` (Vitest, ohne Browser, Sekunden): liest die Links aller Neuheiten, der älteren Zeilen (`newsgo-map.js`) und der Funktionen (`features.js`); die Seite dahinter muss es geben, und jeder Teil nach dem «?» muss im Code der App vorkommen, so dass ein Tippfehler wie «?view=wearr» sofort rot wird und nicht still Heute öffnet.
- Verworfen: jede Adresse im Browser öffnen (macht der Wege-Wächter in der Nacht schon); der Test prüft nur, ob die App den Teil kennt, nicht, ob die Seite dann leer ist.
- Kommentar pro Neuheit: später (Noah «1a»).
