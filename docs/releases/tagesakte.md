# Tagesakte: alles von einem Tag auf einem Blatt

PR (Nummer folgt, steht nach dem Öffnen im Titel) · 29.12.2026 · Auftrag: Noah «alle Ideen 1-9, 2c» (Thread «Tür «Was die App über dich weiss» bauen», Paket A, Idee 2)

## Was ist neu
- Im Fenster eines angetippten Tages (Form und Erholung › Verlauf, Antworten und Mittel, Tage der Haken, Messwerte, Gewicht, Stimmung im Tagebuch, Wirkungsgrad, Ausdauer-Check, Hausrunde) und im Tagesblatt der Woche steht «Alles von diesem Tag ansehen».
- Das Fenster zeigt: Körper (Nacht auf diesen Tag, HFV, Ruhepuls, Schritte, Zonenminuten; die ersten drei mit deiner üblichen Spanne), Gemacht (Aktivitäten mit Weg zu ihrer Seite, Haken, Draussen-Minuten), deine Antworten, Wetter und Termine und den Ruhe-Vorschlag des Tages. «Tag davor» und «Nächster Tag» gehen weiter.
- Code: `src/lib/tagesakte/` (`akte.js` stellt zusammen, `lesen.js` liest, `Tagesakte.svelte` zeichnet); es lädt erst beim Tipp.

## Was fällt weg oder rutscht tiefer
- nichts.

## Selbst entschieden
- Zwei Dateien stehen in `allowed` des Wächters `tests/zahlen-stellen.test.js` (`akte.js`, `Tagesakte.svelte`): sie nennen die übliche Spanne über `normalOf`/`placeIn`/`WORD` der gemeinsamen Stelle und rechnen nichts neu. Der Test `tests/e2e/tagesakte.spec.js` zählt von Hand nach (Ruhepuls 64 über der Spanne).
- «Was die App an dem Tag sagte» zeigt nur den Ruhe-Vorschlag mit deiner Antwort, weil die übrigen Sätze der App nicht gespeichert sind (siehe Entscheid).

## Entscheide (eigene Datei `docs/decisions/tagesakte.md`)
- 29.12.2026: Tagesakte (Idee 2, Antwort 2c) als Knopf im Tages-Fenster, nicht als eigene Seite.

## Stand im Plan (roadmap.md / vorhaben.md)
- keine Änderung.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Form und Erholung › Verlauf: einen Tag antippen, «Alles von diesem Tag ansehen» tippen.
2. «Tag davor» tippen: ein anderer Tag mit eigenen Werten.
