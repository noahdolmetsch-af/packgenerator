# Auswerten ist klarer

PR #<Nummer> · 01.01.2027 · Auftrag: Noah «alles lösen» (Thread «Auswerten-Seite mit impeccable testen»)

## Was ist neu
- **Wochenblick am Computer (F1):** Die Karten haben wieder Abstand (die eigenen `margin: 0` der Karten schlugen den Abstand der Seite); «Meine Notiz» und «Beobachtungen» stehen nicht mehr als halbe Reihe allein.
- **Wochenblick baut sich in einem Zug auf (F2):** solange die Daten laden, steht ein ruhiger Platzhalter; «Beobachtungen der Woche» springt nicht mehr über «Ziele im Ring».
- **Zahlen erklärt (F3):** Unter «Spuren» steht, dass Meditation und Dehnen in den Stunden oben mitzählen, nicht in den Balken «Bewegen»; «Längste Aktivität» heisst «Längste aufgezeichnete Aktivität» und fällt mit «Meiste Höhenmeter» zusammen, wenn es dieselbe ist; eine Woche ganz ohne Eintrag zeigt einen ruhigen Satz statt fünf Nullkarten.
- **Satz und Pfeile (F4, Frage 5a):** Der Satz über den fünf Zahlen nennt auch die Stunden; jeder Pfeil sagt «gegen Vorwoche».
- **Stand (F5–F7, F10, Fragen 1a, 2a, 3a):** «Bereit»-Wort «Normal» heisst jetzt «Passt» (so heisst nur noch «Dein Normal» Normal); «zuletzt bekannt» nennt den Tag; «diese Werte» ist «das»; die sieben Kacheln stehen nur noch unter Stand, die Kachel «Aktivitäten» sagt «20 zum Abhaken»; zwei Fragen stehen ganz ausgeschrieben mit Link «Alle 6 Fragen»; «Ich sehe das anders» öffnet ein kleines Fenster mit drei Tippern (Besser als angezeigt, Stimmt so, Schlechter als angezeigt), gespeichert wie die Rückmeldung von «Für heute», mit Rückgängig.
- **Verlauf (F8, F9):** HFV-Werte über 150 ms zählen nicht in die Rangliste und werden als mögliche Messfehler genannt; der Satz sagt, wie viele Tage als hoch gelten; die Balken bei «HFV nach Bettzeit» und «nach einer Fahrt» beginnen bei 0, der Entschuldigungssatz ist weg.
- **Belegzeile (F11, Frage 4a):** «Sicher» heisst «Viele Daten», «Tendenz» heisst «Wenig Daten» (nur in der Belegzeile der Erkenntniskarten; die Form-Seiten behalten ihre Wörter).
- **Was mir gut tut (F12):** Jede Zeile mit Vergleich zeigt die Belegzeile (Tage mit und ohne); der Abschnitt heisst «Was dir hilft»; der Schalter «Energieräuber zeigen» sieht aus wie die anderen Schalter.
- **Uhr-Karte (F13):** «Aufzeichnung zu lang» erscheint nur in der Woche, in der die Einheit liegt; der Knopf heisst «Rückgängig».
- **Kleinigkeiten:** «Für heute vormerken» wird «Vorgemerkt ✓» mit klarem Hinweistext; die leere Bereitschaft sagt, was kommt, sobald Strava oder Fitbit verbunden ist; in «Erreicht» steht die Filterzeile nach der Karte «Dein nächster Stern»; die zugeklappte Zeile im Wochenblick sagt, dass ein Tipp Zeitraum und Detailgrad ändert.

## Was fällt weg oder rutscht tiefer
- Die sieben Kacheln (Aktivitäten, Meilensteine, Meditation, Strava, …) stehen nicht mehr unter Übersicht, Wochenblick und Verlauf, nur noch unter Stand.
- Auf Stand stehen vier der sechs Fragen nicht mehr (sie bleiben unter «Fragen»).
- Der Satz «Die Balken beginnen nahe der tiefsten Gruppe …» entfällt.
- «Ich sehe das anders» öffnet nicht mehr «Guten Morgen».

## Selbst entschieden
- Selbsterklärend geprüft: Stand wird kürzer, jede Änderung macht eine Zahl oder ein Wort eindeutiger, nichts kommt über den Inhalt.
- F3 (d) «Skitour 1 von 1 in Ziele im Ring, aber Mo nichts erfasst in Spuren» konnte ich nicht nachstellen; nicht geändert.
- F3 (c) Übersicht: «Im Fokus» sagt schon «die letzten 7 Tage»; die Woche KW 53 im Wochenblick ist davon getrennt beschriftet.
- Nicht gebaut (bleibt offen, kein Schaden): «Stand» dreimal am Handy, die Zeile «Beobachtung, keine Ursache.» einmal statt je Frage, «Kette kaputt, ersetzen» bei Belohnung, Belegzeile bei Übersicht-Kopf.
- Das Fenster «Ich sehe das anders» ändert die Antwort der Seite nicht; es lehrt «Für heute» (lokal, nichts wird gesendet).

## Entscheide (eigene Datei `docs/decisions/auswerten-klar.md`)
- 01.01.2027: Fragen 1a bis 5a des Impeccable-Tests

## Stand im Plan (roadmap.md / vorhaben.md)
- keine Änderung

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Auswerten › Wochenblick am Computer: Karten mit Abstand, Pfeile «gegen Vorwoche».
2. Auswerten › Stand: zwei Fragen ausgeschrieben, «Alle 6 Fragen», «Ich sehe das anders» → Fenster mit drei Tippern.
3. Auswerten › Verlauf: Balken beginnen bei 0; Werte über 150 ms als «Messfehler?» genannt.
4. Ich › Was mir gut tut: Belegzeile unter jeder Zeile.
