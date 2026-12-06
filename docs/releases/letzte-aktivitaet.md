# Deine letzte Aktivität ganz oben auf Heute

PR (Nummer folgt beim Öffnen) · 06.12.2026 · Auftrag: Noah (Thread «Letzte Aktivität zuoberst auf Heute zeigen»)

## Was ist neu
- Heute zeigt direkt unter dem Gruss die Karte «Letzte Aktivität»: das Neuste, was du gemacht hast, jede Sportart (Strava, Fitbit-Uhr, nur abgehakte Sportart). Name, wann, bis zu vier Zahlen, bei Strava die Zeit in den Pulszonen mit der Zone, die am längsten dauerte, und das Mal davor.
- Ein Hauptknopf «Alle Auswertungen» öffnet die Seite der Aktivität (Puls über die Zeit, Leistung, Runden, Anstiege, Vergleich …), die es schon gab und die nicht nachgebaut wurde; daneben «Alle Aktivitäten».
- Training › Aktivitäten ist jetzt die Liste von allem: auch Sportarten, die du nur abgehakt hast («Abgehakt», ein Tipp öffnet «Geschafft»). Strava, Uhr und Haken stehen in einer gemeinsamen Liste (`src/lib/flow/abgeschlossen.js`), nichts zählt doppelt.
- Für die Tage nach heute und gestern bis zu einer Woche steht nur eine ruhige Zeile, danach nichts; «Nicht jetzt» legt die Karte weg.

## Was fällt weg oder rutscht tiefer
- Die Kachel «Letzte Aktivität» unter «Mehr» (nur Strava) zeigt die Aktivität nicht mehr; sie heisst wieder «Strava» und zeigt nur den Abruf (neue Fahrten, km pro Velo, «Zum Prüfen»). Die Aktivität steht jetzt oben, einmal.

## Selbst entschieden
- Prüfregel (Block 1): erklärt sich die Seite selbst? Ja, Titel «Letzte Aktivität», ein Hauptknopf mit Namen. Nichts überladen? Eine Karte mit höchstens vier Zahlen, Zonenbalken und einer Zeile; sie verschwindet nach einer Woche und mit «Nicht jetzt». Nichts schlechter? «Heute abhaken» rutscht um die Höhe der Karte nach unten, solange eine Aktivität von heute oder gestern da ist.
- Die Auswertungen sind nicht auf Heute nachgebaut, sondern ein Tipp entfernt (Heute bleibt ruhig, nichts doppelt).
- Wie lange die Karte steht: heute und gestern als Karte, bis eine Woche als Zeile, danach nichts.
- Nur Sportarten zählen (keine Meditation, Sauna, Alltagsgewohnheit, Liegestütze, Arbeitsweg, TrainingPeaks-Einträge).
- Fertig-Regel: (1) Seite `f.lastactivity` im Katalog, (2) Absprung: sie steht auf Heute selbst und ist von dort der Weg, (3) «Gut zu wissen» entfällt (Heute hat keine Karte «Was du hier tun kannst»), (4) leer: ohne Aktivität steht nichts da (Heute bleibt ruhig), (5) nächster Schritt: «Alle Auswertungen» und «Alle Aktivitäten», (6) `docs/app-stand.md`.

## Entscheide (eigene Datei `docs/decisions/letzte-aktivitaet.md`)
- 06.12.2026: Karte statt Kachel, Auswertungen nicht kopiert, eine Liste für alles, Dauer der Karte (siehe Datei).

## Stand im Plan (roadmap.md / vorhaben.md)
- Dient Klarheit und Auffindbarkeit (Neustes oben, Liste über die Karte erreichbar); kein neuer Plan.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Heute öffnen: unter dem Gruss steht «Letzte Aktivität» mit der neusten Aktivität (heute oder gestern).
2. «Alle Auswertungen» tippen: die Seite der Aktivität mit Puls, Zonen, Leistung öffnet sich.
3. Zurück, «Alle Aktivitäten» tippen: die Liste zeigt Strava, Uhr und abgehakte Sportarten.
4. «Nicht jetzt» auf der Karte: sie verschwindet und kommt unter Ich › Eigene Werte › «Auf Heute weggelegt» zurück.
