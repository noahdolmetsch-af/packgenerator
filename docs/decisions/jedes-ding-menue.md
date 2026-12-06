# Jedes Ding hat ein ⋯

06.12.2026 · Auftrag: Noah «1b 2a 3a 4b» (Thread «Alles mit einem Klick anpassen»), auf die Analyse vom 05.12.2026 nach der Frage «Heute baden oder Sauna?» nicht änderbar

- **1b: ein grosses Paket** statt Pilot und dann Ort für Ort. Es ist ein neues Thema, also lokal gebaut und am Ende ein PR (Block 4); es ist ein Daten-PR (Backup vorher, Test mit Kopie).
- **2a: ein Wächter mit Ratsche.** `src/lib/itemplaces.js` (`ITEM_PLACES`, wie `GROUP_PLACES`) nennt die Orte mit dem Menü, `tests/itemplaces.test.js` prüft sie, und `tests/itemmenu-basis.json` hält die Dateien, die eine Liste zeichnen und löschen, aber noch kein Menü haben. Die Liste darf nur kürzer werden; eine neue Datei ohne Menü macht den PR rot (verworfen: nur eine Regel ohne Test).
- **3a: Standardwörter sind änder- und löschbar** wie eigene; «Standardwörter zurückholen» bringt fehlende wieder (verworfen: feste Standardwörter).
- **4b: zwölf Wörter statt acht** (`MAX_OPTIONS`); ist die Karte voll, sagt sie es und bietet «Ersetzen» und «Löschen» an, statt ein Wort still abzuschneiden.
- **Das Muster:** jedes Ding, das ein Mensch angelegt oder gewählt hat, hat ein ⋯ mit immer denselben Verben in derselben Reihenfolge: Ändern, Ersetzen durch …, Kopieren, Verschieben, Ausblenden, Löschen (rot, zuletzt, mit Rückgängig). Es gibt nur, was für das Ding Sinn hat. Bausteine: `src/lib/ui/ItemMenu.svelte`, `src/lib/ui/itemverbs.js` (eine Stelle für Wörter und Reihenfolge), `MoreActions` mit `danger`, `sep`, `quiet`.
- **Selbst entschieden:** das ⋯ ist immer sichtbar, dazu Rechtsklick (Computer) und langes Drücken (Handy); bei Chips trägt nur das gewählte Wort das ⋯; «Ersetzen» und «Ändern» nehmen Haken und Vorhaben mit (gleiche Folge `replaceOption`); ein Wort mit Haken oder laufendem Vorhaben fragt vor dem Löschen im eigenen Fenster, ein Wort ohne Verlauf geht sofort und bietet Rückgängig an; «Kopieren» gibt es bei Wörtern nicht.
- **Verworfen:** die tote Liste «Challenge-Ideen» in Ich › Listen und Typen (keine Karte las sie, kein Editor); die Wörter werden auf der Karte selbst geändert.
