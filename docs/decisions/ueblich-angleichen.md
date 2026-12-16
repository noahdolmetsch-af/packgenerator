# «üblich» überall gleich: die mittlere Hälfte der letzten 12 Monate

## Auftrag
- 16.12.2026, Noah «1a 2a 3a 4a 5a» im Thread «Alte Threads auf offene Verbesserungen prüfen», Punkt 4: «Dazu gibt es «üblich» noch an drei Orten mit unterschiedlicher Rechnung (Heute, Wochenblick, Analyse). a) Die beiden Threads ziehen das bis Mittwoch gleich ★». Nur angleichen, keine neue Funktion.
- 16.12.2026, Noah auf der Karte im Thread «Bereich Auswerten verbessern»: «a) Überall 12 Monate» (der Wochenblick nimmt 52 Wochen statt 26; verworfen: b, 26 Wochen behalten und nur das Wort angleichen).

## Regel
- «üblich» heisst überall die mittlere Hälfte der eigenen letzten 12 Monate (`normalOf` in `src/lib/auswerten/normal.js`, ab 30 Tagen), gezeigt als Spanne: «Übliche Spanne: 52 bis 60» (Stand) oder kurz «üblich 52–60» (`WORD.short`, Heute). Eine einzelne Zahl heisst nicht mehr «üblich».
- Eine Zahl aus kürzerer Zeit nennt ihren Zeitraum statt «üblich»: «Schnitt der 4 Wochen davor» (Zonenminuten in «Warum?» und im Hinweis), «Mitte 4 Wochen» (Zone 2 auf der Gestern-Karte; die Aktivitäten von 12 Monaten werden auf Heute nicht geladen), «Schnitt 30 Tage» (Frage des Moments), «in den 4 Wochen davor … sonst meist» (Satz der Gestern-Karte).
- Pfeile und Hinweise sagen «tiefer/höher als üblich» nur ausserhalb der Spanne, damit Pfeil und Zeile «üblich von–bis» sich nie widersprechen.

## Was gleich bleibt (bewusst)
- Die Rechnungen hinter Empfehlungen (Punkte von «Für heute», Tipp der Gestern-Karte, Gefühl passt/weicht ab, Ruhepuls-Wächter) bleiben unverändert; nur was gezeigt wird, ist angeglichen.
- Andere Orte ausserhalb von Heute, Wochenblick und Analyse (HFV-Erholung nach Fahrten, «Bereit für heute?» am Tourmorgen, «Was die App über dich weiss», Wochenpensum «Aktivzonen» im Wochenblick) sind nicht Teil dieses Auftrags.
