# Zahlen-Wächter: fünf Ausnahmen für Training gestrichen

Folge von `docs/decisions/wochenzahlen-eine-stelle.md` (Noah «ja» 06.12.2026). Die Regel «die Liste der bekannten Widersprüche darf nur kürzer werden» (`docs/decisions/zahlen-eine-stelle.md`) ist hier angewendet: wer einen Widerspruch behebt, streicht den Schlüssel in `KNOWN` und in `tests/zahlen-bekannt-basis.json`. Gestrichen: `erledigt-zeit-training`, `fehlt-training`, `fehlt-ziele`, `geplant-wochenplan`, `plan-einheiten-ziele`. Offen bleiben die Seite «Woche» und der Kopf von Aktiv, die Touren und HFV/Schlaf.
