# Die fünf Lieblingsfunktionen als Muster-Beispiele zeigen

Noah «1a 2b 3 4 5a» am 07.12.2026, Thread «Die 5 Lieblingsfunktionen im Video zeigen».

Die fünf Lieblingsfunktionen: Packliste, Tourvorschläge mit Einkehr, Rennplanung, Uhr-Trainings zählen von selbst, Challenge-Begleiter.

- **1a:** Der «Rundgang der Stärken» wird auf diese fünf erweitert (fünf Stationen, je «Zeig mir ›» zum echten Teil der App). Nichts Neues auf Heute.
- **2b:** Beispiele kommen beim ersten Start automatisch. Das tun sie schon: «Beispiele» im Fenster «Erster Start» legt die Beispiel-Tour mit Packliste an (`src/lib/firststart.js`). Das Muster-Rennen kommt weiter beim Rundgang dazu, als Muster markiert und löschbar. Für Uhr-Trainings und die Challenge werden **keine** Beispieldaten gespeichert, weil sie in Noahs echte Wochenzahlen und Hochrechnungen einfliessen würden; der Rundgang erklärt sie an der echten Seite.
- **3:** Das Video kommt nicht in die App (Noah: «oder noch nicht, denn es ist noch viel zu schlecht»). Es bleibt eine Datei zum Ansehen in `/mnt/project-files/video-lieblingsfunktionen/`.
- **4:** «nichts ändern»: kein News-Eintrag zu «Was ist neu» (deshalb auch keine `src/lib/news/`-Datei in diesem PR).
- **5a:** Die ruhige Zeile «Heute entdecken» zeigt die Lieblingsfunktionen zuerst, solange sie nie geöffnet wurden. Die Tourvorschläge hatten dort schon ihre eigene Idee; «Rennen» und «Challenges» kommen dazu. Packliste-Vorschlag und Uhr-Trainings sind keine eigenen Funktionseinträge und stehen nur im Rundgang.

Ersetzt: die vier alten Stationen des Rundgangs (Annahmen, Lücken, Taschen, Heute abhaken). Ihre Inhalte stehen weiter im kleinen Rundgang «Rundgang Muster-Rennen» (Taschenbild neu dort), in der Rennplanung und unter «Heute abhaken».
