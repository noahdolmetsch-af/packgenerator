# Auswerten › Verlauf: der Dank nach «Als Grenze übernehmen» bleibt stehen

PR #1977 · 01.12.2026 · Auftrag: Training-Thread über den Koordinator (HF5 war auf main rot)

## Was ist neu
- In `src/pages/AuswertenVerlauf.svelte` verschwand die Zeile «Der Hinweis meldet sich jetzt ab …» gleich nach dem Tippen auf «… als meine Grenze nutzen». Der Grund: nach dem Speichern ist die eigene Grenze die neue Grenze, `learnLimit` antwortet dann nichts mehr («kein Vorschlag, wenn sich nichts ändert»), und die Zeile hing an diesem Vorschlag. Sie war nur so lange zu sehen, bis die Datenbank-Abfrage nachzog; je nach Takt gar nicht (HF5 in `tests/e2e/hfv-hinweis.spec.js:99`: auf main allein mit einem Arbeiter grün, unter Last 4 von 6 rot; mit dem Fix 54 von 54 grün auf Handy und Computer).
- Jetzt hängt die Zeile am übernommenen Wert (`adopted`), nicht mehr am Vorschlag: sie bleibt stehen, bis man die Seite verlässt.

## Was fällt weg oder rutscht tiefer
- nichts.

## Selbst entschieden
- Keine neue Neuigkeits-Zeile, keine Entscheidungsdatei: ein Fehler in einer Bestätigungszeile, kein neuer Weg. Alle Texte sind unverändert.

## Stand im Plan (roadmap.md / vorhaben.md)
- keine Änderung.
