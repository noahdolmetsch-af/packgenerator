# Mitnehmen: Bausteine und Vorlagen

PR siehe Titel · 01.12.2026 · Auftrag: Noah «1a 2a 3a 4a 5a» (Thread «Packen nach Taschen am Bike ausbauen», Punkt 6 der Vereinfachungen)

## Was ist neu
- Velos und Material hat die Reiter Velos, Pflege, Material und **Mitnehmen**. Der alte Reiter «Sets» ist weg.
- **Material** («Was besitze ich?») hat einen neuen letzten Chip **Hauptausrüstung** (Ski, Felle, LVS; vorher Chip «Sets» unter dem Reiter «Sets»).
- **Mitnehmen** («Was nehme ich mit?») hat die Chips **Bausteine** und **Vorlagen**. Die Vorlagen sind dieselbe Seite wie unter Touren; unter «Mitnehmen» bleibt der Reiter leuchten (`#/pack/templates?von=mitnehmen`, `FROM_MITNEHMEN` in `src/lib/nav.js`).
- Im «?»-Fenster steht je eine Zeile, die den Unterschied sagt: Baustein = kleine Gruppe von Sachen, Vorlage = ganze gespeicherte Tour (Bausteine plus Extras).
- «Kit» heisst überall «Outfit» (nur deutsche Texte; Daten und Code bleiben).
- `docs/namen.md`: Zeile 23 neu, Zeilen 81 bis 83 für Baustein, Vorlage und Outfit.

## Was fällt weg oder rutscht tiefer
- Reiter «Sets» → Reiter «Mitnehmen» (Bausteine, Vorlagen).
- Chip «Sets» (Hauptausrüstung) → Chip «Hauptausrüstung» unter Material, ein Tipp weiter links im selben Bereich.
- Alle Adressen bleiben (`#/blocks`, `#/equipment`, `#/pack/templates`).

## Selbst entschieden
- Siehe `docs/decisions/mitnehmen.md`: Reiterschlüssel `sets` bleibt im Code; «Kleider-Sets» auf Heute und Dinge wie «Repair-Kit» bleiben; alte «Was ist neu»-Texte bleiben.
- Tests: `tests/fuenforte.test.js` (Adressen und Reiter), `tests/e2e/velos-material-bereich.spec.js` (vier Reiter, sechs Chips unter Material, Vorlagen unter «Mitnehmen»), `tests/e2e/ausruestung.spec.js` (Reiter Material, Chip Hauptausrüstung).

## Entscheide (eigene Datei `docs/decisions/mitnehmen.md`)
- 01.12.2026: Material und Packen: wer heisst wie? (Noah «1a 2a 3a 4a 5a»)

## Stand im Plan (roadmap.md / vorhaben.md)
- Vereinfachungen Punkt 6: umgesetzt.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Velos und Material öffnen: die Reiter heissen Velos, Pflege, Material, Mitnehmen.
2. Material: der letzte Chip heisst «Hauptausrüstung» und öffnet Ski, Felle, LVS.
3. Mitnehmen: Chips «Bausteine» und «Vorlagen»; «Vorlagen» öffnet die Vorlagen-Seite, der Reiter «Mitnehmen» bleibt leuchten.
4. «?»-Fenster von Bausteinen und Vorlagen: eine Zeile sagt den Unterschied.
