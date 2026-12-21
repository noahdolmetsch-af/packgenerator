# Links zu Material verlassen die Hilfe

PR #2584 · 21.12.2026 · Reparatur nach «Material einfacher», Schritt 4 (Live-Test), Thread «Materialverwaltung einfacher machen»

## Was ist neu
- Ein Link zu Material ohne `tab=` in der Adresse (eine Ansicht wie `?view=proven`, der Chip «Alle», eine Zeile auf Heute) schliesst jetzt die offene Hilfe («Material in Ordnung bringen», «Gewichte erfassen», «Inventur») und zeigt die Liste.

## Was fällt weg oder rutscht tiefer
- nichts

## Selbst entschieden
- Seite erklärt sich selbst, nichts überladen, nichts schlechter: man landet dort, wohin der Link zeigt. Die Hilfe selbst ändert ihre Adresse mit `replaceState` und bleibt dadurch offen.
- Gefunden beim Live-Test von Schritt 4: nach der Hilfe zeigte `#/gear?view=most` weiter die Hilfe. Das galt schon vorher für «Gewichte erfassen».

## Entscheide
- keine neuen

## Stand im Plan (roadmap.md / vorhaben.md)
- unverändert

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Material › «…» › «Material in Ordnung bringen».
2. Oben den Chip «Alle» tippen: die Liste ist wieder da.
