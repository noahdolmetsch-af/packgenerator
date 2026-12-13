# Mein Mix in «Woche planen» (Teil 2a)

PR #<Nummer> · 13.12.2026 · Auftrag: Noah «1-5a» (Thread «Trainingswoche jede Woche leicht anpassen»), Frage 2a

## Was ist neu
- «Woche planen» zeigt unter der Wochenzeile die Karte «Mein Mix»: die geplanten Stunden der Woche nach Art (Velo, Kraft, Spiele, Laufen, Ruhe, Anderes) in einem Balken mit Prozenten. Dazu zählen die angekreuzten TrainingPeaks-Einheiten, die noch nicht im Plan stehen.
- Zwei Grenzen, einstellbar: «Velo höchstens 40 %» und «Kraft mindestens 15 %» (Startwerte, Schritte von 5 %). Ist eine Grenze überschritten, steht ein ruhiger Satz darunter. Die App ändert nichts von allein.
- Der TrainingPeaks-Vorschlag nutzt das Velo-Limit statt der festen 40 %: eine Fahrt, die es überschreiten würde, wird gekürzt oder bleibt unangekreuzt («Mehr Velo, als du diese Woche willst»).
- Neue Einstellung `training.mix` ({ bikeMax, kraftMin }), nur diese zwei Zahlen. Ohne Eintrag gelten die Startwerte.

## Was fällt weg oder rutscht tiefer
- nichts

## Selbst entschieden
- Die Minuten nach Art kommen aus der gemeinsamen Wochenrechnung (`planWeekNumbers` liefert jetzt zusätzlich `groups`), kein zweites Rechnen auf der Seite.
- Wochen unter 2 Stunden bekommen keinen Satz (ein einzelnes kurzes Velo wäre sonst «100 % Velo»).
- Krafteinheiten sind `gym`-Einheiten des Wochenplans und Einheiten, deren Name nach Kraft klingt; Tennis, Eishockey und Teamtermine zählen als «Spiele».
- Die Grenzen stehen hinter einer zugeklappten Zeile (Content first); die Karte erscheint erst, wenn die Woche Stunden hat.
- Selbst-Erklärung: ein Balken, ein Satz, eine Zeile zum Ändern; nichts wird bewertet oder entschieden.
- Daten: ein neuer Einstellungsschlüssel mit zwei Zahlen; reist mit dem Backup (Einstellungen), kein `api/`.

## Entscheide (eigene Datei `docs/decisions/mein-mix.md`)
- 13.12.2026: Velo höchstens 40 %, Kraft mindestens 15 %, einstellbar; nur warnen (Noah «2a»).

## Stand im Plan (roadmap.md / vorhaben.md)
- keine Änderung

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Woche planen öffnen: unter der Wochenzeile steht «Mein Mix» mit Balken und Prozenten.
2. «Meine Grenzen» aufklappen, bei «Velo höchstens» auf «Weniger» tippen: der Wert springt um 5 Punkte; liegt die Woche darüber, erscheint der Satz zum Velo.
3. Im Block «Aus TrainingPeaks» eine Einheit ab- oder ankreuzen: der Balken geht mit.
