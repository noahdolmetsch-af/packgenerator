# TrainingPeaks jede Woche auswählen (Teil 1)

PR #<Nummer> · 13.12.2026 · Auftrag: Noah «1-5a» (Thread «Trainingswoche jede Woche leicht anpassen»), Teil 1 von zwei

## Was ist neu
- TrainingPeaks schreibt seine Einheiten nicht mehr von selbst in den Plan. Der Kalender wird weiter geholt, die Einheiten ab heute liegen aber als **Angebot** auf dem Gerät (`offers` im Eintrag `trainingpeaks`).
- In «Woche planen» steht über den Tagen der Block «Aus TrainingPeaks»: jede angebotene Einheit der Woche mit Häkchen, Tag, Zeit, Länge und einer Begründungszeile. Die Vorauswahl (`src/lib/training/tpauswahl.js`) macht dieselbe Woche immer gleich: höchstens 3 harte Tage, nie zwei harte Tage hintereinander (Tennis, Eishockey und Intervalle zählen), eine lange Einheit nur auf einen Tag mit Platz, die Stunden der Woche und höchstens 40 % Velo als Grenze. Verschoben, gekürzt oder weggelassen wird nur mit Grund.
- Ein Tipp auf eine Einheit öffnet das Fenster «In die Woche legen» (Tag, Uhrzeit, Länge); «n Einheiten übernehmen» (auch «Alle übernehmen») legt die angekreuzten in den Plan, mit Rückgängig. Die anderen bleiben angeboten.
- Auf der TrainingPeaks-Karte (Ich › Verbindungen) schaltet «Jede Woche die Einheiten auswählen» zwischen dem neuen Weg und dem alten («alles gleich übernehmen») um.
- Beim ersten Abruf werden Einheiten, die TrainingPeaks in den Plan geschrieben hat und die niemand angefasst hat (kein Haken, nicht geändert), wieder zum Angebot; abgehakte und von Hand geänderte bleiben im Plan.

## Was fällt weg oder rutscht tiefer
- Das automatische Einfügen aller TrainingPeaks-Einheiten in den Plan (nur noch mit dem Schalter «alles gleich übernehmen»).

## Selbst entschieden
- Standard ist «jede Woche auswählen» (Noah «1a»); der alte Weg bleibt als Schalter, damit niemand ohne Plan dasteht.
- Das Fenster pro Einheit ist hier das bestehende Fenster «In die Woche legen» (Tag, Zeit, Länge). «Ersetzen durch eine andere Sportart», «Diese Woche weglassen» mit Grund und «Training oder Erholung» folgen im nächsten Paket (Teil 1b), «Mein Mix», «Ziele diese Woche» und die Sonntags-Erinnerung in Teil 2.
- Der Velo-Anteil ist vorläufig fest bei 40 %; «Mein Mix» macht ihn einstellbar.
- Die Einträge `offers`/`declined` bleiben auf dem Gerät wie der Link (`TP_KEY` ist Geräteeinstellung: nicht in Sicherung und Abgleich).
- Alte Tests (`trainingpeaks*.test.js`, `tp-freier-tag.test.js`, `tp-doppelt-weg.spec.js`, `trainingpeaks.spec.js`) prüfen den alten Weg und setzen dafür `pick: false` bzw. den Schalter aus; nichts gelockert.
- Selbst-Erklärung: der Block sagt selbst, was er vorschlägt und warum; er steht nur, wenn TrainingPeaks etwas anbietet.

## Entscheide (eigene Datei `docs/decisions/trainingpeaks-auswahl.md`)
- 13.12.2026: TrainingPeaks nur als Angebot, jede Woche auswählen (Noah «1-5a»).

## Stand im Plan (roadmap.md / vorhaben.md)
- keine Änderung

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Ich › Verbindungen, Karte TrainingPeaks: «Jede Woche die Einheiten auswählen» ist an; «Neu abrufen».
2. Training › Woche: es stehen keine neuen TrainingPeaks-Einheiten im Plan.
3. Woche planen: Block «Aus TrainingPeaks» mit Häkchen und Begründung; eine Einheit antippen und ändern; «n Einheiten übernehmen».
4. Die Einheiten stehen auf ihren Tagen; Rückgängig nimmt sie wieder heraus.
