# Tests: die Landkarte

Noah «1-8» 26.11.2026 (Thread «Tests auf den neuen App-Stand bringen»): Die Tests wurden Bauschritt für Bauschritt geschrieben, nicht nach dem Alltag. Diese Seite sagt, welche Testarten es gibt, in welche **vier Etagen** sie gehören, welche **Bereiche** sie abdecken und wie wir sie Schritt für Schritt auf den heutigen Stand bringen. Der Plan mit Zahlen und Begründung steht im Thread; die Regeln für das Arbeiten mit Tests stehen in `docs/regeln.md` (Block 7) und `CLAUDE.md`.

**Die Zahlen** (Dateien, Fälle, alte Namen, feste Wartezeiten) stehen absichtlich nicht hier, sie ändern sich mit jedem PR. Sie kommen aus dem Skript:

```
node scripts/test-landkarte.mjs            # Tabelle je Bereich
node scripts/test-landkarte.mjs --liste    # jede Datei mit Bereich, Etage und Merkmalen
node scripts/test-landkarte.mjs --json     # alles als JSON
```

Das Skript ändert und löscht nichts. Es ordnet jede Datei in `tests/*.test.js` und `tests/e2e/**/*.spec.js` einem Bereich zu, zuerst nach dem Dateinamen, sonst nach der Adresse (`#/trips …`), die sie am häufigsten öffnet. Was es nicht zuordnen kann, steht unter «Sonstiges»; dafür bekommt es später eine Zeile in `AREAS` (`scripts/test-landkarte.mjs`).

## Die vier Etagen

| Etage | Was | Prüft vor allem | Wo | Wann |
| --- | --- | --- | --- | --- |
| 1 Alltagswege | je ein Test pro Weg, den Noah wirklich geht: die neuen `alltagsweg-*` und die Durchspiele von 22.10.2026 (`ablauf-*`, `flow`) | Klarheit: der Weg gelingt, ohne zu stecken, mit Absprung am Ende | `tests/e2e/` | jeder PR mit App-Code (stehen in `CORE_SPECS`, `scripts/ci-scope.mjs`); nachts zu vier Tageszeiten |
| 2 Wächter | prüfen die ganze App: `guard`, `tippzahl`, `functions`, `heimat`, `tote-knoepfe`, `seitengroesse`, `fenster-nie-abgeschnitten`, `wege-waechter`, `a11y`, `zahlen-waechter` (dieselbe Zahl an jedem Ort, nur nachts), `kopfleiste-breite` (jede Adresse im Handschuh-Modus, Handy 390 und Computer 1440: kein seitliches Scrollen, Kopfleiste ganz im Bild; `SHARED_WAECHTER`), dazu der Unit-Test `doppel-waechter` (dieselbe Einheit aus Fitbit, Strava, Garmin und als Haken steht in Liste und Summen einmal, jeder PR; `scripts/doppel-pruefung.mjs` für echte Backups), dazu Gesamttest, Nacht-Rundgang, Live-Check | Klarheit und Auffindbarkeit für jede Seite: ein Titel, nie abgeschnitten, höchstens 3 Tipps, kein toter Knopf | `tests/e2e/` | die ersten sechs in jedem PR; dazu die Handy-Wächter (`live`, `look`, `handy-dichte-waechter`, `bausteine-waechter`, `HANDY_WAECHTER` in `scripts/ci-scope.mjs`, Noah «Wächter 1a» 13.12.2026) bei jedem PR mit Sichtbarem, auch bei kleinen; alles nachts |
| 3 Bereichstests | Browser-Tests je Bereich der App | was ein Bereich leistet, am Ergebnis gemessen | `tests/e2e/*.spec.js` | im PR die Dateien der geänderten Seite; nachts alle |
| 4 Unit-Tests | Rechenlogik, Daten, Regel-Wächter (App-Stand, Gruppen, Regeln-Doku) | Richtigkeit der Zahlen und Daten | `tests/*.test.js` | jeder PR |

## Die Bereiche

Jede Test-Datei gehört zu genau einem Bereich. Die Bereiche folgen den Zeilen in `docs/app-stand.md`:

- Tests, Regeln und Doku
- Sprache, Wissen und Neuigkeiten
- Assistent und KI
- Erinnerungen und Push
- Mein Tag
- Heute
- Wi gaht's und Fragen
- Packen
- Kleider
- Gipfelbuch und Rückblick
- Unterwegs und Karte
- Touren
- Auswerten und Analyse
- Training, Woche und Challenge
- Velos und Pflege
- Material
- Wetter
- Rennen
- Suche und Finden
- Ich, Daten und Sicherung
- Verbindungen
- Kurse und Bezahlen
- Notizen, Dokumente und Eingang
- Neuland, Träume und Abenteuer
- Gruppen, Freunde und Mini-Apps
- Kochen und Alltag
- Aussehen und Bedienung
- Ganze App (Alltagswege, Gesamttest, Nacht-Rundgang, Live-Check)
- Sonstiges (noch nicht zugeordnet)

## Die zwölf Alltagswege

Entwurf vom 26.11.2026, Noah ändert die Liste. «Neu» heisst: in Schritt 2 gebaut. «Durchspiel» heisst: es gibt schon einen Weg von 22.10.2026, der zu Etage 1 gezählt wird, aber noch nicht alles von heute prüft. «Offen» heisst: noch kein Weg am Stück.

| Nr. | Weg | Test | Stand |
| --- | --- | --- | --- |
| 1 | Morgen: Heute öffnen, abhaken, zu Mein Tag, zurück | `alltagsweg-morgen.spec.js` | neu |
| 2 | Mein Tag: ansehen, Eintrag anlegen, Tag planen, zurücknehmen, anderer Tag | `alltagsweg-tag-planen.spec.js` | neu |
| 3 | Wi gaht's: Runde beantworten, gespeichert, nur einmal gefragt, Fenster im Bild | `alltagsweg-wi-gahts.spec.js` | neu |
| 4 | Tour vorbereiten und packen | `ablauf-packen.spec.js`, `flow.spec.js` | Durchspiel |
| 5 | Unterwegs und zurück: Rückblick, Gipfelbuch | `ablauf-nachdertour.spec.js`, erster Fall in `gipfelbuch.spec.js` | Durchspiel |
| 6 | Velo pflegen | Teil von `ablauf-alltag.spec.js` | Durchspiel |
| 7 | Auswerten: Heute, Woche, Verlauf (Zusammenhänge folgen) | `alltagsweg-auswerten.spec.js` | neu |
| 8 | Suchen und Finden: Stichwort auf Heute, Seite öffnen, ein unbekanntes Wort lässt einen Weg offen | `alltagsweg-suchen.spec.js` | neu |
| 9 | Meditation und Challenge: +30 Min mit Rückgängig, Meditation über die Suche, Challenge starten | `alltagsweg-challenge.spec.js` | neu |
| 10 | Wochenplan: Woche planen, Einheit abhaken | Teil von `ablauf-alltag.spec.js` (alte Fassung) | Durchspiel |
| 11 | Alles selbst ändern: in Mein Tag anlegen, ändern, löschen mit Rückgängig; bei Gelernt löschen (mit Frage) und zurücknehmen | `alltagsweg-selbst-aendern.spec.js` | neu |
| 12 | Daten sichern: Backup schreiben und zurückspielen | Szenario S6 im Gesamttest, Live-Check | Durchspiel |

Beim Bauen zeigte sich: Der erste Fall in `ablauf-alltag.spec.js` heisst «Mein Tag», prüft aber den Assistenten (`#/assistent`) und nicht die heutige Seite Mein Tag (`#/day`). Das ist ein Beispiel für «veraltet»; der Fall kommt in Schritt 6 an die Reihe, der heutige Mein Tag hat jetzt seinen Weg (Nr. 2).

## Was die Merkmale bedeuten

- **Alt:** der Dateiname stammt aus der Zeit der Bauschritte (`v0510`, `ap21`, `pf`, `sn5plus` …) oder der Kopf der Datei nennt eine Version wie «v0.49.0». Solche Dateien sagen nicht, welcher Teil der App geprüft wird; sie kommen zuerst an die Reihe (Schritt 6).
- **Feste Wartezeiten:** Aufrufe von `waitForTimeout`. Die Regel lautet: auf den Zustand warten, nie auf Zeit. Die Zahl soll nur sinken (Schritt 4).
- **Liest Quelltext:** ein Unit-Test, der den Quelltext der App als Text liest und mit Mustern darin sucht. Bricht bei einer Umbenennung, auch wenn die App heil ist. Gute Wächter (App-Stand, Gruppen, Regeln-Doku) bleiben; die übrigen werden durch Verhaltens-Tests ersetzt, wo das geht.

## Die Hürden (Schritt 4)

Sie treffen nur Neues. Der Altbestand steht in `tests/huerden-basis.json` und wird in Schritt 6 Bereich für Bereich abgebaut; nichts Altes wird dafür angefasst.

- **Keine neuen festen Wartezeiten.** Eine Datei darf nicht mehr `waitForTimeout`-Aufrufe haben als in der Basis, eine neue Datei keinen. Die Zahl darf nur sinken. Wer rot wird, wartet auf den Zustand (`expect.poll`, `toBeVisible`, `waitForFunction`), nie auf Zeit.
- **Bereich im Kopf.** Eine neue Test-Datei nennt in den ersten zwölf Zeilen `// Bereich: <Name>`, ein Name aus der Liste unten (oder «Ganze App»). Die Zeile gilt vor Dateiname und Adresse, auch für die Landkarte. Alte Dateien bekommen sie mit Schritt 6, wenn ihr Bereich zusammengeführt wird; steht sie schon da, muss der Name stimmen.
- **Welche Tests nennen diese Seite?** `node scripts/test-seite.mjs trips` (oder `"#/bikes?tab=care"`) listet jede Datei, die `#/trips` nennt, mit Etage, Bereich und Zahl der Treffer, auch aus anderen Bereichen. `--alle` zählt jede Seite. Vor einem PR, der eine Seite ändert, laufen diese Tests lokal (CLAUDE.md, «Tests»). Die Wächter (`guard`, `heimat`, `functions` …) holen ihre Adressen aus der App und stehen nicht in der Liste; sie laufen bei jedem PR.
- **Prüfen und Basis.** `node scripts/test-huerden.mjs` prüft und nennt jeden Verstoss; derselbe Test läuft in jedem PR als `tests/test-huerden.test.js`. Sinkt eine Zahl, schreibt `node scripts/test-huerden.mjs --schreiben` die Basis neu, damit sie nicht wieder steigt.

## Der Plan (Noah «1-8» 26.11.2026)

Jeder Schritt ist ein eigener PR. Bis Schritt 6 wird nichts Altes entfernt. **Regel 6 bleibt:** Kein Test wird gelockert oder übersprungen; ein alter Test geht erst, wenn ein neuer dieselbe Aussage mindestens so scharf prüft und Noah für den Bereich Ja gesagt hat.

| Nr. | Schritt | Stand |
| --- | --- | --- |
| 1 | Test-Landkarte (diese Seite und das Skript) | erledigt, PR 1800 |
| 2 | Alltagswege: zuerst Heute, Mein Tag, Wi gaht's, Packen, Gipfelbuch, dann die übrigen sieben; nur neue Tests | Wege 1 bis 3, 7 bis 9 und 11 neu, 4 bis 6, 10 und 12 als Durchspiel gezählt (alle zwölf stehen, der Teil «umbenennen» bei Weg 11 kommt mit Schritt 6) |
| 3 | Eine Adressliste aus der App für alle Wächter; Fenster-Test mit vier Uhrzeiten in den Nachtlauf | erledigt: die Adressliste (PR 1843, `adressen()` in `wege-lib.js`) und der Fenster-Test mit vier Uhrzeiten und vier Grössen (PR 1805, `tests/e2e/gesamttest/fenster-zeit.spec.js`) laufen jede Nacht |
| 4 | Hürden: keine neuen festen Wartezeiten, Bereich im Kopf jeder Datei, Skript «welche Tests nennen diese Seite» | erledigt, PR 1881 (Hürden `tests/test-huerden.test.js`, Basis `tests/huerden-basis.json`) |
| 5 | PR-Auswahl: gemeinsame Teile (Seitenleiste, Fenster-System, Kopf) lösen Wächter und abhängige Bereichstests aus | erledigt, PR 1803 (`SHARED_PARTS` in `scripts/ci-scope.mjs`); die sieben `alltagsweg-*`-Tests laufen als Teil von `CORE_SPECS` in jedem PR mit App-Code |
| 6 | Bereich für Bereich zusammenführen, mit Tabelle «alt → neu»; Noah gibt jeden Bereich mit Knopf frei | läuft: «Material» (PR 1925) und die kleinen Bereiche «Mein Tag», «Auswerten und Analyse», «Wi gaht's und Fragen», «Kleider», «Heute», «Touren» und «Training, Woche und Challenge» sind erledigt (Tabellen unten), die übrigen Bereiche folgen |
| 7 | Der Design-Blick von impeccable täglich als nächtlicher Bericht im Repo (kein Rot) | erledigt, PR 1807 (`impeccable-nacht.yml`, läuft jede Nacht); dazu seit 01.01.2027 der automatische Detektor von Impeccable als Block «Design-Detektor» im selben Bericht (`tests/e2e/impeccable/detektor.spec.js`, `docs/decisions/impeccable-detektor.md`) |
| 8 | Die Test-Regeln in `docs/regeln.md` (Block 7) mit Datum und Quelle eintragen | erledigt: Regel «Tests nach dem Alltag» in Block 7 |
| 9 | Nach dem Aktualisieren eines grünen PR nur die berührten Handy-Tests laufen lassen (Noah 05.12.2026 17:34) | `afterUpdate` und `updateDelta` in `scripts/ci-scope.mjs`; Regel in Block 7 von `docs/regeln.md` |

## Schritt 6: Tabelle «alt → neu»

Jeder Bereich bekommt hier seine Tabelle. Die Regel: nichts wird gelockert, nichts geht verloren. Zuerst bekommt eine Datei einen Namen, der sagt, was sie prüft, und `// Bereich:` im Kopf; Dateien, die mehrere Bereiche mischen, werden erst nach Noahs Ja aufgeteilt oder ersetzt.

**Material** (30.11.2026): Namen und Kopfzeilen, die Fälle sind unverändert; danach der Bereich «Material» ohne alte Dateien.

| alt | neu | was es prüft |
| --- | --- | --- |
| `tests/e2e/gear-select.spec.js` | `material-mehrere-auswaehlen.spec.js` | mehrere Teile auswählen, Kategorie ändern, aufräumen, Rückgängig |
| `tests/e2e/gear.spec.js` | `material-liste-neues-teil.spec.js` | Liste zuerst, kurzes Fenster für ein neues Teil, Kategorie wechseln |
| `tests/e2e/importgear.spec.js` | `material-import-pruefen.spec.js` | Import prüfen: Datei wählen, prüfen, übernehmen, Rückgängig |
| `tests/e2e/material0472.spec.js` | `material-ansichten.spec.js` | die Ansichten mit Zahlen, Einkauf, «Nie gebraucht», Teil-Fenster, Computer-Spalte |
| `tests/e2e/v0540.spec.js` | `material-teil-fenster.spec.js` | das Fenster eines Teils: Kopfzeile, faltbare Zeilen, leichtere Alternativen |
| `tests/e2e/head.spec.js` | `kopfleiste-hell.spec.js` (Bereich «Aussehen und Bedienung») | heller Kopf, «Neu» oben am Handy, Seitenleiste am Computer |
| `tests/material0472.test.js` | `material-ansichten.test.js` | Rechnung hinter den Ansichten |
| `tests/gearimport.test.js` | `material-import-pruefen.test.js` | Rechnung hinter dem Import |
| `tests/gearselect.test.js` | `material-mehrere-auswaehlen.test.js` | Rechnung hinter dem Mehrfach-Auswählen |
| `tests/e2e/material-design.spec.js`, `tests/shop.test.js` | gleicher Name | nur Kopfzeile ohne Versionsnummer, `// Bereich: Material` |

Noah «Aufteilen, Bilder-Dateien löschen» 30.11.2026 (Karte im Thread): die zwei Mischdateien sind auf ihre Bereiche verteilt, die zwei Dateien, die nur Bilder machten, sind weg. Alle Fälle stehen weiter, nur in der Datei ihres Bereichs; gemeinsame Teile liegen in `einzelideen-fixture.js` und `pf-laden.js`.

| alt | neu | Bereich |
| --- | --- | --- |
| `a-einzeln.spec.js`, Fall Webcams | `wetter-webcam-zweck.spec.js` | Wetter |
| `a-einzeln.spec.js`, Fall Geburtstag | `merken-geburtstag-schritte.spec.js` | Mein Tag |
| `a-einzeln.spec.js`, Fall Menschen | `alltag-menschen-einladung.spec.js` | Kochen und Alltag |
| `a-einzeln.spec.js`, Fall Kleider | `kleider-reparatur.spec.js` | Kleider |
| `a-einzeln.spec.js`, Fall Wunsch | `material-wunsch-leihen.spec.js` | Material |
| `abnahme045.spec.js`, Fall 3 | `tippflaechen-kleine-knoepfe.spec.js` | Aussehen und Bedienung |
| `abnahme045.spec.js`, Fall 4 | `velo-zeichnung-tippflaechen.spec.js` | Velos und Pflege |
| `abnahme045.spec.js`, Fall 5 | `tour-neu-fokus-name.spec.js` | Touren |
| `abnahme045.spec.js`, Fall 6 | `material-kategorie-kopf-320.spec.js` | Material |
| `abnahme045.spec.js`, Fall Import | `material-import-uebernehmen.spec.js` | Material |
| `material0472-shots.spec.js`, `v0540-shots.spec.js` | gelöscht (machten nur Bilder, prüften nichts) | – |

**Mein Tag, Auswerten und Analyse, Wi gaht's und Fragen, Kleider, Packen** (30.11.2026): nur Kopfzeilen (keine Versionsnummer mehr, `// Bereich:`), die vier Kleider-Dateien auch umbenannt; die Fälle sind unverändert. Danach haben diese Bereiche keine alte Datei mehr.

| alt | neu | Bereich |
| --- | --- | --- |
| `tests/e2e/wardrobe042.spec.js` | `kleiderschrank-zwiebel-logbuch.spec.js` | Kleider |
| `tests/e2e/wardrobe045.spec.js` | `kleiderschrank-ordnung-anziehen.spec.js` | Kleider |
| `tests/wardrobe042.test.js` | `kleiderschrank-zwiebel.test.js` | Kleider |
| `tests/wardrobe045.test.js` | `kleiderschrank-ordnung.test.js` | Kleider |
| `tests/e2e/pfeile-ziehen.spec.js`, `tests/pfeileziehen.test.js` | gleicher Name, nur Kopf | Mein Tag |
| `tests/e2e/puls.spec.js`, `tests/e2e/werte-ueberall.spec.js`, `tests/masse.test.js`, `tests/series.test.js` | gleicher Name, nur Kopf | Auswerten und Analyse |
| `tests/e2e/tages-check.spec.js`, `tests/tagescheck.test.js` | gleicher Name, nur Kopf | Wi gaht's und Fragen |
| `tests/e2e/checks.spec.js`, `tests/checks.test.js`, `tests/reasons.test.js` | gleicher Name, nur Kopf | Packen |

**Heute** (02.12.2026): Namen und Köpfe, die Fälle sind unverändert. Danach hat der Bereich «Heute» keine alte Datei mehr.

| alt | neu | Bereich |
| --- | --- | --- |
| `tests/e2e/aj1.spec.js` | `neu-werkstattbesuch-problem.spec.js` | Heute |
| `tests/e2e/home-0460.spec.js` | `heute-startseite.spec.js` | Heute |
| `tests/e2e/v038.spec.js` | `heute-menue-material-pflege.spec.js` | Heute |
| `tests/home0460.test.js` | `heute-startseite.test.js` | Heute |
| `tests/e2e/ap25.spec.js` | `vorlagen-lernen-erste-hilfe.spec.js` | Packen |
| `tests/e2e/pf.spec.js` | `pruefaelle-packliste.spec.js` | Packen |
| `heute-design`, `heute-ruhig`, `kachel-wand`, `know`, `problem` (Browser), `heute-karte`, `heuteruhig`, `tiles`, `today` (Unit) | gleicher Name, nur Kopf | Heute |
| `tests/e2e/schritte.spec.js` | gleicher Name, nur Kopf | Touren |

**Touren und Training, Woche und Challenge** (02.12.2026): Namen und Köpfe, die Fälle sind unverändert. Danach haben beide Bereiche keine alte Datei mehr.

| alt | neu | Bereich |
| --- | --- | --- |
| `tests/e2e/at1.spec.js` | `touren-fahrten-aus-strava.spec.js` | Touren |
| `tests/e2e/sn4g.spec.js` | `touren-seite-geplant-monat.spec.js` | Touren |
| `tests/trips0301.test.js` | `trips-regen-bloecke.test.js` | Touren |
| `tests/e2e/v0510.spec.js` | `training-im-flow-start.spec.js` | Training, Woche und Challenge |
| `tests/e2e/ws6-erholung.spec.js` | `training-erholung-zaehlt.spec.js` | Training, Woche und Challenge |
| `tests/e2e/etappe6-320.spec.js` | `seiten-320-passen.spec.js` | Aussehen und Bedienung |
| `tests/e2e/v0461.spec.js` | `velo-problem-diktat-suche.spec.js` | Velos und Pflege |
| übrige Dateien beider Bereiche (14 Touren, 12 Training) | gleicher Name, nur Kopf | Touren, Training, Woche und Challenge |

Entscheide dazu: `docs/decisions/tests-neu-aufsetzen.md`.
