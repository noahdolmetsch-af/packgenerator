# Orte bei den Favoriten

Auftrag: Noah (13.12.2026 10:40, im Thread «Routenbuch für das Hope1000 erstellen») «Als Nächstes kommt der Stern in die Einkehr, die Live-Navigation und die Favoriten» (Thread «Lieblingsinhalte besser sichtbar machen»)

Ein Thema, ein PR. Keine Datenänderung: liest den Wert `ort-sterne` (Routenbuch-Stern); die Entfernung eines Sterns geht über dieselbe Stelle `updateStars`.

## Was ist neu
- **Gruppe «Orte»** (`src/lib/quick/FavOrte.svelte`) unter der Liste auf der Seite Favoriten: Essen, Wasser, Betten und Läden mit Stern, Muss zuerst. Zweite Zeile: Art des Sterns, Art des Ortes, deine Notiz.
- Tipp auf die Zeile öffnet die Karte, ein Telefonknopf ruft an (nur mit Nummer), «⋯» nimmt den Stern weg (mit Rückgängig).

## Was fällt weg oder rutscht tiefer
nichts.

## Selbst entschieden
- Prüfregel (Block 1): (1) erklärt sich selbst: Überschrift «Orte», ein Satz darunter, Symbol je Art. (2) Nichts überladen: die Gruppe fehlt ganz, solange kein Ort einen Stern hat; sie steht unter der Liste, nicht darüber. (3) Nichts schlechter: Liste, Kacheln und Chips bleiben, wie sie sind.
- Orte stehen nicht in «Oft gebraucht», Chips und Seitenleiste (es sind Dinge einer Strecke, keine Seiten).
- Beim Bearbeiten der Favoriten (Stift) steht die Gruppe nicht, damit nur die Liste sortiert wird.
- Details: `docs/decisions/favoriten-orte.md`.

## Entscheide (eigene Datei `docs/decisions/favoriten-orte.md`)
- 13.12.2026: Orte nur lesen, die Art des Sterns und der Edge-Export bleiben beim Routenbuch.

## Stand im Plan (roadmap.md / vorhaben.md)
- Favoriten: vierte Runde (nach «besser sichtbar»): Orte aus dem Routenbuch sind drin. Offen: nichts.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. In einem Rennen das «Routenbuch» öffnen und einem Ort einen Stern geben.
2. «Favoriten» öffnen: unter der Liste steht die Gruppe «Orte» mit dem Ort. Ein Tipp öffnet die Karte; hat er eine Nummer, ruft der Telefonknopf an.
3. «⋯» › «Löschen» nimmt den Stern weg; «Rückgängig» bringt ihn zurück. Ohne Stern fehlt die Gruppe ganz.
