# Das Rennen sagt, was stimmt (La-Gloria-Klicktest, Paket 1)

29.12.2026 · Auftrag: Noah «löse alle probleme» zum Bericht über das Durchklicken von La Gloria (Thread «La-Gloria-Rennplanung live durchklicken»)

## Was ist neu
- Auf der Tour-Seite eines Rennens steht kein «Bester Tag der nächsten Woche» und kein «Als Starttag übernehmen» mehr: ein Rennen hat sein Datum.
- Ein Fahrtag von mehr als 16 Stunden (zum Beispiel 21 Stunden bei einem 2-Tage-Ziel für 290 km und 15 000 Hm) rechnet nicht mehr «trink etwa 28 L», sondern sagt «Gib der Tour mehr Tage (Strategie › Ziel: Tage)» mit Link.
- «Unterwegs» rechnet vor dem Start ab dem Start und sagt es in einer Zeile («geplant um Fr 14:00», nicht «Mi 09:13»). Essen, Nickerchen und Kontaktpunkte behalten die echte Uhr.
- «Nur Hotel» ohne geladene Orte sagt «Hotel: noch keins bekannt (Orte laden)» statt «Biwak unterwegs». Die Tour-Seite sagt «Übernachtungsort» statt «Zeltplatz».
- Hauptprobe: «Probe war bis …» und ein erklärender Satz, sobald das Datum vorbei ist; «1 Woche» statt «1 Wochen»; unter 14 Tagen «Noch 10 Tage bis zum Start».
- Offline-Karten: die Streifen dieser Tour zuerst, andere mit «Für eine andere Tour»; «auf diesem Gerät» statt «auf diesem Handy».
- Rig-Vergleich: zuerst die Rennen, dann die anderen Touren (das Muster-Rennen zuletzt).
- Vorhersagen mehr als 5 Tage voraus tragen den Hinweis «noch unsicher».
- Anstiege: «unten um …» statt «Fuss …»; die grosse Zahl bei «schwerster» heisst Schwierigkeit. «Was liegt wo?» nennt die Packliste mit Link statt «Packen».

## Was fällt weg oder rutscht tiefer
- «Als Starttag übernehmen» bei Rennen (fällt weg).

## Selbst entschieden
- Seiten-Check «erklärt sich selbst, nichts überladen, nichts schlechter»: es kommt kein neuer Kasten dazu, nur ersetzte oder entfernte Zeilen; der Fahrtag-Hinweis ersetzt die Zahlenzeile, wo sie nicht stimmen kann.
- Fahrtag-Grenze 16 Stunden: eine feste Zahl, damit die App nichts als Plan rechnet, was niemand fährt.
- Keine neue Funktion im Katalog, darum keine neue Zeile in `features.js`; `docs/app-stand.md` wird nicht geändert (nur Wörter bestehender Zeilen).
- Offen für die nächsten Pakete: Tage und Licht (Zeitplan gegen Tour-Seite), Packliste-Doppelte, Fristen bei später Anmeldung, die Stellen in `AlongRoute.svelte`.

## Entscheide (eigene Datei `docs/decisions/rennen-klicktest-paket1.md`)
- 29.12.2026: Alle Funde des La-Gloria-Klicktests beheben (Noah «löse alle probleme»), bei den Fragen gilt ★.

## Stand im Plan (roadmap.md / vorhaben.md)
- Keine Änderung.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Ein Rennen öffnen, Tour-Seite (Packliste): kein «Als Starttag übernehmen».
2. Rennen > Unterwegs vor dem Start: die Zeile «Das Rennen hat noch nicht begonnen …» steht über den Zeiten.
3. Rennen > Vorbereiten: «Countdown und Hauptprobe» zeigt «Woche» oder «Wochen» richtig.
