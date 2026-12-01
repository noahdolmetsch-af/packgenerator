# Kursblick Übungsdepot, Teil 5: ein Beispielkonto zum Ausprobieren

24.11.2026 · Auftrag: Noah «diese liste … als 1 beispielkonto anlegen. dazu hat der nutzer die möglichkeit, eigene anzulegen, das bestehende zu kopieren, editieren …» (24.11.2026, Thread «Kursblick»). Das eingebaute Beispiel bekommt **erfundene** Werte: das Repo ist öffentlich, Noahs echte Stückzahlen und Einstandspreise bleiben auf seinem Gerät (er liest sie über «Liste einlesen» ein).

## Was ist neu
- Auf der leeren Seite «Depot» gibt es **«Beispielkonto ausprobieren»**; ist kein Beispielkonto da, steht neben «Portfolio» der Knopf **«Beispielkonto»**, der es zurückholt (`Portfolio.svelte`, `journal.js` `BEISPIEL`, `beispielDepot`, `hatBeispiel`).
- Das Beispielkonto ist ein Übungsdepot mit **100'000 Franken Startkapital** und erfundenen Stückzahlen bekannter Titel (Schweizer und ausländische Aktien, ein Breitmarkt-ETF, Gold), **vor 60 Tagen zum Schlusskurs dieses Tages gekauft**; Wert, Gewinn und Bargeld sieht man sofort.
- Es ist ein gewöhnliches Depot: umbenennen, ändern, kaufen, verkaufen, kopieren, löschen mit Rückgängig. Die Marke «Beispiel» (`beispiel: true`) bleibt beim Umbenennen und fällt in einer Kopie weg.
- Kommen die Preise nicht (kein Dienst), sagt die Seite es und legt nichts an; Zeilen ohne Preis werden ausgelassen.

## Was fällt weg oder rutscht tiefer
- nichts. Die leere Seite hat einen zweiten Knopf; ein Beispielkonto wird nie von selbst angelegt.

## Selbst entschieden
- Das Beispiel entsteht erst auf Tipp, nicht beim ersten Start: es ist ein Vorschlag, kein Zwang (Regel 11).
- Kaufdatum «vor 60 Tagen» statt eines festen Datums, damit es immer Kurse gibt und etwas gewachsen ist.
- Die Stückzahlen sind erfunden und kein Tipp; die Titel sind bekannte Standardwerte.
- Fertig-Regel: der Absprung ist der Knopf auf der Seite selbst; leerer Zustand ergänzt; App-Stand ergänzt.

## Entscheide
- `docs/decisions/kursblick-depot-kopieren.md` (Absatz Beispielkonto).

## Stand im Plan (roadmap.md / vorhaben.md)
- Kursblick (vorhaben.md): Beispielkonto gebaut; Exportieren, Zurücksetzen und Vergleichen folgen.

## Backup
- Das Journal (`kurse.journal`) bekommt am Depot ein optionales Feld `beispiel: true`. Kein neues Schema, keine neue Einstellung; ein altes Backup ohne das Feld liest sich wie vorher, eine alte App ignoriert das Feld.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Kursblick › «Depot» ohne Depot: «Beispielkonto ausprobieren».
2. Bargeld, Ganzes und Positionen ansehen; Menü des Depots › «Ändern» und umbenennen.
3. Löschen: die Seite bietet das Beispielkonto wieder an.
