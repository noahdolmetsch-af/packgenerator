# Ausfall-Test: Zeitgrenzen für Seetemperatur, Währung und Kursblick

PR folgt · 07.12.2026 · Auftrag: Noah «2 3 in 2 threads» (Thread «Prüfen, ob die App bei Ausfällen ruhig weiterläuft»)

## Was ist neu
- Nichts Sichtbares im Normalfall. Antwortet der Server oder ein Dienst gar nicht (statt mit einem Fehler), zeigten drei Stellen «lädt …» für immer: «Wassertemperatur wird geladen …» (Wetter, Ich › Verbindungen), «Lade Kurse …» (Währungsrechner) und «Kurse werden geholt …» (Kursblick, auch wenn gespeicherte Kurse da waren).
- Jetzt gibt jede dieser Anfragen nach 8 Sekunden (Kursblick 12) auf: Die Seetemperatur fragt die Quellen direkt, der Währungsrechner nimmt die nächste Adresse oder die gespeicherten Kurse, Kursblick zeigt die gespeicherte Antwort («älter, der Server hat nicht geantwortet») oder die ruhige Seite «Gerade keine Kurse».
- `src/lib/lake.js`, `src/lib/tools/money.js`, `src/lib/kurse/laden.js`; Tests in `tests/lake.test.js`, `tests/werkzeugkasten.test.js`, `tests/kurse.test.js`.

## Was fällt weg oder rutscht tiefer
- nichts

## Selbst entschieden
- Kein «Was ist neu»-Eintrag: Im Normalbetrieb sieht man nichts.
- Anfragen, die erst nach einem Tipp starten (Suche, Link lesen, Hochladen), bekommen keine Zeitgrenze (siehe Entscheid).
- Prüfregel Block 1: Seite erklärt sich selbst (nichts geändert), nichts überladen (keine neue Zeile), nichts schlechter (bei Ausfall besser).

## Entscheide (eigene Datei `docs/decisions/ausfall-zeitgrenzen.md`)
- 07.12.2026: Anfragen beim Öffnen einer Seite haben immer eine Zeitgrenze.

## Stand im Plan (roadmap.md / vorhaben.md)
- Plan «App bis 21.12. wartungsfrei»: Test 2 (Ausfall-Test) gemacht, Funde A bis D im privaten Bericht.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Öffne Wetter: Die Seetemperatur steht da (oder «nicht erreichbar»), nie «wird geladen …» für immer.
2. Öffne Werkzeugkasten › Währungen: Die Kurse stehen da, der Rechner funktioniert.
3. Öffne Kursblick: Die Kurse stehen da.
