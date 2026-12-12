# Frühaufsteher und Zone-2-Woche

Auftrag: Noah «Challenges 13 15 17 Meilensteine 18, 19, 20, 21, 22» (09.12.2026, Thread «Challenges sichtbarer und motivierender machen»; Paket 4: 13 und 15)

## Was ist neu
- Auf der Seite Challenges gibt es den Teil «Wochen-Challenges» mit zwei Wochenzielen, die du selbst startest (die Zahl änderst du vorher).
- «Frühaufsteher»: Zahl Trainings, die vor 8 Uhr begonnen haben, in einer Woche (Montag bis Sonntag; Standard 5).
- «Zone-2-Woche»: Minuten in Zone 2 in einer Woche (Standard 120); die Woche zählt nur, solange die harten Minuten (Zone 4 und 5) höchstens 20 betragen; sonst steht auf der Karte, warum die Woche nicht zählt.
- Die laufende Karte zeigt die Woche als «n von m», einen Balken und die geschafften Wochen der letzten 12; «Beenden» mit Rückgängig.

## Was fällt weg oder rutscht tiefer
- nichts

## Selbst entschieden
- Es zählen nur Trainings mit echter Startzeit (Uhr oder Strava) beziehungsweise mit Pulskurve; ein Haken ohne Zeit zählt nie als «früh», ein Training ohne Pulskurve gibt keine Zonenminuten. Nichts wird geraten, die Karte sagt es.
- «Harte Minuten klein» heisst: höchstens 20 Minuten in Zone 4 und 5 pro Woche (feste Grenze, im Datensatz `hardMax`).
- Kein Stern und kein Eintrag in Meilensteine für die Wochen-Challenges (nur die geschafften Wochen auf der Karte); falls Noah einen Stern möchte, kommt er als Folge.
- Die Trainings der Woche kommen aus der gemeinsamen Wochenrechnung (`weekCalc`, die Einheiten bekommen dafür ihre Startzeit `at`), die Zonen aus `zonesWeek`: keine neue Zählung neben den Seiten.
- Kein neuer Eintrag in `features.js`: Teil der Seite Challenges.
- Selbsterklärend, nicht überladen, nicht schlechter: ein Teil unter den Tageszielen, nichts startet von selbst, nichts über dem Inhalt.

## Entscheide (eigene Datei `docs/decisions/challenge-woche.md`)
- 09.12.2026: Noah wählt 13 und 15 (Verweis).

## Stand im Plan (roadmap.md / vorhaben.md)
- nichts

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Challenges öffnen: unter «Wochen-Challenges» stehen «Frühaufsteher» und «Zone-2-Woche».
2. «Starten»: die Karte zeigt die Woche mit «n von m» und die geschafften Wochen.
3. «Beenden» und Rückgängig.
