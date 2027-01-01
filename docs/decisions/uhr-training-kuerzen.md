# Ein Training der Uhr kürzen (Thread «Laufband-Tempo erfassen und Aktivitäten kürzen»)

01.01.2027 · Auftrag: Noah 13:03 «Tempo auf dem Laufband einer Fahrt hinzufügen; Läufe und Aktivitäten manuell kürzen in der App (vergessen Aktivität anzuhalten), für alles in der App»; Antworten 13:15 «1c 2a 3c und d 4a», 13:16 «können wir a und b und c kombinieren?»

1. **c)** Laufband-Tempo: wie b (Strecke aus Tempo mal Zeit), dazu fragt die App nach einem Laufband-Training einmal «Mit welchem Tempo?» (kommt in Schritt 2).
2. **a)** Kürzen gilt für alles, in drei Schritten: zuerst Uhr-Trainings, dann Strava-Aktivitäten, dann Rundgang bei Haken und Touren.
3. **c und d)** Bedienung: Anfang und Ende auf der Pulskurve ziehen oder Minuten eintippen, und die App schlägt bei abgefallenem Puls «Auf … kürzen?» vor.
4. **a)** Beim Kürzen wird der Puls aus den Messwerten des Teils neu gerechnet; Kalorien, Schritte und Strecke werden nach dem Zeitanteil gekürzt und mit «ca.» markiert; ein eingetragenes Tempo gilt für die Strecke.
5. **a, b und c zusammen** (wechselndes Tempo auf dem Laufband): Abschnitte (ein gleichbleibendes Tempo ist ein Abschnitt), Vorlagen (Zone 2, Intervalle, Over-Under, Fahrtspiel) und Vorschlag der Abschnitte aus der Pulskurve (Schritte 2 und 3).

Technik: Das Kürzen liegt als Feld `cut` ({ a, b, hr, mx }, Minuten ab dem Start der Aufzeichnung) in `training.healthfeel`; die Aufzeichnung selbst wird nie verändert. Der Schlüssel (Tag, Start, Art) bleibt fest. Eine Stelle rechnet (`saneExercises` in `src/lib/flow/healthfeel.js`), alle Seiten und Rechnungen lesen dort (Regel «Neue Zahl nur an der gemeinsamen Stelle»).
