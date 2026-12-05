# Arbeitsweise schneller: Nachtlauf zuerst, Bündeln pro Ort, Merge-Zug, 4 Themen, Kleinigkeiten selbst

PR (Nummer steht im PR) · 05.12.2026 · Auftrag: Noah «1-5a» 05.12.2026 22:34 (Thread «Regeln und Anweisungen auf neuen Stand bringen»)

## Was ist neu
- `docs/regeln.md` Block 4: neue Zeilen «Nachtlauf zuerst grün», «Bündeln pro Ort» (ersetzt die Seite-und-Thread-Regel), «Höchstens 4 Themen gleichzeitig» (ersetzt «6–10 Threads») und «Merge-Zug»; in «Übergang» und «Grenzen» die Verweise nachgezogen.
- Block 2: «Kleinigkeiten entscheidet der Thread selbst», «Fragen» ohne den Satz «Zuerst alles fragen».
- Block 7: «Nachtlauf» verweist auf die neue Regel und nennt die Morgenmeldung-Zeile «seit N Nächten nicht grün».
- Nachgetragen: Nachtlauf-Entscheid vom 05.12.2026 18:46 (Vorrang wie main-Reparatur, schneller Nachtest erst bei grünem Nachtlauf, Morgenmeldung).
- `CLAUDE.md`: Limits (4 Themen, Bündeln pro Ort), «Small decisions», neue Zeile «Night run first, merge train».
- Der Wortlaut davor steht wörtlich in `docs/regeln-archiv.md`.
- Nichts Sichtbares geändert, nur Regeln.

## Was fällt weg oder rutscht tiefer
- «Bündeln nur innerhalb derselben Seite und desselben Threads» → «Bündeln pro Ort».
- «6–10 Threads arbeiten gleichzeitig» → «höchstens 4 Themen gleichzeitig».
- «Zuerst alles fragen, was man braucht, dann selbständig arbeiten» → Kleinigkeiten selbst entscheiden und melden.

## Selbst entschieden
- **Reparatur** lese ich als: PR, der einen roten main, einen Wackler oder einen roten Test des Nachtlaufs behebt, und App-Fehler, die dabei auffallen. «Nacht grün» heisst: die neueste Nacht-Meldung sagt «alles grün». Wie schnell der Bündler das merkt, steht nicht in der Regel.
- **Ort** lese ich wie in «Besitzer pro Ort» (Block 3). Dass über Orte hinweg nichts gebündelt wird, habe ich aus der alten Regel übernommen; Daten-PRs, Test-Fixes und Reparaturen bleiben einzeln.
- **Merge-Zug:** Dass schwere PRs und Datenänderungen einzeln fahren, dass ein roter PR aus dem Zug fällt und dass «Ändern» einen PR aus dem Zug nimmt, ist meine Vorsicht, nicht Noahs Wort. Die Technik regelt der Skill des Bündlers.
- **4 Themen:** Welche 4, steht nicht in der Datei (der Koordinator führt sie, wie die 4 grossen Pakete). Laut Projekt-Gedächtnis sind es Nachtlauf/Tests, Auswerten (Wochenrückblick), Design A–D und Rennen. Offene PRs und Reparaturen laufen auch aus ruhenden Themen weiter; das ist meine Lesart. Ein freier Platz darf leer bleiben, wenn nur ruhende Themen warten; damit gehen «Keine leeren Plätze» und «Freie Plätze sofort füllen» für diesen Fall zurück.
- **Kleinigkeiten:** «Ändern» stoppt sie wie bei den Bildern; nach dem Merge gilt «zurück». Daten, Kosten, grosser Umbau: Kosten = alles, was Geld kostet; grosser Umbau = wie bei «Mockups» (neue Seite, neuer Ablauf, viele Orte). Die Kurs-Frage in Block 1 («Passt etwas nirgends, fragt der Thread Noah») und die Löschen-Regel in `CLAUDE.md` («When unsure, ask») habe ich nicht angefasst.
- Noahs Entscheid vom 05.12.2026 18:46 («1a 2a 3a» zum Nachtlauf) stand nicht in `docs/regeln.md` (nur der Schalter aus PR 2071). Ich habe ihn nach dem Wortlaut des Koordinators nachgetragen (Block 4 Vorrang, Block 7 Morgenmeldung «seit N Nächten nicht grün», Schalter-Hinweis). Die Nachricht selbst und die Uhrzeit 18:46 kenne ich nur aus dem Projekt-Gedächtnis.
- Das Datum Zürich: 22:34 am 05.12.2026 (die Nachricht kam um 21:34 UTC).

## Entscheide (eigene Datei `docs/decisions/<name>.md`)
- 05.12.2026: Arbeitsweise schneller – siehe `docs/decisions/arbeitsweise-schneller.md`

## Stand im Plan (roadmap.md / vorhaben.md)
- unverändert

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Nichts zu prüfen in der App. Auf GitHub `docs/regeln.md` öffnen: Block 4 nennt «Nachtlauf zuerst grün», «Bündeln pro Ort», «Höchstens 4 Themen gleichzeitig» und «Merge-Zug».
2. Block 2 nennt «Kleinigkeiten entscheidet der Thread selbst».
