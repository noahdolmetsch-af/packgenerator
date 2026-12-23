# Unbekannte Seen in der Nähe und Seen-Runde

PR (Nummer folgt) · 23.12.2026 · Auftrag: Noah «1a 2b 3a 4b 5a und c» (Thread «Seen-Challenge und Sammeln in der App»), Schritt 3 von 4

## Was ist neu
- Neuland › Seen: unter der Karte «Ziel: alle Seen» die Liste «Unbekannte Seen in der Nähe»: die Seen im Umkreis von 60 km um dein Zuhause, an denen du noch nicht warst, die nächsten zuerst (fünf, «Alle n» zeigt den Rest), mit Kanton, km von zuhause und Höhe.
- Knopf «Seen-Runde»: die App fragt den freien Velo-Router einmal nach einer Runde ab Zuhause an zwei oder drei unbekannten Seen vorbei (wie «Runde für mich»); als Tour planen, GPX für den Garmin, «Andere Seite» dreht die Richtung um.
- Ohne Heimatort gibt es einen Knopf, der ihn setzt; ohne unbekannten See in der Nähe steht ein Satz statt der Liste.

## Was fällt weg oder rutscht tiefer
- nichts. Die Liste steht unter der Ziel-Karte, nur im Chip «Seen».

## Selbst entschieden
- Die Runde nimmt den nächsten unbekannten See (bis 40 km) und dann den jeweils nächsten unbekannten innerhalb 14 km, höchstens drei; so zickzackt sie nicht.
- Die Liste zeigt dieselben Seen wie die Karte (kleine Weiher nur, wenn sie eingeschaltet sind).
- Das Fenster der Runde ist das bestehende (`SpotRoundSheet.svelte`), nur mit mehreren Stationen; keine zweite Fensterart.
- Fertig-Regel: Seite (`f.seenrunde`), Absprung (die Liste steht gleich unter der Ziel-Karte der Seen), Gut zu wissen, leere Ansicht (kein Heimatort / kein unbekannter See), nächster Schritt (das Fenster plant die Tour), app-stand.
- Graue Punkte auf der Karte: die Karte von Neuland zeigt die offenen Seen schon grau, es gab nichts zu ändern.

## Entscheide (eigene Datei `docs/decisions/seen-runde.md`)
- 23.12.2026: Wahl «4b», siehe Datei.

## Stand im Plan (roadmap.md / vorhaben.md)
- Seen-Challenge: Schritt 3 von 4 (Schritt 4: gleiche Behandlung für andere Sammlungen).

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Neuland › Seen: unter der Ziel-Karte steht «Unbekannte Seen in der Nähe» mit fünf Seen.
2. «Seen-Runde» tippen: das Fenster zeigt km, Höhenmeter und Zeit.
3. «Als Tour planen»: eine neue Tour mit der Runde öffnet sich.
