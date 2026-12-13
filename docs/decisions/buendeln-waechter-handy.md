# Bündeln pro Ort und Handy-Wächter bei jedem sichtbaren PR

13.12.2026 · Quelle: Noah «bündeln: 1a wächter 1a» 13.12.2026 15:00 (Antwort auf die Fragen der Koordination; vom Koordinator weitergegeben, Thread «Regeln und Anweisungen auf neuen Stand bringen» trägt die Regeln ein).

## Was gilt

- **Bündeln 1a:** Freigegebene PRs gehen als ein Sammel-PR pro Ort online. Daten-, Server- und Reparatur-PRs bleiben einzeln.
- **Wächter 1a:** Die Handy-Breite (live und look), die Handy-Dichte und die Bausteine-Wächter laufen bei jedem PR mit Sichtbarem mit, etwa 5 Minuten mehr, weil sie sonst `main` rot machen.

## Selbst entschieden

- Zu Bündeln: Noah hat am 07.12. einen Sammel-PR pro Ort erst bestätigt und dann mit «weiter wie bisher» zurückgenommen; jetzt will er ihn wieder. Die Regel nennt keinen Zeitpunkt, weil Noah ihn nicht genannt hat; die Frage, wann der Bündler sammelt, geht an die Koordination. «Alles Fertige geht sofort online» (Block 4) bleibt: ein Sammel-PR geht bei Grün sofort online, sobald er gebildet ist.
- Zu Bündeln: «Server-PR» lese ich als PR an `api/`; er gehört zu den Daten-Ausnahmen und bleibt einzeln.
- Zu Wächter: Das ist eine Ausnahme zu «kleine PRs nur betroffene Tests» (Block 7). Die Änderung der Prüfung selbst (`scripts/ci-scope.mjs`, Workflow-Dateien) baut der Test-Thread; sie ist ein PR an Prüfregel und Workflow und braucht Noahs geschriebenes «ok».
