# Sportart-Seiten: der richtige Zeitraum und dein Rhythmus

PR (folgt) · 21.12.2026 · Auftrag: Noah «alle reparaturen und vorschläge, und diese auch» (Thread «Auswerten und Trainingsfortschritt live prüfen»), Funde B1–B4

## Was ist neu
- **B1:** Die Seite einer Sportart öffnet auf dem Jahr und übernimmt den Zeitraum, den du im Sportjahr gewählt hast (`enterPage(…, { from, mode })` in `zeitraum.svelte.js`); wer dort selbst wählt, behält seine Wahl.
- **B2:** Neue Karte «Rhythmus dieser Sportart» (Einheiten pro Woche, üblicher Abstand, Wochen in Folge, Wochentage; letzte 26 Wochen; `sportrhythmus.js`), auch für Gym, Yoga, Sauna.
- **B3:** «Vor und nach einer Tour» nennt die Touren mit Namen und Datum.
- **B4:** Unter Fitness, Müdigkeit und Form steht, dass die Zahlen Belastungspunkte pro Tag im Mittel sind.

## Was fällt weg oder rutscht tiefer
- nichts. (Die Sportart-Seite öffnet nicht mehr auf der Woche, solange du dort nichts gewählt hast.)

## Selbst entschieden
- Selbsterklärend: die Karte steht unter den Bestwerten (Inhalt zuerst), sagt in einer Zeile, was sie zählt, und bewertet nichts. Die Wahl der Zeile «Rhythmus» (26 Wochen) ist meine, `RHYTHM_WEEKS`.

## Entscheide (eigene Datei `docs/decisions/klicktest-sportart.md`)
- 21.12.2026: Eine Sportart-Seite startet auf dem Jahr.

## Stand im Plan (roadmap.md / vorhaben.md)
- Auswerten verbessern: Funde B1–B4 des Live-Klicktests behoben.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Auswerten › Sportjahr › Monat wählen, eine Sportart öffnen: «Monat» bleibt.
2. Karte «Rhythmus dieser Sportart» auf einer oft abgehakten Sportart.
3. Vor und nach einer Tour: Namen in der Liste.
