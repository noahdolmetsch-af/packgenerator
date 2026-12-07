# Velos und Material: eine Liste der Seiten am Computer

PR 2161 · 06.12.2026 · Auftrag: Noah «1a» (06.12.2026 21:07): dasselbe Muster wie in Auswerten auch für Velos und Material

### Was ist neu
- Am Computer stehen in Velos und Material die Seiten der Reiter Pflege, Material und Mitnehmen verschachtelt unter dem Reiter in der Seitenleiste (`ONE_LEVEL` in `src/lib/nav.js` um `bikes` erweitert). Die Chipreihe über dem Titel entfällt dort. Alle Adressen bleiben.
- Der Reiter «Velos» hat seit 23.11.2026 keine Chips; dort ändert sich nichts (Teile und Mein Setup bleiben Zeilen der Seite).
- Am Handy bleiben Reiterzeile und Chips wie bisher.

### Was fällt weg oder rutscht tiefer
- Die Chipreihe über dem Titel am Computer und der Info-Punkt «i» an ihrem Ende; die Hilfe bleibt im «?» der Seite. Bei offenem Material stehen sechs Zeilen unter dem Reiter in der Seitenleiste.

### Selbst entschieden
- Tests: die Locatoren für die Chips zählen am Computer die verschachtelten Seiten (`.side li:has(> [data-side-subs])`, `a[data-sub]`), am Handy die Chips. Kein Test wurde gelockert.

### Entscheide (eigene Datei `docs/decisions/velos-eine-ebene.md`)
- 06.12.2026: Noah «1a».

### Stand im Plan (roadmap.md / vorhaben.md)
- Unverändert.

### Prüfschritte (nach dem Merge)
1. Am Computer Velos und Material › Material: unter «Material» in der Seitenleiste Alles, Kleider, Wunschliste, Vorrat, Leihliste, Hauptausrüstung; keine Chipreihe über dem Titel.
2. «Pflege» und «Mitnehmen» antippen: die Seiten stehen darunter, jede öffnet und bleibt markiert.
3. Am Handy: Reiterzeile und Chips wie vorher.
