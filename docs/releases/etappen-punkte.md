# Etappen-Karte: antippbare Punkte und Ankunftszeit

PR · 20.12.2026 · Auftrag: Noah «ja» (Thread «Etappen, Übernachtung und Karte bündeln»)

## Was ist neu
- Auf der grossen Karte einer Tour sind die Nächte dunkle Punkte N1, N2 …; ein Tipp öffnet «Etappen planen» bei diesem Tag. Unter der Karte stehen die Nächte auch als Knopfzeile mit Namen und Kilometer.
- Im Fenster «Etappen planen» sind die Nächte und nach der Suche die Betten Punkte auf der Karte: ein Tipp auf eine Nacht zeigt ihren Tag, ein Tipp auf ein Bett macht es zum Ort der Nacht.
- Jeder Tag zeigt «Ankunft etwa HH:MM»: Start (Feld «Start jeden Tag um», Standard 08:00) plus Fahrzeit im eigenen Tempo plus 25 % Pausen.

## Was fällt weg oder rutscht tiefer
- Die Rauten mit Namen auf der grossen Karte: Die Nächte sind jetzt Punkte N1, N2 …; die Namen stehen in der Knopfzeile unter der Karte.

## Selbst entschieden
- Siehe `docs/decisions/etappen-punkte.md`.
- Selbstprüfung (Block 1): Die Seite erklärt sich selbst (Satz «Ein Tipp auf eine Nacht öffnet ihren Tag», Hinweis zur Ankunft); nichts ist überladen (ein Feld und eine Zeile im Fenster, eine Knopfzeile unter der Karte, nichts über dem Inhalt); nichts ist schlechter (die Namen der Nächte bleiben sichtbar, Tipp-Flächen sind 34 px grosse Punkte wie die Anstiege).
- Fertig-Regel: (1) Seite: Teil der Tourseite; (2) Absprung: grosse Karte und Fenster; (3) Wissen: keine neue Seite; (4) leerer Zustand: Fenster ohne Strecke wie bisher; (5) nächster Schritt: «Plan übernehmen»; (6) App-Stand: Zeile ergänzt.

## Entscheide (eigene Datei `docs/decisions/etappen-punkte.md`)
- 20.12.2026: Noah «ja».

## Stand im Plan (roadmap.md / vorhaben.md)
- keine Änderung.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Eine Tour mit Strecke und zwei oder mehr Tagen öffnen (Reiter «Planen»), die Karte unter «Strecke» antippen.
2. Den dunklen Punkt N1 antippen: «Etappen planen» öffnet sich bei Tag 1.
3. «Start jeden Tag um» auf 07:00 stellen: Die Ankunftszeiten rücken um eine Stunde vor.
4. «Betten am Ende jedes Tages suchen» tippen: helle Punkte mit B erscheinen; einen antippen: Er wird zum Ort der Nacht.
