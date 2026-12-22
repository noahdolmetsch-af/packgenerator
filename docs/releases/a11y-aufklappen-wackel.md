# Wackel-Test «nichts rollt seitwärts» stabil

22.12.2026 · Reparatur (Bündler: a11y.spec.js:116 einmal rot auf PR 2614, Retry grün; Thread «Materialverwaltung einfacher machen»)

## Was ist neu
- Nur der Test: Bevor er in Material «Alle aufklappen» drückt, wartet er, bis die Liste da ist (sie zeigt dann «Alle aufklappen» oder «Alle zuklappen»), und danach, bis alles offen ist. Vorher zählte er den Knopf einmal sofort; kam die Liste einen Moment später aus der Datenbank, fiel der Klick weg und das Teil mit dem langen Namen blieb zugeklappt.

## Was fällt weg oder rutscht tiefer
- nichts

## Selbst entschieden
- Keine App-Änderung: Die Seite lädt richtig, nur der Test entschied zu früh. Nichts gelockert, die Erwartungen bleiben gleich; die Hilfe `expandAll` gilt für alle drei Stellen der Datei.
- Eintrag in `docs/wackelliste.md`.

## Entscheide
- keine

## Stand im Plan (roadmap.md / vorhaben.md)
- unverändert
