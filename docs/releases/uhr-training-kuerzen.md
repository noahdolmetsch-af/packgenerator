# Ein Training der Uhr kürzen

PR folgt · 01.01.2027 · Auftrag: Noah «1c 2a 3c und d 4a» (Thread «Laufband-Tempo erfassen und Aktivitäten kürzen», Schritt 1 von 4)

## Was ist neu
- **«Kürzen …» auf der Seite eines Uhr-Trainings** (`src/pages/flow/TrainingWatch.svelte`, Fenster `src/lib/flow/KuerzenSheet.svelte`): Noah legt fest, welcher Teil der Aufzeichnung das Training war, Anfang und Ende, auf der Pulskurve ziehen oder als Minuten eintippen (Noah 3c). Die Aufzeichnung der Uhr bleibt unverändert.
- **Vorschlag aus dem Puls** (Noah 3d, `suggestEnd` in `src/lib/flow/uhrkurve.js`): fällt der Puls und bleibt bis zum Ende tief (mindestens 10 Minuten und ein Viertel der Aufzeichnung), steht unter der Pulskurve «Der Puls fällt nach Minute 58 und bleibt tief. Auf … kürzen?» mit «Kürzen» und «Nein danke» (fragt dann nie wieder für dieses Training).
- **Alles zieht mit** (Noah 4a): Zeit, Puls (Ø, Max, Zonen, Kurve) aus den Messwerten des gekürzten Teils neu gerechnet; Kalorien, Schritte, Strecke und Höhenmeter nach dem Zeitanteil gekürzt und mit «ca.» markiert. Der Haken, den die App aus dem Training gemacht hat, bekommt die neuen Minuten (nur wenn er noch die gezählten Minuten trägt; selbst eingetippte Minuten bleiben); die Wochenzahlen, «Alle Aktivitäten», «Zählen?» und «Erholung nach einer Minute» rechnen mit dem Teil.
- Gespeichert in `training.healthfeel` neben Antwort und Notiz (Feld `cut`, im Backup); «Rückgängig» und «Ganze Aufzeichnung zählen» nehmen alles zurück, auch den Haken.

## Was fällt weg oder rutscht tiefer
- nichts. Die Zonenminuten der Uhr, Teilstrecken und Runden gehören zur ganzen Aufzeichnung und fehlen bei einem gekürzten Training (lieber leer als falsch).

## Selbst entschieden
- Die Seite bekommt nur eine kleine Zeile «Kürzen …» unter den Kacheln, nichts über dem Inhalt (Content first).
- Der Schlüssel eines Trainings (Tag, Start, Art) ändert sich nie, auch wenn der Anfang gekürzt wird: Notiz, Antwort, Pulskurve und Haken bleiben damit beim Training.
- Die Pulskurve wird immer für die ganze Aufzeichnung geholt und gespeichert und erst beim Anzeigen gekürzt; so lässt sich das Kürzen ohne Netz ändern und zurücknehmen.
- Selbstprüfung «erklärt sich die Seite selbst»: besser (ein Fehler der Uhr ist jetzt korrigierbar, der Vorschlag nennt den Grund), nichts Neues über dem Inhalt, nichts schlechter.

## Entscheide (eigene Datei `docs/decisions/uhr-training-kuerzen.md`)
- 01.01.2027: Noah «1c 2a 3c und d 4a» und «können wir a und b und c kombinieren?» (Frage 5).

## Stand im Plan (roadmap.md / vorhaben.md)
- nichts betroffen. Folgt in diesem Thema: Laufband-Tempo mit Abschnitten (Schritt 2), Vorlagen und Vorschlag aus dem Puls (Schritt 3), Strava-Aktivitäten kürzen und Rundgang bei Haken und Touren (Schritt 4).

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Training › Aktivitäten › ein Uhr-Training öffnen, unter den Kacheln «Kürzen …» tippen, das Ende früher setzen, «Kürzen»: Zeit und Puls ändern sich, Kalorien, Schritte und Strecke zeigen «ca.».
2. Bei einem Training mit abgefallenem Puls erscheint unter der Pulskurve der Vorschlag.
3. «Ganze Aufzeichnung zählen» bringt alles zurück.
