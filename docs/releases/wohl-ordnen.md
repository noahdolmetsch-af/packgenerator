# Was mir gut tut: geordnet, kürzer, ehrlicher

05.12.2026 · Auftrag: Noah «1a 2a 3a 4b 5a» auf die Prüfung der Seite Auswerten › Verlauf › Was mir gut tut (Thread «Heute prüfen und verbessern»)

## Was ist neu
- **Aufbau (1a):** oben stehen die Blöcke, die deine guten Tage erklären. Fotoalbum, Neuland, Lebensphasen, Saisonwechsel und die Experimente stehen in zwei zugeklappten Gruppen, «Ausprobieren» und «Mein Jahr». Die Seite ist am Handy von 6700 auf etwa 2850 Pixel kürzer (mit Noahs Backup gemessen), am Computer von 3480 auf 1540. Nichts ist verschoben: `#/me/wohl` bleibt die Adresse; Foto-Gruss, Neuland-Zeile und Fundliste öffnen die Gruppe mit `?offen=jahr`.
- **«Kommt bald» (2a):** was noch auf Tage wartet, steht in einem Block mit den fehlenden Tagen («Noch 3 Tage mit Tagesbewertung, dann erscheint das Erste.») statt in drei leeren Karten. Haben die Tage gereicht, aber es gibt keinen klaren Unterschied, steht das auch so.
- **Eine Schwelle (3a):** überall 5 Tage (`MIN_DAYS`; `MIN_BOTH` ist derselbe Wert; Wohlfühlbereich und Wetter hatten 4). Die Texte nennen die Zahl aus dem Wert.
- **Experimente und Challenge (4b):** solange die Challenge «Draussen» läuft, schlägt «Kleine Experimente» nichts mit Draussen vor (`ideasFor`). Der Wohlfühlbereich bleibt wie er war.
- **Saisonwechsel (5a):** Pfeile, Stift und Papierkorb stehen erst nach «Anpassen» (und «Neuer Punkt» ebenso). Normal steht nur Haken und Text.
- **Kleine Fehler:** «ein bisschen 0×» steht nur noch, wenn es nicht 0 ist; die Kästchen schrumpfen bei zweizeiligem Text nicht mehr; eine Lebensphase mit weniger als 5 bewerteten Tagen zeigt keinen Anteil guter Tage («Erst 1 Tag mit Tagesbewertung»); «Allein und umgeplant» erscheint erst ab 5 Tagen; «Wie kommt die App darauf?» ist am Handy 44 Pixel hoch.

## Was fällt weg oder rutscht tiefer
- Rutscht tiefer: Kleine Experimente, Kurz und gut, Wunsch-Mischung, Neuland, Lebensphasen, Fotoalbum und Saisonwechsel stehen hinter einem Tipp (zwei zugeklappte Gruppen). Es fällt nichts weg.
- Fällt weg bis zum fünften Tag: Karten, die bei 4 Tagen standen (zum Beispiel «Schon meditiert?» und der Schlaf im Wohlfühlbereich), erscheinen wieder, sobald 5 Tage da sind.

## Selbst entschieden
- Die Gruppen merken sich nicht, ob sie offen sind: ein Tipp öffnet sie. Der Link von aussen (`?offen=jahr,probieren`) öffnet sie von selbst.
- «Kommt bald» zählt die fehlenden Tage nur für «Was dir gut tut» und den Wohlfühlbereich genau; Kombinationen, Wetter und «Allein» nennen nur die Schwelle.
- Der Knopf «Verbessern» ist Noahs eigener Hilfsknopf und gehört nicht zu dieser Seite; nicht angefasst.

## Entscheide (eigene Datei `docs/decisions/wohl-ordnen.md`)
- 05.12.2026: Noah «1a 2a 3a 4b 5a».

## Stand im Plan (roadmap.md / vorhaben.md)
- Unverändert.

## Prüfschritte (nach dem Merge)
1. Auswerten › Was mir gut tut: unter den Ergebnissen stehen «Ausprobieren» und «Mein Jahr» zugeklappt. «Mein Jahr» öffnen: Neuland, Lebensphasen, Fotoalbum, Saisonwechsel sind da.
2. Saisonwechsel: «Anpassen» zeigt Pfeile, Stift, Papierkorb und «Neuer Punkt»; «Fertig» blendet sie aus.
3. Unter «Energieräuber» steht «Kommt bald» mit den wartenden Blöcken.
4. Auf Heute den Foto-Gruss antippen: «Mein Jahr» ist offen.
