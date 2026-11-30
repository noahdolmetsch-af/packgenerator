# Heute startet seine Abfragen gleichzeitig (Tempo, Paket 3b)

PR folgt · 30.11.2026 · Auftrag: Noah 30.11.2026 «Tempo-Pakete: Datenbank beim Start … fortfahren» und «zuerst die Absprache mit dem Heute-Thread suchen» (Thread «App doppelt so schnell machen», Ziel «schneller, so schnell als möglich»); Absprache mit dem Thread «Heute in Bausteine aufteilen»: Home.svelte ist frei, kein offener PR berührt es

## Was ist neu
- **Nichts Sichtbares geändert, nur die Reihenfolge der Abfragen beim Start.** `Home.svelte` wartete mit `!!$tripsQ && !!$itemsQ && !!$bikesQ && …` auf zehn Datenbank-Abfragen. Ein `&&` abonniert den nächsten Speicher erst, wenn der vorige geantwortet hat; so reihten sich die zehn Lesungen hintereinander auf. Neu liest `loaded`/`ready` alle Speicher in einem Zug (`[…].every(Boolean)`), die Abfragen laufen zusammen. Zwei Zeilen, gleiche Bedingung.
- **Gemessen** (Handy 390 × 4, Noahs Backup nur privat, Zeitlinie jeder Abfrage per Messmarke): vorher begann die Abfrage der Reihe nach bei 2.4, 3.4, 3.9, 4.1, 4.3 und 5.0 s, alle waren nach rund 5.0 s fertig; nachher beginnen alle bei 2.0–2.8 s und sind nach rund 3.9–4.8 s fertig (die drei grössten Tabellen Aufgaben, Notizen und Besuche brauchen allein 1.4–2 s). Letztes gemaltes Element der ersten Seite im selben Lauf gegen den Stand ohne Änderung, 3 Paare abwechselnd: 5.88 / 5.91 / 5.84 s → 5.32 / 5.38 / 5.76 s (rund 0.4 s früher, im dritten Paar kaum). Ein kleiner Baustein.

## Was fällt weg oder rutscht tiefer
- nichts

## Selbst entschieden
- Keine neue Funktion, daher keine Fertig-Regel-Teile; keine Bilder (nichts Sichtbares: dieselbe Bedingung, dieselbe Reihenfolge der Abschnitte).
- Die Messmarken für die Zeitlinie waren nur im lokalen Messbau, nicht im PR.
- Die Aufteilung von `ready` in einzelne Bausteine (jeder zeigt sich mit seinen Daten) bleibt offen: der Heute-Thread findet sie ok, sie ändert aber die Reihenfolge, in der Dinge erscheinen, und braucht reservierten Platz, damit nichts springt.

## Entscheide (eigene Datei `docs/decisions/heute-liest-gleichzeitig.md`)
- 30.11.2026: auf Heute werden mehrere Speicher nie mit `&&` hintereinander abonniert, sondern in einem Zug gelesen.

## Stand im Plan (roadmap.md / vorhaben.md)
- Tempo «so schnell als möglich»: Paket 3 (Datenbank beim Start) in zwei Teilen (Velo-Fahrten einmal lesen, Heute liest gleichzeitig); offen: die Tabellen Aufgaben, Notizen, Besuche (je 0.3–2 s), Kilometerbuch (ca. 0.8 s), Touren, `ready` aufteilen.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. App ganz schliessen und neu öffnen: Heute zeigt Gruss, Karten und Woche wie vorher, nichts springt.
2. Eine Aufgabe anlegen oder eine Fahrt ändern: Heute zeigt die Änderung sofort.
