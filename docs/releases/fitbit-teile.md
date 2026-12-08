# Mehr von der Fitbit-Uhr: Zonenminuten, Zwischenzeiten, Runden, eigene Zonen, Körper-Band

Auftrag: Noah 07.12.2026 («alle Daten von Fitbit laden und sinnvoll integrieren»; Antworten «1a 2a 3a 4a 5a», dies sind 2a und 3a) und 08.12.2026 («statt Schritte Aktivzonenminuten im Körper-Band, heute und gestern; der Satz «Nur zum Anschauen …» kann weg»; Noah «a»: ein gemeinsamer PR). Thread «Fitbit-Einheiten mit Puls»; das Körper-Band kommt vom Thread «HFV in den Vordergrund holen».

## Was ist neu
- Die Seite eines Trainings der Uhr (`#/flow/training/w/…`) zeigt, was die Uhr selbst gezählt hat: die **Minuten in den vier Zonen der Uhr** (Leicht, Mittel, Intensiv, Spitze, mit den Schlägen dieses Tages, wenn sie da sind), die **Zwischenzeiten** (pro Kilometer, Zeit, km/h, Ø Puls, die ersten zehn, «Alle zeigen») und die **Runden**. Ein Teil, den die Uhr nicht gesendet hat, fehlt einfach. Neu: `src/lib/training/act/WatchParts.svelte`.
- Der Server (`api/_lib/googledays.js`) liest dafür pro Training `zoneMin` und die Zwischenzeiten und Runden und pro Tag `hrBounds` (persönliche Pulszonen, `daily-heart-rate-zones`). Die App nimmt sie in `healthDays` auf (`src/lib/health.js`, geprüft: falsche Werte fallen weg); gleiche Einheit in Stücken (`joinPieces`) addiert die Zonenminuten und hängt Zwischenzeiten und Runden aneinander. Einmal werden die letzten 90 Tage neu geholt (`FILL_V` 5).
- Körper-Band auf Heute: **Aktivzonenminuten statt Schritte** (heute, «gestern n» darunter); die Schritte stehen weiter unter «Details». Der Satz «Nur zum Anschauen: Ein kleiner Pfeil sagt …» unter dem Band ist weg. Das Tagesfeld `azm` ist unverändert.

## Was fällt weg oder rutscht tiefer
- Die Schritte im Körper-Band rutschen in «Details». Der Satz «Nur zum Anschauen …» fällt weg.

## Selbst entschieden
- Selbsterklärend / nicht überladen / nicht schlechter: neue Abschnitte nur auf der Seite eines Trainings und nur, wenn die Uhr die Daten gesendet hat; das Band wird kürzer.
- Die vier Zonen der Uhr stehen für sich, sie werden nicht auf die fünf Zonen der App umgerechnet (die Uhr rechnet mit dem Ruhepuls, die App mit Strava-Zonen).
- «Aktivminuten» als Tageswert gibt es schon (`levels`, Minuten pro Aktivitätsstufe, und `azm`): nichts doppelt geholt.
- Zwischenzeiten und Runden: höchstens 60 pro Training (Speicher), ein einzelner Split zählt nicht.

## Entscheide
- `docs/decisions/fitbit-teile.md`.

## Stand im Plan (roadmap.md / vorhaben.md)
- Unverändert.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Aktiv › Training › Aktivitäten: ein Training deiner Uhr öffnen (nach dem ersten Abruf, der die letzten 90 Tage neu holt): unter «Zeit in Pulszonen» stehen die Zonen der Uhr, bei einem Lauf die Zwischenzeiten.
2. Heute › «Dein Körper heute»: «Zonenminuten» mit «gestern …», keine Schritte, kein Satz «Nur zum Anschauen …»; «Details» zeigt die Schritte.
