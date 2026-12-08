# Wackler: «Kursblick Depot: eine Liste einlesen (Datei)» nimmt die richtige Meldung zurück

Auftrag: Wackler aus der Prüfung von PR 2202 (`tests/e2e/kursblick.spec.js:911`, Handy, Teil 2): im ersten Lauf rot bei der Zahl der Einträge nach «Rückgängig», im zweiten Lauf grün; lokal 1 von 6 rot, auf main 12 von 12 grün. Der Test wird nicht gelockert.

## Was ist neu
- `tests/e2e/kursblick.spec.js` («Kursblick Depot: eine Liste einlesen (Datei)»): Der Test liest zwei Listen nacheinander ein und klickt am Ende auf «Rückgängig» der zweiten Meldung. Die Einträge zeigen die 3 schon, sobald die Liste im Speicher steht; die Meldung «Eingelesen: 1 Einträge.» kommt erst, wenn die Datenbank fertig geschrieben hat. Bis dahin ist die Meldung der ersten Liste noch die neueste und trägt auch «Rückgängig»: der Klick traf sie, die zweite Liste blieb stehen und die Zahl war nicht 2. Der Test sucht die Meldung jetzt an ihrem Text und klickt in ihr auf «Rückgängig». Kein festes Warten, keine Zahl gelockert.

## Was fällt weg oder rutscht tiefer
- nichts

## Selbst entschieden
- Nur ein Test geändert, die App nicht (die Reihenfolge Speicher, Datenbank, Meldung ist gewollt).
- Beweis: Mit Bremse auf der CPU (Faktor 20) war der Test vorher in 7 von 8 Läufen rot (`Expected: 2, Received: 0`), nachher in 8 von 8 grün. Ohne Last grün in 18 von 18 Läufen auf main, der Wettlauf zeigt sich nur unter Last.
- Dasselbe Muster (`.last()` auf «Rückgängig») steht noch an 10 weiteren Stellen derselben Datei (Zeilen 297, 362, 382, 503, 681, 717, 749, 844, 858, 1063). Dort ist bisher nichts rot geworden; nur festgehalten, nicht geändert.

## Entscheide (für decisions.md)
- keine neuen

## Stand im Plan (roadmap.md / vorhaben.md)
- unverändert

## Prüfschritte (nach dem Merge)
Nichts von Hand: der nächste Lauf zeigt den Test grün.
