# Deine Haken als Liste, und jede Zahl erklärt sich

PR #(Nummer folgt) · 30.11.2026 · Auftrag: Noah «2-5» und «a» (Thread «Abhaken auf einen Blick verbessern», Idee vom 29.11.2026 18:20: «ein Logbuch aller abgehakten Aktivitäten, aufklappbar, mit Datum, Uhrzeit, Gerät und was genau geloggt wurde»)

## Was ist neu
- **Haken-Verlauf als Liste** (Auswerten › Woche, Karte «Haken-Verlauf», Schalter «Raster | Liste»): jeder Haken als Zeile mit Tag, Uhrzeit, Aktivität, was geloggt wurde (Minuten, Anzahl, Zusatz) und woher er kommt (von Hand mit Handy oder Computer, Strava, Fitbit-Uhr, Timer, Plan, Arbeitsweg). Wochen klappen auf und zu, die aktuelle ist offen. Derselbe Zeitraum-Schalter wie das Raster.
- **Gerät beim Abhaken:** neue Haken von Hand und vom Timer schreiben «Handy» oder «Computer» mit (optionales Feld `dev` im Haken, kein Schema-Wechsel). Alte Haken und Haken aus Strava oder von der Uhr haben kein Gerät: dort steht die Quelle, bei alten «Gerät unbekannt».
- **Woher kommt die Zahl?** Ein Tipp auf einen Satz von «Dein Tag und deine Woche» öffnet ein Fenster mit den Haken dahinter (Tag, Woche und die vier Wochen davor, Mischung, ruht am längsten mit beiden «Gym», freie Tage, Rhythmus, Monat und Vorjahr). Jede Zeile wie in der Liste, mit «Fehlt etwas? Auf Aktiv nachtragen».
- **Wöchentlicher Selbsttest** unten in der Karte «Haken-Verlauf»: einmal pro Woche (beim Öffnen von Auswerten › Woche) und mit «Jetzt prüfen» vergleicht die App ihre Zahlen mit den rohen Haken: zeigt das Raster jeden Tag mit Haken, stimmt «Ruht am längsten», steht keine Aktivität doppelt, gehört jeder Haken zu einer Aktivität, liegt keiner in der Zukunft. Abweichungen stehen in Worten da, nichts wird von selbst geändert. Dazu ein Hinweis (keine Abweichung), wie viele Uhr-Trainings seit über einer Woche bei «Zählen?» warten. Das letzte Ergebnis bleibt (Einstellung `haken.selbsttest`).
- **Immer so zählen** (Karte «Zählen?» auf Aktiv und Meine Aktivitäten): pro Sportart ein Knopf «Immer so zählen»; «Sport» und «Aerobic Workout» der Uhr zählen dann für «Gym» von selbst (Haken mit «automatisch gezählt»). Am Ende der Karte steht, was automatisch zählt, mit «Nicht mehr automatisch zählen»; auf Meine Aktivitäten auch ohne wartendes Training. Rückgängig nach beiden Knöpfen.
- **Zusammenlegen auch in Auswerten:** steht eine Aktivität zweimal in der Liste, erscheint die ruhige Zeile «Zusammenlegen …» (wie auf Aktiv) in der Karte «Haken-Verlauf».

## Was fällt weg oder rutscht tiefer
- nichts. Die Karte «Haken-Verlauf» bekommt einen Schalter, eine Zeile und unten den Selbsttest; das Raster ist unverändert und bleibt die Voreinstellung.

## Selbst entschieden
- **Name:** «Haken-Verlauf» ist schon der Name des Rasters (`docs/namen.md` Zeile 58). Statt zwei Wörter: eine Karte, zwei Ansichten («Raster», «Liste»). Gefällt dir das nicht, ändern wir es.
- Fertig-Regel: kein neuer Eintrag in `features.js` (Teil von Auswerten › Woche und Zählen?); leerer Zustand steht in Liste und Selbsttest, «Gut zu wissen» entfällt.
- **Automatisches Zählen** läuft beim Öffnen von Aktiv, Meine Aktivitäten und Auswerten › Woche, nicht auf Heute (Heute gehört der Heute-Reihe). Eine Zeile auf Heute folgt später, wenn du sie willst.
- Haken ohne Uhrzeit (Importe, Fahrtage) zeigen «–» statt einer erfundenen Zeit.
- Die Liste zeigt nur, ein Haken wird weiter auf Heute oder im Haken-Fenster zurückgenommen.

## Entscheide (eigene Datei `docs/decisions/haken-verlauf-paket.md`)
- 29.11.2026: Punkte 1 bis 5 zusammen als ein Paket, ein PR (Noah «2-5», «a»).

## Stand im Plan (roadmap.md / vorhaben.md)
- keine Änderung.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Auswerten › Woche › Karte «Haken-Verlauf»: «Liste» wählen, eine Woche aufklappen: jeder Haken mit Tag, Uhrzeit, Quelle.
2. Auf dem Handy auf Heute etwas abhaken, dann am Computer die Liste öffnen: der neue Haken sagt «Handy» (nach dem Abgleich).
3. In «Dein Tag und deine Woche» auf einen Satz tippen: das Fenster zeigt die Haken dahinter.
4. Unten in «Haken-Verlauf» den Selbsttest lesen («Jetzt prüfen»).
5. Aktiv › «Zählen?»: bei «Sport» auf «Immer so zählen» tippen; Meine Aktivitäten zeigt die Regel und «Nicht mehr automatisch zählen».
