# Tour-Prüfung 2: eine Fahrzeit, zwei Temperaturen mit Namen, Nachtbrille

PR #<Nummer> · 30.11.2026 · Auftrag: Noah «1a 2a 3a» (Lösungen zu den drei offenen Punkten der Tour-Prüfung); Thread «Packen nach Taschen am Bike ausbauen»

## Was ist neu
- **Eine Fahrzeit:** die Zahl «Fahrzeit» auf der Karte der Strecke rechnet mit demselben Tempo wie «Fahrstunden: etwa … h» unter der Strecke (dein Tempo, das Tempo des Velos, lange Tage). Vorher stand dort immer die Standard-Schätzung (zum Beispiel 20 h 10 statt 17 h). Die Rechnung steht jetzt an einer Stelle (`src/lib/pack/tourpace.js`).
- **Zwei Temperaturen mit Namen:** im Wetter der Tour steht «Am Start, 6 bis 21 Uhr: –3–4 °C»; im Block entlang der Strecke «Unterwegs, kältester Punkt: 1 °C bei km …, etwa … Uhr».
- **Nachtbrille:** der Hinweis «Du fährst nach Sonnenuntergang» führt die Nachtbrille als eigene Zeile (mit «Hinzufügen», wenn sie nicht auf der Liste steht).

## Was fällt weg oder rutscht tiefer
- Nichts. Die Standard-Fahrzeit steht weiter dort, wo noch kein Tempo gelernt ist.

## Selbst entschieden
- «Am Start, 6 bis 21 Uhr» statt «ganzer Tag»: so lang ist das Fenster der Vorhersage im Code (6 bis 21 Uhr), also steht es so da.
- Die gespeicherte Zahl «Fahrstunden» (oben auf der Tour) wird nicht automatisch überschrieben; wer sie früher gesetzt hat, sieht dort weiter seine Zahl und unter der Strecke den Knopf «etwa … h als Fahrstunden übernehmen».
- Die Nachtbrille wird nicht in eine andere Kategorie verschoben (3b wurde nicht gewählt); sie bleibt, wo sie liegt, und erscheint trotzdem im Nacht-Hinweis.
- Daten: nichts neu gespeichert.
- Wächter: `tests/e2e/nachtfahrt.spec.js` (Nachtbrille, Fahrzeit mit eigenem Tempo); Einheiten `tests/tourpace.test.js`, `tests/nachtfahrt.test.js`.

## Entscheide (eigene Datei `docs/decisions/tour-pruefung-zwei.md`)
- 30.11.2026: eine Fahrzeit, Temperaturen mit Namen, Nachtbrille im Nacht-Hinweis (Noah «1a 2a 3a»)

## Stand im Plan (roadmap.md / vorhaben.md)
- Nichts geändert.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Eine geplante Tour mit GPX öffnen: die Fahrzeit über dem Profil und «Fahrstunden» darunter sind dieselbe Fahrt.
2. Unter «Wetter für diese Tour»: «Am Start, 6 bis 21 Uhr» und (mit Strecke) «Unterwegs, kältester Punkt».
3. Eine Tour in die Nacht: die Nachtbrille steht im Hinweis «Du fährst nach Sonnenuntergang».
