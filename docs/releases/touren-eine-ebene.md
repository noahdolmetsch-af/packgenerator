# Touren › Abenteuer: eine Liste der Seiten am Computer

PR 2162 · 06.12.2026 · Auftrag: Noah «1a» (06.12.2026 21:07): dasselbe Muster wie in Auswerten auch für Touren › Abenteuer

### Was ist neu
- Am Computer stehen in Touren unter dem Reiter «Abenteuer» die Seiten Erlebt, Als Nächstes und Träume verschachtelt in der Seitenleiste (`ONE_LEVEL` in `src/lib/nav.js` um `trips` erweitert). Die Chipreihe über dem Titel entfällt dort. Alle Adressen bleiben. Die übrigen Reiter von Touren haben keine Chips und ändern sich nicht.
- Am Handy bleiben Reiterzeile und Chips wie bisher.

### Was fällt weg oder rutscht tiefer
- Die Chipreihe über dem Titel am Computer und der Info-Punkt «i» an ihrem Ende; die Hilfe bleibt im «?» der Seite. Bei offenem Abenteuer stehen drei Zeilen unter dem Reiter in der Seitenleiste.

### Selbst entschieden
- Nur der Reiter «Abenteuer» (der einzige mit Chips in Touren), kein Test wurde gelockert.

### Entscheide (eigene Datei `docs/decisions/touren-eine-ebene.md`)
- 06.12.2026: Noah «1a».

### Stand im Plan (roadmap.md / vorhaben.md)
- Unverändert.

### Prüfschritte (nach dem Merge)
1. Am Computer Touren › Abenteuer: unter «Abenteuer» in der Seitenleiste Erlebt, Als Nächstes, Träume; keine Chipreihe über dem Titel.
2. «Als Nächstes» und «Träume» antippen: jede Seite öffnet und bleibt markiert.
3. Am Handy: Reiterzeile und Chips wie vorher.
