# Wetter: Ortsname und Knopfzeilen

PR folgt · 29.12.2026 · Auftrag: Noah «alle Befunde lösen» (Thread «Wetter-Bereich mit impeccable testen»), Reparaturen R1 und R2 des Berichts `notes/impeccable-wetter-2026-12-29/bericht.md`

## Was ist neu
- R1: Der Wohnort steht überall als «Zürich», wie auf der Wetterseite: Datumszeile von Heute, Zeile «(Vorhersage Zürich)» der Schnellfahrt, «Was ziehe ich an?» auf Heute und im Kleiderschrank, die Runde von zu Hause (Neue Gemeinden) und die Spontan-Einladung. Vorher schnitten sie den gespeicherten Namen «Zurich, Canton of Zurich, Switzerland» beim ersten Komma ab («Zurich»); jetzt nehmen alle `shortPlace` (`src/lib/wetter/ort.js`), die eine Stelle.
- R2: Am Handy stehen die Links der Karte «Heute» (Landi-Regenradar, MeteoSchweiz, Warnungen, Lawinen, Pässe), die Wege unter dem Wetter einer Tour (Packliste öffnen, Was ziehe ich an?, Beste Zeit für eine Fahrt) und «Webcams auf bergfex / Pässe offen oder zu» in einer Reihe kleiner Chips (`LinkRow`), nicht mehr je eine Zeile mit leerer rechter Hälfte. Am Computer sehen sie aus wie vorher (kleine umrandete Knöpfe, neu: `pills` an `LinkRow`).

## Was fällt weg oder rutscht tiefer
- nichts

## Selbst entschieden
- Ein selbst eingetippter Ortsname («Furka, Oberalp») bleibt jetzt ganz stehen; vorher schnitten diese Stellen ihn am Komma ab. Nur ein Name, der wie ein Suchtreffer endet («…, Canton of …, Switzerland»), wird gekürzt (so macht es `shortPlace` schon auf der Wetterseite).
- «Packliste öffnen» ist am Handy kein gefüllter Knopf mehr, sondern ein Chip wie die anderen beiden Wege (Regel: leise Wege in einer Reihe).
- Am Handy teilen sich die Chips die Zeile (`fill` an `LinkRow`): ein Chip allein in der letzten Reihe zieht sich über die ganze Breite, statt halbleer zu stehen.
- Der Handy-Dichte-Wächter hat für `#/wetter@390` einen neuen Stand: mehr Wörter auf dem ersten Bildschirm (69 → 76) und weniger halbleere Zeilen (25 % → 18 %); der Anteil leerer Streifen steigt von 20 % auf 26 %, weil jetzt mehr Karten auf den ersten Bildschirm passen und damit mehr Abstände zwischen den Karten (nicht mehr leerer Raum in den Karten). `#/wetter@330` bleibt im alten Rahmen.
- Der Computer-Wächter meldet `#/pack` mit 198 statt 227 Wörtern. Das tut er auch auf dem unveränderten Stand von `main` (am Abend nachgemessen, Wert hängt von der Tageszeit ab); mit dieser Änderung hat es nichts zu tun, die Basis bleibt unberührt.
- Die Selbstprüfung «erklärt sich die Seite selbst»: gleich gut oder besser (ein Name überall, weniger leere Fläche), nichts Neues, nichts überladen.

## Entscheide (eigene Datei `docs/decisions/wetter-ort-zeilen.md`)
- 29.12.2026: Ein Ortsname, eine Stelle (`shortPlace`); leise Wege am Handy in einer Reihe.

## Stand im Plan (roadmap.md / vorhaben.md)
- nichts betroffen

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Heute: Die Datumszeile nennt «Zürich», nicht «Zurich».
2. Wetter am Handy (390): Die drei Links der Karte «Heute» stehen als Chips in einer Reihe (zweite Reihe nur, wenn die Breite nicht reicht).
3. Wetter › Radar und Kameras am Handy: «Webcams auf bergfex» und «Pässe offen oder zu» stehen nebeneinander.
