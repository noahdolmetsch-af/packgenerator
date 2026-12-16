# Mehrere Routendateien im Rennen

Auftrag: Noah (15.12.2026, Gloria-Rennen: «mehrere GPX-Dateien importiert, aber die Strecke ist nur von einem Teil»; Thread «Packs für La Gloria importieren»)

## Was ist neu
- `readSectorFiles` (`src/lib/race/files.js`) suchte die Dateien nach dem Namen wieder heraus. Hatten zwei oder drei Dateien denselben Namen, wurde die erste mehrfach gelesen: die App meldete «aus 3 Dateien», die Strecke bestand aber aus einer einzigen Datei, dreimal hintereinander. Jetzt werden die Dateien selbst sortiert (Namen in natürlicher Reihenfolge, bei gleichem Namen in der Reihenfolge der Auswahl), keine geht verloren.
- Unter «Andere Routendateien laden» (Karte «Route und Stopps», nur wenn schon eine Strecke da ist) steht eine ruhige Zeile: alle Dateien auf einmal wählen, noch einmal laden ersetzt die gezeigte Strecke (Noah «3a», 16.12.2026, `data-race-route-replaces` in `RouteBox.svelte`). Kein neuer Block über dem Inhalt, die Zeile steht unter dem bestehenden Hinweis.
- Test in `tests/race.test.js` («files with the same name are all read»).

## Was fällt weg oder rutscht tiefer
- Nichts.

## Selbst entschieden
- Nur die Ursache behoben, die sich nachstellen lässt (gleiche Dateinamen). Ob Noahs drei Dateien wirklich gleich hiessen, ist nicht belegt; der Thread fragt ihn nach der Anzeige «Sektor» und den Namen.
- Der Hinweistext ist die einzige sichtbare Änderung: eine Zeile in einer Karte, die schon eine Notiz hat; die Neuheit hat `ohneBild`. «Strecke dazu laden» statt Ersetzen bleibt auf der Liste nach dem 21.12.

## Entscheide
- 16.12.2026: Noah «3a» (Hinweis statt neuer Funktion «Strecke dazu laden»).

## Stand im Plan (roadmap.md / vorhaben.md)
- Nichts geändert.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Rennen › Vorbereiten › «Route und Stopps»: zwei bis drei GPX-Dateien auf einmal laden (auch Kopien mit demselben Namen).
2. Die Tabelle «Sektor» zeigt eine Zeile pro Datei; die km zählen alle Dateien zusammen.
