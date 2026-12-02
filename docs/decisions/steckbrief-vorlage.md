> **Aufgehoben am 01.12.2026 19:43** (Noah «ab sofort kein steckbrief mehr», `docs/decisions/kein-steckbrief.md`). Diese Vorlage gilt nicht mehr; sie bleibt nur als Verlauf. Früher: `docs/decisions/steckbrief-vorlage.md` (Verlauf).

# Steckbrief: eine Seite vor jedem Bau

Vorlage und Ablauf. Die Regel steht in `docs/regeln.md` Block 5 («Steckbrief vor jedem Bau»; Noah «1-4a, 7-13 rein» 01.12.2026 14:49, `docs/decisions/steckbrief-vor-bau.md`).

## Wann
- **Für alles Sichtbare**, bevor Code geschrieben wird.
- **Nicht nötig** für Mini-Fixes: ein Tippfehler, ein zu breiter Knopf und ähnlich Kleines. Unsicher? Dann ist es kein Mini-Fix.
- **Fertige Pakete, die noch warten**, bekommen nachträglich einen Steckbrief; was nicht passt, wird vor dem PR nachgebessert.

## Ablauf
1. Der Thread schreibt den Steckbrief (eine Seite, einfaches Deutsch, ein Wort pro Sache nach `docs/namen.md`).
2. Bei **grösseren Änderungen** prüft ein **unabhängiger zweiter Prüfer** den Steckbrief kritisch, **bevor** er zu Noah kommt (der Thread gibt ihm nur den Steckbrief, nicht seine eigene Einschätzung).
3. **Erste Karte an Noah:** den Steckbrief freigeben (Knöpfe «Freigeben» / «Ändern», Block 5). Erst danach wird gebaut.
4. Gebaut wird lokal (Block 4). **Vor der Bild-Freigabe vergleicht der Thread die Bilder Punkt für Punkt mit dem Steckbrief**, vor allem mit den Abnahme-Punkten (6). **Auf allen Bildern ist der neue oder geänderte Teil umrahmt** (Noah 01.12.2026 15:05, Block 5).
5. **Zweite Karte an Noah:** die Bilder freigeben (Block 5). Danach geht der PR auf GitHub.

## Inhalt (die Punkte 1 bis 13)
1. **Nutzen:** Was kann Noah danach, das er vorher nicht konnte? Welches Ziel (Klarheit, Auffindbarkeit) und welchen Punkt des Leitfadens (`docs/leitfaden.md`) bedient es? Ohne klaren Nutzen wird es nicht gebaut.
2. **Kontext:** Wo liegt es in der App, was gibt es dort schon (`docs/app-stand.md`), was wird doppelt, was fällt weg?
3. **Ganze User Journey, Schritt für Schritt:** woher Noah kommt, jeder Tipp, wohin er danach geht. Dazu die Sonderfälle: keine Daten, Fehler, erstes Mal, Rückgängig.
4. **Einzelheiten:** genaue Texte, Knöpfe, Reihenfolge, auf dem Handy und auf dem Computer.
5. **Einfachheit-Check:** Wie viele Tipps braucht es? Ist es ohne Erklärung verständlich? Was lässt man besser weg?
6. **Abnahme-Punkte:** drei bis sechs Sätze, an denen man am Schluss prüft, ob es stimmt.
7. **Skizze vorher und nachher:** ein grobes Bild, wie die Seite heute aussieht und wie danach (eine Skizze für die Richtung, das Neue **umrahmt**; sie ersetzt nie die Bilder der gebauten App, Block 5).
8. **Was rutscht nach unten oder fällt weg:** wenn oben etwas dazukommt, wird anderes verdrängt; das steht ausdrücklich da.
9. **Echte Datenmengen und Leerzustand:** wie sieht es mit Noahs Mengen aus (zum Beispiel 849 Gemeinden, 30 Favoriten, lange Namen) und wie, wenn etwas leer ist? (Echte Daten bleiben privat, Block 8.)
10. **Mitziehen und Wortliste:** welche anderen Seiten zeigen dasselbe und müssen gleich aussehen und gleich heissen? Ein Wort pro Sache nach `docs/namen.md`.
11. **Wie oft und wann gebraucht:** täglich, wöchentlich oder selten, unterwegs am Handy oder am Computer? Das entscheidet, wie weit oben etwas steht.
12. **Was nicht dazugehört:** was ausdrücklich nicht oder erst später gebaut wird; das verhindert, dass ein PR ausufert.
13. **Woran man später merkt, dass es sich gelohnt hat:** zum Beispiel «ich finde die Pulskurve in zwei Tipps» oder «ich öffne die Seite wirklich jeden Tag».

## Prüft der Thread selbst (Punkte 14 bis 16)
Diese Punkte stehen **nicht** im Steckbrief; der Thread erwähnt sie nur, wenn es dort ein Problem gibt:
14. **Daten und Sicherheit:** ändert sich etwas an gespeicherten Daten, braucht es vorher ein Backup, bleiben alte Adressen gültig (Block 5, Daten-PRs in `CLAUDE.md`)?
15. **Tempo und Handy:** lädt es schnell genug auf dem Samsung, funktioniert es offline?
16. **Bedienbarkeit:** sind die Knöpfe gross genug für den Daumen, ist der Text gut lesbar, geht es auch ohne Maus?
