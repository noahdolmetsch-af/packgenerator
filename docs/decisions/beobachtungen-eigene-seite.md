# Alle Beobachtungen: eine eigene Seite nach Thema

09.12.2026 · Noah, Karte «Wie viele Beobachtungen der Woche sollen sofort sichtbar sein?» → «Eigene Seite für alle» (Thread «Mehr Beobachtungen der Woche bauen»), dazu «3a» und «4a».

- **Entscheid:** Der Wochenblick zeigt weiter die drei besten Beobachtungen. Alle anderen, die die Daten für die Woche hergeben, stehen auf der eigenen Seite «Alle Beobachtungen» (`#/flow/review/alle?w=<Montag>`), nach Thema geordnet (Sport, Körper und Erholung, Stimmung und Gewohnheiten). Nicht gewählt: drei offen und der Rest zugeklappt auf der Karte, fünf offen.
- **Weg dorthin:** ein ruhiger Link «Alle Beobachtungen» am Ende der Karte (nicht über dem Inhalt, Content first). Jeder Satz führt wie bisher zu «Alle Zahlen dahinter».
- **Rechnung:** eine Stelle, `allOf` in `src/lib/lernen/beobachtungen.js` (dieselben Regeln und Daten wie die Karte, `lernen/obsdata.js` liest die Zeilen für die Seite und die Detailseite); nichts wird gespeichert, die Karte bleibt eingefroren. Neue Arten tragen sich in `THEMES` ein (`tests/beobachtungen.test.js` prüft, dass keine fehlt).
- **Detailseite:** zeigt jetzt auch eine Beobachtung, die nicht zu den drei der Karte gehört; sie liest dieselben Zeilen wie die Karte (vorher fehlten ihr die gemeinsamen Wochenquellen).
- **Reihenfolge der weiteren Arbeit (Noah «3a», «4a»):** Paket 1 Sportarten, Paket 2 Körper, Paket 3 Muster; Vorjahr und gleiche Strecke nur, wenn die Daten es hergeben. Verlaufs-Karten (Watt pro Puls, Tempo bei Puls, Wochenmix) baut der Thread «Daten in der ganzen App mit echtem Backup prüfen» in `src/lib/analyse/sportverlauf.js`; die Sätze der Woche lesen später dort.
- **Keine Datenänderung.**
