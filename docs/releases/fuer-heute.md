# Heute denkt mit: «Für heute» und «Gestern»

Auftrag: Noah in den Threads «Tagesempfehlung auf Heute entwerfen» und «Tagesrückblick «Gestern» auf Heute entwerfen»; ein gemeinsamer PR (Noah «a», 29.11.2026). Entscheide: `docs/decisions/fuer-heute.md`.

## Was ist neu
- Heute: die Karte «Für heute» direkt unter den Chips, vor «Heute abhaken» und den Favoriten (Baustein `src/lib/home/heute/bausteine/FuerHeute.svelte`, Karte `src/lib/home/TagesSatz.svelte`). Eine Empfehlung mit Titel, Satz und einem Hauptknopf, aus der Antwort des Tages, den Aktivzonenminuten, dem Wetter und dem Wochenplan; immer etwas Konkretes. Der Berg ist nur eine Tagestour (bis 2800 m).
- «Warum?» zeigt deine Werte gegen dein Übliches (ohne Wertung) und den Regler «Vorsichtig / Normal / Mutig». «Passt nicht» fragt nach dem Grund; zweimal «Zu viel» oder «Zu wenig» in einer Woche verschiebt die Karte einen Schritt (nur auf dem Gerät, mit «Notizen vergessen»).
- Der Wochenplan: die Karte nennt die Einheit von heute und bietet «Auf morgen verschieben» an (nur auf Tipp, mit Rückgängig).
- Ab 18 Uhr schaut die Karte auf morgen, ab 22 Uhr ist sie weg. Die Zeile «Draussen / Meditation» steht jetzt in der Karte (vorher in «Heute abhaken»).
- Gemeinsame Tagesrechnung `src/lib/tag/tageslage.js`; die Karte «Gestern» nutzt sie für ihren Tipp.
- Heute: eine Karte «Gestern» direkt über der Wochenrückblick-Karte (Baustein `GesternBlock.svelte`, Karte `GesternKarte.svelte`, Regeln `gestern.js`) mit Aktivminuten, Zone 2, Aktivzonen-Minuten (je mit «üblich», Median der letzten 28 Tage), einem Satz Erkenntnis, Sport und Erholung, Draussen-Challenge, Plan gegen gemacht, Höhepunkt, «Gestern → heute», liegen gebliebenen Aufgaben mit «Auf heute schieben» und einem Tipp, der zu «Für heute» führt. Tempo: sie liest erst nach dem ersten Bild und nur die letzten 100 Tage.

## Was fällt weg oder rutscht tiefer
- Der kleine zweite Satz unter dem Satz des Tages ist die Karte «Für heute» geworden und steht höher.
- Die Zeile «Draussen / Meditation» wandert aus «Heute abhaken» in die Karte «Für heute».
- «Heute abhaken» und die Favoriten rutschen um die Höhe der Karte tiefer.

## Selbst entschieden
- Die acht weiteren Ideen kommen als spätere Etappen (Noah «b», 29.11.2026): nicht in diesem PR.
- Ohne Wert oder an einem Tag ohne Besonderes steht «Wie geplant» (Wochenplan), nie eine leere Karte.
- «Passt nicht» lernt nur aus «Zu viel» und «Zu wenig»; die anderen Gründe legen die Karte nur für heute weg.
- «Neue Gemeinde» fehlt in «Gestern»: «Neu seit gestern» auf Heute zeigt sie schon. Meditation zählt zur Erholung.
- Fertig-Regel: kein neuer Katalogeintrag in `features.js`, weil es Karten auf Heute sind; der Absprung ist die Karte selbst, ohne Daten erscheint «Gestern» nicht.

## Stand im Plan (roadmap.md / vorhaben.md)
- «Heute denkt mit» (Etappe 1) und der Tagesrückblick: gebaut; die acht weiteren Ideen folgen.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Heute öffnen: direkt unter den Chips steht «Für heute» mit Titel, Satz und Knopf.
2. «Warum?» tippen: Werte gegen dein Übliches, darunter «Vorsichtig / Normal / Mutig».
3. «Passt nicht» tippen, einen Grund wählen: die Karte ist für heute weg.
4. Über der Wochenrückblick-Karte steht «Gestern · <Wochentag>» mit drei Zahlen; «Auf heute schieben» unter «Liegen geblieben» schiebt die Aufgaben, «Rückgängig» holt sie zurück.
