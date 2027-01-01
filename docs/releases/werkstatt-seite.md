# Die Werkstatt-Seite ist ruhiger

PR #<Nummer> · 01.01.2027 · Auftrag: Noah «1a 2a 3a 4a 5a» (Thread «Velo-Einkaufsseite mit impeccable testen»; gemeint ist die Seite Werkstatt, `#/bikes?tab=shop`)

## Was ist neu
- **F1 (1a):** Ein ausgemustertes Velo macht keinen Auftrag mehr (auch nicht auf der Pflege-Seite) und steht nicht zur Wahl für einen neuen Besuch. Im Filter bleibt es nur, solange es alte Besuche hat (die Belege bleiben).
- **F2 (2a):** Ein Besuch, der wie ein doppelter aussieht (gleiches Velo, gleicher Betrag, höchstens 7 Tage auseinander, nicht verschiedene Rechnungsnummern), sagt es in der Liste («sieht doppelt aus») und im Fenster («Sieht aus wie der Besuch vom …», «Zusammenführen» / «Ist richtig», Rückgängig). Besuche ohne Betrag sagen «Betrag fehlt».
- **F3 (3a):** Die Seite beginnt mit dem Auftrag und den Besuchen. «Arbeit am Material» ist eine geschlossene Zeile darunter; die drei gleichen Cleat-Arbeiten sind eine Zeile «Cleats» mit einem «Zurück ans Velo» und einem «Erledigt».
- **F4 (4a):** Der Abschnitt «Belege» und die drei Sprung-Chips («Auf dieser Seite») sind weg; Besuche ohne Foto sagen «ohne Beleg».
- **F5 (5a):** Im Besuchsfenster sind «Quittung aufteilen» und «Quittung als Text» geschlossene Zeilen; «Besuch entfernen» ist das ⋯-Menü (mit Rückgängig).
- **Reparaturen R1–R6 (Regel 3, ohne Frage):** lesbares Datum im Titel des Besuchsfensters; Hilfetext ohne «links/rechts» und ohne «Kosten pro Jahr», die es nicht gibt; Untertitel zeigt am 1. Januar die Kosten des Vorjahres; Datumsfeld im Erfassen-Fenster am Handy nicht mehr abgeschnitten; die Meldung nach «Zurück ans Velo» nennt das Velo; der Auftrag heisst im Fenster einheitlich «Werkstattauftrag» (kein «Jetzt fällig» als Titel); im Auftragsfenster steht kein «–» statt eines Preises, «kein Limit» statt «kein Dach».

## Was fällt weg oder rutscht tiefer
- Abschnitt «Belege» und die Sprung-Chips «Auf dieser Seite»: weg (der Belegstand steht an jedem Besuch als «ohne Beleg»).
- «Arbeit am Material»: vom Seitenanfang unter die Besuche, geschlossen.
- «Quittung aufteilen», «Quittung als Text»: im Besuchsfenster hinter je eine geschlossene Zeile.
- Link «Besuch entfernen»: jetzt im ⋯-Menü des Besuchsfensters.
- Ausgemusterte Velos: kein Auftrag, keine Wahl für neue Besuche.

## Selbst entschieden
- Selbsterklär-Prüfung: die Seite beginnt mit dem, wofür man kommt (Auftrag, Besuche), nichts ist überladen, die Seite ist am Handy rund 700 Pixel kürzer; nichts wird schlechter.
- Doppel-Erkennung: 7 Tage, gleicher Betrag auf den Rappen; bei gleichem Inhalt gilt der spätere Besuch als der zweifelhafte; «Zusammenführen» behält den volleren und übernimmt km und Werkstatt, wenn sie dort fehlen.
- Nicht gebaut, weil nicht gefragt: die dreifache Navigationsreihe am Handy bei gewähltem Velo, die springenden Velo-Chips, unpassende Chips in der Hilfe, der Name «Werkstatt-Auftrag» des Blattes (Tests und der Velopflege-Thread hängen daran).

## Entscheide (eigene Datei `docs/decisions/werkstatt-seite.md`)
- 01.01.2027: Noah «1a 2a 3a 4a 5a».

## Stand im Plan (roadmap.md / vorhaben.md)
- Unverändert (Klarheit und Auffindbarkeit, Leitfaden).

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Werkstatt öffnen: Auftrag und Besuche stehen oben, «Arbeit am Material» ist eine geschlossene Zeile darunter, es gibt keinen Abschnitt «Belege».
2. Den zweiten der beiden Canyon-Besuche im Oktober öffnen: «Sieht aus wie der Besuch vom …» mit «Zusammenführen» und «Ist richtig».
3. Gravel Factor LS (ausgemustert) hat keinen Auftrag und fehlt im Erfassen-Fenster.
