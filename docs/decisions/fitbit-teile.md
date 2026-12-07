# Fitbit-Daten: Zonenminuten, Zwischenzeiten, Runden, eigene Zonen; Körper-Band mit Zonenminuten

07./08.12.2026 · Auftrag: Noah «1a 2a 3a 4a 5a» (alle Fitbit-Daten) und «ich möchte anstatt Schritte Aktivzonenminuten anzeigen», «a» (ein PR).

- 2a: Zwischenzeiten (`exercise.splits`), Runden (`splitSummaries`) und Zonenminuten (`metricsSummary.heartRateZoneDurations`) pro Training als kleine Felder an `healthDays.exercises`; Seite des Trainings zeigt sie. Verworfen: eigene Tabelle (die Felder hängen an der Einheit und reisen mit Backup und Abgleich mit).
- 3a: nur die persönlichen Pulszonen der Uhr (`daily-heart-rate-zones`) als Tagesfeld `hrBounds`. Aktivminuten sind schon da (`levels`, `azm`). Nie EKG, Blutzucker, Essen, Trinken.
- Körper-Band: Aktivzonenminuten statt Schritte, ohne den Satz «Nur zum Anschauen …» (Thread HFV).
- Backup: alte Tage bleiben, wie sie sind; die neuen Felder sind optional und werden beim Einlesen geprüft.
