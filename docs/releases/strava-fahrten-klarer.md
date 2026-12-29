# Die Strava-Fahrten, klarer

PR folgt · 29.12.2026 · Auftrag: Noah «alle befunde lösen» (Thread «Fahrten-Seite mit impeccable testen»)

## Was ist neu
- Die Seite «Wochenfahrten» (Auswerten › Wochenblick, Adresse `#/trips/rides`) heisst **«Strava-Fahrten»**: sie zeigt nur Strava und mehr als eine Woche. Das Wort steht auch im Link der Touren-Übersicht und im Menü; «Wochenfahrten» und «Fahrten aus Strava» findet die Suche weiter (F5).
- Über der Liste steht **kein Satz und keine zweite Überschrift** mehr; der Satz steht im «?»-Fenster («Hier steht alles, was Strava aufgezeichnet hat … unter Touren»). «Fahrt hochladen» ist ein kleiner Link beim Titel. Am Handy steht die erste Fahrt mit ihren Zahlen auf dem ersten Bildschirm (F1, F8).
- **«Verstrichen»** steht wie «Dauer»: «1 h 19» statt «00:01:19:34»; ab einem Tag in Worten. Die Zahl bricht am Laptop nicht mehr um; die genaue Zeit mit Sekunden steht auf der Seite der Fahrt (F2).
- Am Handy steht die **Ansicht** als Feld «Zeilen ▾» (Kacheln, Karte, Kalender) mit «Mehrere wählen» neben der Liste, nicht mehr als wortloses Symbol unter fünf Fahrten (F3).
- Am Computer zeigt eine Fahrt **nur Werte, die sie hat**; «Ohne Puls» ist ein kleines Wort in der Wertezeile, keine eigene Zeile (F4).
- Der **Typ von Strava** steht auf Deutsch («E-Mountainbike-Fahrt») und nur, wenn der Name ihn nicht schon sagt (F6).

## Was fällt weg oder rutscht tiefer
- Die zwei Sätze über der Liste und die Überschrift «Alle Aktivitäten» → der Satz im «?»-Fenster, die Zahl der Aktivitäten steht unter dem Titel.
- Das Symbol «Ansichten» am Ende der Handy-Liste → das Feld «Zeilen ▾» oben.
- «Strava-Typ «EMountainBikeRide»» → deutsches Wort oder nichts.

## Selbst entschieden
- Noah hat «alle befunde lösen» geschrieben, ohne Buchstaben; ich habe die ★-Vorschläge des Berichts genommen: 1a, 2a, 3a, 4a, 5b.
- «Fahrt hochladen» ist ein ruhiger Link (Chip am Handy, `LinkRow`) statt eines Knopfes mit Rand; die Seite zeigt Fahrten an, das Hochladen steht auch unter «Neu».
- Der englische Seitenschlüssel heisst jetzt «Strava rides|tab» (alle sechs Stellen); der alte Name «Wochenfahrten» steht in `ALTE_NAMEN`.
- **F7 (Zonen-Rechnung) ist nicht in diesem PR:** Ursache gefunden (`trimStreams` in `api/strava.js` zählt jede Messung ≤ 30 s Abstand, auch während Pausen, wenn Strava «in Bewegung» nicht liefert; bei ca. 3 % der Fahrten mit Puls ist die Summe der Zonen die verstrichene statt die Fahrzeit). Das ist ein `api/`-Thema mit eigenem Test auf der Backup-Kopie und kommt als eigener PR.
- Selbstprüfung: erklärt sich die Seite selbst, ist nichts überladen, ist nichts schlechter geworden? Besser: weniger Text über dem Inhalt, die Ansichten sind auffindbar; nichts Neues hinzugekommen.

## Entscheide (eigene Datei `docs/decisions/strava-fahrten-klarer.md`)
- 29.12.2026: Name «Strava-Fahrten», Zeit wie «Dauer», Ansichtsfeld am Handy, leere Werte weg (Noah «alle befunde lösen»).

## Stand im Plan (roadmap.md / vorhaben.md)
- nichts betroffen

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Handy: Auswerten › Wochenblick › Strava-Fahrten: Titel, kleiner Link «Fahrt hochladen», «258 Aktivitäten», Filter; die erste Fahrt mit km und Hm steht auf dem ersten Bildschirm.
2. «Zeilen ▾» antippen und «Kalender» wählen: der Kalender öffnet sich.
3. Das «?» antippen: oben steht «Gut zu wissen: Hier steht alles, was Strava aufgezeichnet hat …».
4. Laptop: eine Fahrt zeigt «Verstrichen 1 h 19» ohne Umbruch, keine Zellen mit «–».
