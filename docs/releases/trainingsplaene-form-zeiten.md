# Trainingspläne: Seite öffnet sich wieder, Zeiten wie «7 h 05»

PR folgt · 08.12.2026 · Auftrag: Reparatur mit Vorrang, die Seite «Trainingspläne» zeigte nach den Merges von PR 2204 (Zeiten überall) und PR 2197 (Plan kennt deine Form) «Hier ist etwas schiefgelaufen» (`hmm is not defined`)

## Was ist neu
- Die Seite Training › Woche › Trainingspläne öffnet sich wieder. Zwei Stellen aus PR 2197 benutzten noch die alte Zeitfunktion `hmm`, die PR 2204 entfernt hatte; beide Merges waren einzeln grün, zusammen nicht.
- Die Sätze zur Form schreiben Zeiten jetzt wie überall («5 h 30»), ohne das Wort «Std» dahinter.

## Was fällt weg oder rutscht tiefer
- Nichts.

## Selbst entschieden
- Genommen wurde die gemeinsame Stelle `src/lib/dauer.js` (`dauerSek`), wie PR 2204 es überall macht; die deutschen Sätze verlieren dafür das «Std», damit nicht «5 h 30 Std» steht.
- Selbsterklärend, nicht überladen, nichts schlechter: die Seite lädt wieder; sonst ändert sich nur die Schreibweise zweier Zeiten.

## Entscheide (eigene Datei `docs/decisions/trainingsplaene-form-zeiten.md`)
- 08.12.2026: Reparatur, kein neuer Entscheid von Noah.

## Stand im Plan (roadmap.md / vorhaben.md)
- Unverändert.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Öffne Training › Woche › Trainingspläne › «Mehrtagesrennen»: Die Seite öffnet sich ohne Fehlermeldung.
2. Wähle «Rückwärts ab Renntag» und ein Rennen in etwa 6 Wochen: Der Hinweis zu deinen Trainingsstunden schreibt die Zeit als «5 h 30».
