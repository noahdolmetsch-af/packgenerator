# «Üblich» heisst überall dasselbe

PR #2422 · 16.12.2026 · Auftrag: Noah «1a 2a 3a 4a 5a» im Thread «Alte Threads auf offene Verbesserungen prüfen» (Punkt 4a: «üblich» an Heute, Wochenblick und Analyse bis Mittwoch angleichen), Noah «a) Überall 12 Monate» auf der Karte im Thread «Bereich Auswerten verbessern», Noah «1a» (Beleg an der Spanne) auf den Entwurf «Auswerten Soll-Ist»; gebaut im Thread «Bereich Auswerten verbessern»

## Was ist neu
- **Heute:** Unter Schlaf und HFV in «Dein Körper heute» steht «üblich 6 h 50–7 h 30» statt einer einzelnen Zahl: die mittlere Hälfte der letzten 12 Monate, dieselben Zahlen wie «Übliche Spanne» auf Auswerten › Stand (`spanOf` in `health.js` → `auswerten/normal.js`, ab 30 Tagen). Der kleine Pfeil «tiefer/höher als üblich» steht nur noch ausserhalb dieser Spanne. Genauso in «Warum?» der Karte «Für heute» (Ruhepuls, HFV, Schlaf; der Abstand ist der zur Mitte), auf der Gestern-Karte (Schlaf, Zonenminuten, HFV-Zeile), in den Hinweisen («unter/über deiner üblichen Spanne (…)») und auf der Wochenkarte («HFV diese Woche: im Mittel 70 ms, über deiner üblichen Spanne (60–66)»).
- **Zahlen aus kürzerer Zeit heissen nicht mehr «üblich»:** «Schnitt der 4 Wochen davor» (Zonenminuten in «Warum?» und im Hinweis), «Mitte 4 Wochen» (Zone 2 auf der Gestern-Karte), «Gestern war ein stärkerer Tag als in den 4 Wochen davor: 2 h, sonst meist 1 h 10», «Schnitt 30 Tage» (Frage des Moments), «über deinem Normal» (Ruhepuls-Hinweis, wie die Karte «Was auffällt»), «Mitte deiner 12 Monate» (HFV-Erholung nach Fahrten, «Bereit für heute?»).
- **Wochenblick:** Deine übliche Woche, das Band unter den Zahlen und «Dein Üblich» hinter den Spuren schauen auf bis zu 52 Wochen (12 Monate) statt 26 (`USUAL` in `weekrhythm.js`, `NIGHT_DAYS` in `weektracks.js`).
- **Analyse:** Auf der Seite eines Werts heissen Kästchen und graues Band «deine übliche Spanne» und nehmen 12 Monate statt 3 (`bandWith` in `analyse/signals.js`, dieselben Zahlen wie Stand und das Band der Gesundheitssignale; Summen-Werte `sumBand` über 12 Monate).
- **Beleg:** Neben der Spanne steht, woraus sie gemacht ist: auf Stand «Übliche Spanne: 65 bis 77 (aus 329 Tagen)» (`WORD.days`), in der Analyse «aus 329 Tagen in 12 Monaten» (`WORD.basis`).

## Was fällt weg oder rutscht tiefer
- Die einzelne Zahl «üblich 7 h 10» (die Mitte) auf Heute; sie ist jetzt die Spanne. Wer weniger als 30 Tage Werte hat, sieht unter Schlaf und HFV bis dahin «gestern …» statt «üblich …» und noch keinen Pfeil.
- Analyse: das Band der letzten 3 Monate (jetzt 12 Monate).

## Selbst entschieden
- Kurzform «üblich {von}–{bis}» (`WORD.short`) für die engen Zeilen auf Heute; der lange Name «Übliche Spanne» bleibt auf Stand.
- Die Rechnungen hinter Empfehlungen (Punkte von «Für heute», Tipp und Gefühl der Gestern-Karte, Ruhepuls-Wächter, HFV-Hinweis-Grenze) bleiben unverändert; nur was gezeigt wird, ist angeglichen.
- Zone 2 auf der Gestern-Karte bleibt bei 4 Wochen (die Aktivitäten von 12 Monaten werden auf Heute nicht geladen) und sagt das («Mitte 4 Wochen»).
- Der Beleg steht auf Stand und in der Analyse; auf Heute fehlt der Platz, dort nennt «Warum?» die 12 Monate im Kopf, und der Wochenblick nennt die Zahl der Wochen schon.
- Prüfung: Die Seiten erklären sich (zwei Zahlen statt einer, mit Zeitraum), nichts überladen (gleiche Zeilen, kein neuer Block), nichts schlechter (die Zahlen widersprechen sich nicht mehr zwischen Heute und Stand).

## Entscheide (eigene Datei `docs/decisions/ueblich-angleichen.md`)
- 16.12.2026: Noah «4a» (angleichen), «a) Überall 12 Monate», «1a» (Beleg).

## Stand im Plan (roadmap.md / vorhaben.md)
- unverändert

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Heute: unter HFV und Schlaf steht «üblich» mit zwei Zahlen.
2. Auswerten › Stand: die «Übliche Spanne» der HFV hat dieselben zwei Zahlen und dahinter «(aus n Tagen)».
3. Auswerten › Analyse › Ruhepuls: das Kästchen «deine übliche Spanne» hat dieselben Zahlen wie Stand.
