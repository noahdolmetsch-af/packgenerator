# Teil-Fenster: das Wichtige zuerst

PR #2560 · 20.12.2026 · Auftrag: Noah «1-5a» (Thread «Materialverwaltung einfacher machen»), Schritt 2 von 4

## Was ist neu
- Ein Teil öffnet mit den Feldern, die man am meisten ändert: links das Fotofeld, daneben der Name; darunter Kategorie und Gewicht; dann «Wo es hinkommt» (Am Körper oder die Tasche) und «Kommt mit auf» (Jede Tour, ein Baustein, nur von Hand). Gleich für ein neues und ein bestehendes Teil.
- Darunter stehen nur zwei Zeilen: «Auf Tour» (Lebenslauf, Punkte, «Dabei auf Touren», nur lesen) und «Mehr Angaben» mit allen Zeilen von vorher.
- Das Foto ist die erste Wahl in «+ Teil»: Die App liest Strichcode und Aufdruck auf dem Gerät, füllt nur leere Felder (Marke, Modell, Artikelnummer, Akku, Name) und nennt ein Teil, das du vielleicht schon hast. «Speichern, nächstes Teil» öffnet gleich ein frisches Fenster.
- Jedes Teil kann ein Foto haben (vorher nur Kleider im Fenster); Kleider behalten ihr grösseres Foto.
- Das Namensfeld zeigt den Namen so, wie die App ihn zeigt (auch einen eingebauten deutschen Namen); ein neuer Name ersetzt beide wie «Umbenennen».

## Was fällt weg oder rutscht tiefer
- Der Knopf «Mit Foto» neben «+ Teil» und das eigene Fenster «Teil per Foto» → das Fotofeld im Fenster «+ Teil».
- Status (Vorhanden, Wunschliste, Weg …) eines neuen Teils → «Mehr Angaben» › «Status, Marke, Notiz» (aus den Chips Wunschliste, Leihliste usw. ist er schon gesetzt).
- Die Klappzeile «Gewicht» → das Gewichtsfeld oben; Inhalt und leichtere Alternativen stehen unter «Mehr Angaben» › «Leichtere Alternativen».
- Die Klappzeile «Wo es hinkommt» mit Am Körper / In einer Tasche und «Übliche Tasche» → ein Feld oben; «Griffbereit» und «auch eine Tasche am Rücken» stehen unter «Mehr Angaben» › «Griffbereit».
- Die Beispielzeilen unter Name und Gewicht eines bestehenden Teils.

## Selbst entschieden
- Seite erklärt sich selbst, nichts überladen, nichts schlechter: oben sechs Felder statt einer Liste von 13 Klappzeilen, jede Angabe von vorher ist einen Tipp tiefer da.
- «Kommt mit auf» ist ein Auswahlfeld mit Jede Tour, je einem Baustein und «Nur von Hand». Steckt ein Teil in mehreren Bausteinen, steht «Mehrere: …» und nichts ändert sich, bis man etwas wählt; mehrere setzt man unter «Mehr Angaben» › «Bausteine».
- «Mehr Angaben» beginnt jedes Mal zu, damit das Fenster ruhig öffnet; die Zeile darin, die zuletzt offen war, bleibt offen.
- «Speichern, nächstes Teil» erscheint nur bei einem neuen Teil mit Foto (wie vorher im Foto-Fenster).
- Die rechte Spalte am Laptop bleibt in diesem Schritt, wie sie ist (kommt mit Schritt 3).

## Entscheide (eigene Datei `docs/decisions/teil-fenster-wichtiges-zuerst.md`)
- 20.12.2026: Noah «1-5a», Antworten 1a und 3a.

## Stand im Plan (roadmap.md / vorhaben.md)
- Material einfacher: Schritt 2 von 4.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Material › ein Teil antippen: oben Fotofeld, Name, Kategorie, Gewicht, «Wo es hinkommt», «Kommt mit auf»; darunter «Auf Tour» und «Mehr Angaben».
2. «Kommt mit auf» auf einen Baustein stellen, speichern, wieder öffnen: der Baustein steht da, und unter «Mehr Angaben» › «Bausteine» ist er gewählt.
3. «+ Teil» › «Foto» › ein Bild wählen: Lesezeile erscheint; Namen tippen; «Speichern, nächstes Teil» öffnet ein leeres Fenster.
