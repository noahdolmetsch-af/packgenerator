# Woche: eine Liste der Seiten am Computer

PR 2155 · 06.12.2026 · Auftrag: Noah «1a» (06.12.2026 21:07) auf «wo macht das sonst noch sinn»: dasselbe Muster wie in Auswerten auch für Woche

### Was ist neu
- Am Computer stehen in Woche die Seiten des gewählten Reiters verschachtelt unter dem Reiter in der Seitenleiste (`ONE_LEVEL` in `src/lib/nav.js` um `week` erweitert, Darstellung wie in Auswerten). Die Chipreihe über dem Titel entfällt dort. Alle Adressen bleiben.
- Hat die erste Seite denselben Namen wie der Reiter (Woche, Alltag), steht sie nur einmal da.
- Am Handy bleiben Reiterzeile und Chips wie bisher.

### Was fällt weg oder rutscht tiefer
- Die Chipreihe über dem Titel am Computer und der Info-Punkt «i» an ihrem Ende; die Hilfe bleibt im «?» der Seite. Die Seiten stehen jetzt in der Seitenleiste, bei geöffnetem Training sechs Zeilen unter dem Reiter.

### Selbst entschieden
- Der Wochenplan-Kopf (Winter/Sommer, Rückgängig) bleibt bei diesem PR unverändert; er kommt als eigener PR (Noah «2a»).
- Tests: die Locatoren für die Chips zählen am Computer die verschachtelten Seiten (`.side li:has(> [data-side-subs])`, `a[data-sub]`), am Handy die Chips; der Test zur einreihigen Chipreihe (`rahmen-chips`) und der Test zum «i» neben den Chips gelten nur noch am Handy; der Test «Seitenleiste nennt Mein Tag» prüft jetzt alle Seiten des Reiters. Kein Test wurde gelockert.

### Entscheide (eigene Datei `docs/decisions/woche-eine-ebene.md`)
- 06.12.2026: Noah «1a».

### Stand im Plan (roadmap.md / vorhaben.md)
- Unverändert.

### Prüfschritte (nach dem Merge)
1. Am Computer Woche › Training: unter «Training» in der Seitenleiste Heute abhaken, Training, Ziele, Wochenplan, Meine Sportarten, Erholung; keine Chipreihe über dem Titel.
2. «Notizen» antippen: Eingang, Notizen, Merken, Tagebuch stehen darunter; jede Seite öffnet und bleibt markiert.
3. Am Handy: Reiterzeile und Chips wie vorher.
