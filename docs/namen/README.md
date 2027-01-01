# Neue Namen: eine Datei je PR

Seit 01.01.2027 (Auftrag des Bündlers über den Koordinator, Reparatur-Thread «Tests auf den neuen App-Stand bringen», `docs/decisions/namen-je-pr-datei.md`).

Ein PR, der eine neue Sache benennt, hängt seine Zeile **nicht** ans Ende von `docs/namen.md` (dort stiessen jeweils zwei PRs am selben Ende zusammen). Er legt stattdessen **eine eigene Datei** an: `docs/namen/<gleicher-name-wie-die-release-datei>.md`.

**Aufbau der Datei:** eine Überschrift (frei) und darunter je neue Sache **eine Tabellenzeile mit vier Feldern und leerer Nummer**, genau wie am Ende der Tabelle in `docs/namen.md`:

```
| | Was die Sache ist | Wie sie früher hiess | **«Das gilt»** (Noah «…» Datum) |
```

**Aufräumen:** `node scripts/namen-aufraeumen.mjs` übernimmt alle Dateien dieses Ordners (ausser dieser) in die Tabelle von `docs/namen.md`, gibt den Zeilen die nächsten freien Nummern (nach Dateiname geordnet) und löscht die Dateien. `--pruefen` zeigt nur, was passieren würde. Das macht der Bündler oder der Regeln-Thread nach Bedarf, nie ein PR nebenbei. `tests/namen-dateien.test.js` prüft, dass jede Datei hier das Format hat; bis zum Aufräumen gilt die Zeile aus der Datei genauso wie eine aus der Tabelle.
