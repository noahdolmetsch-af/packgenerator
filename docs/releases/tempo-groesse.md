# Tempo: Grösse (weniger laden vor dem ersten Bild)

PR (Nummer steht im PR) · 06.12.2026 · Auftrag: Noah 05.12.2026 «1a 2a 3a 4a 5a» (Ziel Start ≤ 1.5 MB, Heute ≤ 2.5 s), 06.12.2026 «a» (Verkleinern als nächstes Paket); Thread «App doppelt so schnell machen»

## Was ist neu
Messung: Handy (390 breit, Rechner 4× gedrosselt), Noahs Backup nur privat, echter Build, vorher und nachher im selben Lauf abwechselnd (3 Paare), Zahlen gleiche Anfragen wie das echte Laden (komprimiert).

- **Deutsche Texte geteilt.** Das Wörterbuch (40'457 Texte, 3.2 MB) wird beim Bauen in zwei Teile geteilt: «Kern» (Texte, die die Startdateien und Heute brauchen) und «Rest». Der Kern lädt vor dem ersten Bild (297 KB), der Rest im Leerlauf direkt danach (782 KB). Jede andere Seite wartet beim Öffnen, bis der Rest da ist, und zeigt nie einen englischen Text.
- **Startcode zu zwei Paketen.** Die rund 330 kleinen Startdateien sind zu zwei geschlossenen Paketen zusammengefasst (`start-lib` für Logik, `start-ui` für Teile mit Oberfläche). Anfragen vor dem ersten Bild: **553 → 68**.
- **Vor dem ersten Bild geladen:** 2.87 MB → **1.81 MB** (−37 %). Ziel 1.5 MB ist **nicht ganz erreicht**: übrig bleiben Code 1.6 MB (Hauptteil `start-lib` 832 KB), Schriften 95 KB, Stile 89 KB; der Rest ist dünn über viele Dateien verteilt (kein einzelner grosser Brocken mehr zum Auslagern).
- **Zeit nach einem frischen Start:** erstes Bild mit Inhalt rund 1.2 s statt 2.5 s, Blockierzeit in den ersten 10 s Median 2.1 s statt 3.7 s (3 Paare: 2.4/2.0/2.1 gegenüber 4.4/3.7/3.4 s). Der Inhalt von Heute braucht weiter etwa 3 s bis alles steht (Ziel 2.5 s noch nicht klar erreicht, die Werte schwanken).
- **Grössenwächter genauer:** `scripts/size-guard.mjs` zählt jetzt auch die Startpakete (`de-core`, `start-lib`, `start-ui`) und blieb bisher blind für die rund 330 kleinen Dateien; Grenze unverändert 5 MB.
- Nichts Sichtbares geändert (keine Bilder).

## Was fällt weg oder rutscht tiefer
- nichts

## Selbst entschieden
- `LATE_FILES` (Dateien, deren Texte erst im Rest liegen) so klein wie möglich: nur Anleitungen, Handbuch, Seiten-Infos, Inspektor-Elemente und das alte «Was ist neu». Der Wächter `tests/e2e/de-start.spec.js` hat zwei Texte gefunden, die doch in den Kern gehören; sie sind zurück.
- Grenze der Startgrösse bleibt 5 MB; sie wird nicht auf Noahs Ziel 1.5 MB gesetzt, solange das Ziel nicht erreicht ist.
- Der Gesamttest-Fall «Fahrt läuft» (`tests/e2e/gesamttest/pages.spec.js`) wartet jetzt, bis die Seite 600 ms ruhig ist (`quiet()` in `lib.js`, höchstens 8 s): die App ist am Start so viel schneller, dass die Seite auf 320 px im Zwischenzustand (Abendblick zeigt etwa eine Sekunde lang zwei Zeilen mehr, die später herausgefiltert werden) gemessen wurde und 4 von 6 Läufen rot waren. Gemessen wird dasselbe wie vorher, nur auf der ruhigen Seite; nichts gelockert. Der Zwischenzustand selbst ist alt und nicht Teil dieses PR. Ein allgemeines Warten in `view()` habe ich bewusst nicht gemacht: es zeigte zwei andere, alte Fehler (Ziele und Sportarten auf 320 px: ein Wort «Bikepacking» bricht mitten im Wort), die auch im alten Stand auftreten; sie gehören auf die Wackel-/Fehlerliste, nicht in dieses Paket.
- Der schnellere Start deckte ein altes Rennen auf: schreibt der Start (`updates.js`) die ersten zwölf Aktivitäten, bevor die Seite «Heute abhaken» fragt, blieb «Seed 2» (die Namen, die sechs Favoriten und der Spaziergang, Noah 17.11.2026 «c») bis zum ersten Besuch von Aktiv aus. Der Test `aktiv-seed-frueh.spec.js` wurde dadurch rot (lokal nachgestellt, auf `main` grün, mit der Reparatur grün). Reparatur: `flowQuery` meldet jetzt `seeded2`, `seedIfNeeded` schreibt Seed 2 dann sofort. Wer Seed 2 schon hat, merkt nichts.
- Eine Datei für Neuigkeiten, Release und Entscheid (ein PR). Keine neue Funktion, daher keine Fertig-Regel-Teile.
- Selbsterklärend/nicht überladen/nicht schlechter: nichts Sichtbares, keine neue Zeile; die Texte bleiben dieselben.
- Weitere Verkleinerung (Zahl-für-Zahl-Auslagerung von Teilen ohne Nutzen am Start, Schriften, Stile) ist möglich, aber viele kleine Eingriffe; nur auf Wunsch.

## Entscheide (eigene Datei `docs/decisions/tempo-groesse.md`)
- 06.12.2026: Wörterbuch in Kern und Rest geteilt, Startcode zu zwei geschlossenen Paketen.

## Stand im Plan (roadmap.md / vorhaben.md)
- Tempo «viel kleiner und agiler»: Teil Grösse erledigt bis 1.8 MB (Ziel 1.5 MB offen), Heute rund 3 s (Ziel 2.5 s offen).

## Prüfschritte (nach dem Merge auf der echten Seite)
1. App ganz schliessen, neu öffnen: Heute erscheint, alle Texte deutsch.
2. Touren, Rückblick, Wetter, Ich öffnen: deutsche Texte, keine englischen Wörter.
3. Nach einem normalen Start den Flugmodus einschalten, App neu öffnen: läuft weiter.
