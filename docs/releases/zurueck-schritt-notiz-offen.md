# Fenster: der Zurück-Schritt schliesst kein neues Fenster mehr, Tests Nachtlauf 28./29.11.

PR #NNNN · 29.11.2026 · Auftrag: Nachtlauf 28./29.11. rot (Computer-Teile 4 und 7), Meldung des Gesamttest-Threads über den Koordinator

## Was ist neu
- Nichts Sichtbares geändert, nur ein Fehler im Hintergrund behoben: Zeichnet die App eine Seite neu, während ein Fenster offen ist (zum Beispiel eine Notiz, die du gerade angetippt hast), ging das neue Fenster manchmal gleich wieder zu.
- **Ursache:** Ein Fenster, das du mit einem Tipp öffnest, legt einen Schritt im Verlauf ab und nimmt ihn mit `history.back()` zurück, wenn es verschwindet. Dieses Zurück wirkt erst ein paar Millisekunden später. Beim Neuzeichnen ist das neue Fenster dann schon offen und hielt das Zurück für deine Zurück-Taste, also schloss es sich selbst. Etwa jeder vierte Versuch in Last (Nachtlauf, Test «a note asked for with open= stays open»); auf dem Handy ist es echt möglich, wenn die Listen kurz nach dem Antippen eintreffen. Die Korrektur von 1832 (Notiz merken) reichte dafür nicht.
- **Fix:** `src/lib/ui/backclose.js` zählt die eigenen Zurück-Schritte. Ein Fenster überhört das Zurück, das die App selbst ausgelöst hat, und ein Fenster, das währenddessen aufgeht, wartet damit, bis es angekommen ist. Kommt kein Zurück an (es gab keinen früheren Eintrag), gibt die Zählung nach 1,5 Sekunden von selbst auf, damit nie etwas hängen bleibt. Deine Zurück-Taste schliesst Fenster wie bisher.
- **Test Notiz offen:** `notiz-offen-neu-zeichnen.spec.js` startet jetzt kalt mit der Adresse (neues Dokument), statt `goto` und `reload` (sobald die Seite gezeichnet ist, nimmt sie `?open=` aus der Adresse, ein Neuladen danach fand kein Fenster: die zweite Art des Rots). Neu: ein Test mit Tipp auf die Notiz, vier Neuzeichnungen hintereinander; jede wartet auf das Zurück des alten Fensters (Zustand, nicht Zeit) und prüft, dass das neue noch steht. Ohne den Fix rot, mit dem Fix grün.
- **Test km-Sprung** (`velo-ideen.spec.js`, «72 km jump»): seit der Tippfehler-Frage (PR 1833) erscheint beim Verlassen des Feldes «Meintest du 2’800 km?» und schiebt «km speichern» nach unten; der Klick während der Bewegung geht verloren (so zeigt es die Seitenansicht des Nachtlaufs; lokal nicht nachgestellt, 4 von 4 grün, darum steht das als Ursache aus dem Fehlerbild da). Der Test verlässt das Feld, wartet auf die Frage und drückt erst dann. Er prüft damit auch die neue Frage; nichts gelockert.

## Was fällt weg oder rutscht tiefer
- nichts.

## Selbst entschieden
- App-Fix in `backclose.js` statt längerem Warten im Test: das Fenster ging wirklich zu, nicht nur im Test.
- Beobachtung für den Eigentümer des Fensters «Neu»: Tippt man «km speichern» direkt nach dem Eintippen, erscheint zuerst die Tippfehler-Frage und der Knopf rutscht weg; ein zweiter Tipp ist nötig. Nicht geändert, nur gemeldet.
- Computer-Teil 3 des Nachtlaufs war kein Test: der Webserver brauchte länger als 180 Sekunden zum Start (Zeitlimit der Konfiguration).

## Entscheide
- keine.

## Stand im Plan (roadmap.md / vorhaben.md)
- keine Änderung.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Eine Notiz öffnen (Notizen, auf die Notiz tippen) und mit der Zurück-Taste (Handy) oder «Fertig» schliessen: das Fenster geht zu, die Seite Notizen bleibt. Sonst ist nichts zu sehen.
