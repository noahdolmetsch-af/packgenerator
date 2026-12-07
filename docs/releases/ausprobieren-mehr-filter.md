# Nachtlauf: «Ausprobieren» für die Zeile «Mehr Filter» auf Touren

Auftrag: Reparatur mit Vorrang (Volle Prüfung vom 07.12., `tests/e2e/ausprobieren.spec.js`, Teil 19 am Handy, rot auch im zweiten Versuch). Der Test wird nicht gelockert.

## Was ist neu
- `src/lib/news/touren-ein-filter.js`: Die Zeile «Mehr Filter öffnet den Rest: Dauer, Wetter, Leistung und deine gespeicherten Filter» bekommt zusätzlich zur Stelle auf der Seite eine Zeile «Wo» mit deutschem Text («Am Handy steht er unter «Suchen und filtern» oben auf Touren.»). Am Handy ist die Suchleiste von Touren seit «Design A» (05.12.) ein einziger Knopf «Suchen und filtern»; der Knopf «Mehr Filter» steht erst darunter, nach dem Aufklappen. Der Beispiel-Datensatz des Tests klappt nichts auf, darum leuchtete die Stelle nie («nothing lit on /trips»). Mit der Zeile «Wo» nennt das Ausprobieren, wo der Knopf zu finden ist. Wie bei den anderen Zeilen, die nur unter einer Bedingung da sind.

## Was fällt weg oder rutscht tiefer
- nichts

## Selbst entschieden
- Nur der Text einer alten «Was ist neu»-Zeile ändert sich, die App sonst nicht. Selbstcheck: erklärt sich selbst, nichts überladen, nichts schlechter.
- Kein Zeitlimit, keine Prüfung gelockert, keine Ausnahmeliste.

## Entscheide (für decisions.md)
- keine neuen

## Stand im Plan (roadmap.md / vorhaben.md)
- unverändert

## Prüfschritte (nach dem Merge)
Am Handy «Was ist neu» öffnen, die Zeile «Mehr Filter öffnet den Rest …» antippen: unten steht «Am Handy steht er unter «Suchen und filtern» oben auf Touren.»
