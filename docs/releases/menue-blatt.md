# Eine Menü-Liste am Handy, wie am Computer

PR folgt · 07.12.2026 · Auftrag: Noah «1-5a» (Thread «Menü klarer machen, Handy und Computer gleich»), dazu «1a 2a 3a 4a» und «menüumbau hat vorrang»

## Was ist neu
- Am Handy steht oben neben «PG» der Knopf «Menü». Er öffnet ein Fenster mit derselben Liste wie die Seitenleiste am Computer: alle Orte in der gleichen Reihenfolge, der Ort, in dem man ist, mit seinen Reitern (und im Auswerten, in der Woche, bei den Velos und den Touren mit den Seiten des hellen Reiters), dazu «Wetter» und «Ich».
- Unter «Mehr» haben Favoriten, Kursblick, Hören, Neue Gemeinden und Hilfe und Funktionen einen festen Platz. Vorher gingen sie nur über «Ich» oder die Karte der App.
- Die Leiste unten bleibt. Ein Tipp auf eine Zeile geht dorthin und schliesst das Fenster.
- Neuer Wächter: `tests/tipps-basis.json` hält fest, wie viele Tipps jede Seite von Heute aus braucht; der Roboter in `tippzahl.spec.js` lässt keine Seite länger werden als heute.

## Was fällt weg oder rutscht tiefer
- nichts. Alle Wege bleiben, es kommt ein zusätzlicher dazu. Keine Seite braucht mehr Tipps als vorher (Tabelle `/mnt/project-files/menue-klarer-2026-12-07/tabelle-tipps-heute.md`).

## Selbst entschieden
- **Knopf neben «PG» statt auf dem «PG»-Zeichen:** das Zeichen trägt die Logo-Streiche, und ein Tipp soll weiter Heute öffnen.
- **Prüfregel (Block 1):** (1) erklärt sich die Seite selbst: ja, der Knopf trägt ein Symbol und den Namen «Menü», das Fenster nennt sich «Menü»; (2) nichts überladen: das Fenster erscheint erst nach dem Tipp, auf keiner Seite kommt eine Zeile dazu, in der Kopfzeile nur ein 44-px-Knopf; (3) nichts schlechter: die Tipp-Tabelle bleibt gleich oder kürzer, die Kopfzeile passt auch bei 330 px.
- Wetter und Ich stehen im Fenster ohne Zahl; die Zahlen von Woche, Touren und Velos wie in der Seitenleiste.

## Entscheide (eigene Datei `docs/decisions/menue-blatt-handy.md`)
- 07.12.2026: Menü-Fenster am Handy, «Mehr» mit fünf festen Plätzen, Tipp-Regel mit festem Test.

## Stand im Plan (roadmap.md / vorhaben.md)
- Dient Klarheit und Auffindbarkeit (Block 1). Folgepakete: Namen (Seite heisst wie Reiter, alte Namen als Suchwörter), Pfadzeile mit festem Ort, gleiche Reihenfolge, Zeile «Weg und Verbindung».

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Am Handy Woche öffnen, oben «Menü» tippen: Heute, Woche (hervorgehoben, mit Reitern), Touren, Velos und Material, Auswerten, Wetter, Mehr, Ich stehen da; «Schliessen» ist unten sichtbar.
2. «Wetter» tippen: die Wetter-Seite öffnet, das Fenster schliesst.
3. Wieder «Menü», unter «Mehr» «Kursblick» tippen: Kursblick öffnet.
4. Am Computer sieht alles aus wie vorher (kein neuer Knopf).
