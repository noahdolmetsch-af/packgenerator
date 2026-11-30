# Update-Fenster: ein Fenster nach jedem Update statt der Karte auf Heute

Noah 30.11.2026 (Thread «Alle Releases mit Testanleitung auflisten»), Frage «ich dachte, wir hatten definiert, dass ein popup bei jedem neuen release die neuen features ankündigt», Antwort «1b 2b 3a 4a 5a» (17:02).

Anlass: Noah erwartete nach einem Update ein Fenster, die App zeigte nur die Karte unter den Chips auf Heute (Testrunde 27.11.), die man übersehen kann und die nur auf Heute stand.

| Frage | Antwort | Folge |
|---|---|---|
| 1 Wann und wo | **b** auf jeder Seite, bei jeder neuen Version (nicht einmal am Tag) | das Fenster hängt an der App (`src/lib/know/NeuFenster.svelte`), nicht an Heute |
| 2 Inhalt | **b** die drei neuesten Neuheiten, je mit PR, erstem Testschritt, «Zeig mir», «Klappt», «Klappt nicht»; der Rest unter «Alle» | wie die Karte vom 27.11., nur im Fenster |
| 3 Schliessen | **a** «Fertig» (Hauptknopf) und «Später» | «Fertig» schliesst für diese Version; «Später» holt es nach einer Stunde beim nächsten Öffnen zurück (Regel 19 der Fenster zum Einchecken, `clear/CheckWindow.svelte`); ✕, Escape und Zurück zählen als «Später» |
| 4 Karte auf Heute | **a** fällt weg | `NewsBanner.svelte` und `NeuBanner.svelte` sind gelöscht |
| 5 Schalter | **a** bleibt | Ich › Was ist neu: «Meldung nach Updates zeigen», Standard an; er bringt das Fenster auch nach «Fertig» zurück |

Nebenbedingungen:
- **Nie von selbst neu laden** (Regel vom 27.11.2026): das Fenster lädt nichts neu und öffnet sich nur auf einem App-Start, nach 2,5 Sekunden.
- **Nie über etwas, womit die Person gerade arbeitet:** ein anderes Fenster, eine laufende Tour, ein Feld mit Cursor, eine laufende Aufnahme, eine versteckte Seite. Dann fragt das Fenster alle 15 Sekunden noch einmal (acht Mal) und kommt beim nächsten Start.
- Nach 7 Tagen geht das Fenster von selbst (wie die Karte).

Ersetzt: die Karte «Neu seit deinem letzten Besuch» auf Heute (Noah 27.11.2026 «1b 2a 3b 4b 5a», `docs/decisions/testrunde.md`) und die schmale Zeile vom 13.10.2026 («3a»). Das Fenster «Nach Update» (`NeuSeitSheet.svelte`) bleibt, es hängt an der Karte «N Neuheiten seit …» am Ende von Heute.
