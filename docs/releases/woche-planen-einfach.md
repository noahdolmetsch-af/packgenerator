# Woche planen einfacher: eine Seite, «Wie meistens», Ziehen (Ort Woche)

Auftrag: Noah 07.12.2026 «woche planen besser … der einfachste und beste weg … die app soll intelligent vergangene abgehakte aktivitäten vorschlagen» und «alles auf einer maske»; Antworten «1-6a» auf den Vorschlag, «alles in einem PR». Entscheide: `docs/decisions/woche-planen-einfach.md`. Thread «Wochenplan-Vorschläge verlässlich machen».

## Was ist neu
- **Eine Seite statt vier Schritten.** `#/week/plan` zeigt oben die Wahl «Wie meistens» · «Wie letzte Woche» · «Leer», dann die Zeile der Woche, die sieben Tage, «Meine Aktivitäten», «Noch ohne Tag» und «Alles übernehmen» (`src/pages/WochePlanen.svelte`).
- **«Wie meistens»** (`src/lib/training/wiemeistens.js`): aus deinen Haken in Aktiv der letzten vier Wochen. Ein Wochentag kommt vor, wenn er in mindestens zwei der vier Wochen einen Haken hatte; Uhrzeit (Mitte der Startzeiten, nur wenn sie höchstens 90 Minuten streuen) und Minuten (Mitte der Haken, sonst die übliche Dauer der Sportart); zusammen höchstens etwa eine übliche Woche (die seltensten Sportarten weichen). «Nur abhaken» und Alltag-Gewohnheiten kommen nie.
- **Die Zeile der Woche** zeigt die geplante Zeit (gemeinsame Wochenrechnung), die übliche Woche (Mitte der letzten vier vollen Wochen, `training/wochenzahlen.js`) und das Wochenziel als Balken, ohne Prozentzahl.
- **«Meine Aktivitäten»**: jede Sportart aus Aktiv, die häufigsten zuerst; am Computer neben den Tagen, am Handy über den Tagen. Auf einen Tag ziehen (Computer: ziehen; Handy: tippen, denn die Tage liegen weit unten) öffnet das bekannte Fenster mit Tag, Uhrzeit (deine übliche) und Minuten.
- **«Noch ohne Tag»**: To-dos und Velo-Service, die App schlägt einen Tag mit Platz vor, nie mehr als zwei pro Tag; ein Tipp übernimmt.
- **Zwei Funde aus Noahs Bildern behoben:** der Hinweis «401 % / 1242 % mehr Zeit als letzte Woche» vergleicht jetzt mit der üblichen Woche (und fehlt ohne sie); die Zeile «Letzte Woche» nimmt dieselben Zahlen wie die Woche davor. Eine gelöschte Aktivität mit übrigen Haken heisst «Gelöschte Aktivität» statt «act-…».

## Was fällt weg oder rutscht tiefer
- Die vier Schritte mit «Weiter» und «Zurück» fallen weg. Termine/Ferien liegen als Karte «Termine und Ferien» unter den Tagen; «Training hinzufügen» steht an jedem Tag.
- Der Prozent-Hinweis («jump») gegen die Vorwoche fällt weg.

## Selbst entschieden
- Der Vorschlag ist ein Angebot: nichts wird ohne Tipp geschrieben; «Alles übernehmen» schreibt und bietet «Rückgängig».
- Vorschläge nur für heutige und kommende Tage.
- Selbsterklärend, ruhiger, nicht schlechter: eine Seite, ein Knopf; die Hilfe (Anleitung, Tipp, Handbuch) sagt jetzt «eine Seite».

## Stand im Plan
- Noahs Wunsch vom 07.12.: «Woche planen einfacher» samt Ziehen. Nach dem Menü-Umbau, vor dem Funktionsstopp 17.12.
