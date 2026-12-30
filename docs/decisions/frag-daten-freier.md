# Frag deine Daten freier

29.12.2026 · Auftrag: Noah «alle Ideen 1-9», dazu «1a 2c 3c 4b 5c» (Thread «Freier nach meinen Daten fragen können»; Idee 8 und Frage 5c «Beides» des Dokuments «Was die App aus deinen Daten schon erkennt»)

- **Gebaut wird Idee 8 ganz:** Wochentag-Muster, zwei Zeiträume nebeneinander, «Wann war ich zuletzt …?» und die Liste der Fragen ohne Antwort. Feste Regeln ohne KI, auf dem Gerät, nichts geht hinaus (verworfen bleibt: freie KI-Antworten, `docs/decisions/ki-frag-daten.md`).
- **Zahlen nur von den gemeinsamen Stellen** (`docs/decisions/zahlen-eine-stelle.md`): Einheiten wie im Sportjahr aus `training/wochenzahlen.js`, Körperwerte aus `messwerte.js`; `musterfragen.js` wählt nur Tage (einen Wochentag, ein Fenster) und stellt zwei Fenster nebeneinander.
- **Ehrlich bei wenig Daten:** ein Muster nach Wochentag braucht mindestens vier Wochen und sechs Einheiten (Körperwerte: drei Tage je Wochentag), sonst sagt die Karte das, statt zu raten. Jede Karte nennt die gezählten Tage und «keine Ursache».
- **Gleich lange Zeiträume:** ein Zeitraum, der noch läuft (dieses Jahr bis heute), wird gegen einen ganzen (letztes Jahr) nur so weit gezählt, dass beide gleich viele Tage haben; die Karte sagt das. Bei verschieden langen Zeiträumen steht zusätzlich die Zeit pro Woche.
- **Vergleich nur mit Gegenstand:** eine Frage ohne Sportart, Körperwert oder Trainings-Wort («Vergleiche meine letzten vier Wochen») bleibt bei den festen Fragen von `trainfragen.js`.
- **Liste der offenen Fragen** (bisher nur im Assistenten, zugeklappt): jetzt auch am Ende der Seite «Fragen», mit «⋯ › Löschen» und Rückgängig. Die Liste im Assistenten bleibt unverändert.
