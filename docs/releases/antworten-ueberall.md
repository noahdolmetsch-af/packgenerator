# Antworten überall nutzen (Teil 1: Auswerten)

PR folgt · 08.12.2026 · Auftrag: Noah «Noch mehr Daten aus Wi gaht's in alle Auswertungen miteinfliessen lassen», «1a 2a 3a 4a 5b» und «jetzt» (Thread «Wi gaht's + Datenanalyse»); Teil 2 (Touren, Heute) folgt als eigener PR.

## Was ist neu
- **Form und Erholung:** Neue Karte «Gefühlt und gemessen»: deine Antwort zur Nacht (1–10) neben dem Schlaf der Uhr, die letzten 7 Tage als Balkenpaare, dazu ein Satz über die letzten 30 Tage («An 4 von 22 Tagen hast du dich schlechter gefühlt, als die Uhr sagt»), erst ab 10 Tagen mit beiden Werten. Unter «Was heute zählt» sagt das Zeichen, dass dein Schlaf- und Akku-Gefühl von heute mitzählt.
- **Woche (Auswerten):** Neue zugeklappte Zeile «Wie du dich gefühlt hast»: Akku, Stimmung und Zufriedenheit im gewählten Zeitraum neben dem Zeitraum davor und, wenn genug Wochen da sind, ein Satz über harte und leichte Wochen («In Wochen mit mehr als 6 h Training war dein Akku im Schnitt 3,2, sonst 5,8»). Die Stunden kommen aus der gemeinsamen Wochenrechnung.
- **Das Zeichen «Aus deinen Antworten · 22 von 30 Tagen»** steht unter jeder dieser Zahlen; ein Tipp öffnet ein Fenster mit den Antworten dahinter, einem Satz «wie gerechnet» und dem Weg zu allen Antworten.
- **Was die App über dich weiss:** Neue Gruppe «Was deine Fahrten zeigen» mit einem Satz zu «leicht / gut / hart» (fühlten sich Fahrten nach kürzeren Nächten härter an?), mit «Stimmt» und «Stimmt nicht»; ab 5 Fahrten auf jeder Seite. Am Ende der Seite die Karte «Wohin deine Antworten fliessen»: jede Frage mit den Tagen der letzten 90 Tage und den Orten, die sie lesen, in drei Gruppen (wird gebraucht, braucht mehr Tage, noch nirgends gebraucht) und der Weg zu «Deine Abfragen».
- Neue gemeinsame Stelle `src/lib/antworten/` (Liste der Orte, Regeln, Zeichen).

## Was fällt weg oder rutscht tiefer
- Nichts fällt weg. Auf Form steht die neue Karte vor «Was heute zählt» (eine Karte mehr). Auf Woche ist es eine zugeklappte Zeile.

## Selbst entschieden
- Selbsterklärend, nicht überladen, nichts schlechter: Das Zeichen steht unter der Zahl, nie darüber. Die Zeile auf Woche ist zugeklappt (wie die anderen Karten dort). Die Übersicht steht am Ende der Seite «Was die App über dich weiss», nicht darüber. Ohne Antworten erscheint nichts (keine leere Karte).
- Skala: die Antworten stehen auf 1–10 (so speichert die App sie), nicht «von 5».
- «Gefühlt gegen Uhr»: beide Werte werden unter deinen eigenen Tagen eingeordnet (Rang), ein Tag gilt als anders ab einem Abstand von 0,35 der beiden Ränge; Satz erst ab 10 Tagen mit beiden Werten und 3 abweichenden Tagen.
- Harte Wochen: über der Mitte deiner eigenen Wochenstunden der letzten 12 Wochen; Satz nur mit je 4 Wochen (mindestens 3 Antworttage) und mindestens 0,5 Abstand, sonst «etwa gleich» oder nichts.
- Fahrten-Satz: Schnitt der Antworten (leicht 2, gut 5, hart 8) nach Nächten unter bzw. über deiner Mitte; ab 5 Fahrten je Seite und 0,8 Abstand. Kein «locker»-Vorschlag (Noah «3b»), nur Beobachtung.
- «Noch nirgends gebraucht» heisst: keine Seite liest diese Frage; die Antwort bleibt im Verlauf. Die Liste der Orte steht in `src/lib/antworten/nutzung.js` und wird gegen `wohl.js` geprüft.

## Entscheide (eigene Datei `docs/decisions/antworten-ueberall.md`)
- 08.12.2026: Noah «1a 2a 3a 4a 5b» und «jetzt»; «Wie war's?» «2a».

## Stand im Plan (roadmap.md / vorhaben.md)
- Dient Klarheit und dem Leitfaden (Block 1); keine Änderung an `roadmap.md` oder `vorhaben.md`.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Öffne Form und Erholung: «Gefühlt und gemessen» zeigt 7 Tage Balken; ein Tipp auf «Aus deinen Antworten» öffnet die Antworten dahinter.
2. Öffne Auswerten › Woche, öffne die Zeile «Wie du dich gefühlt hast»: Akku, Stimmung, Zufriedenheit, mit Zeichen.
3. Öffne Ich › Was die App über dich weiss: am Ende «Wohin deine Antworten fliessen»; die Gruppe «Was deine Fahrten zeigen» erscheint, sobald genug Fahrten beantwortet sind.
