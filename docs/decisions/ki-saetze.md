# KI-Ideen: Sätze verstehen, Regeln zuerst

10.12.2026 · Auftrag: Noah «1 alle 4 ideen jetzt, 2a 3b 4a 5a» (Thread «KI-Ideen: Umsetzung prüfen»), danach «mit gemini» / «b»

- **Jetzt statt nach dem 21.12.** (Noah «1 … jetzt»): Die vier Ideen 1 (Frag deine Daten), 2 (Abhaken in einem Satz), 3 (Packliste aus einem Satz) und 4 (Wochenbrief) werden vor dem Funktionsstopp am 17.12. gebaut. Idee 5 (Muster-Detektiv) nicht.
- **2a: feste Regeln zuerst.** Ein freier Satz wird auf dem Gerät von Regeln gelesen (`src/lib/suche/satztour.js`, `satztick.js`), nicht von einem KI-Modell. Das ist gratis, läuft ohne Internet und schickt nichts weg. Das Modell im Gerät bleibt nur eine Reserve für später (Verworfen: gleich mit dem Modell im Gerät; Grund: auf dem Samsung A56 nicht gemessen, auf Deutsch unzuverlässig, und Regeln sind genau und vorhersehbar).
- **3b: kein Handytest** des Geschwindigkeitstests «KI im Gerät».
- **4a: Frag deine Daten**, feste Fragen in der App, freie Fragen bei Claude im Chat mit dem Backup.
- **Gemini nur mit Haken** (Noah «mit gemini», dann «b» auf die Rückfrage, Karte «Ok, so bauen» 10.12. 03:07): Gemini darf auch Trainings- und Gesundheitszahlen bekommen, aber nur wenn Noah bei jedem Mal einen Haken setzt und den ganzen Text vorher sieht. Nie still, nie gemerkt, nie Namen, Orte, Fotos, Notizen, Beträge oder das Backup.
- **Aufteilung:** PR 1 «Sätze in der Suche» (Tour und Haken, nichts verlässt das Gerät); PR 2 «Frag deine Daten» (feste Fragen und Gemini mit Haken; weil Daten rausgehen, mit Noahs geschriebenem Ok).
