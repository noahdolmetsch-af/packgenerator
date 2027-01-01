# Tempo auf dem Laufband

PR folgt · 01.01.2027 · Auftrag: Noah «1c 2a 3c und d 4a» (Thread «Laufband-Tempo erfassen und Aktivitäten kürzen», Schritte 2 und 3 von 4)

## Was ist neu
- **Tempo eintippen** (`src/lib/flow/TempoSheet.svelte`, Schreibstelle `src/lib/flow/tempo.js`): Bei einem Laufband-Training der Uhr (Art «Treadmill» oder Name mit «Laufband», «Rennen indoor») fragt die Seite einmal «Mit welchem Tempo bist du auf dem Laufband gelaufen?» (Noah 1c). Steht in der Notiz «Tempo: 10.9 km/h», wird das Tempo vorgeschlagen.
- **Strecke = Tempo mal Zeit** (Noah 4a): `tempoWorkout` in `src/lib/flow/healthfeel.js` ersetzt die Schätzung der Uhr; Zeit zählt nach einer Kürzung. Die Kacheln zeigen Strecke, Tempo und Pace pro km; «Strecke der Uhr nehmen» und «Rückgängig» bringen die Schätzung zurück.
- **Abschnitte** (Noah 5a): «Tempo …» öffnet ein Fenster; ein Tempo für die ganze Zeit ist ein Feld, «Abschnitt hinzufügen» teilt die Zeit in Abschnitte mit eigenen Minuten und eigenem Tempo (Intervalle, Zone 2, Over-Under). Minuten nach dem Ende des Trainings fallen weg, Minuten ohne Tempo zählen nicht zur Strecke (die Zeile sagt es).
- **Vorlagen** (Noah 5b, `src/lib/flow/tempoabschnitte.js`): Zone-2-Lauf, kurze Intervalle (10 min ein, 2 schnell + 2 locker, locker aus), lange Intervalle (4 + 3), Over-Under (4 zügig + 2 schnell), Fahrtspiel. Die Vorlage füllt nur die Minuten der Abschnitte mit einer Stufe (locker, zügig, schnell); Noah tippt ein Tempo pro Stufe, die Abschnitte übernehmen es.
- **Abschnitte aus dem Puls** (Noah 5c, `fromPuls`): die Pulskurve des Teils, der zählt, wird in locker und schnell geteilt (relativ zum eigenen Lauf, mit Rückschlag-Schwelle 60 % / 40 %); Abschnitte unter 2 Minuten wachsen in den Nachbarn, jeder Wechsel beginnt eine Minute früher, weil der Puls dem Tempo nachläuft. Bei einem gleichmässigen Lauf (unter 25 Schlägen Unterschied) erscheint der Knopf nicht. Die Stufe «zügig» kommt nur aus Vorlagen.
- Gespeichert in `training.healthfeel` (Feld `seg`, im Backup); alle Seiten lesen es über `saneExercises`.

## Was fällt weg oder rutscht tiefer
- nichts. Bei einem Training mit Tempo fällt nur die geschätzte Strecke der Uhr weg (auf Knopfdruck wieder da).

## Selbst entschieden
- Die Frage «Mit welchem Tempo?» steht auf der Seite des Trainings unter den Zahlen, nicht als neue Karte auf Heute (Content first). Die Frage nach einer Antwort auf Heute folgt nur, wenn Noah sie dort will.
- Ein Tempo für die ganze Zeit wird ohne Minuten gespeichert: kürzt Noah später, folgt die Strecke der neuen Zeit von selbst.
- Schritte 2 und 3 gehen in einem PR online (Vorlagen und Puls-Vorschlag sitzen im selben Fenster). Fertig-Regel: Eintrag `f.uhrkorrigieren` in `features.js` (Kürzen und Tempo als eine Funktion, mit Handbuch, Moment, «Gut zu wissen»); der Sprung ist der Knopf auf der Seite des Trainings und der Link der Funktion auf «Alle Aktivitäten» (kein eigener «Passt hier»-Block, Content first); ein leerer Zustand gibt es nicht (ohne Training keine Seite); «Als Nächstes» nach dem Speichern ist der Hinweis «Rückgängig».
- Eigene Vorlagen (Abschnitte merken, umbenennen, löschen) sind nicht gebaut: erst fragen, ob sie nötig sind (Regel 3).
- Selbstprüfung «erklärt sich die Seite selbst»: besser (die Frage steht dort, wo die Zahl falsch ist), nichts über dem Inhalt, nichts schlechter.

## Entscheide (eigene Datei `docs/decisions/laufband-tempo.md`)
- 01.01.2027: Noah «1c 2a 3c und d 4a» und «können wir a und b und c kombinieren?» (Frage 5).

## Stand im Plan (roadmap.md / vorhaben.md)
- nichts betroffen. Folgt: Strava-Aktivitäten kürzen und Rundgang bei Haken und Touren (Schritt 4).

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Training › Aktivitäten › ein Laufband-Training öffnen: unter den Zahlen steht «Mit welchem Tempo bist du auf dem Laufband gelaufen?».
2. Tempo eintippen, «Speichern»: Strecke und Kachel «Tempo» erscheinen, «Rückgängig» bringt die Uhr-Strecke zurück.
3. «Tempo …» › «Abschnitt hinzufügen»: zwei Abschnitte mit Minuten und Tempo, die Zeile oben rechnet die Strecke.
4. «Tempo …» › «Kurze Intervalle»: Abschnitte erscheinen, je ein Feld für locker und schnell; bei einem Lauf mit Intervallen in der Pulskurve gibt «Abschnitte aus dem Puls» die Minuten vor.
