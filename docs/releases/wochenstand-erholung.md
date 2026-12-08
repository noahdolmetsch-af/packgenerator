# Erholung in der Wochenzeile

PR #<Nummer> · 07.12.2026 · Auftrag: Noah «1-5a» (Thread «App-Aufbau als Übersicht zeigen», Vorschlag 3 der Ansicht «Was ein Haken auslöst»)

## Was ist neu
- Die ruhige Zeile auf der Wochenkarte von Heute (Sonntag 17 Uhr bis Montag 12 Uhr) nennt jetzt auch «Erholung an N Tagen»: die Tage der Woche mit einem Haken einer Sportart im Ring «Erholung» (zum Beispiel Sauna), je Tag einmal gezählt.
- Ohne einen solchen Haken fehlt der Teil einfach, wie bei Draussen und Meditation.

## Was fällt weg oder rutscht tiefer
- nichts. Die Zeile wird höchstens um einen Teil länger.

## Selbst entschieden
- Erholung zählt weder als Training noch in den Wochenstunden: Die Zeile sagt nur, dass sie stattgefunden hat, ohne Wertung (Regel: nur zum Anschauen).
- Gerechnet in derselben Stelle wie Draussen und Meditation (`weekStand` in `src/lib/home/wochenstand.js`), keine neue Rechnung neben der gemeinsamen Wochenrechnung.
- Kein neuer Block, nur ein Teil der bestehenden Zeile (Inhalt zuerst).
- Selbst-Erklärung: erklärt sich selbst, nichts überladen, nichts schlechter geworden. Am Handy bricht die Zeile in drei Zeilen um, nur wenn alle drei Teile da sind.

## Entscheide (eigene Datei `docs/decisions/wochenstand-erholung.md`)
- 07.12.2026: Erholung in die Wochenzeile (Noah «1-5a»).

## Stand im Plan (roadmap.md / vorhaben.md)
- keine Änderung

## Prüfschritte (nach dem Merge auf der echten Seite)
1. In einer Woche an zwei Tagen «Sauna» abhaken.
2. Am Sonntag nach 17 Uhr Heute öffnen: auf der Wochenkarte steht «Erholung an 2 Tagen» nach Draussen und Meditation.
3. Eine Woche ohne Sauna-Haken: der Teil fehlt.
