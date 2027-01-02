# Strava-Aktivitäten kürzen

PR folgt · 01.01.2027 · Auftrag: Noah «1c 2a 3c und d 4a» (Thread «Laufband-Tempo erfassen und Aktivitäten kürzen», Schritt 4 von 4), «ja» 20:29 zur Hinweiszeile

## Was ist neu
- **«Kürzen …» auf der Seite einer Strava-Aktivität** (`src/pages/flow/TrainingAct.svelte`, Fenster `src/lib/flow/KuerzenSheet.svelte`, neu mit `source="strava"` für die Texte): Anfang und Ende auf der Pulskurve ziehen oder Minuten eintippen, wie bei der Uhr. «Ganze Aufzeichnung zählen» und «Rückgängig» nehmen es zurück.
- **Vorschlag aus dem Puls** bei Lauf, Training, Rudern, Schwimmen und ähnlichem (nicht bei Velo, Ski, Wandern): «Der Puls fällt nach Minute … und bleibt tief. Diese Aktivität auf … kürzen?», mit «Kürzen» und «Nein danke».
- **Alles zieht mit** (Noah 4a): Zeit, Puls (Ø, Max, Zeit in den Zonen, Kurve) aus den Messpunkten des Teils neu gerechnet; Strecke, Höhenmeter und Energie nach dem Zeitanteil, mit «ca.» markiert; der Haken aus der Aktivität bekommt die neuen Minuten (nur wenn er noch die gezählten trägt). Weil jede Stelle der App die Zeile liest, stimmen Wochenzahlen, Velo-Stunden, Zonen, «Alle Aktivitäten» und Heute sofort.
- **Ein neuer Abruf von Strava behält das Kürzen**: `keepActivities` und `loadDetail` (`src/lib/strava/client.svelte.js`) kürzen die frischen Zahlen wieder gleich, statt sie zu überschreiben.
- **Eine Hinweiszeile auf «Alle Aktivitäten»** (Noah «ja» 20:29): der Eintrag der Funktion nennt jetzt auch «Kürzen» und das Laufband-Tempo, samt Suchwörtern.

## Was fällt weg oder rutscht tiefer
- nichts. Teilstrecken, Runden und Segmente einer gekürzten Aktivität gehören zur ganzen Aufzeichnung und stehen unverändert da; die Leistungswerte (Ø, Bestwerte) bleiben die von Strava.

## Selbst entschieden
- Die gekürzten Zahlen stehen in der Zeile der Aktivität (nicht wie bei der Uhr in einer Nebentabelle), weil über hundert Stellen Strava-Zeit lesen; sonst hätte jede einzeln angepasst werden müssen. Die Rechnung steht trotzdem nur an einer Stelle (`cutAct`).
- Der Vorschlag kommt nur bei Lauf und ähnlichem, weil ein Velo oder eine Skitour am Ende absichtlich mit tiefem Puls rollt.
- Die Hinweiszeile geht in den Eintrag der Funktion (Hilfe und Suche), nicht als Zeile über dem Inhalt (Content first); ein neuer Katalog-Eintrag ist nicht nötig.
- Selbstprüfung «erklärt sich die Seite selbst»: besser (ein vergessener Timer ist korrigierbar), nur eine kleine Zeile unter den Kacheln, nichts über dem Inhalt, nichts schlechter.

## Entscheide (eigene Datei `docs/decisions/strava-kuerzen.md`)
- 01.01.2027: Noah «1c 2a 3c und d 4a», «a und b und c kombinieren», «ja» (Hinweiszeile).

## Stand im Plan (roadmap.md / vorhaben.md)
- nichts betroffen. Folgt: Rundgang bei Haken und Touren (Schritt 4b).

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Training › Aktivitäten › eine Strava-Aktivität öffnen, unter den Kacheln «Kürzen …», das Ende früher setzen: Zeit, Puls und Zonen ändern sich, Strecke, Höhenmeter und Energie zeigen «ca.».
2. «Ganze Aufzeichnung zählen» bringt alles zurück.
3. Strava erneut abrufen: die Aktivität bleibt gekürzt.
