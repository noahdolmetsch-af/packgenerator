# Zahlen-Wächter: fünf Widersprüche der Training-Wochenzahlen sind behoben

Auftrag: Noah «ja» 06.12.2026 (Gesamtklicktest, Fund B1), Thread «Wochenplan-Vorschläge verlässlich machen». Nur Tests, keine Änderung an der App.

## Was ist neu
- Der Zahlen-Wächter (`tests/e2e/gesamttest/zahlen-waechter-seiten.spec.js`) hat fünf Einträge weniger in `KNOWN`: `erledigt-zeit-training`, `fehlt-training`, `fehlt-ziele`, `geplant-wochenplan`, `plan-einheiten-ziele`. Seit der Wochenrechnung (`src/lib/training/wochenzahlen.js`) stimmen Training, Wochenplan und Ziele mit der Handzählung überein.
- `tests/zahlen-bekannt-basis.json` ist um dieselben fünf Schlüssel kürzer (die Liste darf nur kürzer werden).
- Der Eintrag `geplant-woche` bleibt, mit dem Grund der Seite «Woche» (sie rechnet noch selbst, eigenes Paket).

## Was fällt weg oder rutscht tiefer
- nichts

## Selbst entschieden
- Der Wächter lief lokal mit allen drei Tests grün (Woche/Training/Wochenplan/Ziele, Touren, HFV/Schlaf), mit leerer Liste für die fünf Schlüssel.
- Nichts gelockert: keine Prüfung entfernt, nur Ausnahmen gestrichen.

## Entscheide
- Keine neuen (siehe `docs/decisions/wochenzahlen-eine-stelle.md`).

## Stand im Plan (roadmap.md / vorhaben.md)
- Fund B1: Ort Training erledigt und im Wächter scharf; Woche und Aktiv-Kopf folgen.
