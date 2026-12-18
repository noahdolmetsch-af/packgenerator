# Sammlungen und Notizen bei der Merkliste der Tourenvorschläge

PR folgt · 18.12.2026 · Auftrag: Noah «1a und b», «3a» (Thread «Beste Tourenplanung aller Welten skizzieren»)

## Was ist neu
- Eine gemerkte Tour liegt in höchstens einer **Sammlung** deiner Wahl (oder in keiner). Auf der Tour: Knopf «In eine Sammlung legen» (Fenster: keine, eine bestehende oder «Neue Sammlung …»), dasselbe im ⋯-Menü der Karte.
- Über der Merkliste eine Chip-Reihe: «Alle gemerkten (n)», jede Sammlung mit ihrer Zahl, «Ohne Sammlung». Sammlungen lassen sich umbenennen und löschen (Chip antippen, dann «Sammlung umbenennen» / «Sammlung löschen»; auch Rechtsklick oder langer Druck auf den Chip). Beim Löschen fragt die App, wohin die Touren gehen («Ohne Sammlung» steht vorne), danach gibt es Rückgängig. Keine Tour verlässt die Liste.
- Zu jeder gemerkten Tour ein Feld «Deine Notiz» (speichert beim Verlassen des Felds, leer = weg). Sammlung und Notiz stehen auch auf der Karte in der Merkliste.
- **Neue Daten:** die bestehende Einstellung `tourmerkliste` bekommt zwei neue Felder, `groups` (Tour → Sammlung) und `notes` (Tour → Notiz). Eine alte Zeile (nur `saved`) wird wie «keine Sammlung, keine Notiz» gelesen; jede Änderung behält die Felder, die sie nicht anfasst (vorher überschrieb das Merken die ganze Zeile). Die Daten reisen mit dem Backup.
- Die Schlüssel sind Text, darum passt auch eine Skiroute («sk-12») hinein; die Anzeige der Skirouten folgt, sobald der Skitouren-Thread sein Merken anbindet (`skiRouteById` liegt schon auf main).

## Was fällt weg oder rutscht tiefer
- nichts. Die Merkliste ist wie vorher; die Chip-Reihe erscheint erst, wenn es eine Sammlung gibt.

## Selbst entschieden
- Eine Sammlung je Tour (einfach, «Ohne Sammlung» als Vorgabe, wie bei den gemerkten Wochen); eine Sammlung gibt es, solange eine gemerkte Tour darin liegt (kein leerer Ordner).
- Nimmt man eine Tour von der Liste, geht sie aus ihrer Sammlung, die Notiz bleibt (kommt sie zurück, ist sie wieder da).
- «Stand» (Idee, Geplant, Gefahren) und gespeicherte Suchen kommen als eigenes Paket, weil sie einen Abgleich mit deinen Fahrten brauchen und eigene Bilder.
- Prüfung (Block 1): erklärt sich selbst, ja (Knopf und Fenster nennen, was passiert); nichts überladen, ja (Chip-Reihe nur mit Sammlung, Notizfeld nur bei gemerkten Touren); nichts schlechter, ja (alte Merkliste unverändert, getestet mit einer Kopie deines Backups).

## Entscheide (eigene Datei `docs/decisions/vorschlag-anstiege.md`, gilt für alle Pakete der Skizze)
- 17.12.2026: Noah «1a und b» (Sammlungen/Favoriten), «3a» (neue Daten, Test mit Backup-Kopie).

## Stand im Plan (roadmap.md / vorhaben.md)
- «Beste Tourenplanung»: Paket 3 gebaut (ohne «Stand» und gespeicherte Suchen).
