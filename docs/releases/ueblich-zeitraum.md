# «Üblich» sagt, wofür es steht

PR #(folgt) · 10.12.2026 · Auftrag: Noah «5a», «D1» und «D6» (Thread «Daten in der ganzen App mit echtem Backup prüfen»)

## Was ist neu
- Auswerten › Woche: Die Sätze mit «üblich» nennen ihren Zeitraum. «1 h 58 in Bewegung, weniger als deine üblichen 7 h 08 (Mittel der 4 Wochen davor, je bis Mittwoch)» und «Diese Woche läuft noch. Deine übliche ganze Woche hat etwa 10 h 12 (Mittel der 3 ganzen Wochen davor)». Vorher standen zwei verschiedene «üblich»-Zahlen ohne Erklärung auf derselben Seite.
- «Rhythmus und Vergleich» sagt unter der Tabelle «je bis Donnerstag», solange die Woche läuft.
- Ein laufender Monat und ein laufendes Jahr vergleichen jetzt mit den gleichen Tagen davor (1.–10. Dezember gegen 1.–10. November), wie die Woche schon. Vorher stand der halbe Monat gegen den ganzen Vormonat und sah nach starkem Rückgang aus. Die Zeile sagt «Der Zeitraum davor bis zum gleichen Tag».
- Kleine Reparatur: «Der Zeitraum davor: 7 h 05 h» zeigte das «h» doppelt.

## Was fällt weg oder rutscht tiefer
- nichts

## Selbst entschieden
- Der Wochentag steht nur, solange die Woche läuft; eine fertige Woche sagt nur «Mittel der 4 Wochen davor».
- Am 31. eines Monats nach einem 30-Tage-Monat gilt der letzte Tag des Vormonats (auch 29. Februar).
- Wächter `tests/laufend-ganz.test.js`: an einem Mittwoch sind frühere Wochen, Monate und Jahre ganz, nur der laufende Zeitraum ist markiert.
- Die Sätze der Beobachtungen («üblichen {b} h») gehören zum Beobachtungen-Thread und bleiben hier unverändert.
- Selbstprüfung: erklärt sich selbst (jede «üblich»-Zahl sagt, woraus sie gemacht ist), nichts überladen (nur eine Klammer im bestehenden Satz), nichts schlechter.

## Entscheide (eigene Datei `docs/decisions/ueblich-zeitraum.md`)
- 10.12.2026: «üblich» nennt seinen Zeitraum, laufende Zeiträume vergleichen die gleichen Tage (Noah «5a», «D1», «D6»).

## Stand im Plan (roadmap.md / vorhaben.md)
- Datenqualität: Paket 2 von 4 aus der Datenprüfung mit Noahs Backup.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Auswerten › Woche, unter «Diese Woche»: der Satz mit «üblich» endet mit «(Mittel der 4 Wochen davor, je bis …)».
2. Zeitraum-Schalter auf «Monat»: die Zeile unter den Zahlen sagt «Der Zeitraum davor bis zum gleichen Tag».
