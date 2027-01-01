# Tempo auf dem Laufband

PR folgt · 01.01.2027 · Auftrag: Noah «1c 2a 3c und d 4a» (Thread «Laufband-Tempo erfassen und Aktivitäten kürzen», Schritt 2 von 4)

## Was ist neu
- **Tempo eintippen** (`src/lib/flow/TempoSheet.svelte`, Schreibstelle `src/lib/flow/tempo.js`): Bei einem Laufband-Training der Uhr (Art «Treadmill» oder Name mit «Laufband», «Rennen indoor») fragt die Seite einmal «Mit welchem Tempo bist du auf dem Laufband gelaufen?» (Noah 1c). Steht in der Notiz «Tempo: 10.9 km/h», wird das Tempo vorgeschlagen.
- **Strecke = Tempo mal Zeit** (Noah 4a): `tempoWorkout` in `src/lib/flow/healthfeel.js` ersetzt die Schätzung der Uhr; Zeit zählt nach einer Kürzung. Die Kacheln zeigen Strecke, Tempo und Pace pro km; «Strecke der Uhr nehmen» und «Rückgängig» bringen die Schätzung zurück.
- **Abschnitte** (Noah 5a): «Tempo …» öffnet ein Fenster; ein Tempo für die ganze Zeit ist ein Feld, «Abschnitt hinzufügen» teilt die Zeit in Abschnitte mit eigenen Minuten und eigenem Tempo (Intervalle, Zone 2, Over-Under). Minuten nach dem Ende des Trainings fallen weg, Minuten ohne Tempo zählen nicht zur Strecke (die Zeile sagt es).
- Gespeichert in `training.healthfeel` (Feld `seg`, im Backup); alle Seiten lesen es über `saneExercises`.

## Was fällt weg oder rutscht tiefer
- nichts. Bei einem Training mit Tempo fällt nur die geschätzte Strecke der Uhr weg (auf Knopfdruck wieder da).

## Selbst entschieden
- Die Frage «Mit welchem Tempo?» steht auf der Seite des Trainings unter den Zahlen, nicht als neue Karte auf Heute (Content first). Die Frage nach einer Antwort auf Heute folgt nur, wenn Noah sie dort will.
- Ein Tempo für die ganze Zeit wird ohne Minuten gespeichert: kürzt Noah später, folgt die Strecke der neuen Zeit von selbst.
- Vorlagen (Zone 2, Intervalle, Over-Under) und der Vorschlag der Abschnitte aus dem Puls kommen in Schritt 3; der Eintrag in `features.js` und «Passt hier» kommen mit ihm, damit Kürzen und Tempo als eine Funktion erscheinen.
- Selbstprüfung «erklärt sich die Seite selbst»: besser (die Frage steht dort, wo die Zahl falsch ist), nichts über dem Inhalt, nichts schlechter.

## Entscheide (eigene Datei `docs/decisions/laufband-tempo.md`)
- 01.01.2027: Noah «1c 2a 3c und d 4a» und «können wir a und b und c kombinieren?» (Frage 5).

## Stand im Plan (roadmap.md / vorhaben.md)
- nichts betroffen. Folgt: Vorlagen und Vorschlag aus dem Puls (Schritt 3), Strava-Aktivitäten kürzen und Rundgang (Schritt 4).

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Training › Aktivitäten › ein Laufband-Training öffnen: unter den Zahlen steht «Mit welchem Tempo bist du auf dem Laufband gelaufen?».
2. Tempo eintippen, «Speichern»: Strecke und Kachel «Tempo» erscheinen, «Rückgängig» bringt die Uhr-Strecke zurück.
3. «Tempo …» › «Abschnitt hinzufügen»: zwei Abschnitte mit Minuten und Tempo, die Zeile unten rechnet die Strecke.
