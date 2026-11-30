# «Warum» pro Update und «Das hat sich hier geändert»

PR (offen) · 30.11.2026 · Auftrag: Noah «1a 2a 3a 4a 5a» auf die fünf Vorschläge zu «vergangene Updates besser dokumentieren» (Thread «Alle Releases mit Testanleitung auflisten»), Paket A von drei

## Was ist neu
- **«Warum» und «Das hast du entschieden»** unter jedem Update in Ich › Was ist neu (auch bei der neuesten Karte): der erste Punkt der Entscheid-Datei (`docs/decisions/<name>.md`) und die Zeile «Auftrag» der Release-Datei (`docs/releases/<name>.md`: Datum, Noahs Antwort, Thread). `scripts/news.mjs` liest sie beim Bau (`parseWarum`) in `src/lib/news/warum.gen.js` (nicht in git, wie `ohne.gen.js`); die Datei lädt nur mit der Seite Was ist neu, nie mit dem Start. Rund 1120 der 1170 Updates haben etwas zu sagen, rund 265 auch einen Entscheid-Satz.
- **«Das hat sich hier geändert»** im «?»-Fenster jeder Seite (`know/HierGeaendert.svelte`, `know/hiergeaendert.js`): eine geschlossene Zeile mit den drei neuesten Updates, deren Zeilen auf diese Seite führen; jede führt nach Ich › Was ist neu zu genau diesem Update. Ohne Treffer fehlt die Zeile. Die Liste aller Updates lädt mit dem ersten Öffnen des Fensters, nicht beim Start.
- Ich › Was ist neu nimmt `?find=<PR-Nummer>` an und sucht damit das Update (die Suche «Ein Update finden»).
- Tests: `tests/news-warum.test.js`, `tests/hiergeaendert.test.js`, `tests/e2e/update-doku.spec.js`.

## Was fällt weg oder rutscht tiefer
- nichts. Das «?»-Fenster wird um eine geschlossene Zeile (rund 48 px) länger, wenn ein Update die Seite betrifft; die Zeile steht unter «Gehört dazu», über «Hilfe und Funktionen».

## Selbst entschieden
- Ein Update zählt zu einer Seite, wenn eine seiner Zeilen (Punkte und Kleinigkeiten) dorthin führt; hat die Seite einen eigenen Reiter (`?tab=`), muss er stimmen, sonst genügt der Pfad. Updates ohne sichtbare Änderung zählen nicht.
- «Warum» steht nur dort, wo die Dateien etwas sagen; für Updates vor 27.10. (Handnummern ohne Dateien) bleibt es leer, statt etwas zu erfinden.
- Die Texte kommen so, wie Noah und der Thread sie in die Dateien geschrieben haben (Deutsch); nur die kleinen Titel «Warum», «Das hast du entschieden» und «Das hat sich hier geändert» gehen durch `t()`.
- Das «?»-Fenster lädt die ganze Liste erst beim Öffnen (Tempo): die Zeile erscheint ein paar Hundert Millisekunden später, unten im Fenster.

## Entscheide (eigene Datei `docs/decisions/update-dokumentation.md`)
- 30.11.2026: Noah «1a 2a 3a 4a 5a» zu Wochenrückblick, «Warum», Bildern, Geschichte und «Das hat sich hier geändert».

## Stand im Plan (roadmap.md / vorhaben.md)
- «Alle Releases in der App»: Paket A (Warum, Das hat sich hier geändert) gebaut. Offen: Paket B (Vorher/Nachher-Bild bei jedem sichtbaren Update), Paket C (Wochenrückblick, Geschichte fortschreiben).

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Ich › Was ist neu › «Alle Versionen»: ein Update aus den Tagen darunter öffnen; unter den Punkten stehen «Warum» und «Das hast du entschieden».
2. Auf Material oben das Fragezeichen tippen: eine geschlossene Zeile «Das hat sich hier geändert» nennt bis zu drei Updates.
3. Die Zeile öffnen, ein Update tippen: Ich › Was ist neu öffnet sich bei genau diesem Update.
