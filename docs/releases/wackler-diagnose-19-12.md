# Zwei Beobachtungen aus PR 2482 zeigen beim nächsten Rot ihre Ursache: aktiv-neu «Verlauf …» und ankunft «Bericht»

PR 2490 · Auftrag: Nachtlauf und Wackelliste mit Vorrang wie eine Reparatur (Block 7). Im Lauf von PR 2482 war `aktiv-neu.spec.js` («Verlauf: a diary with Fitbit …», Handy, `[data-mw="sleep"]` nicht gefunden) im ersten Versuch rot, `ankunft.spec.js` («Live map: at the end of the route …», Handy, `[data-live-report-dark]` nicht gefunden) im früheren Lauf desselben PR. Beide standen schon als «beobachten» auf der Wackelliste, jetzt je zum zweiten Mal rot, beide im Wiederholungsversuch grün.

## Was ist neu
- **Nicht nachstellbar:** Beide Tests je 12 Mal unter Last (6 Prozesse, Handy, Bau von main 29aa2dd): 24 von 24 grün; früher schon 3 Mal grün im Stress-Lauf. Eine Ursache lässt sich deshalb nicht belegen, und ich ändere keinen Ablauf auf Verdacht.
- `tests/e2e/aktiv-neu.spec.js` (`go`): Nach dem `goto` wartet der Test auf die neue Adresse und prüft sie nach dem `reload` noch einmal. Verdacht (aus «Adresswechsel ist kein neues Dokument», Lehre 14.12.): die Seite, die der Test verlässt (Aktivität `gravel1`), ändert die Adresse noch einmal, und der `reload` lädt die alte Seite; dann fehlt `[data-section="messwerte"]`. Trifft der Verdacht zu, ist der Test stabil; sonst zeigt die Meldung beim nächsten Rot «Adresse stimmt nicht» statt «Element nicht gefunden».
- `tests/e2e/ankunft.spec.js`: Die Prüfung des Teils «im Dunkeln» trägt den ganzen Text des Berichts in ihrer Meldung. Verdacht: die Fahrt im Test endet vor dem Sonnenuntergang (die Dunkelzeit hängt von den simulierten Zeitpunkten ab, die Punkte kommen als Standort-Ereignisse und können sich unter Last verschieben). Der Berichtstext zeigt beim nächsten Rot Zeiten und Dauer.
- Die Tests prüfen genau dasselbe wie vorher; nichts ist gelockert, nichts wartet länger.

## Was fällt weg oder rutscht tiefer
- nichts

## Selbst entschieden
- Beide Zeilen bleiben auf der Wackelliste als «beobachten»; sie werden «stabil» erst, wenn ein Rot mit der neuen Meldung die Ursache zeigt oder 3 volle Läufe grün sind.
- Keine App-Datei, keine Bilder.

## Entscheide (für decisions.md)
- keine neuen

## Stand im Plan (roadmap.md / vorhaben.md)
- unverändert

## Prüfschritte (nach dem Merge)
Nichts von Hand: `aktiv-neu.spec.js` und `ankunft.spec.js` laufen auf Handy und Computer grün (8 von 8 lokal).
