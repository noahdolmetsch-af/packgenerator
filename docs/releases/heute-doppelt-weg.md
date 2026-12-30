# Heute ohne Doppeltes

PR · 29.12.2026 · Auftrag: Noah «alle befunde» (Thread «Startseite Heute mit impeccable testen»)

## Was ist neu
- Unter «Mehr» hiessen vier Kacheln «Heute abhaken». Eine ältere Wand (Version 25 oder früher) verliert einmal die Kacheln, die nur wiederholten, was eine andere zeigt («Heute noch offen» und «Beobachtung heute» neben dem Block «Heute abhaken»; «Körperwerte», «Du heute», «Deine Werte heute» neben «Dein Körper heute» und «Deine Balance»). Die Kachel mit «Schon lange nicht» und den Sternen heisst jetzt «Schon lange nicht und Sterne». Am Handy mit offenem «Mehr»: 9 250 statt 17 000 Pixel.
- Die Tour steht auch mit Höhenprofil nur einmal: «Meine Tour» hat die geschlossene Zeile «Strecke ansehen · 42 km · 800 m» mit dem Profil.
- Die Tageskarte am Abend zeigt die Velopflege nicht mehr, wenn «Jetzt dran» sie schon nennt (auch eine Kette, die bald Öl will), und nicht die leere Karte «Kein Rückblick offen».
- «Was mir gut tut» zeigt bei mehr als acht offenen Zeilen die ersten fünf und «Noch 5 offen · Zeigen».
- Reparaturen: Die Hilfe von Heute sagt «Heute anpassen» (nicht «Diese Seite anpassen») und nennt «Heute fahren» einmal; am Computer sind die Gewichts-Felder der Tourkarte eine breite Zeile, und das Bild von «Meine Tour» reicht bis zum Kartenrand.

## Was fällt weg oder rutscht tiefer
- Die Kacheln «Heute noch offen», «Beobachtung heute», «Körperwerte», «Du heute», «Deine Werte heute» sind aus einer älteren Wand weg, wenn die Kachel da ist, die dasselbe zeigt; sie bleiben im Katalog («Heute anpassen › Neue Kachel»).
- Die grosse Tourkarte (Stunden, offen, Höchster und Tiefster Punkt, «Tour öffnen») steht nicht mehr zusätzlich unter «Meine Tour», wenn die Tour eine Strecke hat; Länge, Aufstieg und Profil stehen in «Strecke ansehen», alles andere hat «Meine Tour» schon (wie bei Touren ohne Strecke bisher).
- Die Karte «Kein Rückblick offen» in der Tageskarte am Abend.
- Die Box «Velopflege» in der Tageskarte am Abend, wenn «Jetzt dran» die Pflege nennt.

## Selbst entschieden
- Die Kachel `acts` («Schon lange nicht», Sterne) bleibt: sie zeigt Inhalt, den keine andere Kachel hat; sie heisst nur anders (Noahs Vorschlag nannte sechs Kacheln).
- «Nur zum Anschauen» steht auf Heute jetzt 0 statt 8 bis 9 Mal, weil die alten Kacheln, die es sagten, weg sind; nichts Weiteres angefasst.
- Nicht gebaut: die Challenge-Karte und «Etwas im Rückstand» (PR 2748 aus dem Thread «Flow-Startseite mit impeccable testen»); zwei Orte «Favoriten» und zwei Seitenleisten-Einträge «Training» (Navigation, wartet auf Noahs Wahl); Meditation steht an drei Stellen (Haken, «Für heute», «Was mir gut tut»), das hat Noah am 04.12.2026 so gewählt.
- Seiten-Check «erklärt sich selbst, nichts überladen, nichts schlechter»: jede Änderung nimmt etwas weg oder klappt es zu; nichts kommt über den Inhalt.
- Fertig-Regel: (1) keine neue Funktion, Seite Heute; (2) Absprung: nicht nötig; (3) «Gut zu wissen»: nicht nötig; (4) leerer Zustand: unverändert; (5) nächster Schritt: nicht nötig; (6) `docs/app-stand.md` angepasst.

## Entscheide (eigene Datei `docs/decisions/heute-doppelt-weg.md`)
- 29.12.2026: alle Funde des Impeccable-Tests von Heute bauen (Noah «alle befunde»).

## Stand im Plan (roadmap.md / vorhaben.md)
- Keine Änderung.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Heute öffnen, «Mehr» aufklappen: keine zweite Kachel «Heute abhaken», Ruhepuls, HFV und Schlaf nicht in drei Kacheln.
2. Eine geplante Tour mit Strecke: eine Tourkarte, «Strecke ansehen» zeigt das Profil.
3. Am Abend: die Tageskarte ohne Box «Velopflege», wenn «Jetzt dran» sie nennt.
