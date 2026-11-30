# Analysen klarer

PR folgt · 30.11.2026 · Auftrag: Noah «a» (Thread «Wochenplan-Vorschläge verlässlich machen»)

## Was ist neu
- «Monat gegen Monat»: Standard ist dieser gegen den letzten Monat, beide bis zum gleichen Tag; die Karte sagt «bis zum …».
- «Ausdauer-Check»: «Mittel aller Fahrten» und «Trendlinie» getrennt benannt, Trendlinie ab 5 statt 3 Fahrten.
- «FTP über die Monate»: Schätzung aus den Fahrten statt einer festen Zahl.
- «Plan erfüllt?»: Wochenzeile zählt, was noch offen ist; der heutige Eintrag sagt «heute noch offen».
- «Belastung pro Woche»: Trainings der Uhr zählen als Aktivitäten (ohne Belastungswert), Wochen ohne Wert werden benannt.

## Was fällt weg oder rutscht tiefer
- «noch nichts fällig» in der Wochenzeile von «Plan erfüllt?» (jetzt «n noch offen»).
- Die Wochen ohne Belastungswert stehen nicht mehr unter «ohne Aktivität».

## Selbst entschieden
- Trendlinie erst ab 5 Fahrten.
- Spaziergänge der Uhr zählen nicht (wie im Planvergleich).
- Keine neue Karte und kein Hinweis über dem Inhalt: nur Zeilen unter den Karten.

## Entscheide (eigene Datei `docs/decisions/analysen-repariert.md`)
- 30.11.2026: fünf Stellen der Analysen als ein Paket (Noah «a»)

## Stand im Plan (roadmap.md / vorhaben.md)
- Auswerten, Analysen: fünf Unstimmigkeiten behoben, nichts offen.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Aktiv › Training › Analysen: «Monat gegen Monat» zeigt diesen Monat gegen den davor.
2. «Ausdauer-Check» auf den letzten Tag zeigen: «Mittel» und «Trendlinie» stehen nebeneinander.
3. «FTP über die Monate» ist nicht mehr eine gerade Linie.
4. «Plan erfüllt?» zeigt am Montag «1 noch offen».
5. «Belastung pro Woche»: Wochen mit Uhr-Training nennen «Ohne Belastungswert».
