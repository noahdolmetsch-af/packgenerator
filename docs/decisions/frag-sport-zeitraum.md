# Frag die App: Sportart und Zeitraum

14.12.2026 · Auftrag: Noah «c) Jetzt, vor dem Funktionsstopp» (Thread «Fragen an meine Gesundheits- und Sportdaten»; Frage: «Wie lange bin ich in den letzten 30 Tagen indoor gerannt?» ergab «Dazu weiss die App noch nichts»)

- Der Assistent beantwortet freie Fragen zu **einer Sportart oder einem Körperwert über einige Tage** («Wie viel habe ich im letzten Monat meditiert?», «Wie oft war ich im Gym?», «Wie war mein Ruhepuls in den letzten 3 Monaten?»): feste Regeln ohne KI, auf dem Gerät, nichts geht hinaus. Verworfen: freie KI-Antworten (Regel «Alles bleibt bei dir», Gemini bleibt nur mit Haken und Vorschau, `docs/decisions/ki-frag-daten.md`).
- Die Zahlen kommen nur von den gemeinsamen Stellen: Einheiten aus `flow/einheiten.js` (Haken, Strava, Uhr, jede Einheit einmal, dieselben wie im Sportjahr), Körperwerte aus `messwerte.js` (`docs/decisions/zahlen-eine-stelle.md`). `assistent/sportfragen.js` filtert nur nach Sportart und Tagen.
- «Im letzten Monat» und «in den letzten 30 Tagen» sind die letzten 30 Tage; der «Vormonat» ist der Kalendermonat davor. Ohne Zeitraum gelten die letzten 30 Tage, und die Antwort nennt immer die Tage. Dazu steht, wie viel in den gleich vielen Tagen davor war.
- **Laufband:** Einheiten tragen ein `innen: true`, wenn die Uhr «Treadmill» sagt oder Strava das Rollen-Merkmal setzt (`flow/innen.js`, dieselbe Regel wie «draussen» bei der Challenge). «Indoor gerannt» zählt nur diese Läufe, «draussen gelaufen» die übrigen; ein Lauf von Hand hat keine Angabe und zählt als Lauf.
- Ein einzelnes Wort in der Suche («Sauna») ist keine Frage und löst keine Karte aus; erst «wie lange», «wie oft» … oder eine Zeitangabe.
