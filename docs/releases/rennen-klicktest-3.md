# Eine späte Anmeldung ist kein Versäumnis, und Doppelte werden gefunden (La-Gloria-Klicktest, Paket 3)

30.12.2026 · Auftrag: Noah «löse alle probleme» und «4a 5a» zum Bericht über das Durchklicken von La Gloria (Thread «La-Gloria-Rennplanung live durchklicken»)

## Was ist neu
- **Späte Anmeldung (Wahl 5a):** Schritte des Velo-Countdowns und Papierkram eines Rennens, deren Tag vor dem Eintragen des Rennens in die App lag (`trip.createdAt`), zählen «ab heute» statt «überfällig». Eine Zeile im Countdown sagt es. Tage, die nach dem Eintragen lagen und vorbei sind, bleiben überfällig; eigene Tage (selbst getippt) bleiben, wie sie sind. Die Zahl auf der Rennen-Liste (`coming-lib.js`) rechnet gleich.
- **Doppelte (Wahl 4a):** Die Zeile «… Teile doppelt auf der Liste» findet dasselbe Teil auch unter verschiedenen Namen («Spare tube», «Spare tube #2», «Latex spare tube»; Nummer, Klammer und «mAh» zählen nicht). Eine andere Grösse («10,000» gegen «20,000») bleibt getrennt. Zusammenführen geht wie bisher mit einem Tipp und Rückgängig und nimmt die Teile nur von der Liste, nicht aus dem Material.

## Was fällt weg oder rutscht tiefer
- Nichts.

## Selbst entschieden
- Seiten-Check «erklärt sich selbst, nichts überladen, nichts schlechter»: eine Zeile im Countdown nur, wenn etwas verschoben wurde; sonst kein neues Element.
- «Ab heute» gilt ab dem Tag, an dem die Tour angelegt wurde (`createdAt`), nicht ab einem Anmeldedatum: das kennt die App nicht.
- Doppelte: die einfache Wortregel (`src/lib/pack/doppelt.js`), keine Kategorie und kein Gewicht. «Rennen-Grundliste» (Wahl 4b) ist nicht gewählt und nicht gebaut.
- Keine neue Funktion im Katalog; `docs/app-stand.md` bleibt (Wörter bestehender Zeilen).

## Entscheide (eigene Datei `docs/decisions/rennen-klicktest-3.md`)
- 30.12.2026: «ab heute» zählt ab dem Anlegen der Tour (Wahl 5a).

## Stand im Plan (roadmap.md / vorhaben.md)
- Keine Änderung.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Rennen-Check von La Gloria: Velo-Countdown zeigt «3 überfällig» und die Zeile «Du hast dieses Rennen erst nach den Tagen von 3 Schritten …».
2. Packliste von La Gloria: «3 Teile doppelt auf der Liste» mit «Zusammenführen».
