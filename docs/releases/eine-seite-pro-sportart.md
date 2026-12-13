# Jede Aktivität ist eine Seite mit Reitern

PR folgt · 13.12.2026 · Auftrag: Noah «1a 2b 3a 4a 5a danach K1-K5» (Thread «App vereinfachen: kompletter Navigationstest»), Vorschlag 2 von 10, dazu Kleinigkeit K-1

## Was ist neu
- **Eine Reiterzeile pro Aktivität:** die Seiten einer Aktivität (Erfassen mit Timer `#/flow/act/<id>`, Verlauf mit den Bausteinen `#/flow/sport/act:<id>`, Jahr `#/auswerten/sportjahr/<id>`, Rückblick `#/flow/act/<id>/rueckblick`) tragen oben dieselbe Zeile «Erfassen · Verlauf · Jahr · Rückblick», die offene ist gefüllt. Baustein `src/lib/flow/SportReiter.svelte`, Regeln in `src/lib/flow/sportreiter.js`. Meditation hat keine Bausteinseite und bekommt drei Reiter.
- **K-1 repariert:** Auswerten › Sportjahr › eine Sportart las die Sportart nur beim ersten Öffnen. Wer direkt zur nächsten wechselte (Zurück, Vor, Suche), sah Titel und Zahlen der vorigen. Jetzt baut sich die Seite bei jeder neuen Sportart neu auf (`{#key}` in `App.svelte`).

## Was fällt weg oder rutscht tiefer
- nichts. Alle alten Adressen bleiben und öffnen ihren Reiter. «Kachel ändern» bleibt der Knopf «Ändern» auf der Verlauf-Seite.

## Selbst entschieden
- Der vierte Reiter heisst «Rückblick» (der Titel der Seite) und nicht «Analyse»: «Analyse» ist schon Auswerten › Analyse, zwei gleiche Namen wären die Kleinigkeit K-2.
- Titel und Pfad der vier Seiten bleiben, wie sie sind (der Kopf-Wächter verlangt eindeutige Titel); die Reiterzeile zeigt, dass sie zusammengehören.
- Nur eigene Aktivitäten bekommen die Zeile; Tourenarten (zum Beispiel Bikepark) haben keine Erfassen- und Rückblick-Seite.
- `hobby-meditation.spec.js` misst die Länge der Meditation-Seite ohne Navigation (Pfadzeile, Chipzeile, Ort-Schalter); die neue Reiterzeile ist Navigation und kommt in dieselbe Ausnahme. Die Grenze bleibt 2200 px (mit Reiterzeile wären es 2243 px).
- Selbsterklärend-Prüfung: man sieht sofort, welche Seiten zu einer Sportart gehören; eine Zeile mehr unter dem Titel, nichts überladen, nichts schlechter.

## Entscheide (eigene Datei `docs/decisions/eine-seite-pro-sportart.md`)
- 13.12.2026: Noah «2b», alle zehn Vorschläge der Reihe nach.

## Stand im Plan (roadmap.md / vorhaben.md)
- Kompletter Navigationstest 13.12.: Vorschlag 2 gebaut, K-1 erledigt; weiter mit Vorschlag 3.

## Prüfschritte (nach dem Merge, am Handy)
1. Woche › Meine Aktivitäten › Laufen: unter dem Titel «Erfassen · Verlauf · Jahr · Rückblick», «Verlauf» gefüllt.
2. «Jahr» antippen: Auswerten › Sportjahr › Laufen, «Jahr» gefüllt.
3. In der Suche eine andere Sportart im Sportjahr öffnen, dann Zurück: Titel und Zahlen wechseln jedes Mal mit.
