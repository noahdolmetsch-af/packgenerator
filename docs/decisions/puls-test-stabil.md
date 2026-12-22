# Puls-Test stabil gegen langsames Netz

Ein Wackler (Regel 7, «Wackel-Wächter») wird am selben Tag stabilisiert: `tests/e2e/meditation-puls.spec.js` `open()` lädt die Daten jetzt zuerst (Neuladen auf `#/flow`) und geht dann per Hash zur Sitzungsseite, statt auf der Sitzungsseite neu zu laden. Die App ist unverändert; sie fragt die Uhr pro Sitzung höchstens einmal gleichzeitig (`loadMedPuls`, gemergt in PR 2645). Die Erwartung des Tests bleibt gleich (nie gelockert).
