# Deine kommenden Rennen an einem Ort

PR (Nummer folgt beim Öffnen) · 29.11.2026 · Auftrag: Noah «1b 2a 3a 4a 5a» (Thread «Kommende Rennen aus dem Rennatlas»)

## Was ist neu
- Touren › Rennen › «Kommende» zeigt jetzt neben den Rennen der App auch die Rennen deiner Rennliste (Rennatlas), für die du angemeldet bist oder die du als Favorit hast. Vorher stand dort nur, was schon eine Reise mit Rennen-Daten war.
- Oben steht das nächste Rennen: Name, Tag, Land, Kilometer, Höhenmeter, die Tage bis zum Start und vier Haken (Anmeldung, Route, Packliste, Velo-Countdown) mit dem nächsten Schritt und dem passenden Knopf («Vorbereiten», «Route laden», «Packliste öffnen» oder «Rennen öffnen»). Bei einem Rennen der App liegt das Band des Velo-Countdowns darin (8 Wochen vor dem Start, mit heute).
- «Als Nächstes fällig»: Änderungsstopp und Service des Velo-Countdowns, Anmeldestart und Anmeldeschluss, nächste zuerst, mit Hinweis «Wecker an», wo einer läuft. «Alle Fristen» klappt die ganze Liste auf.
- «Rennjahr»: alle Rennen als Zeitleiste nach Monaten, Filter Alle / Angemeldet / Favoriten. Angemeldete und Rennen der App stehen gross, Favoriten ruhiger (gestrichelt, mit Stern). Rennen, die sich überschneiden (mit zwei Erholungstagen wie im Zeitstrahl), stehen in einem Rahmen mit Warnzeile.
- «Vorbereiten» macht aus einem Rennen der Liste eine Reise mit Packliste, Route und Velo-Countdown; «Rückgängig» nimmt es zurück. Hängt schon eine Reise an dem Rennen, wird sie nur als Rennen markiert (keine zweite Reise).

## Was fällt weg oder rutscht tiefer
- Die einfache Zeilenliste der Rennen unter «Kommende» ist durch die Karten ersetzt; der Name führt weiter zum Rennen, und die ganze Karte ist antippbar.
- Der Test «Races: rows with a chevron» (gt20-touren) prüft jetzt die Karte statt der Zeile (gewollte Anpassung, gleiche Absicht: Name nicht unterstrichen, ganze Fläche öffnet das Rennen).
- Muster-Rennen, «Tour zum Rennen machen» und «Zum Rennatlas» stehen wie bisher am Ende der Seite.

## Selbst entschieden
- 1b mit 4a und 5a vereint: oben das nächste Rennen mit der Frist-Liste, darunter die Zeitleiste nur mit Rennen (Fristen stehen dort nicht doppelt).
- Rennen ohne Tag stehen am Ende der Zeitleiste unter «Noch ohne Tag».
- Vorbereitete Rennen derselben Liste erscheinen nur einmal (als Rennen der App), die Angaben (Land, Anmeldung) kommen aus der Liste.
- Favoriten ohne Anmeldung zählen nicht als «nächstes Rennen» oben.
- Fertig-Regel: Seite, Absprung, «Gut zu wissen» und Leerzustand sind über die bestehende Rennen-Seite abgedeckt (Reiter, «Passt hier»-Zeile und Leerzustand dort bleiben); ein neuer Eintrag in `features.js` ist nicht nötig, die «Neu»-Zeile führt auf `#/race`.
- impeccable: eigene Durchsicht gegen das App-Design, Bilder aus der gebauten App.
- Keine echten Daten im Repo: Tests und Bilder nehmen erfundene Rennen.

## Entscheide (eigene Datei `docs/decisions/kommende-rennen.md`)
- 29.11.2026: Form «Zeitleiste», Angemeldete gross, Vorbereiten erst auf Knopfdruck, Velo-Countdown im grossen Kasten, Liste «Als Nächstes fällig».

## Stand im Plan (roadmap.md / vorhaben.md)
- Rennen: «Kommende» ist mit dem Rennatlas verbunden; nichts Neues im Plan.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Touren › Rennen › Kommende: deine angemeldeten Rennen und Favoriten stehen im Rennjahr, die angemeldeten gross.
2. Oben das nächste Rennen mit den Tagen bis zum Start und vier Haken.
3. Bei einem Favoriten «Vorbereiten» tippen: das Rennen öffnet sich; «Rückgängig» nimmt es zurück.
