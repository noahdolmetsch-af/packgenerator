# Material ruhiger: ein neues Teil braucht nur einen Namen

PR #2479 · 18./19.12.2026 · Auftrag: Noah «1b 2a ruhiger bauen» und «14a» (Thread «Material online als Nutzer durchklicken»)

## Was ist neu
- «Neues Teil» (A3, Noah «1b»): Der Name genügt. Die Kategorie wird aus dem Namen vorgeschlagen und vorgewählt («Vorschlag aus dem Namen. Ändere ihn, wenn er nicht stimmt.»); ohne Vorschlag bleibt sie leer und das Teil steht unter «Ohne Kategorie». Beim Bearbeiten eines bestehenden Teils ändert sich nichts.
- Das Menü ⋯ über der Liste (B5, B6) hat drei Gruppen: Aufräumen (Gewichte erfassen, Inventur, Lange nicht gebraucht, Leichtere Alternativen), Holen (Liste importieren, Strichcode, Strom-Werte), Mehr (Englische Namen, Masse umrechnen, Bausteine prüfen, Bausteine, Kleider). «Mehrere ändern» fällt weg («Auswählen» macht dasselbe). «Teile prüfen» heisst «Inventur», ohne Zahl.
- «Sortiert: …» (B3) ist antippbar und öffnet «Sortieren und filtern».
- Kacheln (B2): «Ø dabei je Teil», «davon gebraucht», und «n nicht gewogen» unter dem Gewicht.
- Punkteraster (B1): ein Hinweis (Tooltip) sagt «dabei auf 3 von 21 Touren, letzte 12 Monate».
- Suche (B8): Teile mit dem Wort im eigenen Namen stehen zuerst, auch zwischen den Kategorien.
- Tabelle am Computer (B9): die rechte Spalte «Teil antippen» fällt weg (ein Tipp öffnet das Fenster), die Namensspalte ist mindestens 16 em breit.
- Handy (B13): Suche und «Ansicht» teilen sich eine Zeile (wenn es passt), über der Liste steht eine Zeile «91.4 kg gewogen · 3 nicht gewogen».
- Leere Seite (B14, Noah «14a»): Die gestrichelte Karte heisst «Regenjacke (Beispiel)». Mit den ersten bis zu fünf Teilen steht unter der Liste leise «Als Nächstes: Gewichte erfassen.» mit Link, solange Teile ohne Gewicht da sind.

## Was fällt weg oder rutscht tiefer
- «Mehrere ändern» im Menü ⋯ (→ «Auswählen»). Die Zahl am Eintrag «Teile prüfen» (→ keine). Der Weg zur Seite «Masse umrechnen» steht jetzt unter «Mehr».
- Die rechte Spalte in der Tabelle.

## Selbst entschieden
- Reihenfolge der Suche: nur Umordnen, nichts wird ausgeblendet; wer eine Kategorie sucht, findet sie wie vorher.
- «Bausteine →» und «Kleider →» bleiben im Menü unter «Mehr» (am Handy gibt es die Seitenleiste nicht).
- Nicht gebaut: «leere Spalten schmal» (B9), «Ansicht» in Filter und Seiten trennen (B4), «Name oben als Feld» (B7). Sie bleiben auf der Liste.
- Selbsterklärend, nichts überladen, nichts schlechter: ein Menü mit Gruppentiteln statt einer losen Liste, keine neuen Blöcke, eine Zeile am Handy dazu.

## Entscheide (eigene Datei `docs/decisions/material-ruhiger.md`)
- 18.12.2026: Neues Teil verlangt keine Kategorie mehr (Noah «1b»); ein benutztes Teil bleibt im Zeilenmenü bei «Archivieren» (Noah «2a»).

## Stand im Plan (roadmap.md / vorhaben.md)
- Klicktest Material: B1 bis B3, B5, B6, B8, B9 (teilweise), B13 erledigt; B14 erledigt; B10 und B11 liegen beim Thread «Packvorlagen einfach auffindbar machen», B12 gehört dem Thread «Packvorlagen einfach auffindbar machen».

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Material › Teil: nur einen Namen tippen, «Speichern». Es wird gespeichert.
2. ⋯ über der Liste: drei Gruppen, «Inventur» ohne Zahl.
3. «Sortiert: …» antippen: «Sortieren und filtern» öffnet sich.
4. Handy: Suche und «Ansicht» in einer Zeile, darunter «… kg · … Teile».
5. Leere App: Material zeigt «Regenjacke (Beispiel)»; nach einem Teil steht unter der Liste «Als Nächstes: Gewichte erfassen.»
