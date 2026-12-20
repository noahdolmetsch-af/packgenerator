# Kursblick: Analysen

PR (Nummer beim Öffnen) · 20.12.2026 · Auftrag: Noah «1a» 19.12.2026 (Thread «Kursblick mit vielen neuen Ideen ausbauen», Paket «Analysen», Ideen 9, 10, 15, 20)

Vorher: Kursblick zeigte, wie sich ein Kurs verändert hat, aber nicht, wie tief er schon gefallen war und wie lange die Erholung dauerte, wie viel einer Änderung nur vom Wechselkurs kam, ob das eigene Depot besser lief als das gleiche Geld im Index und ob man sich selbst an die eigene Kaufregel gehalten hat.
Nachher: Die Titel-Seite hat die Karte «Analysen» mit «Grösster Rückschlag» und, bei fremder Währung, «Franken-Effekt in 12 Monaten». Unter einem Depot steht «Das gleiche Geld im Index». In der Entscheidung steht unter «Rückblick» «Hast du dich an deine Regel gehalten?».

## Was ist neu
- **Karte «Analysen»** auf `#/kurse/titel/<id>` (`src/lib/kurse/Analysen.svelte`, Rechnung `src/lib/kurse/analysen.js`), zwischen Kursverlauf und Hintergrund: «Grösster Rückschlag» mit Wahl 5, 10 oder 20 Jahre (vom Hoch am … bis zum Tief am …, wieder auf dem Hoch am … nach …, heute … unter dem höchsten Schlusskurs), und bei Gold (Dollar) und Titeln in fremder Währung der «Franken-Effekt in 12 Monaten» (in der Währung, die Währung gegen den Franken, in Franken, und ein Satz zu den Prozentpunkten des Wechselkurses). Fremde Kurse wie EURCHF holt die Karte erst, wenn sie gebraucht werden.
- **«Das gleiche Geld im Index»** unter jedem Depot ausser der Wunschliste (`src/lib/kurse/DepotIndex.svelte`): Depot (Positionen und Dividenden) gegen das gleiche Geld an denselben Tagen im SMI und im Welt-ETF, mit «Dein Depot liegt CHF … vorne/zurück».
- **«Hast du dich an deine Regel gehalten?»** in der Entscheidung unter «Rückblick» (`Entscheidung.svelte`): in wie vielen fertigen Monaten seit dem ersten Goldkauf der echten Depots du ungefähr den Betrag der Regel gekauft hast, dein Durchschnittspreis gegen den der Regel, «Deine Monate gegen die Regel» zugeklappt; ohne eigene Goldkäufe ein Satz mit «Zum Depot».

## Was fällt weg oder rutscht tiefer
- Der Hintergrund auf der Titel-Seite rutscht eine Karte tiefer (unter die Analysen). Sonst nichts.

## Selbst entschieden
- Prüfregel (Block 1): Die Seiten erklären sich selbst (jede Zahl hat ihren Satz mit Tag oder Zeitraum); nichts ist überladen (eine Karte pro Seite, Monat für Monat zugeklappt, der Franken-Effekt nur, wo es eine fremde Währung gibt); nichts ist schlechter (alles Bisherige steht unverändert da).
- Rückschlag: Standard 10 Jahre, weil 5 Jahre oft nur einen kleinen Rückschlag zeigen und 20 Jahre bei vielen Titeln keine Kurse haben; reichen die Kurse nicht so weit, sagt die Karte «seit …».
- Franken-Effekt nur über 12 Monate (eine Zahl statt einer Tabelle); der SMI und Schweizer Titel haben keinen.
- Depot gegen Index: Der Wechselkurs des Welt-ETF wird wie überall im Depot über `schlussAm` gerechnet; das Depot zählt seine Dividenden, der SMI nicht (die Karte sagt es, statt eine Dividendenschätzung zu erfinden).
- Treue: nur echte Depots und nur fertige Monate (der laufende Monat kann seinen Kauf noch bringen), höchstens 12 Monate; «treu» heisst höchstens ein Viertel neben dem Betrag der Regel, ein Monat mit Regel 0 zählt, wenn nichts gekauft wurde.
- Fertig-Regel: keine neue Funktion im Katalog, es sind Teile bestehender Seiten; `docs/app-stand.md` beschreibt sie.

## Entscheide (eigene Datei `docs/decisions/kursblick-analysen.md`)
- 19.12.2026: Noah «1a» (Reihenfolge mit dem Paket «Analysen», Ideen 9, 10, 15, 20).

## Stand im Plan (roadmap.md / vorhaben.md)
- Kursblick: Pakete «Aufräumen», «Hintergrund» und «Analysen» gebaut; folgt «Leitsatz» (Ideen 30, 33, 37); «Werte am 31.12.» später.

## Backup
- Keine Änderung an Daten, Backup, Sync oder `api/`; keine neue Einstellung. Die Entscheidung liest das Journal nur.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Kursblick öffnen, Gold antippen: unter dem Kursverlauf steht «Analysen: Gold» mit «Grösster Rückschlag» und «Franken-Effekt in 12 Monaten»; «20 Jahre» wählen, die Zahl ändert sich.
2. Meine Anlagen › Depot: unter den Positionen steht «Das gleiche Geld im Index» mit SMI und Welt-ETF.
3. Gold › Entscheidung mit einem Betrag pro Monat: unter «Rückblick» steht «Hast du dich an deine Regel gehalten?».
