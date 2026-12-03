# Bausteine-Wächter: leere Sätze zählen erst, wenn sie stehen bleiben

Auftrag: Bündler 03.12. (bausteine-waechter.spec.js, Handy-Teil 1, im ersten Lauf von PR «Vereinfachen 8+9» rot, nach Neustart grün). Nichts Sichtbares geändert, nur Test.

## Was ist neu
- `tests/e2e/bausteine-waechter.spec.js`: Der Wächter öffnet jede Adresse der App-Karte und sucht leere Sätze ohne Knopf oder Link. Er wartete nur darauf, dass die Seite nicht mehr «beschäftigt» meldet. Seiten, die ihre Daten erst danach holen (Sammlung, Packen), zeigten dann kurz «Noch kein Nebelmeer-Tag», «Noch keine Vorhersage», «Nachtbrille: noch nicht in deinem Material» und wurden zu früh gemessen. Im CI-Lauf waren es erst 1, im zweiten Versuch 4 solche Sätze.
- Jetzt gilt ein leerer Satz auf einer Adresse, die nicht auf der Liste steht, erst, wenn er nach dem Warten bleibt: der Test misst bis 8 Sekunden neu (`expect.poll`, Zustand statt Zeit) und meldet, was dann noch steht. Ein echtes Problem (zum Beispiel ein leerer Satz ohne Knopf auf einer neuen Seite) wird weiter gemeldet; geprüft mit «#/week» ausserhalb der Liste: rot.
- Adressen ohne neues Problem kosten nichts extra.

## Was fällt weg oder rutscht tiefer
- nichts

## Selbst entschieden
- Lokal nicht nachgestellt: der alte Test lief unter Last 12 von 12 grün (zwei Adressen allein), der neue 12 von 12 grün. Die Ursache ist aus dem CI-Protokoll abgeleitet (die Sätze verschwinden, sobald Daten und Vorhersage da sind); darum bleibt die Zeile in der Wackelliste «beobachten», bis der Wächter einige Nächte grün lief.
- Nur die Gruppen LOSE und LEER bekommen das Nachmessen; Velo, Knopf und Titel wurden nicht gesehen rot.

## Entscheide (für decisions.md)
- keine

## Stand im Plan (roadmap.md / vorhaben.md)
- unverändert

## Prüfschritte (nach dem Merge)
Nichts Sichtbares geändert, nur Test.
