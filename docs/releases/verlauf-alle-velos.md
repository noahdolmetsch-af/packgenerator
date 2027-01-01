# Verlauf für alle Velos

PR folgt · 01.01.2027 · Auftrag: Noah «1a 2a 3a 4a 5a» (Thread «Velo-Einkaufsseite mit impeccable testen»), Wunsch «alle gemachten Dinge am Velo chronologisch für alle Velos».

## Was ist neu
- Im offenen Verlauf eines Velos (Velos › Pflege) steht oben der Umschalter «Dieses Velo | Alle Velos». «Alle Velos» führt die Arbeiten aller Velos in eine Liste, das Neueste zuerst; jede Zeile nennt ihr Velo, das Datum, den Kilometerstand und was gemacht wurde.
- Ein Suchfeld («Im Verlauf suchen, z. B. Kette») und Chips je Teil (Kette, Reifen, Velo gewaschen, Etwas anderes …) grenzen die Liste ein. Mit einem Teil zerfällt ein Werkstattbesuch in seine Arbeiten: nur die Arbeit an diesem Teil bleibt, mit dem Preis der Quittungszeile, dem Datum und dem Kilometerstand des Besuchs. Summe und Jahresfilter gelten für das, was gezeigt wird.
- Bei «Reifen gepumpt» und «Etwas anderes» im Fenster «Am Velo gemacht» steht das freiwillige Feld «Wert» («2 bar», «1 cm tiefer»). Der Wert steht in der Verlaufszeile und wird von der Suche gefunden (Feld `reading` am Eintrag).
- Drei Schnellknöpfe «Kette geölt», «Velo gewaschen», «Reifen gepumpt»: als Kacheln in «Heute abhaken» (ein Tipp schreibt für das zuletzt gefahrene Velo, mit Meldung und «Rückgängig») und als eine Chipzeile im Verlauf der Velo-Seite (für dieses Velo).

## Was fällt weg oder rutscht tiefer
- Die Kachel «Kette geölt» in «Heute abhaken» öffnet nicht mehr das Fenster, sondern schreibt sofort (für ein anderes Velo, einen anderen Tag oder einen Wert bleibt «Neu › Am Velo gemacht»).

## Selbst entschieden
- Selbsterklär-Prüfung: die Seite beginnt unverändert; Umschalter, Suche und Chips stehen nur im geöffneten Verlauf (Content first); Heute bekommt zwei Kacheln mehr in der bestehenden Reihe (Noah hat 5a ausdrücklich gewählt).
- Abweichung von «jede Arbeit der Quittung als eigene Zeile» (3a): ohne Teile-Filter bleibt ein Besuch eine Zeile mit den Arbeiten darin, damit die Summen gleich bleiben wie bei «Kosten» (`costGlance`) und die Liste nicht mit Einzelzeilen überläuft; mit einem Teile-Filter zerfällt er in Zeilen.
- Der Wert ist ein eigenes Feld `reading`, nicht `value` (das gehört der Verschleissmessung). Das Fenster fragt ihn nur bei «Reifen gepumpt» und «Etwas anderes»; mit nur einem Velo trägt ein Tipp auf «Reifen gepumpt» nicht mehr sofort ein, sondern zeigt das Feld.
- Fertig-Regel: kein neuer `features.js`-Eintrag, weil es eine Erweiterung von «Am Velo gemacht» und «Verlauf» ist (Zeile in `docs/app-stand.md` erweitert); Leerzustand und nächster Schritt bleiben die der bestehenden Karte.

## Entscheide (eigene Datei `docs/decisions/verlauf-alle-velos.md`)
- 01.01.2027: Noah «1a 2a 3a 4a 5a».

## Stand im Plan (roadmap.md / vorhaben.md)
- Unverändert (Leitsatz «wann deine Kette Öl will», Auffindbarkeit).

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Heute: «Velo gewaschen» tippen, Meldung liest sich gut, «Rückgängig» nimmt es zurück.
2. Velos › Pflege › Verlauf › «Ganzer Verlauf» › «Alle Velos»: alle Velos erscheinen, Chip «Kette» und Suchfeld grenzen ein.
3. «Neu › Am Velo gemacht › Reifen gepumpt», Wert «2 bar»: steht in der Verlaufszeile.
