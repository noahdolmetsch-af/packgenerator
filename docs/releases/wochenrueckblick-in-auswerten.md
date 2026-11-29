# Der Wochenrückblick zieht ans Ende von Auswerten › Woche

PR (Nummer folgt) · 29.11.2026 · Auftrag: Noah «1b 2b 3a 4a 5a» vom 27.11.2026 (Planen und Rückschau vereinen; Thread «Abhaken auf einen Blick verbessern»), Schritt 1 von vier

## Was ist neu
- Der **Wochenrückblick** (fünf Zahlen, Rhythmus und Vergleich, Körper diese Woche, Deine Antworten, Notiz und nächstes Ziel, ältere Wochen) steht jetzt am Ende von **Auswerten › Woche**, mit eigenem Wochen-Schalter ‹ › (`?w=<Tag>`). Der Bericht darüber behält seinen Zeitraum (Woche, Monat, Jahr, Alles).
- Die alte Adresse `#/flow/review` und alle Links zum Wochenrückblick (Aktiv, Heute «Deine Woche», Geschafft, Training, Woche, Wetter, die Beobachtungen) führen dorthin. Die Unterseiten `#/flow/review/obs` und `/tile` («Alle Zahlen dahinter», «Verlauf und alle Zahlen») bleiben.
- Auf Aktiv entfällt die doppelte Zeile «Alle Auswertungen» (der Link «Wochenrückblick» führt zum selben Ort).

## Was fällt weg oder rutscht tiefer
- Die eigene Seite «Wochenrückblick» entfällt: ihr Inhalt steht unverändert unten in Auswerten › Woche. Der Wochenrückblick rutscht damit hinter die Karten und den Bericht von Auswerten › Woche.

## Selbst entschieden
- Der Wochenrückblick steht **unter** dem Bericht (Inhalt zuerst, die Seite beginnt mit «Dein Tag und deine Woche»), nicht darüber, und lädt erst, wenn die Seite aufgeht.
- Die Aktiv-Links werden erst in Schritt 2 auf zwei gekürzt (Planen und Auswerten), wenn die Trainingspläne Reiter von Planen sind; sonst gingen Trainingspläne und Mein Trainingsplan von Aktiv aus verloren.
- Fertig-Regel: kein neuer Eintrag in `features.js` (der Wochenrückblick ist dieselbe Funktion, `f.weekreview` zeigt auf die neue Adresse), kein neues «Gut zu wissen».
- Style-Wächter: der Kreis neben «Bewegung» im Rückblick nimmt Radius 4 statt 3 (die feste Leiter), der Titel die Schriftgrösse «Abschnitt».

## Entscheide (eigene Datei `docs/decisions/wochenrueckblick-in-auswerten.md`)
- 27.11.2026: 3a, der Wochenrückblick zieht in Auswerten › Woche.

## Stand im Plan (roadmap.md / vorhaben.md)
- Planen und Rückschau vereinen: Schritt 1 von 4 gebaut (Wochenrückblick), offen: Planen-Reiter, Geschafft als Fenster, Aktiv-Links auf zwei.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Aktiv › «Diese Woche» › «Wochenrückblick» antippen: Auswerten › Woche öffnet sich, der Rückblick steht am Ende.
2. Im Rückblick ‹ antippen: die Woche davor, der Bericht darüber bleibt.
3. Eine alte Adresse `#/flow/review` aufrufen: sie führt zu Auswerten › Woche.
