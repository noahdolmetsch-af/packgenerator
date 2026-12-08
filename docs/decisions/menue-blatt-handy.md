# Menü-Blatt am Handy: dieselbe Liste wie die Seitenleiste am Computer

07.12.2026 · Auftrag: Noah «1-5a» (Thread «Menü klarer machen, Handy und Computer gleich», Antwort auf fünf a/b-Fragen mit Skizzen), dazu «1a 2a 3a 4a» zum Navigations-Test vom 07.12.2026 und «menüumbau hat vorrang».

- **Frage 2a gewählt:** Am Handy öffnet ein Knopf «Menü» ein Fenster mit derselben Liste wie die Seitenleiste am Computer: alle Orte in der Reihenfolge der Seitenleiste (`menuSide()`), der Ort, in dem man ist, mit seinen Reitern und unter dem hellen Reiter seinen Seiten, dazu «Wetter» und «Ich». Die Leiste unten bleibt.
- **Knopf neben «PG», nicht das «PG»-Zeichen selbst** (Selbst entschieden): Das Zeichen trägt die Logo-Streiche (zwölf Tests und die Tipp-Folgen); ein Tipp darauf soll weiter Heute öffnen. Der Knopf «Menü» (drei Striche, 44 px) sitzt rechts daneben.
- **«Mehr» (Noah «4a»):** Favoriten, Kursblick, Hören, Neue Gemeinden, Hilfe und Funktionen haben im Fenster einen festen Platz (`src/lib/nav/menumore.js`, eine Stelle; `tests/menue-blatt.test.js` prüft, dass jede Zeile zu einer bekannten Seite führt).
- **Tipp-Regel (Noah/Koordinator 07.12.2026):** Keine Seite braucht danach mehr Tipps von Heute aus als heute, am Handy und am Computer. Die Tabelle von heute: `tests/tipps-basis.json` (189 Seiten, gemessen mit dem Roboter von `tests/e2e/tippzahl.spec.js`); der Roboter prüft sie bei jedem PR mit App-Code und keine Seite darf länger werden.
- **Alte Namen bleiben findbar:** Dieser PR ändert keinen Namen und keine Adresse. Bei den Umbenennungen (Paket «Namen») kommen die alten Namen als Suchwörter dazu, mit Test.
- **Verworfen:** Das Fenster über langen Druck auf einen Ort in der Leiste (nicht zu entdecken); Zeilen mit allen Seiten aller Orte auf einmal (zu lang für 390 px).
