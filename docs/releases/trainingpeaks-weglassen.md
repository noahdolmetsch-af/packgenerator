# TrainingPeaks: ersetzen oder diese Woche weglassen (Teil 1b)

PR #<Nummer> · 13.12.2026 · Auftrag: Noah «1-5a» (Thread «Trainingswoche jede Woche leicht anpassen»), Teil 1b

## Was ist neu
- Das Fenster einer angebotenen TrainingPeaks-Einheit in «Woche planen» (bisher: Tag, Zeit, Minuten) hat zwei neue Zeilen:
  - «Durch eine andere Sportart ersetzen»: die acht häufigsten Sportarten aus «Meine Aktivitäten». Ein Tipp legt die Sportart auf den Tag der Einheit (mit deren Uhrzeit), die Einheit verschwindet aus dem Angebot. Rückgängig stellt beides her.
  - «Diese Woche weglassen, weil …»: krank, keine Zeit, keine Lust, anderes gemacht. Die Einheit wird nicht mehr angeboten (`declined`), der Grund landet im bestehenden Verlauf «Verpasst» (`training.letgo`, wie bei «Verpasst? Ich verteile neu»), Rückgängig stellt beides her.

- Die TrainingPeaks-Karte (Ich › Verbindungen) sagt ehrlicher, was sie zählt: «n Einheiten zur Auswahl · m schon im Plan oder vorbei» statt «n Einheiten angeboten» (das zählte alles, was TrainingPeaks liefert). Anlass: Noah sah den Block in Woche planen nicht und die Karte sagte «13 angeboten».

## Was fällt weg oder rutscht tiefer
- nichts

## Selbst entschieden
- «Training oder Erholung» pro Einheit bleibt weg: die Vorauswahl unterscheidet harte, mittlere und lockere Einheiten schon selbst (Titel und Zone), und lockere Einheiten sind die Erholung; ein zweiter Schalter wäre doppelt.
- Ersetzen heisst: neue Einheit in den Plan, Angebot ausgeblendet. Die Länge der ersetzenden Sportart ist ihre übliche Länge (Fallback: Länge der Einheit).
- Das Fenster (`PlanSheet`) ist ein gemeinsamer Baustein; die neuen Zeilen erscheinen nur, wenn die Seite `swaps`/`onleave` übergibt, andere Stellen sehen nichts Neues.
- Selbst-Erklärung: zwei klare Überschriften im selben Fenster, nichts überladen (Chips in einer Zeile, die ein Tipp auslösen).

## Entscheide (eigene Datei `docs/decisions/trainingpeaks-weglassen.md`)
- 13.12.2026: Ersetzen und Weglassen mit Grund im Fenster der Einheit (Noah «1-5a»).

## Stand im Plan (roadmap.md / vorhaben.md)
- keine Änderung

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Woche planen: im Block «Aus TrainingPeaks» eine Einheit antippen.
2. «Durch eine andere Sportart ersetzen»: eine Sportart antippen. Sie steht auf dem Tag, die Einheit ist weg; Rückgängig bringt sie zurück.
3. Eine andere Einheit antippen, einen Grund wählen: sie ist weg und kommt nicht wieder.
