# Die Planung sagt nur, was bekannt ist

16.12.2026 · Noah «1a 2a 3a 4a 5jetzt» zum UX-Entwurf «Rennplanung Soll–Ist» (P0 «Verlässliche Planungsdaten», «kein grüner Haken für unbekannten Zustand»). Thread «Routenbuch für das Hope1000 erstellen». Die Daten des Entwurfs stammen aus Noahs privatem Export und bleiben privat.

- **1a Route gegen Rennliste:** Weicht die geladene Route um mehr als 15 % von der Länge der Rennliste ab (`ROUTE_OFF` in `planung-lib.js`), wird der Punkt «Route» zur Warnung («Route 128 km geladen, deine Rennliste sagt 300 km: nur ein Teil?»).
- **2a Kein Auto-Grün:** «Anmeldung» (nur Selbstangabe in der Rennliste), «Velo» (gewählt) und «Stunden pro Tag» (eigene Zahlen gesetzt) stehen auf «angefangen» mit dem Zusatz «nicht geprüft». Grün gibt es nur mit dem eigenen Haken. Die Zahl «x von 21» kann dadurch sinken. Die Berechnung ist abgeleitet; es ändert sich nichts an den gespeicherten Daten.
- **3a:** Ist die Route nicht geklärt (1a), werden Schlafstrategie und Verpflegung nicht von selbst grün («Route noch nicht geklärt»).
- **4a:** «Quelle» und «Definition von fertig» je Punkt (P1) sowie die Szenarien (P2) kommen auf die Liste nach dem 21.12.
- **5 jetzt:** Die Packliste wird gelesen und zeigt Lücken, nie ein Grün: Flaschenhalter mit mehr als 6 Dingen (Warnung bei «Taschen»), kein Licht oder nur vorne/nur hinten (Warnung bei «Lichter»), kein Tracker auf der Liste (offen), fehlende Gewichte bei Elektronik, Werkzeug und «Beladenes Velo wiegen». Ob das Reglement einen Tracker verlangt, prüft die App nicht.
