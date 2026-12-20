# Material: oben ruhiger

PR #… · 20.12.2026 · Auftrag: Noah «1-5a» (Thread «Materialverwaltung einfacher machen»), Schritt 1 von 4

## Was ist neu
- Unter der Suche steht eine Zeile: das Gewicht (mit dem Essen in Klammern), «… nicht gewogen: jetzt wiegen» (startet das Wiegen) und rechts «Auswählen». Die vier Kacheln (Teile, gewogen, Ø dabei je Teil, davon gebraucht) sind weg, am Handy und am Computer.
- Sortieren, Liste / Karten / Tabelle und Kompakt / Mit Tasche stehen am Computer wie am Handy unter «Ansicht» › «Sortieren und filtern» (Darstellung, mit «Tabelle» am Computer).
- Jede Zeile der Liste sagt «5× dabei» statt der Punktreihe; die Legende unter der Liste ist weg. Die Punkte stehen weiter im Teil (rechte Spalte, «Sein Jahr auf Tour») und in der Kartenansicht.
- Die gestrichelte Karte «Teil antippen» in der rechten Spalte ist weg; dort steht gleich «Springen zu».

## Was fällt weg oder rutscht tiefer
- Die Kacheln «Ø dabei je Teil» und «davon gebraucht» (stehen in der Auswertung unten und beim Teil).
- Die zweite Knopfzeile am Computer → «Ansicht» › «Sortieren und filtern».
- Die Zeile «Sortiert: …» in der Materialliste → die Sortierung steht im Fenster «Sortieren und filtern» (die Wunschliste sagt weiter «Sortiert: Wichtigstes zuerst»).
- Die Punktreihe in jeder Zeile → «5× dabei».

## Selbst entschieden
- Seite erklärt sich selbst, nichts überladen, nichts schlechter: weniger Knöpfe vor dem Inhalt, die Liste beginnt am Laptop (1440×800) gut 100 px früher; alles Entfernte ist eine Stufe tiefer erreichbar.
- «Auswählen» bleibt sichtbar rechts in der Gewichtszeile (häufig gebraucht, viele Tests und Wege hängen daran), statt ins «…».
- «Mit Foto» bleibt in diesem Schritt neben «+ Teil»; es wandert mit Schritt 2 ins neue Teil-Fenster, damit es nie fehlt.
- Das Essen steht kurz in Klammern «(+ 4.7 kg Essen)», die lange Erklärung im Tooltip.
- Eine Zeile «5× dabei» nur, wenn das Teil mindestens einmal dabei war; sonst bleibt der Platz leer (keine 650 × «noch nie dabei»).

## Entscheide (eigene Datei `docs/decisions/material-einfacher.md`)
- 20.12.2026: Noah «1-5a» zu V1–V5.

## Stand im Plan (roadmap.md / vorhaben.md)
- Material einfacher: Schritt 1 von 4.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Material am Laptop: unter der Suche eine Zeile mit Gewicht und «Auswählen», keine Kacheln, keine zweite Knopfzeile; «jetzt wiegen» startet das Wiegen.
2. «Ansicht» › «Sortieren und filtern»: Darstellung mit Liste, Karten, Tabelle und Kompakt / Mit Tasche.
3. Eine Gruppe aufklappen: jede Zeile sagt «… × dabei».
