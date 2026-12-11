# Die Suche findet die Seiten des Menüs

11.12.2026 · Auftrag: Noah «jetzt» (Thread «Täglichen impeccable-Test um 4:40 einrichten», Navigationstest N-1 bis N-3)

- Handbuch, Kursblick, Hilfe und Funktionen, Neue Gemeinden, Meine Velos, Favoriten, Datenschutz und Nutzung und Heute sind Seitentreffer unter ihrem heutigen Namen (Zeilen in `src/lib/nav/menu.js`). Vorher fand die Suche sie nur über Funktionen oder gar nicht.
- Enter öffnet auch dann, wenn der einzige Treffer eine Funktion ist (Beispiel «Rennatlas»); vorher geschah nichts, weil nur Seitenzeilen gezählt wurden.
- «Heute» + Enter öffnet die Startseite. Der heutige Name einer Seite steht immer vor dem alten Namen einer anderen Seite («Heute» hiess früher Auswerten › Stand); `exactPage` nimmt die Seite mit dem genauen Namen vor der mit dem alten Namen.
- Nicht gebaut (nur beobachtet): «Hilfe» führt weiter zu Ich, «Packen» zu Eigene Werte, Doppelmarkierung Ich und Menü-Ring (N-4, N-5, Klasse C).
