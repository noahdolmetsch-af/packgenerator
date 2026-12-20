# Wackler aus PR 2489: Gestern nachtragen, Gipfelbuch, Fotoalbum

PR 2490 · Auftrag: Meldung aus dem Thread von PR 2489 (rote erste Versuche, grüne Wiederholung). Nur Tests, keine App-Änderung. Kein Test wird gelockert, kein festes Warten, keine Frist verlängert.

## Was ist neu
- **`gestern-nachtragen.spec.js:177` «Nicht heute» («page.reload: net::ERR_ABORTED»):** Der Test speichert im Tick-Fenster, wartet auf den Eintrag und lädt dann neu. Das Fenster schliesst mit einem Schritt zurück im Verlauf; ist der noch nicht fertig, bricht er das Neuladen ab. Jetzt wartet der Test, bis das Fenster zu ist und `history.state.pgDialog` leer ist. Dasselbe Muster stand in der Schwester-Prüfung (Zeile 154) und ist dort ebenfalls geschlossen.
- **`gipfelbuch-touren.spec.js:36` («`[data-gb-found-line]` nach dem Neuladen nicht da»):** Der Test tippt «In das Gipfelbuch» und lädt sofort neu. Das Schreiben (`db.settings.put`) war dann noch nicht fertig und wurde vom Neuladen abgeschnitten, das Buch blieb leer. Jetzt wartet der Test, bis der Vorschlag «Albispass» aus der Liste verschwunden ist (die Liste liest den Eintrag zurück).
- **`fotoalbum.spec.js:16` («Foto löschen, Rückgängig»):** Die Zeile `.rtoast` ohne Auswahl traf unter Last die ältere Meldung «2 Fotos zum Album hinzugefügt» (auch mit «Rückgängig»), solange die Meldung zum Löschen noch nicht da war; das nahm beide Fotos weg (Album 0 statt 2). Der Test wählt die Meldung jetzt über ihre Worte («gelöscht»). Unter Last mit 6 Prozessen nachgestellt (1 von 10 rot, Fehlerbild genau so), nach der Änderung grün.

## Was fällt weg oder rutscht tiefer
- nichts

## Selbst entschieden
- Alle drei Änderungen stehen nur in den Tests; in der App läuft nichts falsch (ein Mensch tippt langsamer als der Test).
- Keine sichtbare Änderung, deshalb keine Bilder.

## Entscheide (für decisions.md)
- keine neuen

## Stand im Plan (roadmap.md / vorhaben.md)
- unverändert

## Prüfschritte (nach dem Merge)
Nichts von Hand: die drei Tests laufen in der nächsten vollen Prüfung grün.
