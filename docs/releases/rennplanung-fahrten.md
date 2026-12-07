# Rennplanung: echte Fahrten in drei Punkten

Auftrag: Noah «1.1 1.2 2.1 2.2 2.3 3.1 4.1 4.2 4.3 5.1» (06.12.2026), Idee 3.1 «Ausbau der 5 stärksten Funktionen» (Thread «Rennen»)

## Was ist neu
- In der Rennplanung tragen drei Punkte eine zweite, ruhige Zeile aus deinen echten Fahrten (`seenOf` in `src/lib/race/planung-lib.js`, Anzeige in `Planung.svelte` und im Fenster des Punkts unter «Aus deinen Fahrten»):
  - **«Sehr lange Tage»:** längste beladene Fahrt (Tage einer Tour ab 2 Tagen oder von Hand markierte Fahrten, wie beim Tempo des Rennens) neben dem längsten Tag des Plans, zum Beispiel «Längste beladene Fahrt 142 km, geplant 190 km»; ohne beladene Fahrt «Längste Fahrt …» (Fahrten ab 40 km).
  - **«Nachtfahrten»:** Zahl der Fahrten der letzten 365 Tage, bei denen mindestens 30 Minuten zwischen Sonnenuntergang und nächstem Sonnenaufgang lagen (Sonne am Start der Route; nicht Arbeitsweg, nicht Rolle, ab 20 km; nur Fahrten mit Startzeit, also Strava und Uhr).
  - **«Trainingsplan»:** Zahl und Kilometer der Fahrten ab 40 km in den letzten 8 Wochen.
- Nur beobachtet: die Zeile ändert weder den Stand eines Punkts noch den Zähler; ohne Fahrten steht nichts da.
- Keine neuen Daten, keine neue Tabelle, kein Backup-Format: gelesen werden nur die vorhandenen Aktivitäten und Fahrten.

## Was fällt weg oder rutscht tiefer
- Nichts.

## Selbst entschieden
- Kein Urteil wie «zu wenig» oder «reicht»: Noah wollte nur die Beobachtung (Idee 3.1); die Zeile steht ohne Farbe und ohne Warnzeichen.
- Eigene, von Hand erfasste Fahrten ohne Startzeit zählen bei Längster Fahrt und Training mit, bei Nachtfahrten nicht (ohne Uhrzeit kein Dunkel).
- Ein Punkt, der schon eine Zeile aus dem Rennen hat (zum Beispiel «Eine Nacht durchgespielt»), behält sie; die Zeile aus den Fahrten kommt darunter. Hat ein Punkt nur die Zeile aus den Fahrten, steht das «Noch nichts» nicht mehr davor (der offene Kreis sagt es schon).
- Die Neuheit hat keine Bilder (`ohneBild`): der Reiter liegt im einzelnen Rennen, das Bilder-Werkzeug erreicht ihn nicht.

## Entscheide (eigene Datei `docs/decisions/rennplanung-fahrten.md`)
- 06.12.2026: Noah wählte 3.1 aus den Ausbau-Ideen; 3.2 (Ausstiegsplan) nicht.

## Stand im Plan (roadmap.md / vorhaben.md)
- Rennplanung: nichts geändert (Ausbau 3.1 gebaut).

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Touren › Rennen › ein Rennen öffnen › Reiter «Planung»: bei «Sehr lange Tage» steht unter dem Stand eine zweite Zeile mit der längsten Fahrt und dem längsten geplanten Tag.
2. Auf «Sehr lange Tage» tippen: im Fenster dieselbe Zeile unter «Aus deinen Fahrten».
3. «Nachtfahrten» und «Trainingsplan» zeigen ihre Zeile, sobald es solche Fahrten gibt; die Zahl «x von 21» oben ändert sich dadurch nicht.
