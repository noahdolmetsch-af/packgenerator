# Gipfelbuch: Vorschläge zügig abarbeiten

PR (Nummer folgt) · 09.12.2026 · Auftrag: Noah «1a 2a 3a 4b» und «gipfelbuch jetzt» (Thread «Gipfelbuch ausbauen», Punkte 1, 4 und 5 aus seinem Bild vom 08.12.)

## Was ist neu
- Gipfelbuch › «In deinen Fahrten gefunden»: unter den ersten drei Vorschlägen steht der Knopf «Weitere 10 zeigen» (`foundShown`, Zehnerschritte) mit dem Rest als Text.
- Ein Vorschlag ohne Ortsnamen heisst «Höchster Punkt der Fahrt · 814 m»; die kleine Zeile nennt Sportart, den nächsten Ort des Katalogs («nahe …», `nearName` in `src/lib/gipfelkatalog.js`, bis 3 km) oder den Anstieg der Fahrt, den Titel und den Tag.
- Ab sechs Vorschlägen: «Alle unter 1’000 m weglegen (n)» mit der Wahl 500 / 1’000 / 1’500 m. Ein Tipp legt alle tieferen weg (auch ihre weiteren Fahrten), «Rückgängig» holt sie zurück. Vorschläge, die zu einem Ort im Buch gehören («Wieder bei …»), bleiben.

## Was fällt weg oder rutscht tiefer
- Die Sportart steht nicht mehr im fetten Titel der Zeile, sondern in der kleinen Zeile darunter.

## Selbst entschieden
- Grenzen 500, 1’000, 1’500 m (Standard 1’000, so wie Noah es vorgeschlagen sah); der Knopf erscheint erst ab sechs Vorschlägen.
- Ohne bekannten Ort in der Nähe steht nur «Höchster Punkt der Fahrt»; ein Ort wird nie geraten.
- Fertig-Regel: keine neue Seite; die Funktionen stehen in der bestehenden Liste, `features.js` und `app-stand.md` bleiben gleich.
- Selbsterklärend geprüft: die Liste wird kürzer und die Titel sagen, was sie sind.

## Entscheide (eigene Datei `docs/decisions/<name>.md`)
- 09.12.2026: Vorschläge in Zehnerschritten, Name «Höchster Punkt der Fahrt», Sammel-Weglegen – `docs/decisions/gipfelbuch-vorschlaege.md`

## Stand im Plan (roadmap.md / vorhaben.md)
- Gipfelbuch ausbauen: Punkte 1, 4, 5 vom 08.12. erledigt.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Gipfelbuch › «Ansehen» bei den Vorschlägen › «Weitere 10 zeigen»: zehn Zeilen mehr.
2. Eine Zeile ohne Namen heisst «Höchster Punkt der Fahrt».
3. «Alle unter 1’000 m weglegen» und gleich «Rückgängig».
