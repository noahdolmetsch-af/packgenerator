# Ältere Trainings der Uhr einmalig zählen

Auftrag: Noah 06.12.2026, Entscheid-Karten «a: einmalig selbst zählen», «a: pro Sportart», «a: eine Zeile» (Thread «Fitbit-Einheiten mit Puls»), nach seiner Frage «wie funktioniert es heute und wie könnte es noch besser sein?» zur Karte «Zählen?».

## Was ist neu
- Die eindeutigen Trainings der Uhr von **vor dem ersten Lauf** (bis 90 Tage zurück) zählen **einmalig von selbst**. Zweifelsfälle (unter 10, über 180 Minuten) bleiben Fragen. Die Karte fragt nicht mehr «n eindeutige Trainings von früher».
- Eine Meldung sagt, was gezählt wurde, nach Sportart («12 ältere Trainings gezählt: 7× Gym, 5× Velo draussen»), mit Rückgängig (der Hinweis steht 8 Sekunden). Nach «Rückgängig» fragt die Karte wie bisher mit einem Knopf; von selbst wird es nicht noch einmal gezählt.
- «Automatisch gezählt» ist eine ruhige, geschlossene Zeile mit den Aktivitäten in Noahs Worten («Gym» statt «Aerobic-Training»); «Ändern» öffnet die Regeln. Dort steht «Einmalig am … nachgezählt: n ältere Trainings» mit «Zurücknehmen» (die Haken gehen, es wird nicht mehr gefragt).
- Gilt von der Karte («Meine Aktivitäten») und von der ruhigen Zeile auf Heute aus, was zuerst offen ist; die Marke `fitbit.olderCounted` sorgt dafür, dass es nur einmal läuft (eine Transaktion).

## Was fällt weg oder rutscht tiefer
- Die Zeile «n eindeutige Trainings von früher» mit «Zählen»/«Nicht zählen» und «Einzeln ansehen» steht nur noch nach einem Rückgängig da.
- Die vier Zeilen «Nicht mehr automatisch zählen» sind hinter «Ändern» geklappt.

## Selbst entschieden
- Die Sportarten-Zeile («28× Gym …») steht in der Meldung statt über einer Zeile, die es nach dem Zählen nicht mehr gibt (Folge von «einmalig selbst zählen»); die Frage nach dem Text der Zeile erledigt sich.
- Zwei Trainings mit gleichem Tag und gleicher Startminute haben dieselbe Haken-Nummer und werden ein Haken (bestehende Regel `idOf`, gilt für alle Zähl-Wege).
- Nur beim ersten Mal und erst, wenn das Von-selbst-Zählen gestartet ist (`fitbit.autoFrom` gesetzt).

## Entscheide (eigene Datei `docs/decisions/zaehlen-aelteres.md`)
- 06.12.2026: einmalig selbst zählen, pro Sportart in der Meldung, ruhige Zeile.

## Stand im Plan (roadmap.md / vorhaben.md)
- Unverändert.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Aktiv › Meine Aktivitäten öffnen: Meldung «n ältere Trainings gezählt: …»; die Karte fragt nicht mehr nach früheren Trainings.
2. «Ändern» in der Zeile «Automatisch gezählt» öffnen: «Einmalig am … nachgezählt» mit «Zurücknehmen».
