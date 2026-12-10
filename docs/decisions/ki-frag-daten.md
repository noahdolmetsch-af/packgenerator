# KI-Ideen: Frag deine Daten und Gemini nur mit Haken

10.12.2026 · Auftrag: Noah «1 alle 4 ideen jetzt, 2a 3b 4a 5a», «mit gemini», «b», Karte «Ok, so bauen» (Thread «KI-Ideen: Umsetzung prüfen»)

- **4a: feste Fragen in der App.** Die App beantwortet vier Arten von Fragen selbst, nach festen Regeln auf dem Gerät: Stunden dieser Woche (und der letzten), Schlaf, Ruhepuls, HFV (letzte 7 Tage gegen die 4 Wochen davor). Die Zahlen kommen aus den gemeinsamen Stellen (`training/wochenzahlen.js`, `messwerte.js`), nie neu aus den Rohdaten gerechnet (Regel «Neue Zahl nur an der gemeinsamen Stelle»). Freie Fragen zu den Daten stellt Noah Claude im Chat, mit dem Backup.
- **Gemini nur mit Haken** («b»): Der Haken «Meine Zahlen mitschicken» ist bei jeder Frage aus. Ist er gesetzt, zeigt die Seite den ganzen Text (Frage plus Zahlenliste) und schickt erst nach «An Gemini senden». Die Liste enthält nur Zahlen, die die App gemacht hat: Trainingsstunden der letzten 8 vollen Wochen, diese Woche bisher, Schlaf, Ruhepuls und HFV (7 Tage und die 4 Wochen davor). Nie Namen von Aktivitäten, Orte, Strecken, Fotos, Notizen, Tagebuch, Beträge oder das Backup.
- **Enger als die Karte erlaubte:** die Anzahl Trainings pro Sportart ist nicht in der Liste (sie bräuchte Namen der Aktivitäten). Kann Noah später freigeben.
- **Hinweis zu Google:** Beim Gratis-Tarif darf Google Eingaben zur Verbesserung nutzen und Menschen dürfen sie lesen. Das steht in der Vorschau, vor dem Senden.
- **Server unverändert:** `api/ask.js` bleibt, wie es ist (Modus «ask», höchstens 1500 Zeichen). Ist die Frage mit Liste zu lang, sagt die Seite es und schneidet nichts ab.
- Verworfen: Haken merken («immer mitschicken»); Grund: Noah wollte den Haken jedes Mal.
