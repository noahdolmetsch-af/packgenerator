# Neue Bestwerte bei Ruhepuls und HFV

PR folgt · 13.12.2026 · Auftrag: Noah 13.12.2026 20:10 «Mein Ruhepuls von 45 heute ist der tiefste … sollte zukünftig unbedingt von der App erkannt werden und als Mitteilung ans Handy: neues Ruhepuls-Tiefstwert (oder auch bei Höchstwerten von HRV)», dann «A-E alle» und «server freigabe»

## Was ist neu
- **Bestwert erkennen** (`src/lib/auswerten/bestwert.js`, eine Stelle): Ein Ruhepuls ist ein Bestwert, wenn seit mindestens 60 Tagen kein gleich tiefer oder tieferer Wert da war (bei der HFV: gleich hoher oder höherer); Stufen 60, 90, 180, 365 Tage und Rekord. Es braucht mindestens 60 Tage Verlauf davor.
- **Idee A, Satz mit «Davor»:** «Dein Ruhepuls von 45 heute ist der tiefste seit 65 Tagen. Davor: 7 h 44 Schlaf, ein Ruhetag davor.» oben in Form und Erholung › «Was auffällt» (`FormBestwerte.svelte`) und als erste Hinweiszeile im Körperband auf Heute (`bodyhints.js`, Art `best`; ein HFV-Bestwert ersetzt die Zeile «hohe HFV» nicht, er steht nur, wo diese Zeile nicht steht).
- **Idee B, Wochenschnitt:** Ohne Tageswert steht der Satz zum 7-Tage-Schnitt (ab 5 Werten), nur in der App.
- **Idee C, «Meine Bestwerte»:** eingeklappte Liste am Ende von «Was auffällt».
- **Idee D, Bestwerte von Fahrten:** längste Fahrt, meiste Höhenmeter, beste 20-Minuten-Leistung (aus der Leistungskurve der Fahrten).
- **Idee E, Sonntag:** eine zweite Mitteilung «Bestwerte der Woche» am Sonntag 19:00, nur wenn in der Woche einer gemeldet wurde.
- **Mitteilung aufs Handy** (`api/push.js`, `api/_lib/push.js`, `api/_lib/googlehrv.js`, `src/lib/push/schedule.js`): die eine Morgen-Abfrage liest neu auch den Ruhepuls bei Fitbit; höchstens eine Mitteilung pro Tag. Neue Schalter «Neue Bestwerte» und «Bestwerte der Woche» (Gruppe «Alltag», an, sobald die Erinnerungen an sind).

## Was fällt weg oder rutscht tiefer
- Nichts fällt weg. Die Zeile «hohe HFV» auf Heute bleibt, auch an einem Tag, an dem die HFV ein Bestwert ist; der Bestwert-Satz steht dann in Form und Erholung und in der Mitteilung.

## Selbst entschieden
- Selbsterklärend-Prüfung: ein Satz in der Sprache der Seite, nichts über dem Inhalt (Satz steht in der Karte «Was auffällt», die Liste ist eingeklappt), nichts überladen (Heute: eine Zeile, die anderen hinter «+ n weitere»), nichts schlechter (ohne Bestwert ändert sich keine Seite).
- Grenze 60 Tage und Stufen; Ruhepuls und HFV (nicht Schlaf); höchstens eine Mitteilung pro Tag ab 07:30; Schalter von Anfang an an.
- Bei Fahrten zählt die beste 20-Minuten-Leistung statt der Durchschnittsleistung; die längste Schlafnacht entfällt (Ausreisser).
- Der Server bekommt von der App nur die Grenzen je Stufe (Zahlen), nie die Tageswerte; Werte von Fitbit werden nicht gespeichert, nur Tag und Art des gemeldeten Bestwerts.

## Entscheide (eigene Datei `docs/decisions/neue-bestwerte.md`)
- 13.12.2026: Noah «A-E alle» und «server freigabe».

## Stand im Plan (roadmap.md / vorhaben.md)
- Dient dem Leitsatz («merkt, was dir guttut, noch bevor du es selbst merkst»); ändert keinen Plan.

## Prüfschritte (nach dem Merge)
1. Öffne Auswerten › Form und Erholung: ist dein Ruhepuls oder deine HFV ein Bestwert, steht oben in «Was auffällt» der Satz mit «Davor».
2. Öffne am Ende derselben Karte «Meine Bestwerte»: fünf Zeilen mit Datum.
3. Öffne Ich › Erinnerungen aufs Handy: «Neue Bestwerte» und «Bestwerte der Woche» stehen in «Alltag» und sind an; am nächsten Morgen kommt bei einem Bestwert eine Mitteilung.
