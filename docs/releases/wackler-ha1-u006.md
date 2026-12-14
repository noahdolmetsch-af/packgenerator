# Zwei Wackler aus PR 2356: Meldung über «Alle Bereiche» (HA1) und Adresse springt zurück (U006)

Auftrag: Reparatur mit Vorrang (Volle Prüfung von PR 2356, Lauf 49161684305; Tests-Thread). Kein Test wird gelockert, kein festes Warten, keine Frist verlängert.

## Was ist neu
- `tests/e2e/heute-a.spec.js:18` («HA1», Handy): Nach dem Antippen einer Kachel von «Heute abhaken» steht die Meldung «… abgehakt» (mit «Rückgängig» und «Als Nächstes») unten und deckt den Link «Alle Bereiche» ab. Die Meldung hält ihre Zeit an, solange ein Zeiger auf ihr steht (Absicht, `pauseFlowToast`). Der Zeiger des Klicks auf die Kachel kann genau dort stehen (Kachel am unteren Rand), und Playwright bewegt ihn beim Warten auf den Link wieder auf die Meldung: sie verschwindet nie, der Klick wartet 90 Sekunden (CI: nach 1,5 Minuten rot; lokal 4 von 11 Läufen rot). Der Test nimmt jetzt den Zeiger weg (`mouse.move`), wartet auf den Zustand «Meldung weg» (8 Sekunden von selbst) und tippt dann den Link. Lokal 24 von 24 grün (Handy und Computer).
- `tests/e2e/uebergaenge.spec.js:221` («U006», Handy): Der Test tippt am Schluss von «Rückblick fertig» auf «Zurück zu Touren» und öffnet sofort `#/pack` (`go`: goto, reload). In einem von etwa zehn Läufen steht die Seite danach wieder auf Touren (Fehlerbild: die Seitenleiste «Seiten von Touren», kein Knopf), weil die Adresse zurückgesetzt wurde; ein Lauf mit mehr Messungen dazwischen (und damit später) trat nie auf (60 von 60 grün). Der Test wartet jetzt vor dem nächsten Adresswechsel, bis Touren mit seinen Reitern steht und kein Fenster-Schritt (`history.state.pgDialog`) aussteht.

## Was fällt weg oder rutscht tiefer
- nichts

## Selbst entschieden
- Nur Tests geändert, die App nicht.
- Bei U006 ist der genaue Verursacher des späten Adress-Rücksprungs nicht belegt (kein Fehlerbild mit Verlauf ließ sich sichern, weil jede Messung das Zeitspiel ändert). Der Fix wartet auf den Zustand, in dem Touren da ist; ob er hält, zeigt der nächste volle Lauf. Bei einem weiteren Rot: `history`-Verlauf mitschreiben.
- Beweise (lokal, Handy, 6 Prozesse): HA1 vorher 4 von 11 rot, jetzt 24 von 24 grün (Handy und Computer); U006 vorher 1 von 12 rot, jetzt 60 von 60 grün.

## Entscheide (für decisions.md)
- keine neuen

## Stand im Plan (roadmap.md / vorhaben.md)
- unverändert

## Prüfschritte (nach dem Merge)
Nichts von Hand: die nächsten vollen Läufe zeigen `heute-a.spec.js:18` und `uebergaenge.spec.js:221` grün.
