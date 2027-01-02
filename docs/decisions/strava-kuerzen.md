# Strava-Aktivitäten kürzen (Thread «Laufband-Tempo erfassen und Aktivitäten kürzen», Schritt 4)

01.01.2027 · Auftrag: Noah 13:03 «Läufe und Aktivitäten manuell kürzen in der App (vergessen Aktivität anzuhalten), für alles in der App»; Antworten 13:15 «1c 2a 3c und d 4a»; 20:29 «ja» auf die Frage, ob eine kleine Zeile auf «Alle Aktivitäten» auf Kürzen und Tempo hinweisen soll (gelesen als a).

1. **2a)** Kürzen gilt für alles, in Schritten: Uhr (online), Strava (dieser Schritt), danach Rundgang bei Haken und Touren.
2. **3c und d)** Gleiche Bedienung wie bei der Uhr: Enden ziehen oder Minuten tippen; bei einem Lauf oder Training mit abgefallenem Puls der Vorschlag «Auf … kürzen?» (nur bei Lauf, Training, Rudern, Schwimmen und ähnlichen; bei Velo, Ski und Wandern rollt oder wandert man am Ende absichtlich mit tiefem Puls, dort gibt es keinen Vorschlag, das Kürzen von Hand geht immer).
3. **4a)** Puls neu aus den Messpunkten des Teils; Strecke, Höhenmeter und Energie nach dem Zeitanteil mit «ca.».
4. **Hinweis auf «Alle Aktivitäten»** (Noahs «ja» gelesen als a): steht im Eintrag der Funktion `f.allactivities` (Text und Suchwörter «kürzen», «Laufband», «Tempo», «vergessen»), also in der geschlossenen Hilfe und in der Suche, nicht als neue Zeile über dem Inhalt (Content first).

Technik: Anders als bei der Uhr (Feld `cut` in `training.healthfeel`, gelesen an einer Stelle) stehen die gekürzten Zahlen in der Zeile der Aktivität selbst (`src/lib/strava/kuerzen.js`), weil über hundert Dateien `movingS`, `km` und `hist` aus `db.activities` lesen. Das Feld `cut` ({ a, b, min0, orig }) merkt die Werte davor; «Ganze Aufzeichnung zählen» stellt sie zurück. Ein neuer Abruf von Strava (`keepActivities`) und das Nachladen des Pulses (`loadDetail`) kürzen die frischen Zahlen wieder gleich (`recutRow`). Die Pulskurve selbst bleibt ungekürzt und wird nur beim Anzeigen gekürzt.
