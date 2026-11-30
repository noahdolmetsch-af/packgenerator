# Garmin gegen Fitbit auf der Seite der Fahrt

27.11.2026 · Auftrag: Noah «1a 2a 3a 4a» und Ergänzung «unterschiede was die herzfrequenzaufzeichnung angeht spannend zu sehen» (Thread «Wie war's? nach Fitbit-Aktivität reparieren»), Bestätigung durch den Koordinator 29.11.2026

- Entscheid: Auf der Seite einer Fahrt, die ein Garmin aufgezeichnet hat (Gerätename «Garmin …» von Strava), zeigt eine ruhige Karte unter den Werten, was die Fitbit-Uhr von derselben Fahrt aufgezeichnet hat: mittlerer Puls beider, wie viel später die Uhr gestartet ist und wie viel kürzer oder länger sie aufgezeichnet hat.
- Zuordnung: die eine Regel der App (`flow/dieselbe.js`, «Eine Fahrt = ein Eintrag»); Garmin gewinnt, die Uhr wird nie dazugezählt, nur Ansehen.
- Die Zahl «im Schnitt N Schläge» in Auswerten › Woche › Gesundheit kam bereits mit dem Haken-Analysen-Paket (`flow/hakenpuls.js`); beide benutzen dieselbe Zuordnung.
