# Antworten ausgewertet: klarer und ehrlicher

PR · 29.12.2026 · Auftrag: Noah «alle befunde» (Thread «Antworten-Auswertung mit impeccable testen»)

## Was ist neu
- **Tassen statt «cups»** in den Kacheln (F1). Die Einheit läuft jetzt durch `unitText`.
- **Leere Fragen (F2):** Jede Frage in der Liste trägt vorne die Zahl ihrer Antworten im gewählten Zeitraum («37 · Wie voll ist dein Akku gerade?»), Fragen mit Antworten stehen oben. Hat eine Frage im Zeitraum keine Antwort, steht statt fünf Strichkacheln ein Satz mit dem nächsten längeren Zeitraum und einem Knopf. Öffnest du die Seite ohne Zeitraum in der Adresse, springt sie von selbst auf den kürzesten Zeitraum mit Antworten.
- **Leere App (F3):** Der Knopf heisst «Zu den Fragen», die Haken stehen als ruhige Zeile «Haken: Sportjahr» darunter.
- **Die Frage steht da (F4):** als Überschrift über den Kacheln (mit «Antwort von 1 bis 10» oder «Antwort in Tassen»), vorne in der Zeile jeder Karte und im Tippfenster.
- **Sätze nur mit genug Antworten (F5, F6):** «Zuletzt Ø 6 (bis 28. Dez.), 1 weniger als in den ersten 7 Tagen ab 11. Okt.» braucht 6 Tage mit Antwort; «Am höchsten am Di und Do» braucht je Wochentag 3 Antworten und einen klaren Abstand, sonst «Kaum Unterschied …» oder «Noch zu wenige Antworten …»; der Vergleich der Hälften braucht 3 Antworten je Hälfte.
- **Pro Monat (F8):** Monate ohne Antwort vorn und hinten fallen weg, leere Monate dazwischen sagen «keine Antwort».
- **Wenig Antworten (F9):** Bei Antworten von nur 1 oder 2 Tagen steht ein Satz statt eines leeren Diagramms; die Achse nennt bei einem Jahr und mehr Monat und Jahr.
- **Kleinigkeiten:** Kacheln «Tage mit Antwort», «Tiefste Antwort», «Höchste Antwort», «Letzte Antwort · Datum»; Handy: drei Kacheln pro Reihe und kürzere Zeile unter dem Titel; die Wochentage starten auf dem heutigen Tag wie der Verlauf; das Tippfenster zeigt jede Antwort mit Uhrzeit (und Notiz) und springt von Antwort zu Antwort; «Analysen anpassen» sagt hier «gilt für alle Fragen»; die Tabelle «Pro Monat» ist bei 320 px nicht mehr 1 px zu breit.

## Was fällt weg oder rutscht tiefer
- Die fünf Strichkacheln einer leeren Frage fallen weg (ein Satz mit Knopf statt ihrer).
- Der Satz «Jetzt 6, 1 weniger als am 11. Okt.» fällt weg (verglich mit einer Einzelantwort).

## Selbst entschieden
- F7 (Balken ab 0 bei Ruhepuls): die Balken bleiben ab 0 (ehrlich, wie überall im Baukasten); stattdessen sagt der Satz «Kaum Unterschied zwischen den Wochentagen», wenn die Mittel unter 10 % auseinanderliegen. Kein Balken ab Minimum.
- F2 (c): das Springen auf einen Zeitraum mit Antworten gilt nur beim Öffnen ohne `p` in der Adresse, nicht beim Wechsel der Frage (dort hilft der Knopf).
- «bpm» bleibt kurz («50 bpm»), `unitText` würde «Schläge pro Minute» schreiben.
- Selbsterklärend geprüft (Regel 1): die Seite nennt jetzt die Frage, nichts steht über dem Inhalt (die Überschrift gehört zum Inhalt), nichts ist schlechter: eine Zeile mehr Text in den Karten-Untertiteln, dafür keine Raterei mehr beim Scrollen.

## Entscheide (eigene Datei `docs/decisions/antworten-ehrlich.md`)
- 29.12.2026: Noah «alle befunde»: alle Funde F1 bis F9 und die Kleinigkeiten des Tests werden gebaut.

## Stand im Plan (roadmap.md / vorhaben.md)
- keine Änderung.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Auswerten › Gut tut › Antworten ausgewertet, Zeitraum «4 Wochen», eine Frage mit «0 ·» davor wählen: Satz und Knopf «3 Monate zeigen».
2. Frage zum Kaffee wählen: «Tassen» in den Kacheln.
3. Bei «Wochentage» schauen: mit wenig Antworten steht «Noch zu wenige …».
4. Auf einen Tag im Verlauf tippen: Antwort mit Uhrzeit, Pfeile springen von Antwort zu Antwort.
