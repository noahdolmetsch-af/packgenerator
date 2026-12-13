# Wochenblick: ein Satz, dein Übliches, ein ruhiger leerer Zustand

PR folgt · 12.12.2026 · Auftrag: Noah «1b 2a 3b» (12.12.2026), Skizzen A, B, C zu «Wie können wir das aus Nutzersicht noch besser machen?», Thread «App aus einem Guss umsetzen»

## Was ist neu
- **A, «Diese Woche in einem Satz»:** in der Karte «Deine Woche in 5 Zahlen» steht über den Zahlen ein Satz, z. B. «Eine vollere Woche als bei dir üblich: 5 Einheiten, 142 km.» (voller / ruhiger / üblich, nach den Stunden gegen dein Übliches; ohne genug frühere Wochen: «Diese Woche: …»). Liegt der Schlaf etwas unter oder über deinem eigenen Mittel (bestehende Beobachtung `sleep-low`/`sleep-high`), steht das als zweiter Satz dabei. Keine neue Karte, kein neuer Block über dem Inhalt.
- **B, «Üblich-Band»:** unter Stunden, km, Hm und Einheiten das gleiche Band wie in «Dein Normal» (mittlere Hälfte, fast alle Wochen, Mitte) mit einem Punkt für diese Woche. Üblich = die bis zu 26 Wochen davor (solange die Woche läuft die gleichen Tage), Pausenwochen und leere Wochen ausgenommen; unter 8 Wochen gibt es kein Band (kein Raten). Eine Zeile unter den Zahlen erklärt das Band; das Vorlesen-Label nennt Wert, Lage und Bereich. Für «Ziele erreicht» gibt es kein Band (die Ziele ändern sich über die Zeit).
- **C, «Ein leerer Zustand statt fünf»:** solange gar nichts abgehakt und nichts von Strava da ist, zeigt Auswerten › Wochenblick eine ruhige Karte «Noch nichts abgehakt» mit blasser Vorschau (erfundene Balken, so benannt) und dem Knopf «Heute abhaken» statt der Hinweise unter «Dein Tag und deine Woche», «Was auffällt», «Tagestotal», «Wochenpensum» und dem leeren Bericht. Die Sprungleiste lässt deren Chips dann weg.
- Neue Rechenstelle: `src/lib/weekband.js` (rein, mit `tests/weekband.test.js`), Zahlen weiter aus `weekcalc.js`.

## Was fällt weg oder rutscht tiefer
- Ohne jede Aufzeichnung fallen fünf gleiche Leerhinweise weg (Dein Tag, Was auffällt, Tagestotal, Wochenpensum, «In diesem Zeitraum ist nichts») und die zugehörigen Chips der Sprungleiste. Sobald etwas erfasst ist, steht alles wie bisher da.

## Selbst entschieden
- Selbsterklärend-Prüfung: der Satz steht in der bestehenden Karte, nichts liegt neu über dem Inhalt; das Band hat Erklärzeile und Vorlese-Label; nichts wird bewertet (kein Rot/Grün, «vollere/ruhigere» nur als Lage).
- Band-Zeitraum 26 Wochen und Mindestens 8 Wochen: eine Entscheidung für «halbes Jahr, genug für ein Band» (das Band «Dein Normal» nimmt 12 Monate Tage).
- Kein Band für «Ziele erreicht»; kein Ring und keine Spuren-Karte (D, E bleiben Skizzen).
- C greift nur bei ganz leeren Daten (keine Einheit, keine Strava-Aktivität); «Haken-Verlauf» behält seinen eigenen Leerhinweis, weil er eine eigene Funktion ist.

## Entscheide (eigene Datei `docs/decisions/wochenblick-ueblich-satz.md`)
- 12.12.2026: Skizzen A, B, C gebaut, D bis H nur als Skizzen (Noah «1b 2a 3b»).

## Stand im Plan (roadmap.md / vorhaben.md)
- «App aus einem Guss»: Paket 4 «Computer-Breite», Wochenblick: Zweispalten (PR 2305) und jetzt Satz, Band, leerer Zustand.

## Prüfschritte (nach dem Merge)
1. Auswerten › Wochenblick: in «Deine Woche in 5 Zahlen» steht ein Satz und unter Stunden, km, Hm, Einheiten ein Band mit Punkt.
2. Die Zeile unter den Zahlen erklärt das Band.
3. Ohne Haken und Strava (frisches Gerät oder Beispieldaten aus): eine Karte «Noch nichts abgehakt» mit Vorschau und «Heute abhaken».
