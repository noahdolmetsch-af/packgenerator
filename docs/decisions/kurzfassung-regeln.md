# Kurzfassung aller Regeln

06.12.2026 · Quelle: Noah «1a 2a 3a 4a 5b 6a» 06.12.2026 08:26 (Thread «Regeln und Anweisungen auf neuen Stand bringen»), nach der Übersicht «Alle Regeln auf einen Blick: Übersicht und Einschätzung».

## Was Noah entschieden hat

1. **`CLAUDE.md` verliert alle Arbeitsregeln** (Grenzen, Steckbrief, Freigaben, ein Merge zur Zeit, Nachtlauf zuerst, Merge-Zug) und behält nur die Regeln für den Code, die Technik und den Verweis auf `docs/regeln.md`.
2. **`docs/regeln.md` wird kurz** (unter 15 KB, jede Regel höchstens drei Sätze). Verlauf, Zitate, Fragetexte und PR-Nummern wandern in `docs/decisions/` und `docs/regeln-archiv.md`; Produktbeschlüsse aus Block 1 (nie abgeschnitten, Dichte, Update-Fenster, nie spürbar neu laden, «Zurück» an dieselbe Stelle) stehen neu in `docs/app-stand.md`, Abschnitt 8.
3. **Der PR-Fluss ist ein Block:** fünf Orte, ein PR pro Ort, drei feste Merge-Züge, Reparaturen sofort, höchstens 5 Ort-PRs offen.
4. **Nachtlauf rot:** Es warten nur PRs mit App-Code. Doku, Regeln und Tests fahren mit, Reparaturen gehen sofort.
5. **Regel-PRs** (`docs/regeln.md`, `CLAUDE.md`, `docs/leitfaden.md`) gehen bei Grün **ohne Karte** online (Noahs eigene Nachricht «5b»; der Koordinator hatte «5a» empfohlen). Nur die Projekt-Anweisung ändert sich erst nach Noahs Ja.
6. **Die Projekt-Anweisung** wird der Kurzfassung angepasst; Noah sieht den Entwurf zuerst.

## Wie ich es gelesen habe (Selbst entschieden)

- **«Höchstens 5 Ort-PRs offen»:** Noah nannte «höchstens 5 PRs offen»; ich lese das als die fünf Ort-PRs. Einzel-PRs (Daten, Reparaturen, Test-Fixes) kommen dazu.
- **Gestrichen, weil durch die fünf Orte und die Züge überholt:** die Grenzen 7 in der Prüfung und 8 offen, die Notbremse, «Keine leeren Plätze» und «Freie Plätze sofort füllen», «Neue Themen: 1 PR pro fertigem Thema», der Übergang auf vier grosse Pakete (nicht geprüft, ob er schon zu Ende ist; der Koordinator sagt es, falls nicht), die Reihenfolge der Wichtigkeit und «Neue Ideen nur notieren». Alles steht wörtlich im Archiv.
- **Bilder einmal pro Zug** für alles Sichtbare darin (statt vor jedem einzelnen PR); bei grossen PRs bleiben sie vorher. Das ist meine Lesart von «ein PR pro Ort».
- **Falsche Querverweise und die Modellzeile in Block 3** (alle Threads Sonnet 5.5) habe ich entfernt; das Modell steht im Gedächtnis, nicht in den Regeln.
- **Block 9** trägt zusätzlich, nach Angabe des Threads «Projektstand überall aktuell halten» (Noah «1a 2b 3a 4a 5a» 06.12.2026 08:19): Projekt-Beschrieb, Chatverlauf und Gedächtnis-Kopie wöchentlich mit dem Sonntagsbrief. Ich habe sie ohne eigene Prüfung übernommen. Der Abend-Rundgang meldet ausserdem zu lange oder überholte Regeln.
- **Ob GitHub einen Regel-PR ohne Noahs eigenes Ja im Bündler-Thread mergen lässt,** weiss ich nicht; das prüft der Bündler beim ersten Mal und meldet es.
- Die älteren Merkzettel im Gedächtnis, die den neuen Regeln widersprechen, markiert der Koordinator als überholt.

## Was ersetzt wird

Die ganze Fassung von `docs/regeln.md` vor dem 06.12.2026 und die Arbeitsregeln aus `CLAUDE.md` stehen wörtlich in `docs/regeln-archiv.md` («Ersetzt am 06.12.2026 08:26: Kurzfassung»). Der PR «Ein Paket pro Ort» (`docs/decisions/ein-paket-pro-ort.md`) ist darin aufgegangen.
