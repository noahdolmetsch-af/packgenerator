# Ein Kommentar zu jeder Neuheit

PR #<Nummer> · 05.12.2026 · Auftrag: Noah «1-5a» (Punkt 4a Kleinkram-Liste; Thread «Merken und Kleinkram aufräumen»)

## Was ist neu
- Unter jeder Neuheit (im Fenster nach einem Update und in Ich › Was ist neu) steht neben «Klappt» und «Klappt nicht» der Knopf «Kommentar» (`src/lib/know/TestRow.svelte`, `data-test-comment`). Er öffnet das Fenster von «Verbessern» mit der Neuheit drin; der Eintrag steht im Logbuch mit «Release …» und PR-Nummer. Er zählt nicht als Antwort.

## Was fällt weg oder rutscht tiefer
- nichts.

## Selbst entschieden
- **Ein Kommentar pro Neuheit, nicht pro Testschritt:** der Plan vom 27.11. nannte beides; ein Knopf je Schritt würde die Zeilen überladen, den Schritt schreibt man in den Satz.
- **Art «Gut so» vorgewählt**, damit ein Kommentar kein Auftrag wird; man kann die Art im Fenster ändern.
- **Kein eigener Teil «Kommentare kopieren»:** «Auftrag kopieren» im Logbuch trägt Release und PR schon.
- **Fertig-Regel:** eine Erweiterung einer bestehenden Funktion («Testrunde»), keine neue Seite; Absprung, Wissen und Leerzustand sind die der Testrunde.

## Entscheide (eigene Datei `docs/decisions/kommentar-pro-neuheit.md`)
- 05.12.2026: Noah «1-5a»

## Stand im Plan (roadmap.md / vorhaben.md)
- Alle Releases in der App: Kommentar pro Neuheit erledigt (offen war nur dieser Teil).

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Ich › Darstellung › Bedienung: «Verbessern» einschalten. Ich › Was ist neu öffnen, unter einer Neuheit «Kommentar» antippen.
2. Einen Satz schreiben, speichern: Ich › Logbuch zeigt den Eintrag mit «Release …» und PR; die Neuheit hat weder «Klappt» noch «Klappt nicht».
