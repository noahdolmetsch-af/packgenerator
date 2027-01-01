# Impeccable-Detektor im Nachtbericht

PR #2874 · 01.01.2027 · Auftrag: Noah «ja einbauen» (Thread «Impeccable-Detektor in die Tests einbauen»). Nichts Sichtbares in der App: ein Test und ein Bericht.

## Was ist neu
- Der automatische Prüfer von Impeccable (Paket `impeccable`, Apache-2.0) prüft jede Nacht alle Adressen der App-Liste auf Handy 390, Laptop 1440×800 und Computer 1440×900 mit erfundenen Daten (`tests/e2e/impeccable/detektor.spec.js`).
- Der Nachtbericht bekommt einen Block «Design-Detektor»: je Regel, wie viele Seiten sie trifft, zuerst «messbar» (Kontrast, Schrift zu klein, Text abgeschnitten), dann «Stil» (Karte in Karte, Seitenstreifen, Schriftart). Neu in `scripts/impeccable-bericht.mjs` und `scripts/impeccable-detektor.mjs`.
- Nie rot: der Test hat keine Prüfung, die fehlschlagen kann, und läuft nur im nächtlichen Bericht, nie in einem PR. Eine Zeitgrenze von 40 Minuten schützt die 90 Minuten des Nachtlaufs.
- Die Regeln «häufige Schriftart» und «Cremefarbe» (Werbeseiten-Regeln, schlagen auf fast jeder Seite an) stehen nicht in der Tabelle, sondern in einer Zeile «Gilt überall» (Noah «1a» 01.01.2027).
- Nichts geht nach draussen: kein Konto, keine Meldung an Impeccable, nur erfundene Daten.

## Was fällt weg oder rutscht tiefer
- nichts

## Selbst entschieden
- Das Paket kommt als `devDependency` mit genauer Version, nicht als Kopie im Repo (Prüfsumme in `package-lock.json`, Dependabot schlägt Neues vor).
- Keine Änderung an `impeccable-nacht.yml`: sie führt den ganzen Ordner `tests/e2e/impeccable/` schon aus.
- Die Regeln sind auf Deutsch erklärt und in «messbar» und «Stil» geteilt, weil viele Stil-Regeln für Werbeseiten gedacht sind und bei einer App wie dieser nur Hinweise sind.
- Noah «2a» 01.01.2027: nach der ersten echten Nacht schlägt der Thread die Reparaturen der messbaren Funde als Frage vor.

## Entscheide
- 01.01.2027: Detektor im Nachtbericht, nie rot, bis Noah die Funde gesehen hat (`docs/decisions/impeccable-detektor.md`)

## Stand im Plan (roadmap.md / vorhaben.md)
- Test-Plan Schritt 7 (Impeccable-Nachtbericht): um den Detektor ergänzt (`docs/tests.md`)

## Prüfschritte (nach dem Merge)
1. Nach der nächsten Nacht im Lauf «Impeccable-Nachtbericht» die Zusammenfassung öffnen: unter dem bisherigen Bericht steht «Design-Detektor (impeccable)».
2. Der Lauf bleibt grün, auch wenn Funde dastehen.
