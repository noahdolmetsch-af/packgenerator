# Wackler: «Karte der App» (karte-skizze) wartet, bis die Seite gewechselt hat

Auftrag: Noah «1a 2a 3a» 05.12.2026 (jeder rote Test mit seiner Ursache). Gemeldet vom Skitouren-Thread: `tests/e2e/karte-skizze.spec.js:40` einmal rot in PR 2140, beim Wiederholen grün (stand schon länger auf der Beobachtungsliste). Nichts Sichtbares in der App geändert, nur ein Test.

## Was ist neu
- `tests/e2e/karte-skizze.spec.js`: Nach dem Tipp auf eine Seite der Mind-Map wartet der Test, bis die Karte wirklich verschwunden ist, bevor er die Adresse der Karte wieder öffnet. Die neue Seite lädt später; steht die Karte noch da, baut eine Adresse zurück zur Karte sie nicht neu auf, die Mind-Map bleibt gewählt, und «Liste» ist nie gedrückt (10 s Frist, 24 Mal «false»).

## Was fällt weg oder rutscht tiefer
- nichts

## Selbst entschieden
- Wie bei pinmarks:43 und dem Zurück-Schritt: auf den Zustand der NEUEN Seite warten, nie eine Frist verlängern oder die Prüfung lockern. Die Prüfung am Ende («die Liste ist wieder die erste Ansicht») bleibt unverändert.

- Lokal nicht nachstellbar: vor und nach der Änderung je 15 von 15 Läufen grün bei 6 gleichzeitigen Läufern. Die Ursache ist aus dem Fehlerbild abgeleitet (Zeile 40, nach dem Zurückgehen, 24 Mal «false» in 10 s, Karte blieb auf «Mind map»), nicht am Fehler selbst belegt; die Zeile ist harmlos (sie wartet nur auf einen Zustand, der ohnehin eintritt). Bleibt der Test danach rot, geht er wieder auf die Beobachtungsliste.

## Entscheide (für decisions.md)
- keine neuen

## Stand im Plan (roadmap.md / vorhaben.md)
- unverändert

## Prüfschritte (nach dem Merge)
Nichts Sichtbares geändert. `karte-skizze.spec.js` ist in den nächsten vollen Prüfungen beim ersten Versuch grün.
