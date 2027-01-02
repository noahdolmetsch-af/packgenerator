# Regeln-Archiv: ersetzte Fassungen

Stand vor der Aufräumrunde vom 24.11.2026 (Noah «bringe regeln … auf den neusten stand»). Nur Verlauf, keine Regel. Aktuell gilt [regeln.md](regeln.md). Ersetzt eine neue Regel eine alte, kommt die alte hierher, mit Datum.

## Ersetzt am 01.12.2026 13:41: «höchstens 6 PRs gleichzeitig in der Prüfung» (Block 4)

Noah «grenze 7» 01.12.2026 13:41 (siehe `docs/decisions/grenze-sieben.md`). Die Fassungen in `docs/regeln.md` Block 4 bis 01.12.2026 13:41, wörtlich:

~~~~markdown
- **Grenzen** (Noah «a» 24.11.2026 16:58, ersetzt «höchstens 6 offen» von 16:38; die Zahl in der Prüfung geändert von Noah 25.11.2026 01:26 «neu 5 gleichzeitig»): **höchstens 6 PRs gleichzeitig in der Prüfung auf GitHub** (5 seit 25.11.2026 01:26, 4 seit 24.11.2026 23:18, davor 5–6), **bis 8 offen insgesamt; 6–10 Threads arbeiten gleichzeitig.** Ein neuer PR wird erst geöffnet, wenn in der Prüfung weniger als 6 sind und insgesamt weniger als 8 offen; sonst wartende PRs abbauen helfen.
- **Keine leeren Plätze** (Noah «a» 26.11.2026 00:24, auf «wie kann das in zukunft nicht mehr passieren» nach leeren Prüfplätzen trotz wartender Pakete): Damit ein Platz nicht leer bleibt, obwohl Pakete warten, gilt dreierlei. (1) **Der Bündler zählt nach jedem Merge die freien Plätze** (weniger als 6 in der Prüfung) und **schreibt selbst den nächsten wartenden Thread an**; er wartet nicht, bis sich der Thread meldet. (2) Es gibt eine **Warteliste**, die der Bündler führt: Ein Thread, dessen Paket **fertig und von Noah freigegeben** ist, setzt sich mit einer Nachricht «fertig, freigegeben: Thema, PR-Nummer» an den Bündler darauf. Der Bündler füllt Plätze in der Reihenfolge der Wichtigkeit (unten). (3) **Der Koordinator prüft bei jedem Zwischenstand**, ob Plätze frei sind und Pakete warten, und sagt es dem Bündler und Noah.
- **Freie Plätze sofort füllen, doppelt gesichert** (Noah «1a 2a» 30.11.2026 16:37, auf die Fragen «1. Wer prüft die freien Plätze? a) beide … 2. Zusätzliche Sicherung: a) eine automatische Kontrolle alle 30 Minuten tagsüber»; Anlass: freigegebene Pakete warteten, obwohl Plätze frei waren): Solange **weniger als 6 PRs in der Prüfung** sind, wartet **kein freigegebenes Paket**. (1) **Der Bündler füllt nach jedem eigenen Merge sofort nach.** (2) **Der Koordinator prüft bei jedem Merge und bei jedem Zwischenstand zusätzlich**, ob Plätze frei sind und fertige Pakete warten, und **stupst den Bündler sofort an.** (3) **Eine automatische Kontrolle läuft tagsüber alle 30 Minuten** (07–22 Uhr Zürich) und füllt freie Plätze mit dem nächsten freigegebenen Paket; sie kostet nichts, verfällt nach 30 Tagen und wird dann erneuert. Das ergänzt «Keine leeren Plätze» (26.11.2026) und «Freie Plätze sofort füllen» (25.11.2026); es ersetzt nichts.
- **Notbremse** (Noah «a» 25.11.2026 20:09, mit der Erlaubnis für 6): Ist **main an einem Tag zweimal rot**, gelten für den **Rest dieses Tages wieder höchstens 5 PRs** in der Prüfung; am nächsten Tag gelten wieder 6. Der Bündler zählt die roten main des Tages und sagt es Noah in einer Zeile.
~~~~

Und in `CLAUDE.md` «Limits» bis dahin: «at most **6** PRs in checking on GitHub at the same time (5 since 25.11.2026 01:26, 4 since 24.11.2026 23:18)» und «while fewer than 6 PRs are in checking».

## Aufgehoben am 30.11.2026 22:05: «Höchstens 3 neue Entwürfe pro Tag» (Block 4)

Noah 30.11.2026 22:05: «ich möchte die regel, dass nur 3 neue themen gleichzeitig, aufheben» (siehe `docs/decisions/keine-grenze-neue-entwuerfe.md`). Die Grenze von Noah 29.11.2026 17:16 und 17:17 galt bis dahin. Der Punkt in `docs/regeln.md` Block 4 bis 30.11.2026 22:05, wörtlich (die Teile ausser der Grenze gelten weiter):

~~~~markdown
- **Neue Themen: höchstens 3 Entwürfe pro Tag, 1 PR pro fertigem Thema** … **Höchstens 3 neue Entwürfe pro Tag.** Ein neues Thema wird **zuerst nur lokal gebaut**; …
~~~~

## Ersetzt am 24.11.2026 17:19: «bei Grün ohne Freigabe online» (Block 5)

Noah 24.11.2026 17:19: «ich möchte für jeden PR vor merge bilder sehen … diese gebe ich frei. das geht an den bündler, und wenn platz ist, geht es online.» Das ersetzt den Normalfall «bei Grün geht alles ohne Freigabe online» für PRs mit sichtbarer Änderung. Die Entscheid-Datei `docs/decisions/alles-freigegeben.md` (23.11.2026) bleibt als Verlauf. Block 5 in der Fassung von 16:58, wörtlich:

~~~~markdown
## Block 5 · Freigabe und Merge

(Noah 23.11.2026 00:03 und 06:00 «alles frei, freie Hand», `docs/decisions/alles-freigegeben.md`; Noah «1-5a» 24.11.2026 16:50; Bilder Noah 24.11.2026 16:53 und 16:54 «1a».)
- **Normalfall: bei grüner Prüfung geht alles ohne Freigabe online.** Kein «ok NNN» pro PR. Dependabot- und Wächter-Reparaturen genauso. Nie auto-mergen bei roter Prüfung.
- **Ausnahme: Noahs Daten könnten verloren gehen** (Löschen, Backup, Sync, Datenbank, `api/`). Dann fragt der Thread **zuerst Noah** und merged erst nach seiner Antwort. Vorher: Test mit der Kopie eines Backups und ein frisches Backup von Noah bereit
  (der Thread bittet ihn darum, wenn sein letztes älter als ein Tag ist; es liegt in `/mnt/project-files/private/`, nie im Repo).
- **«zurück»** von Noah nimmt einen PR sofort zurück (Revert).
- **Bilder zu jedem PR** (Noah 24.11.2026 16:53: «ich möchte ab sofort immer für jeden PR bilder sehen»): Jeder PR mit sichtbarer Änderung zeigt Noah Bilder **schon beim Öffnen**, in der Meldung an ihn, nicht erst bei «Online» (Handy 390 und Computer 1440, deutsch, erfundene Daten, wo sinnvoll vorher und nachher). Ein PR ohne sichtbare Änderung (Test, Doku, CI) braucht kein Bild, nur einen Satz «Nichts Sichtbares geändert, nur …» (Noah «1a» 24.11.2026 16:54). Wie die Bilder aussehen: Block 6.
- **Jeder PR sagt, was er tut:** «Was fällt weg oder rutscht tiefer» (sonst «nichts»), «Was ist neu», Screenshots, 2–4 Prüfschritte, kleine Entscheide unter «Selbst entschieden». Ein Verlust, den Noah nicht freigegeben hat, braucht seine Antwort vor dem Merge. Dateiliste und Fertig-Regel: `CLAUDE.md`.
- Merge-Prüfung (Basis `main`, konfliktfrei, linearer Zweig): `CLAUDE.md`.
~~~~

## Eingeschränkt am 29.11.2026 17:17: Bündel-Regel gilt nicht mehr für neue Themen (Block 4)

Noah 29.11.2026 17:16 und 17:17 «a» (siehe `docs/decisions/neue-themen-ein-pr.md`). Für neue Themen gilt jetzt «höchstens 3 Entwürfe pro Tag, 1 PR pro fertigem Thema». Die Fassungen bis 29.11.2026 17:17 in `docs/regeln.md` Block 4, wörtlich:

~~~~markdown
- **Ein PR pro Seite, kleine Pakete desselben Threads dürfen zusammen** (Noah «a» 27.11.2026 17:38, auf «Kleine Pakete desselben Threads: a) dürfen zusammen in einen PR, zum Beispiel die 3 Lichter-Teile · b) bleiben einzeln»): Kleine Änderungen derselben Seite und kleine, freigegebene Pakete desselben Threads (zum Beispiel die drei Lichter-Teile) dürfen in **einen PR**. Einzeln bleiben Datenänderungen (Dexie, Backup, Sync, `api/`) und Test-Fixes.
~~~~

Und der Satz in «Freie Plätze sofort füllen», wörtlich: «Bereiche mit mehreren Teilen (zum Beispiel Mein Tag) bringen **jeden grösseren Teil als eigenen PR** mit eigenen Bildern und eigener Karte; **kleine Teile desselben Threads dürfen nach der Bündel-Regel oben zusammen in einen PR.**»

## Ersetzt am 27.11.2026 17:38: «Ein PR pro Seite, kleine Änderungen derselben Seite gebündelt» (Block 4)

Noah «a» 27.11.2026 17:38 (auf «Kleine Pakete desselben Threads: a) dürfen zusammen in einen PR · b) bleiben einzeln»). Das erweitert die Fassung in `docs/regeln.md` Block 4 bis 27.11.2026 17:38, wörtlich:

~~~~markdown
- **Ein PR pro Seite**, kleine Änderungen derselben Seite gebündelt. Einzeln bleiben Datenänderungen (Dexie, Backup, Sync, `api/`) und Test-Fixes.
~~~~

Und der Satz am Ende von «Freie Plätze sofort füllen» (Noah «a» 25.11.2026 20:08), wörtlich: «Bereiche mit mehreren Teilen (zum Beispiel Mein Tag) bringen **jeden Teil als eigenen PR** mit eigenen Bildern und eigener Karte.»

## Ersetzt am 25.11.2026 20:09: «höchstens 5 PRs gleichzeitig in der Prüfung» (Block 4)

Noah «neu 5 gleichzeitig» 25.11.2026 01:26 (Fassung in `docs/regeln.md` Block 4 bis 25.11.2026 20:09), wörtlich: «**höchstens 5 PRs gleichzeitig in der Prüfung auf GitHub** (4 seit 24.11.2026 23:18, davor 5–6), **bis 8 offen insgesamt; 6–10 Threads arbeiten gleichzeitig.** Ein neuer PR wird erst geöffnet, wenn in der Prüfung weniger als 5 sind und insgesamt weniger als 8 offen; sonst wartende PRs abbauen helfen.» Ersetzt durch Noah «a» 25.11.2026 20:09 (Frage «6 statt 5 gleichzeitig: a) ja, mit Notbremse, b) bei 5 bleiben»): höchstens 6, mit Notbremse (zweimal main rot an einem Tag: für den Rest des Tages wieder 5).

## Ersetzt am 25.11.2026 20:08: «Der Bündler vergibt Plätze in dieser Reihenfolge» (Block 4)

Satz aus der Reihenfolge der Wichtigkeit (Noah 24.11.2026 23:18), wörtlich: «Der Bündler vergibt Plätze in dieser Reihenfolge; Reparaturen von rotem main gehen immer vor.» Geändert durch Noah «a» 25.11.2026 20:08 («Freie Plätze: a) sofort mit dem nächsten fertigen Paket füllen, Mein Tag bleibt beim Mergen vorn»): Freie Prüfplätze werden sofort gefüllt, die Reihenfolge der Wichtigkeit gilt beim Mergen; Reparaturen von rotem main gehen weiter immer vor.

## Ersetzt am 25.11.2026 08:48: Reihenfolge der Wichtigkeit ohne «täglich Spürbares zuerst» (Block 4)

Noah 24.11.2026 23:18 (Fassung in `docs/regeln.md` Block 4 bis 25.11.2026), wörtlich: «**Reihenfolge der Wichtigkeit** (Noah 24.11.2026 23:18): Wenn mehrere Pakete auf einen Platz warten oder etwas als Nächstes gebaut wird, kommt zuerst **1. Auswerten, 2. App schöner, 3. Suche, 4. Rennen, 5. Versteckte Inhalte, 6. weitere Bereiche, 7. alle anderen**. Der Bündler vergibt Plätze in dieser Reihenfolge; Reparaturen von rotem main gehen immer vor.» Ergänzt durch Noah «Aa Ba» 25.11.2026 08:48 (Antwort «B a»): zuerst das täglich Spürbare (schnellere App, Mein Tag, Abend-Fenster), dann die Liste; Reparaturen von rotem main und Wackel-Fixes gehen ganz vor.

## Ersetzt am 25.11.2026 01:03: «bei geänderter Technik laufen weiter alle Zeilen» («Ausprobieren» im PR, Block 7)

Noah «1a» 03.11.2026 (`docs/releases/ausprobieren-nur-neue-zeilen.md`, wörtlich): «Der Handy-Test «Ausprobieren» (jede Zeile unter Ich › Was ist neu führt an den richtigen Ort) tippt in einem PR nur noch die Zeilen der eigenen News-Datei. … Die Nacht-Prüfung tippt weiter alle Zeilen. … Ändert ein PR die Update-Liste, die Ziel-Tabelle, `src/lib/know/`, die Seite «Was ist neu» oder die Test-Helfer, laufen weiter alle Zeilen.» Ersetzt für den letzten Satz durch Noah «a» auf der Karte vom 25.11.2026 01:03 (Option «Neueste 200, Rest nachts»): Bei geänderter Technik tippt der PR nur die neuesten 200 Zeilen plus die eigenen; alle übrigen prüft der Nachtlauf. Grund: solche PRs tippten rund 1400 Zeilen, alle 85 Teile lagen in Teil 1 und liefen ins Zeitlimit (PR 1640, dreimal).

## Ersetzt am 25.11.2026 01:26: «höchstens 4 PRs gleichzeitig in der Prüfung» (Block 4)

Noah 24.11.2026 23:18 (Fassung in `docs/regeln.md` Block 4 bis 25.11.2026): «**höchstens 4 PRs gleichzeitig in der Prüfung auf GitHub** (vorher 5–6; Noah: «ich möchte weniger rote tests haben»), **bis 8 offen insgesamt; 6–10 Threads arbeiten gleichzeitig.** Die 4 gelten, sobald main wieder grün ist. Ein neuer PR wird erst geöffnet, wenn in der Prüfung weniger als 4 sind und insgesamt weniger als 8 offen; sonst wartende PRs abbauen helfen.» Ersetzt durch Noah 25.11.2026 01:26 («neu 5 gleichzeitig»): höchstens 5 PRs gleichzeitig in der Prüfung; 8 offen und 6–10 Threads bleiben.

## Ersetzt am 24.11.2026 23:18: «höchstens 5–6 PRs gleichzeitig in der Prüfung» (Block 4)

Noah «a» 24.11.2026 16:58: «höchstens 5–6 PRs gleichzeitig in der Prüfung auf GitHub, bis 8 offen insgesamt; 6–10 Threads arbeiten gleichzeitig. Ein neuer PR wird erst geöffnet, wenn in der Prüfung weniger als 5–6 sind und insgesamt weniger als 8 offen.» Ersetzt für die Zahl in der Prüfung durch Noah 24.11.2026 23:18 («wenn main wieder grün ist, bitte nur 4 tests gleichzeitig laufen lassen ab sofort. ich möchte weniger rote tests haben»): höchstens 4 PRs gleichzeitig in der Prüfung; 8 offen und 6–10 Threads bleiben.

## Ersetzt am 24.11.2026 22:19: Wackel-Regel «2× zufällig» (Block 4)

Block 4 vom 17:19: «**Ein Test, der 2× zufällig fällt,** kommt auf die Liste und wird noch am selben Tag stabil gemacht (Wackel-Thread).» Ersetzt durch Noah «a-c alle» 24.11.2026 22:19 (Vorschlag b): schon ein einmal zufällig roter Test kommt auf die Liste und wird noch am selben Tag stabil gemacht, bevor neue PRs dazukommen.

## Ersetzt am 24.11.2026 18:07: «Entwurf vor dem Bauen» als Bild für Noah (Block 5)

Block 5 vom 17:19 sagte: «Entweder **vor dem Bauen** als Entwurf oder **nach dem Bauen** vom fertigen PR, **wenn möglich mit Noahs aktuellen Daten** …». Ersetzt durch Noah 24.11.2026 18:07 und 18:08 («bilder immer im app design … das gilt immer überall»): Bilder nur aus der echten, gebauten App, ein Bildschirm pro Bild, daneben das Bild der heutigen Online-Version, Prüfung mit impeccable vor dem Senden.

## Ersetzt am 24.11.2026 16:58: PR-Grenze «höchstens 6 offen, Ziel 5»

- Noah 24.11.2026 16:38 «lass uns die grenze auf 5-6 herunter tun. 6-9 ist mir zu vieles gleichzeitig»: «Höchstens 6 PRs offen, Ziel 5. Neues erst bauen, wenn höchstens 5 offen sind.» (Regeln R11.1, R12, R13, Block 4 der ersten Fassung der neun Blöcke.)
- Ersetzt durch Noah «a» 24.11.2026 16:58: höchstens 5–6 PRs gleichzeitig in der Prüfung auf GitHub, bis 8 offen insgesamt; 6–10 Threads gleichzeitig.

## Ersetzt am 24.11.2026 16:38: PR-Grenze «höchstens 8 offen»

- Stau-Regel 1 (Noah 24.11.2026 07:29, «1 2 3 4 5»): «Neues erst bauen, wenn höchstens 8 PRs offen sind; sonst wartende PRs abbauen helfen.»
- R12 (Noah 24.11.2026 01:17 «nur 5–6 aktive PRs», verbunden mit der 8er-Grenze durch Noah «1a» 24.11.2026 10:27): «Höchstens 8 offen, davon 5–6 gleichzeitig in der Prüfung. Der Rest wartet lokal gebaut.»
- Ersetzt durch Noah 24.11.2026 16:38: höchstens 6 offen, Ziel 5.

## Ersetzt am 24.11.2026 16:50: die 33 Regeln R1–R33 (Noah «1-5a», Zusammenfassung auf 9 Blöcke)

Wörtliche Kopie von `docs/regeln.md` unmittelbar vor der Zusammenfassung (R1–R33 mit den Abschnitten 1–9). Entscheide von Noah dazu («1-5a», 24.11.2026 16:50): (1) 9 Blöcke statt 33 Regeln; (2) Technisches nach `CLAUDE.md`; (3) Normalfall ohne Freigabe, aber wenn Noahs Daten verloren gehen könnten (Löschen, Backup, Sync) zuerst Noah fragen; (4) melden nur bei Ergebnis, Blocker oder Frage, plus die zwei festen Rundgänge 08:00 und 20:00; (5) der Plan nach dem Baustopp (R29 «Pläne führt der Bündler zuletzt nach») kommt ins Archiv. Die Datei `docs/plan-nach-baustopp.md` bleibt als Verlauf bestehen.

~~~~markdown
# Regeln: so arbeiten wir

Das ist die **eine Quelle für die Arbeitsweise** (wer macht was, wann, in welcher Reihenfolge, wann geht etwas online).
Jede Regel nennt ihr Datum und ihre Quelle. Es steht keine Versionsnummer und keine «Stand:»-Zeile hier (Regel «Versionsnummer beim Merge» in `CLAUDE.md`).

**Rangfolge:** Noahs neuste Nachricht im Thread > diese Datei > `CLAUDE.md` (Regeln im Code: Datenschutz, PR-Dateien, Tests) > alles andere.
Ältere Regeln und überholte Fassungen stehen nur noch in [regeln-archiv.md](regeln-archiv.md), nie mehr als Regel.

**Wer sie pflegt:** Eine neue Regel von Noah kommt in dieselbe Stunde hierher (Koordinator, oder der Thread, der sie hört, per Doku-PR).
Der Abend-Rundgang (20:00) prüft, ob Projekt-Anweisung, Gedächtnis und diese Datei übereinstimmen (siehe Abschnitt 9).

---

## 1. Ziel und Massstab

**R1 · Eine App, die mich im Alltag unterstützt.** Jede Änderung dient den zwei Zielen aus R2 und dem Leitfaden `docs/leitfaden.md`
(Noah, 23.11.2026; Noah «1-5a» 24.11.2026 16:45: nur noch diese beiden als Massstab, die «sechs Ziele» aus `docs/vorhaben.md` nicht mehr; der Leitfaden bleibt ganz).
Passt etwas nirgends, fragt der Thread Noah. Der Kurs-Check kommt einmal pro Woche im Sonntags-Brief.

**R2 · Zwei Ziele darüber: Klarheit und Auffindbarkeit** (Noah, 23.11.2026 18:09 UTC). Man sieht sofort, wo man ist und was man hier tun kann
(eine Hauptsache pro Bildschirm, sinnvolle Absprünge, nie stecken bleiben). Wichtiges liegt oben und ist mit wenigen Tipps erreichbar,
oft Gebrauchtes (Abhaken) liegt vorne, die Suche findet Verstecktes. Jeder PR wird an beiden gemessen.

**R3 · So fühlt sich die App für Nutzer an** (Nutzerkriterien, gelten für jede Seite):
- Inhalt zuerst: Hilfe steht nie vor dem Inhalt, nur als geschlossene Zeile und am Seitenende (Noah 21.11.2026 «5a»).
- Alles ist ein Vorschlag: nie Pflicht, immer änderbar und abwählbar.
- Alles selbst änderbar: hinzufügen, umbenennen, löschen, immer mit Rückgängig; Sortieren mit Pfeilen und Ziehen. Löschen (Noah «4a» 23.11.2026, Regel seit 24.11.2026, `docs/decisions/loeschen-rueckgaengig.md`): was man schnell wieder anlegt (Idee, Lebensphase, Gewicht, Listenplatz, Foto) geht sofort weg und bietet 8 Sekunden Rückgängig; Dinge mit Verlauf (Frage mit Antworten, Gruppe mit Inhalt, Velo, Tour) fragen zuerst. Im Zweifel fragen.
- Nichts fällt ersatzlos weg; alte Daten und alte Adressen bleiben sichtbar bzw. gültig.
- Keine Längen-Vorgaben für Seiten; Heute wird wie jede andere Seite behandelt (Noah 26.10.2026).
- Erklärtexte überall dort, wo man sich verlieren könnte; Deutsch einfach, ein Wort pro Sache (`docs/namen.md`).

## 2. Zusammenarbeit mit Noah

**R4 · Sprache.** Antworten an Noah: einfaches Deutsch, Länge und Tiefe nach R32. Noah ist kein Entwickler; GitHub-Schritte Klick für Klick.
Pro Nachricht höchstens 3–4 PR-Nummern (Noah, 23.11.2026).

**R5 · Ruhig** (Noah 26.10.2026). Melden nur mit Ergebnis, Blocker oder Frage. Keine Status-Posts zu festen Zeiten ausser den zwei Rundgängen (R30).
Fragt Noah, was offen ist: höchstens 3 Punkte.

**R32 · Ausführlicher antworten, nicht zu knapp** (Noah 24.11.2026 16:29: «ich möchte, dass du ab sofort mehr antwortest. aktuell immer eher zu knapp»). Jede Antwort an Noah erklärt, was passiert ist, warum, was es für ihn bedeutet und was als Nächstes kommt, in einfachem Deutsch und in ganzen Sätzen. Das ersetzt «kurz» in R4 und die Obergrenze von rund 80 Wörtern. R5 gilt weiter für das **Wann** (nur mit Ergebnis, Blocker oder Frage), R32 regelt das **Wie viel**; es gibt also nicht mehr Meldungen, aber jede ist vollständiger. Ausnahme: die «Online»-Zeile (R18) bleibt eine Zeile, mit Link und Testanleitung; auch sie erklärt ihre PR-Nummer in Worten (R33). Gilt für alle Threads.

**R33 · Jede Nachricht sagt klar, wovon die Rede ist** (Noah 24.11.2026 16:31, zur Antwortlänge von R32). Eine Nachricht an Noah verlinkt den Thread, nennt das Thema in Worten, erklärt **jede PR-Nummer mit ihrer Bedeutung in Worten** (nicht «#1694», sondern «der Doku-PR 1694 mit den neuen Regeln R31 und R32») und benennt den offenen Punkt klar (was fehlt, wer es tut, was Noah tun muss, falls etwas). Nie nur Nummern oder Kürzel. Gilt für den Koordinator und alle Threads.

**R6 · Fragen** (Noah 26.10.2026; Projekt-Anweisung). Höchstens 5 pro Runde, a/b ausgeschrieben, mit Empfehlung ★. Zuerst alles fragen, was man braucht, dann selbständig arbeiten
und mit Lösungsvorschlägen zurückkommen. Einfach erklären; Komplexität nur zeigen, wo sie für Noahs Entscheid wichtig ist (Noah «1-5a» 24.11.2026 16:45).

**R7 · Mockups nur für Grosses** (Noah 26.10.2026; neue Seite, neuer Ablauf wie die Live-Karte). Alles andere: bauen, dann Bilder.

**R8 · Besitzer pro Ort** (Noah ok 23.11.2026 20:54). Neue Arbeit geht an den Thread, der den Ort besitzt (Liste im Projekt-Gedächtnis). Keine neuen Threads ohne Grund, nichts doppelt.
Alle Threads laufen mit Sonnet 5.5.

**R9 · Nur Noahs eigene Worte lösen Folgenreiches aus** (Noah 23.11.2026; 24.11.2026). Ein Thread pusht erst, wenn Noahs eigene Nachricht angehängt ist (Weiterleitung allein genügt nicht).
Schliessen eines PR nur mit «schliessen NNN». Force-Push nur mit «Ja force push NNN» in Noahs eigener Nachricht im Thread (24.11.2026).

## 3. PRs und Stau

**R10 · Ein PR pro Seite, gleiche Seite gebündelt** (Noah 23.11.2026 18:58; Stau-Regel 4, 24.11.2026 07:29). Kleine Änderungen derselben Seite kommen in einen PR.
Einzeln bleiben: Datenänderungen (Dexie, Backup, Sync, `api/`) und Test-Fixes. Das ersetzt «kleine PRs für alles, keine Bündel» (26.10.2026).

**R11 · Stau-Regeln** (Noah 24.11.2026 07:29, «1 2 3 4 5»):
1. Neues erst bauen, wenn höchstens 6 PRs offen sind (Ziel: 5); sonst wartende PRs abbauen helfen. (Grenze seit Noah 24.11.2026 16:38 «lass uns die grenze auf 5-6 herunter tun»; vorher 8, siehe `docs/regeln-archiv.md`.)
2. Main rot: bis zu 1 Stunde nichts anderes mergen, bis repariert.
3. Ein Test, der 2× zufällig fällt, kommt auf die Liste und wird noch am selben Tag stabil gemacht (Wackel-Thread).
4. Kleine Änderungen derselben Seite in einen PR bündeln (R10).
5. CI von 25–70 Minuten auf etwa 15 Minuten: nur Tests der geänderten Seite (Thread «Tests schneller machen», R24).

**R12 · Höchstens 6 PRs offen, Ziel 5** (Noah 24.11.2026 16:38: «lass uns die grenze auf 5-6 herunter tun. 6-9 ist mir zu vieles gleichzeitig»). Das ersetzt «höchstens 8 offen, davon 5–6 gleichzeitig in der Prüfung» vom 24.11.2026 10:27. Mehr als 6 offene PRs gibt es nicht; was darüber hinaus fertig wird, wartet lokal gebaut (R13).

**R13 · Wellen (impeccable-Prüfung, Noah 24.11.2026 07:37 «1-5a» und «ja» ~08:40).** Pakete einer Welle werden **lokal gebaut und getestet, ohne PR und ohne Push**,
bis der Bündler «Platz» meldet (≤ 6 offen, R12). Welle 3 wartet, bis Welle 1 und 2 gemergt sind.

**R14 · Warten heisst vorbauen** (Noah 27.10.2026): Wartet ein PR auf CI, geht der Thread am nächsten geplanten Schritt weiter, lokal vorbereitet; gepusht wird nur nach R9–R13.

**R15 · Vor jedem Merge** (Noah 22.11.2026 und 03.11.2026, Lessons) prüfen: `base.ref` ist `main`; der PR ist konfliktfrei (sonst startet GitHub keine CI); der Zweig ist linear
(Rebase statt `git merge main`, ausser GitHub zeigt einen echten Konflikt). Ein Bündler («Mein Überblick») führt die Reihenfolge.

## 4. Freigabe, Merge, «Online»

**R16 · Alles geht bei Grün ohne Freigabe online** (Noah 23.11.2026 00:03 «ich gebe jetzt ausdrücklich alles frei», bekräftigt 06:00 «freie Hand»).
Kein «ok NNN» pro PR mehr, auch nicht für Daten, Backup, Sync, `api/`. Das ersetzt die Einzelfreigaben der Regeln vom 26.10.2026, 21.11.2026 und 22.11.2026.
Dependabot- und Wächter-Reparaturen gehen genauso. Details: `docs/decisions/alles-freigegeben.md`.

**R17 · Was bleibt, auch bei «alles frei»** (Noah 23.11.2026):
- Backup ist Pflicht vor jeder Änderung an Daten, Backup, Sync oder `api/`: Test mit der Kopie eines Backups, frisches Backup von Noah bereit
  (der Thread bittet ihn darum, wenn sein letztes älter als ein Tag ist; aktuelles Backup liegt in `/mnt/project-files/`, nie im Repo). Volle Prüfung für diese PRs.
- «zurück» nimmt einen PR sofort zurück (Revert).
- «Online» erst nach grünem Deploy (GitHub Pages; bei `api/` auch Vercel «packgen» READY und neu deployen).
- Nie auto-mergen bei roter Prüfung. Ein rotes Vercel-Tageslimit hält nicht auf.

**R18 · Nach dem Merge: Live-Test im Browser, dann «Online»** (Noah 23.11.2026 13:17). Auf `…/packgenerator/?fresh=1`, Handy 390 und Computer 1440, Prüfschritte durchgehen,
Version prüfen, Konsole lesen. Bei Fehler zuerst beheben. Die «Online»-Meldung ist eine Zeile mit Thread-Link und Testanleitung.

**R19 · Bilder zu jedem Online-PR** (Noah 23.11.2026 20:46 und 24.11.2026 01:24 und 02:24):
- Handy 390 und Computer 1440, **App und Browser auf Deutsch** (Playwright `locale: 'de-CH'`, `localStorage lang=de` vor dem ersten `goto`).
- Die Bilder **zeigen die Änderung selbst**, nötigenfalls mit erfundenen Beispieldaten. Eine leere App zählt nicht; man sagt dazu, dass die Live-Seite leer ist.
- Ablage `/mnt/project-files/online-bilder/<PR>/` bzw. `…/bilder/<name>/`; der Koordinator hängt sie an. Auch rückwirkend.

**R20 · PR-Inhalt** (Noah 14.10.2026 «3a», 26.10.2026 «4a»): «Was fällt weg oder rutscht tiefer» und «Was ist neu», Screenshots, 2–4 Prüfschritte, kleine Entscheide unter «Selbst entschieden». Ein PR ohne sichtbare Änderung (CI, Tests) sagt das. Ein Verlust, den Noah nicht freigegeben hat, braucht seine Antwort vor dem Merge.
Dateiliste und Fertig-Regel stehen in `CLAUDE.md` («Jeder PR»).

## 5. Tests und CI

Befehle, Specs und die Phone-Test-Mechanik (Label `ok`, `scripts/ci-map.mjs`, Playwright-Pfade) stehen in `CLAUDE.md` unter «Tests». Hier nur die Regeln.

**R21 · Lokal nur das Eigene** (Noah 11.10.2026): eigene Specs, Specs der geänderten Seiten, `guard.spec.js`. Der Gesamttest läuft auf GitHub.

**R22 · Phone-Tests starten mit dem Label `ok`** (Noah 28.10.2026, 05.11.2026). Weil alles frei ist (R16), setzt der Bündler das Label bei Grün; gemergt wird, wenn `e2e (phone)` auf dem aktuellen Kopf grün lief.

**R23 · Nie lockern** (Noah 26.10.2026). Kein Test wird übersprungen, abgeschaltet oder gelockert, um Grün zu bekommen. Ursache beheben, oder den Test anpassen, wenn sich die Oberfläche mit Absicht geändert hat.

**R24 · Volle Prüfung nur einmal pro schwerem PR, am Schluss** (Option A der CI-Messung, Noah «2a» 24.11.2026 10:27, im Bau, Thread «Tests schneller machen»; Label «voll»).
Schwer = berührt `db.js`, `package.json`, `api/`, `.github/`. Bis das live ist, gilt R17 (volle Prüfung für Daten-PRs).

**R25 · Wackel-Tests** (Noah 24.11.2026, Stau-Regel 3; Lessons aus 24 Fällen, 23.11.2026 und 24.11.2026): zuerst Reihenfolge (`--workers=1`); Test nahe der 90-s-Grenze wird geteilt, nie die Frist erhöht;
mehrere rote Tests gleicher Breite = gemeinsame Ursache; PR-Zweige bleiben linear. Die Liste der bekannten Wackler und die Bau-Lessons stehen in der Gedächtnisdatei `build-regeln-flakes-lessons`.

**R31 · Wer eine Seite umbaut, sucht vor dem PR alle Tests, die diese Seite antippen, auch die anderer Bereiche, und lässt sie lokal laufen** (Noah «a» 24.11.2026 15:18). Grund: 1655 (Plus-Menü) und 1681 («Ich») machten main rot, weil fremde Tests den alten Stand erwarteten. Suche z. B. mit `grep` nach Adresse, Überschrift und Beschriftung der Seite in `tests/` (Vitest und e2e). Die gefundenen Tests laufen lokal zusätzlich zu R21; ein Test, der den alten Stand erwartet, wird mit Absicht angepasst, nie gelockert (R23).

## 6. Daten, Privatsphäre, Kosten

**R26 · Privat** (Noah 04.10.2026 ff.; ausdrücklich ergänzt «1-5a» 24.11.2026 16:45): Das Repo ist öffentlich. Keine persönlichen Daten, keine echten Namen, keine Backups, Belege, Fotos, GPX, Excel-Listen, Schlüssel.
**Bankname, IBAN, Konten, Beträge, Fotos und ICS-Token stehen nie in Repo, Chat oder Gedächtnis.** Entwürfe mit Echtdaten (zum Beispiel Seiten oder Dokumente) werden nie öffentlich gemacht.
Privates liegt nur in `/mnt/project-files/private/`. Tests und Bilder nutzen nur erfundene Daten. Gesundheitsdaten sind reine Beobachtung.

**R27 · Gratis** (Noah 26.10.2026): null Kosten. Der KI-Schlüssel bleibt in Vercel (Noah, 23.11.2026).

## 7. Dokumentation

**R28 · Jeder PR bringt seine Doku mit:** `docs/releases/<name>.md`, `src/lib/news/<name>.js`, bei einem Entscheid `docs/decisions/<name>.md`, `docs/app-stand.md` wo sich etwas ändert.
Keine Versionsnummer in Docs (Noah 27.10.2026, «1a»). Vor jeder Abfrage liest jeder Thread `docs/app-stand.md` und das Projekt-Gedächtnis (Noah 03.11.2026).

**R29 · Pläne führt der Bündler zuletzt nach, nur wenn wenig läuft** (Noah 23.11.2026).

## 8. Rundgänge

**R30 · Zwei feste Rundgänge** des Koordinators (Noah 23.11.2026; Abend neu 20:00, Noah «ja» 24.11.2026): 08:00 und 20:00. Der Abendrundgang prüft zusätzlich Abschnitt 9. Sonst keine Status-Posts (R5).

## 9. So bleibt es aktuell

Drei Orte, je eine Aufgabe, **kein Text steht an zwei Orten**:

| Ort | Was dort steht | Wer ändert es |
|---|---|---|
| **Projekt-Anweisung** (Claude-Projekt) | Eine Seite: Ziele, Leitfaden, Nutzerkriterien, 8 wichtigste Arbeitsregeln. Verweist auf diese Datei. | Koordinator, nur nach Noahs Ja |
| **Projekt-Gedächtnis** (`MEMORY.md`) | Nur der aktuelle Stand: Besitzer pro Ort, Offenes, letzte Entscheide. Kein Verlauf, kein «Stand 23.11.». | Koordinator, sofort bei jeder Änderung |
| **Repo** (`docs/regeln.md`, `CLAUDE.md`) | Die vollständigen Arbeits- und Bau-Regeln. | Doku-PR (ein Platz beim Bündler) |

Ablauf bei einer neuen Regel von Noah: (1) Koordinator speichert sie sofort im Gedächtnis unter «Letzte Entscheide»; (2) er legt sie hier mit Datum und Quelle ab (Doku-PR, gebündelt mit anderen Regeln des Tages);
(3) betrifft sie die Ziele oder die 8 wichtigsten Regeln, schlägt er Noah die Änderung der Projekt-Anweisung vor; (4) ersetzt sie eine ältere, wandert die alte in `regeln-archiv.md`.

Der Abend-Rundgang vergleicht: Stehen alle Regeln der Projekt-Anweisung hier? Steht im Gedächtnis eine Regel, die hier fehlt? Gibt es «Stand»-Einträge, die älter als 2 Tage sind und erledigt wurden? Abweichungen meldet er Noah in einer Zeile.
Ein Test (`tests/regeln-doku.test.js`) hält die Form: jede Regel hat Datum/Quelle, `CLAUDE.md` verweist auf diese Datei, und `CLAUDE.md` enthält keinen eigenen Regelblock mehr.
~~~~

## Ersetzt am 24.11.2026 16:45 (Noah «1-5a», Bereinigung der Projekt-Anweisung)

- Satz «zuerst nur Analyse und Entwurf, Produktcode erst nach Umsetzungsauftrag» aus Thema und Anweisung: gestrichen.
- R1 «Jede Änderung dient einem der sechs Ziele in `docs/vorhaben.md` und dem Leitfaden»: jetzt nur noch Klarheit, Auffindbarkeit und Leitfaden. Gleiches in `CLAUDE.md` (Kurs-Check) und `docs/vorhaben.md` (Prüffragen).
- R6 «Bei komplexen Dingen zuerst die Komplexität zeigen»: jetzt «einfach erklären, Komplexität nur wo für Noahs Entscheid wichtig».
- R26 nannte nur «ICS-Token, Schlüssel»: jetzt ausdrücklich Bankname, IBAN, Konten, Beträge, Fotos, ICS-Token und «Entwürfe mit Echtdaten nie öffentlich».

## Alte Projekt-Anweisung: Alte Projekt-Anweisung (bis 24.11.2026)

schritt für schritt denken. bei komplexen dingen mir komplxität aufzeigen. mir sinnvolle vorschläge zur umsetzung liefern. mir rückfragen zur präzisierung stellen wenn nötig.

REGEL: Vor jeder Abfrage zuerst den Ist-Stand der App lesen (Dokument «Was die App kann», gespeichert als docs/app-stand.md im Repo und im Projektordner) sowie das Projekt-Gedächtnis. Alle Überlegungen bauen darauf auf. Keine neue Web-Analyse von Hand. Jeder PR aktualisiert das Dokument.

WICHTIGSTE ZIELE DER APP (Noah, 23.11.26) – jeder Vorschlag und jeder PR wird daran gemessen:
1. Klarheit: Man sieht sofort, wo man ist und was man hier tun kann. Pro Bildschirm gibt es eine Hauptsache. Zudem hat jede Seite sinnvolle Absprünge, der Nutzer bleibt nie irgendwo stecken.
2. Auffindbarkeit: Wichtiges liegt oben, und man erreicht es mit wenigen Tipps. Was man oft braucht, wie Abhaken, liegt vorne. Die Suche hilft dem Nutzer, versteckte Inhalte zu finden.

LEITFADEN / VISION (Noah, 23.11.26, 22:27) – alle Vorhaben werden darauf abgestimmt:
- Eine App, die mich im Alltag unterstützt.
- Aus Touren lernen und das Velo im Griff haben.
- Abenteuer, Meilensteine, neue Routenvorschläge.
- Fitness- und Gesundheitsdaten tracken und intelligente Zusammenhänge zwischen Training, Spass, Erholung und Sonstigem erkennen.
- Viele kleine Dinge, für die ich sonst eine andere App oder den Browser bräuchte: Wetter, Packlisten, To-dos, Wochenplanung, Trainingsplan, Habits und Sportaktivitäten tracken, Analysen, Helfer unterwegs beim Bikepacking-Rennen, Hilfe beim Planen von Rennen.
- Packen fokussiert auf Bikepacking: welche Items in welchen Taschen am Bike (wichtig). Inhalt pro Tasche und Gesamtinhalt, mit und ohne Taschen und Bikes. Intelligente Vorschläge berücksichtigen Wetter und Lieblingsitems. Packen ist nie mehr eine Ausrede: alles hinterlegt, gespeichert und ständig durch User-Feedback aktualisiert.
- Die Meditations-Mini-App kommt wieder stärker in den Vordergrund, zusammen mit den laufenden Challenges.
- Die App weiss aus aktuellen Daten immer, was ich viel und was wenig mache, was Herzfrequenz und Aktivzonenminuten machen, und macht daraus intelligente, sinnvolle Vorschläge (z. B. «heute erholen» oder «heute geht's bombastisch, welcher Berg ruft?»).
- Tagebuch, Kochen, Tennis, Mein Tag, Wochenplan, Analysen/Auswerten und weitere bestehende Tools werden alle weitergezogen, müssen aber gut getestet und optimiert werden.


---

## Altes CLAUDE.md: Altes CLAUDE.md (bis 24.11.2026, unverändert kopiert; die «Current rules» stehen jetzt in `docs/regeln.md`, die Code-Regeln in `CLAUDE.md`)

# Pack Generator: instructions for Claude

Personal tour-preparation PWA for Noah: plan, pack, ride, debrief, bike care. It is built with Svelte 5, Vite and Dexie (IndexedDB) and works offline. It is live on GitHub Pages; each PR also gets a Vercel preview.

Noah writes German and is not a developer. Write replies to him in short, simple German, and explain GitHub steps click by click. The app's source language is English, and the German texts go through `t()`.

**Before every request, read `docs/app-stand.md`** (Noah 03.11.2026: «jeder thread soll das und alles weitere projektrelevante immer vor jeder abfrage berücksichtigen»). It lists what the app can do, with the link of every function, the places, the data and the connections. Do not analyse again what it already says. If the code differs, the code is right and your PR corrects the file; `tests/appstand.test.js` fails on a dead link or a function that sits under no row.

## Current rules (Noah, 26.10.2026 evening, binding, above everything else)

These are the only rules. They replace every older rule here, in `docs/arbeitsweise.md`, in project memory and in older skill texts (bundles, «Noah merges himself», «no ★», Heute N2 protected, length budgets, ideas per release). The project instruction in Claude only points here; project memory keeps the current state, not rules. German summary: `docs/arbeitsweise.md`, section «Stand 26.10.2026 abends». Source: thread «Verschlanken App, Tests und Speicher», Noah 26.10.2026 20:31–20:38 UTC.

1. **Goal:** «Eine App, die mich im Alltag unterstützt.» Every change serves one of the six goals in `docs/vorhaben.md`; if not, ask Noah. **Every change also serves the Leitfaden `docs/leitfaden.md`** (Noah's current vision, 23.11.2026, «Jede Änderung dient dem Leitfaden»); it adds to the goals and replaces no rule. **Above them stand two goals for how the app feels** (Noah 23.11.2026): **Klarheit** (one sees at once where one is and what to do here; one main thing per screen; every page has useful jump-offs, nobody gets stuck) and **Auffindbarkeit** (what matters sits on top and is reached in few taps; what is used often, like Abhaken, sits up front; the search helps to find hidden content). Text in `docs/vorhaben.md`; every PR is checked against both.
2. **Small PRs for everything, no bundles** (Noah «3a, kleinere PRs ab sofort für alles, damit wir agiler sind»). One change, one PR, its own version. No bundler thread, no collecting.
3. **Screenshots + test link, then Noah approves, then Claude merges** (Noah «1b, claude merged selber, aber alles erst nachdem ich die screenshots dazu freigegeben habe»). Every PR, once CI is green, gets screenshots of what changed (phone 390 px + computer 1440 px, fictional data) and 2–4 check steps. Since 27.10.2026 (Noah «1a») Noah checks on the real page after the merge, not on a Vercel test link (the check steps say where to look once it is online). Claude merges only after Noah approved **that** PR («ok 266», a tap on «Freigeben»). A PR with nothing visible (CI, tests) says so and needs Noah's ok too. After the merge: check Pages green (and the Vercel server «packgen» READY when `api/` changed), then one line «Online: …». Never auto-merge. Dependabot and watcher repairs follow the same way. A change to the data storage (Dexie schema, backup format) is first checked with a copy of a backup. **Since 23.11.2026, 00:03 (Noah «du musst mich nicht mehr fragen. ich gebe jetzt ausdrücklich alles frei»): Noah has approved everything in advance. No more «ok NNN» per PR and no more single approvals, data, backup, sync and `api/` included.** Every PR goes online by itself once its checks are green; it still gets screenshots and 2–4 check steps, and Claude still reports one line «Online: …» after the deploy is green (Vercel server READY when `api/` changed). This replaces «Claude merges only after Noah approved that PR», «Never auto-merge» and the single approval for data (22.11.2026, which had loosened it for PRs without data first). What stays: a backup is mandatory before every change to data, backup, sync or `api/` (test with a copy of a backup, and a fresh backup of Noah is on hand; Claude asks him for one when his last is older than a day), the full check runs for these PRs, `zurück` reverts a PR at once, closing a PR needs «schliessen NNN», a force-push needs «Ja force push NNN». Source: `docs/decisions/alles-freigegeben.md`.
4. **Mockups only for big things** (a new page or flow like the Live-Karte). Everything else: build, then screenshots.
5. **Questions:** at most 5 per round, a/b written out, **with Claude's recommendation ★**. Ask what you need up front, then work on your own and come back with proposed solutions.
6. **No page-length requirements** (Noah «keine anforderung an eine länge der seite»): no screen budgets, no «max N screens», no «first screen» rules. **Heute** is treated like every other page (no protected layout).
7. **Every PR** has «Was fällt weg oder rutscht tiefer» and «Was ist neu» (Noah «4a»; in the app the «Neu» tile sits at the bottom of Heute). No new ideas per release. Course check once a week in the Sunday brief.
8. **Order:** Noah says what comes next. «zurück» = revert that PR at once. While a PR waits for CI or for Noah's check, go on with the next planned step as the next small PR (Noah 27.10.2026 00:14 UTC «sobald ein thread am warten ist auf einen PR (testen), soll er immer gleich mit den nächsten sinnvollen und geplanten schritten bereits weiter machen»).
9. **Quiet:** speak only with a result, a blocker or a question, in short German. No status posts at fixed times. When Noah asks what is open, name at most 3 items.
10. **Free and private:** zero costs; private data only outside the repo, no real names.
11. **Always:** everything is a suggestion and changeable; every kind of data and group can be added, renamed and deleted, with Undo; reorder with arrows and drag; explanatory text wherever users could get lost.
12. **Documentation on GitHub for every release** (Noah 26.10.2026 21:19 UTC «bitte immer dokumentation zu jedem release auf github ablegen»): since 27.10.2026 (version at merge time, rule 13) every PR adds **its own file** `docs/releases/<name>.md` (template `docs/releases/README.md`: what changed, «Was fällt weg», «Selbst entschieden», decisions, roadmap/vorhaben state) and its news file `src/lib/news/<name>.js`, both with the same name. `docs/roadmap.md` and `docs/vorhaben.md` change only where their content changes (a plan), never with a version number or a «Stand:» line. Decisions (Noah's answers, a rule, a rejection with its reason) go in **their own file** `docs/decisions/<name>.md`, same name as the release file (Noah 21.11.2026 «2a»); `docs/decisions.md` is history up to that date and gets no more lines. A PR without an app change (CI, tests, rules) still adds its release file. After the merge, memory keeps only the state.
13. **Version number at merge time** (Noah 27.10.2026 «1a»): a PR never changes the version in `package.json`/`package-lock.json`, never adds to the top of `src/lib/whatsnew.js` or to the `newerThan` list, and never writes a version in docs or `SINCE`. `scripts/news.mjs` numbers each merge by its order on `main` (with a news file 0.233.0, without 0.233.1); the PR's checks already show the number it gets if it merges next, and «Online: 0.233.0 …» names it after the merge. So open PRs never conflict over the version and never need «renumber» or a new 45-minute test run for it. How: `src/lib/news/README.md`.

## How we work

- Small decisions you take yourself go in the PR under «Selbst entschieden».
- Everything in the app is a suggestion: never mandatory, always changeable and deselectable.
- A Vercel rate-limit red does not block. Open PRs are no longer renumbered (rule 13); merge main into a PR only when GitHub shows a real conflict. After a merge, tell Noah in one short German line what is new online.
- **Groups everywhere** (Noah, 18.10.2026 «grundsätzlich überall»): every group the user sees or chooses can be renamed and deleted. Deleting asks where the contents go, with «Ohne Gruppe» preselected, and then offers Undo. It never deletes the contents. Names the user typed never go through `t()`. A new kind of group comes with rename and delete and goes in `GROUP_PLACES` (`src/lib/groups.js`), which the guard test `tests/groups.test.js` checks. Use `src/lib/ui/GroupDeleteSheet.svelte` for the delete question.
- **Pages load later** (Tempo, 19.10.2026): only Heute (`Home.svelte`) is imported at the start. A new page goes into `PAGES` in `src/App.svelte` as `Name: () => import('./pages/Name.svelte')` and is shown with `<LazyPage load={PAGES.Name} />` (`src/lib/nav/lazy.js`). Big tools (PDF, text recognition, image models, video) load with `await import()` on first use. The build stops when a JS file passes 3 MB (`scripts/size-guard.mjs`, guard test `tests/size-guard.test.js`).
- **Change everything yourself** (Noah, 19.10.2026 «alle daten können vom nutzer selber hinzugefügt, umbenannt oder gelöscht werden»): every kind of data the user sees can be added, renamed and deleted in the UI. **Delete (rule changed 24.11.2026, Noah «4a» on 23.11.2026 19:49, `docs/decisions/loeschen-rueckgaengig.md`):** what is quickly made again (an idea, a life phase, a weight, a place in a list, a photo) is deleted at once and offers Undo for 8 seconds (`UNDO_MS`, `offerDone`); things with a history (a question with answers, a group with contents, a bike, a tour) ask first in the app's own window (`askDelete`, never `confirm()`) and then offer Undo (`deleteWithUndo`). When unsure, ask. `confirm()` stays forbidden. Nothing is blocked because it is still used: the delete window asks where the dependent things go (e.g. a bike's trips, `src/lib/bikedelete.js`). App lists live in «Listen und Typen» (`STANDARD_LISTS` in `src/lib/standard.js`, applied in `src/lib/lists.js`). Open gaps: `notes/alles-bearbeiten/README.md` in the project folder.
- **Content first** (Noah 21.11.2026 «5a»): help never stands before the content of a page. A page starts with what the user came for. Help is one closed line («Was du hier tun kannst» opens the «?» window, Noah 22.11.2026 «so lassen – immer zugeklappt», and it stays) and «Alle Funktionen von …» at the page end (V7). No new card, tile field or hint line above the content; a hint line inside the content only on Heute. A new function's jump-off and «Gut zu wissen» go into these existing help places (a «Passt hier» row, the «?» window, the line at the page end), never as a new block on top. This loosens Fertig-Regel points (2) and (3): they are met by those places.
- **Course check:** `docs/vorhaben.md` lists every planned project with its why and goals. Before starting, check it fits one of the six goals; if not, ask Noah. Once a week, the Sunday brief carries a short course check with a/b questions.

## Privacy (never break)

- The repo is public. Never commit personal data: no Excel lists, backups, receipts, photos, GPX files, real bike specs, or anything from Noah's private folders.
- Tests, fixtures and screenshots use fictional data only.
- Health data is observation only. Do not name people, teams, studios or workshop staff.
- Secrets (for example the Strava client secret) live only in the Vercel environment, never in the code, chat or files.

## Every PR

- No version bump (rule 13). Add `src/lib/news/<name>.js` (1–3 points, `test` with 2+ steps, German in `de`, new feature ids in `since`; see `src/lib/news/README.md`).
- Add `docs/releases/<name>.md` (same name, template in `docs/releases/README.md`); change `docs/roadmap.md`, `docs/vorhaben.md`, `docs/design-audit.md` only where their content changes, without version numbers; a decision goes in its own `docs/decisions/<name>.md` (see `docs/decisions/README.md`), never at the end of `docs/decisions.md`.
- A new function in `src/lib/features.js` also goes into `FEATURE_MOMENTS` in `src/lib/moment.js` (its moment, or `app`); `tests/moment.test.js` checks it.
- **Names** (Noah 08.11.2026 «namen ok»): one word per thing, the list is `docs/namen.md`. Use its word in every new text; a new thing gets its row there.
- Every new UI text goes through `t('English')` and needs a German entry in `src/lib/i18n/de/*.js`, imported in `de/index.js`. The Gesamttest fails on English words in the German UI. `tests/de-luecken.test.js` fails on any `t()`/`tn()` text without a German entry.
- Use the repo's PR template if there is one; otherwise start the body with «Before:» and «After:».
- **Fertig-Regel** (Wegweiser step 25, Noah 01.11.2026 «speichere schritt 1-26 als geplant … freigabe»): a new function is done only when it has all six: (1) **page**: its entry in `src/lib/features.js` with handbook steps and an example; (2) **jump-off**: a link from the place where the need arises, not only from finder pages (a «Passt hier» row in `PASST_HIER`, `src/lib/passthier.js`, or a link on the page), never as a new block above the content (Content first); `tests/absprung.test.js` fails otherwise, and `NO_JUMP` may only get shorter; (3) **content**: on a page with the card «Was du hier tun kannst» (`ON_PAGES`, `src/lib/seiteninhalt.js`) a «Gut zu wissen» text in `src/lib/wissen/<area>.js` with German (`tests/wissen.test.js`) (it shows in the closed help line, not on top of the page); (4) **empty state**: an empty view says why it is empty and offers the next action (`src/lib/ui/Empty.svelte`); (5) **next step**: after its main action the page points to what usually comes next (like «Als Nächstes» after the debrief); (6) **app state**: a new page or group of functions gets its row in `docs/app-stand.md` (name, link, one line; no version number, no count), `tests/appstand.test.js` fails otherwise. A part left out goes in the PR under «Selbst entschieden» with the reason.
- **Was fällt weg oder rutscht tiefer** (Noah, 14.10.2026 «3a»): every PR has this section. List what is no longer there and what moves behind «Mehr», into a fold or further down, with the old and the new way; write «nichts» if nothing does. A loss that Noah did not approve needs his answer before the merge.

## Tests

- `npm test`: vitest.
- `npx playwright test <spec> --workers=1`, with `E2E_PORT=52xx` and `E2E_SKIP_GESAMTTEST=1`, for your own specs plus `tests/e2e/guard.spec.js`.
- **Phone tests after the approval** (Noah 28.10.2026 «1a», approval by a tap on «Freigeben» or «ok N»): a PR first runs only `build` and `e2e (desktop)` (the Wächter). After Noah approves, put the label `ok` on the PR; that starts `e2e (phone)` (5 parts). Merge only when it ran green on the current head. Before the label, `e2e (phone)` is skipped and looks green, so never auto-merge. Since 05.11.2026 («3a ja») `e2e (phone)` runs only the specs of the pages the PR touches (`scripts/ci-map.mjs`, from the app's own imports, plus the Kern `flow.spec.js` and `guard.spec.js`); a file every page loads, an unclear case, build or workflow files run everything, docs/news/German text files alone run none. The night run is the safety net.
- Before every PR, run locally only your own specs, the specs of the pages you changed and `guard.spec.js` (Noah, 11.10.2026 «1-5 a»). The full Gesamttest runs on GitHub. To run one shard by hand: `npx playwright test tests/e2e/gesamttest --project=desktop --shard=1/2 --workers=2`.
- Tests read their lists (blocks, categories, labels) from the app source instead of keeping copies.
- Afterwards run `git checkout -- qa/` (tests write screenshots there).
- Never skip, disable or loosen a test to get green. Fix the cause, or adapt the test when the UI changed on purpose.
- Test dates use calendar-day arithmetic in Europe/Zurich, never `Date.now() + n*864e5`.
- For «today» in app code, use `localDay()` (src/lib/localday.js), not `toISOString().slice(0,10)`.

## Ersetzt am 24.11.2026 22:19: «Ein Test, der 2× zufällig fällt» (Block 4, `CLAUDE.md`)

Noah «a-c alle» 24.11.2026 22:19 (Wackel-Wächter, `docs/decisions/wackel-waechter.md`): schon das erste zufällige Rot kommt auf die Liste. Wortlaut davor, wörtlich:

- Block 4: «**Ein Test, der 2× zufällig fällt,** kommt auf die Liste und wird noch am selben Tag stabil gemacht (Wackel-Thread).»
- `CLAUDE.md`: «A test that fails twice by chance goes on the list and is made stable the same day.»

## Eingegrenzt am 01.12.2026 16:26: «Ein PR pro Seite, kleine Pakete desselben Threads dürfen zusammen» (Block 4, `CLAUDE.md`)

Noah «1a 2b» 01.12.2026 16:26 (`docs/decisions/buendeln-nur-gleiche-seite.md`): gebündelt wird nur innerhalb derselben Seite und desselben Threads, nichts über Seiten hinweg, keine Sammel-Freigabe. Wortlaut davor, wörtlich:

- Block 4: «**Ein PR pro Seite, kleine Pakete desselben Threads dürfen zusammen** (Noah «a» 27.11.2026 17:38, auf «Kleine Pakete desselben Threads: a) dürfen zusammen in einen PR, zum Beispiel die 3 Lichter-Teile · b) bleiben einzeln»): Kleine Änderungen derselben Seite und kleine, freigegebene Pakete desselben Threads (zum Beispiel die drei Lichter-Teile) dürfen in **einen PR**. Einzeln bleiben Datenänderungen (Dexie, Backup, Sync, `api/`) und Test-Fixes. **Für neue Themen gilt seit 29.11.2026 stattdessen die Regel «Neue Themen: höchstens 3 Entwürfe pro Tag, 1 PR pro Thema» direkt darunter.**»
- `CLAUDE.md`: «**Bundling** (Noah «a» 27.11.2026 17:38, Block 4): small, approved packages of the same thread (for example the three Lichter parts) may go together into one PR; data PRs (Dexie, backup, sync, `api/`) and test fixes stay single.»

## Ergänzt am 01.12.2026 18:14: «Freigaben immer mit Knöpfen» (Block 5, `CLAUDE.md`)

Noah 01.12.2026 18:14 «bitte immer mit freigabebuttons» (`docs/decisions/freigabe-knoepfe-ja-nnn.md`): Merge-Freigaben kommen immer als Karte mit Knöpfen, ein Knopfdruck gilt wie «ja NNN». Wortlaut davor, wörtlich:

- Block 5: «**Freigaben immer mit Knöpfen** (Noah 24.11.2026 19:34: «freigabe ab sofort immer mit buttons»): Jede Frage an Noah, die eine Freigabe verlangt, geht als **Entscheid-Karte mit Knöpfen** an ihn, nicht als Frage im Text. Bei den Bildern heissen sie «Freigeben» und «Ändern»; **ein Druck auf «Freigeben» gilt als Merge-Freigabe** und geht an den Bündler. Das gilt für jede Freigabe-Frage, auch für Schliessen und Force-Push: der Knopf trägt dann den genauen Wortlaut («schliessen NNN», «Ja force push NNN»). Eine Frage mit a/b (Block 2) bleibt eine Frage; die Karte ist für Freigaben.»
- `CLAUDE.md`: «**Approvals with buttons** (Noah 24.11.2026 19:34, «freigabe ab sofort immer mit buttons», Block 5): every question to Noah that asks for an approval goes out as a decision card with buttons (`request_decision`), not as a text question. For pictures the buttons are «Freigeben» / «Ändern»; a press on «Freigeben» counts as the merge approval and goes to the bundler. The same holds for closing and force-push: the button carries the exact words («schliessen NNN», «Ja force push NNN»). An a/b question round stays a question; the card is for approvals.»
- Die Regel vom Morgen des 01.12.2026, dass Noah «ja NNN» tippen muss, steht in keiner Datei des Repos (nur in der Nachricht des Koordinators); sie ist damit aufgehoben.

## Aufgehoben am 01.12.2026 19:43: «Steckbrief vor jedem Bau» und die Bilder-Freigabe vor dem Merge (Block 4, 5, `CLAUDE.md`)

Noah «ab sofort kein steckbrief mehr» und «b» 01.12.2026 19:43 (`docs/decisions/kein-steckbrief.md`). Wortlaut davor, wörtlich:

- Block 5: «**Steckbrief vor jedem Bau** (Noah 01.12.2026 14:48 «wir müssen sicherstellen, dass wir ideen und neue umsetzungen noch besser spezifizieren … ich bin mit der umsetzung oftmals sehr unzufrieden … wir hatten zwar die grundsätze definiert, nicht aber einzelheiten», 14:49 «was könnten wir im steckbrief zusätzlich noch definieren?» und «1-4a, 7-13 rein»; Vorlage und Ablauf `docs/steckbrief.md`, `docs/decisions/steckbrief-vor-bau.md`): **Bevor ein Thread für etwas Sichtbares Code schreibt, schreibt er einen Steckbrief (eine Seite), und Noah gibt ihn frei. Erst danach wird gebaut.** (1) Gilt **für alles Sichtbare, ausser für Mini-Fixes** (Tippfehler, ein zu breiter Knopf). (2) **Fertige Pakete, die noch warten**, bekommen nachträglich einen Steckbrief und werden vor dem PR nachgebessert. (3) **Zwei Karten:** zuerst den Steckbrief freigeben, später die Bilder (Knöpfe, siehe «Freigaben immer mit Knöpfen»). (4) **Bei grösseren Änderungen** prüft ein **unabhängiger zweiter Prüfer** den Steckbrief, bevor er zu Noah kommt. **Inhalt, 13 Punkte:** Nutzen mit Bezug auf die Ziele und den Leitfaden · Kontext · ganze User Journey mit Sonderfällen · Einzelheiten (Texte, Knöpfe, Handy und Computer) · Einfachheit-Check · Abnahme-Punkte · Skizze vorher und nachher · was nach unten rutscht oder wegfällt · echte Datenmengen und Leerzustand · Mitziehen und Wortliste · wie oft und wann gebraucht · was nicht dazugehört · woran man merkt, dass es sich gelohnt hat. Daten und Backup, Tempo und offline sowie Bedienbarkeit prüft der Thread selbst und erwähnt sie nur bei einem Problem. **Vor der Bild-Freigabe vergleicht der Thread die Bilder Punkt für Punkt mit dem Steckbrief.** Ergänzt die Bilder-Regel unten, ersetzt sie nicht.»
- `CLAUDE.md`: «**Steckbrief before every build** (Noah «1-4a, 7-13 rein» 01.12.2026 14:49, Block 5, template and process in `docs/steckbrief.md`): before a thread writes code for anything visible, it writes a one-page Steckbrief with the 13 points of the template (benefit with the goals and the Leitfaden, context, the whole user journey with special cases, details, simplicity check, acceptance points, before/after sketch, what slides down or falls away, real data amounts and the empty state, matching other pages and the word list, how often and when used, what is not included, how to tell later it was worth it); Noah approves it with a card, only then it is built. Not needed for mini fixes (a typo, a button that is too wide). Finished packages that still wait get a Steckbrief afterwards and are improved before the PR. For bigger changes an independent second reviewer checks the Steckbrief before it goes to Noah. Two cards: the Steckbrief first, the pictures later; before the pictures go to Noah the thread compares them point by point with the Steckbrief. Data and backup, tempo and offline, and usability the thread checks itself and mentions only when there is a problem.»
- Die Vorlage und der Ablauf (`docs/steckbrief.md`) liegen jetzt unverändert als Verlauf in `docs/decisions/steckbrief-vorlage.md`.

Weiter aufgehoben oder verkürzt am selben Tag, Wortlaut davor, wörtlich:

- Block 5: «**Sichtbare Änderung: Noah sieht die Bilder vor dem Merge und gibt sie frei** (Noah 17:19: «aktuell kommen die Bilder erst nachdem PR online geht. das ist oftmals zu spät»). Die Bilder kommen **nach dem Bauen** vom fertigen PR, **wenn möglich mit Noahs aktuellen Daten** (diese Bilder nur privat im Thread, nie in Repo, PR oder öffentlich; Block 8). Bei Grossem (Block 2) kann vorher ein Entwurf kommen; er ersetzt die Bilder der gebauten App nicht. Noah gibt die Bilder frei, die Freigabe geht an den Bündler, und **wenn die Prüfung grün ist und Platz ist, geht es online**.»
- Block 5: «**Freigaben immer mit Knöpfen** (Noah 24.11.2026 19:34: «freigabe ab sofort immer mit buttons»; bekräftigt von Noah 01.12.2026 18:14: «bitte immer mit freigabebuttons»): Jede Frage an Noah, die eine Freigabe verlangt, geht als **Entscheid-Karte mit Knöpfen** an ihn, nicht als Frage im Text. Bei den Bildern heissen sie «Freigeben» und «Ändern»; **ein Druck auf «Freigeben» gilt als Merge-Freigabe** und geht an den Bündler. **Merge-Freigaben kommen immer als Karte mit Freigabe-Knöpfen; ein Knopfdruck von Noah gilt wie «ja NNN».** Noah muss «ja NNN» nicht mehr tippen; die Regel vom Morgen des 01.12.2026, dass er «ja NNN» tippen muss, ist damit aufgehoben. Das gilt für jede Freigabe-Frage, auch für Schliessen und Force-Push: der Knopf trägt dann den genauen Wortlaut («schliessen NNN», «Ja force push NNN»). Eine Frage mit a/b (Block 2) bleibt eine Frage; die Karte ist für Freigaben.»
- Block 5: «**Ohne sichtbare Änderung** (Test, Doku, CI, Wächter-Reparaturen) genügt der Satz «Nichts Sichtbares geändert, nur …» (Noah «1a» 24.11.2026 16:54); solche PRs gehen bei Grün ohne Freigabe online. Nie mergen bei roter Prüfung.»
- Block 4 (Bündeln, Satz gestrichen): «**Es gibt keine Sammel-Freigabe:** Jedes Paket hat weiterhin seine eigenen Bilder und seine eigene Freigabe von Noah (Block 5); gebündelt wird erst danach, im PR.»
- Block 4 (Wartende Threads, Satz ersetzt): «**Wartende Threads bauen die nächsten Schritte wenn immer möglich schon vor und zeigen Noah dazu Bilder** (Noah 24.11.2026 17:19), damit er sie freigeben kann, sobald Platz ist.»
- Block 4 (Neue Themen, Satz ersetzt): «Noah bekommt Bilder aus der gebauten App (Block 5). **Erst wenn das ganze Thema fertig und von Noah freigegeben ist, wird daraus genau 1 PR.**»
- `CLAUDE.md`: «**Pictures before the merge** (Noah 24.11.2026 16:53 and 17:19, Block 5): a PR with a visible change shows Noah pictures **before it is merged**, after building, from the finished PR, with Noah's current data where possible (for big things a draft may come before, but it never replaces the pictures of the built app); Noah approves them, the approval goes to the bundler, who merges when green and when there is a slot. Pictures with Noah's real data stay private in the thread, never in the repo, the PR text or anywhere public, and never show bank name, IBAN, accounts, amounts or photos (leave them out or use invented ones). Public pictures (PR text, release files) use invented data. Phone 390, laptop 1440×800 (Noah's Mac with the bookmarks bar, Noah «ja» 24.11.2026 23:40) and desktop 1440×900, German; a window or popup is shown opened and scrolled to the bottom. **Always in the app design** (Noah 24.11.2026 18:07 and 18:08, «das gilt immer überall»): pictures come only from the real, built app with the new state (the same build that goes online), never from drawn sketches or from a dev server that looks different; each picture shows exactly one screen with the header and the bottom bar, not a whole long page; **the new or changed part is always framed** (Noah 01.12.2026 15:05 «ab sofort auf den bildern immer den neuen teil umrahmen»): in the after picture a clear coloured frame sits around it, drawn onto the real screenshot, and the same spot is framed in the before picture where it exists; next to it always stands the same picture of today's online version (before and after); before sending, check the pictures yourself against the app design with the `impeccable` skill, and fix the shot or the app if they differ. Waiting threads build the next steps locally where they can and show Noah pictures of them. Playwright: `locale: 'de-CH'` and `localStorage lang=de` before the first `goto`. Put them in `/mnt/project-files/online-bilder/<PR>/` (Block 6). A PR without a visible change (test, docs, CI) needs no picture and no approval, only one sentence «Nichts Sichtbares geändert, nur …» (Noah «1a» 24.11.2026 16:54).»
- `CLAUDE.md`: «**Approvals with buttons** (Noah 24.11.2026 19:34, «freigabe ab sofort immer mit buttons», confirmed by Noah 01.12.2026 18:14 «bitte immer mit freigabebuttons», Block 5): every question to Noah that asks for an approval goes out as a decision card with buttons (`request_decision`), not as a text question. For pictures the buttons are «Freigeben» / «Ändern»; a press on «Freigeben» counts as the merge approval and goes to the bundler. **Merge approvals always come as a card with approval buttons, and a press by Noah counts like «ja NNN»**; he no longer has to type «ja NNN». The same holds for closing and force-push: the button carries the exact words («schliessen NNN», «Ja force push NNN»). An a/b question round stays a question; the card is for approvals.»

## Ersetzt am 03.12.2026 06:52: Bilder-Teil von «Kein Steckbrief und keine Bilder-Freigabe mehr» (Block 4, 5, 6, `CLAUDE.md`)

Noah «bitte ab sofort vor jedem PR bilder» und «a» 03.12.2026 06:52 (`docs/decisions/bilder-vor-jedem-pr.md`): Bilder kommen wieder vor jedem PR, sind aber keine Freigabe; «Ändern» stoppt den PR. Wortlaut davor, wörtlich:

- Block 5: «**Kein Steckbrief und keine Bilder-Freigabe mehr** (Noah 01.12.2026 19:43: «ab sofort kein steckbrief mehr», dann «b» auf die Frage des Koordinators «a: Die Bilder vor dem Online-Gehen bleiben, nur die Karte vor dem Bau fällt weg; b: Auch die Bilder fallen weg, und alles geht bei grüner Prüfung direkt online»; hebt «Steckbrief vor jedem Bau» vom 01.12.2026 14:49 und «Sichtbare Änderung: Noah sieht die Bilder vor dem Merge und gibt sie frei» vom 24.11.2026 auf, `docs/decisions/kein-steckbrief.md`): Ein Thread schreibt **keinen Steckbrief** und holt **keine Freigabe vor dem Bau**. Er zeigt Noah auch **keine Bilder vor dem Merge** und holt **keine Bilder-Freigabe** mehr. **Jeder PR geht bei grüner Prüfung und freiem Platz online.** Wo diese Datei «freigegeben» oder «Bilder zeigen und freigeben» sagt (Block 4), heisst das ab jetzt nur noch: fertig und grün geprüft. **Unverändert bleiben:** das frische Backup vor Änderungen an Daten, Sync und `api/` samt der Ausnahme unten, die Tests nie lockern, ein PR nach dem anderen (Block 4) und nach dem Merge der Live-Test mit der einen Zeile «Online» (Block 6). Die Regeln zum Aussehen von Bildern (App-Design, Rahmen, Grössen) gelten weiter für jedes Bild, das Noah zu sehen bekommt, zum Beispiel die Live-Bilder nach dem Merge oder ein Entwurf bei Grossem. (So lese ich die Antwort «b» nach der Beschreibung des Koordinators; die Frage selbst kenne ich nur daraus.)»
- Block 4 (Neue Themen und Wartende Threads, Klammer): «Bilder und Freigabe durch Noah entfallen seit 01.12.2026 19:43» und «Bilder und Freigabe dazu entfallen seit 01.12.2026 19:43»
- `CLAUDE.md`: «**No Steckbrief and no picture approval any more** (Noah 01.12.2026 19:43 «ab sofort kein steckbrief mehr», then «b» on the coordinator's question «a: pictures before going online stay, only the card before the build goes; b: the pictures go too, and everything goes online directly when the checks are green»; Block 5; replaces «Steckbrief before every build» and «Pictures before the merge»): a thread writes no Steckbrief, asks for no approval before building and shows Noah no pictures before the merge. **Every PR goes online when the checks are green and a slot is free.** Unchanged: a fresh backup before data, sync and `api/` changes and the data exception in Block 5, never loosen a test, one PR after the other, and the live test after the merge with the one line «Online». The rules for how pictures look (app design, frame, sizes, Block 5) still hold for every picture Noah sees, for example the live pictures after the merge. Wherever this file says «approved» or «pictures before the merge», read: finished and green.»

## Ersetzt am 05.12.2026 22:34: «Bündeln nur innerhalb derselben Seite und desselben Threads», «6–10 Threads», «Zuerst alles fragen» (Block 2, 4, `CLAUDE.md`)

Noah «1-5a» 05.12.2026 22:34 (`docs/decisions/arbeitsweise-schneller.md`): Bündeln pro Ort, höchstens 4 Themen gleichzeitig, Kleinigkeiten entscheidet der Thread selbst. Wortlaut davor, wörtlich:

- Block 2 (Fragen): «- **Fragen:** höchstens 5 pro Runde, a/b ausgeschrieben, mit Empfehlung ★. Zuerst alles fragen, was man braucht, dann selbständig arbeiten. Komplexität nur zeigen, wo sie für Noahs Entscheid wichtig ist.»
- Block 4 (Bündeln): «- **Bündeln nur innerhalb derselben Seite und desselben Threads** (Noah «a» 27.11.2026 17:38, auf «Kleine Pakete desselben Threads: a) dürfen zusammen in einen PR, zum Beispiel die 3 Lichter-Teile · b) bleiben einzeln»; eingegrenzt von Noah «1a 2b» 01.12.2026 16:26, auf die Frage «können wir vom geplanten Dinge sinnvoll bündeln, damit weniger PRs entstehen?»): Kleine Änderungen derselben Seite und kleine, freigegebene Pakete desselben Threads (zum Beispiel die drei Lichter-Teile) dürfen in **einen PR**, aber **nur innerhalb derselben Seite und desselben Threads**. **Über Seiten hinweg wird nichts gebündelt.** Einzeln bleiben Datenänderungen (Dexie, Backup, Sync, `api/`) und Test-Fixes. **Für neue Themen gilt seit 29.11.2026 stattdessen die Regel «Neue Themen: 1 PR pro fertigem Thema» direkt darunter.**»
- Block 4 (Übergang, Satz 1): «das ist eine **Ausnahme von «ein PR pro Seite»** und von «Bündeln nur innerhalb derselben Seite» oben.»
- Block 4 (Übergang, letzter Satz): «Danach gilt wieder «Bündeln nur innerhalb derselben Seite und desselben Threads».»
- Block 4 (Grenzen): «**bis 8 offen insgesamt; 6–10 Threads arbeiten gleichzeitig.**»
- `CLAUDE.md` (Limits): «up to 8 open in total, 6–10 threads working at once.»
- `CLAUDE.md` (Limits, Bundling): «**Bundling** (Noah «a» 27.11.2026 17:38, narrowed by Noah «1a 2b» 01.12.2026 16:26, Block 4): small, approved packages of the same thread **and the same page** (for example the three Lichter parts) may go together into one PR; **nothing is bundled across pages**; data PRs (Dexie, backup, sync, `api/`) and test fixes stay single.»
- `CLAUDE.md` (Every PR): «- Small decisions you take yourself go in the PR under «Selbst entschieden».»

## Ersetzt am 06.12.2026 08:14: «Höchstens 4 Themen», «Bündeln pro Ort», «Merge-Zug: 2 bis 3 PRs» (Block 4, `CLAUDE.md`)

Noah «1a 2a 3b 4b» 06.12.2026 08:14 (`docs/decisions/ein-paket-pro-ort.md`): ein Paket und ein PR pro Ort, feste Merge-Züge, Fragen sofort, 4-Themen-Grenze aufgehoben. Wortlaut davor, wörtlich:

- Block 4 (Bündeln pro Ort): «- **Bündeln pro Ort: ein PR pro Ort** (Noah «1-5a» 05.12.2026 22:34, auf «Bündeln pro Ort: a ★ ja / b nein, wie bisher»; `docs/decisions/arbeitsweise-schneller.md`; ersetzt «Bündeln nur innerhalb derselben Seite und desselben Threads» von Noah «a» 27.11.2026 17:38, eingegrenzt von Noah «1a 2b» 01.12.2026 16:26, auf «können wir vom geplanten Dinge sinnvoll bündeln, damit weniger PRs entstehen?»): Fertige, kleine Pakete **desselben Ortes** (Ort wie in «Besitzer pro Ort», Block 3; zum Beispiel alles für Heute oder alles für Auswerten) gehen zusammen in **einen PR**. **Über Orte hinweg wird nichts gebündelt.** Einzeln bleiben Datenänderungen (Dexie, Backup, Sync, `api/`), Test-Fixes und Reparaturen. **Für neue Themen gilt weiter die Regel «Neue Themen: 1 PR pro fertigem Thema» direkt darunter.**»
- Block 4 (Übergang): «und von «Bündeln pro Ort» oben.»
- Block 4 (Übergang): «Danach gilt wieder «Bündeln pro Ort» oben.»
- Block 4 (Grenzen): «**bis 8 offen insgesamt; höchstens 4 Themen arbeiten gleichzeitig** (Noah «1-5a» 05.12.2026 22:34, nächste Zeile).»
- Block 4 (Höchstens 4 Themen): «- **Höchstens 4 Themen gleichzeitig, die anderen ruhen** (Noah «1-5a» 05.12.2026 22:34, auf «Höchstens 4 Themen gleichzeitig: a ★ ja, ich schlage die 4 vor / b alle laufen weiter»; ersetzt «6–10 Threads arbeiten gleichzeitig» in «Grenzen»): Es arbeiten **höchstens 4 Themen gleichzeitig**, **die anderen ruhen**. Welche 4 es sind, führt der Koordinator in seiner Warteliste, nicht diese Datei (wie bei den 4 grossen Paketen oben). **Ein ruhendes Thema baut nichts Neues**; was schon fertig ist, **bleibt lokal**, ohne PR und ohne Push, bis das Thema wieder dran ist. **Schon offene PRs laufen weiter** und werden normal gemergt, und **Reparaturen** (roter main, Wackler, roter Nachtlauf) gehen auch aus einem ruhenden Thema immer durch. Das geht vor «Keine leeren Plätze» und «Freie Plätze sofort füllen»: Ein Platz darf frei bleiben, wenn nur Pakete ruhender Themen warten.»
- Block 4 (Merge-Zug): «- **Merge-Zug: 2 bis 3 PRs gemeinsam prüfen, nacheinander mergen** (Noah «1-5a» 05.12.2026 22:34, auf «Merge-Zug mit 2 bis 3 PRs: a ★ ja / b nur einzeln»; `docs/decisions/arbeitsweise-schneller.md`): Der Bündler **prüft 2 bis 3 PRs gemeinsam** und **mergt sie bei Grün nacheinander**, statt jeden PR einzeln durch Aktualisieren, Prüfen und Merge zu schicken. Dabei bleibt: **nie zwei PRs im selben Augenblick mergen** (siehe oben), ein PR geht nur bei grüner Prüfung online, und «Ändern» von Noah nimmt einen PR aus dem Zug. Schwere PRs und Datenänderungen (Dexie, Backup, Sync, `api/`) fahren nicht im Zug, sondern einzeln. Wird im Zug etwas rot, mergt der Bündler nur, was grün ist, und der rote PR geht einzeln weiter. Wie er den Zug technisch zusammenstellt, regelt sein Skill, nicht diese Datei.»
- `CLAUDE.md` (Limits, 4 topics): «at most 4 topics working at once (Noah «1-5a» 05.12.2026 22:34, Block 4: the others rest, finished packages stay local, open PRs and repairs go on).»
- `CLAUDE.md` (Limits, Bundling): «**Bundling per place** (Noah «1-5a» 05.12.2026 22:34, replaces «same thread and same page» of Noah «1a 2b» 01.12.2026 16:26, Block 4): small finished packages of the same place (place as in «Besitzer pro Ort», Block 3, for example everything for Heute) may go together into one PR; **nothing is bundled across places**; data PRs (Dexie, backup, sync, `api/`), test fixes and repairs stay single.»
- `CLAUDE.md` (Night run first, merge train): «The bundler checks 2–3 PRs together (the merge train) and merges them one after the other when green, never two at the same moment; heavy and data PRs stay single.»


## Ersetzt am 06.12.2026 08:26: Kurzfassung aller Regeln (Block 1 bis 9, `CLAUDE.md`)

(Noah «1a 2a 3a 4a 5b 6a» 06.12.2026 08:26, nach der Übersicht «Alle Regeln auf einen Blick»; `docs/decisions/kurzfassung-regeln.md`. Unten steht wörtlich die ganze bisherige `docs/regeln.md` mit ihren Überschriften eine Stufe tiefer, danach die aus `CLAUDE.md` entfernten Arbeitsregeln. Beides gilt nicht mehr als Regel.)

### Bisherige `docs/regeln.md` (Fassung vor der Kurzfassung)

#### Regeln: so arbeiten wir

Das ist die **eine Quelle für die Arbeitsweise**, in neun Blöcken (Noah «1-5a» 24.11.2026 16:50: von 33 Einzelregeln auf 9 Blöcke, etwa eine Seite).
Jeder Block nennt sein Datum und seine Quelle. Es steht keine Versionsnummer und keine «Stand:»-Zeile hier (Regel «Versionsnummer beim Merge» in `CLAUDE.md`).

**Rangfolge:** Noahs neuste Nachricht im Thread > diese Datei > `CLAUDE.md` (Regeln im Code, Technisches zu PRs und Tests) > alles andere.
Die alten 33 Regeln R1–R33 und alle überholten Fassungen stehen wörtlich in [regeln-archiv.md](regeln-archiv.md), nie mehr als Regel.

---

##### Block 1 · Massstab

(Noah 23.11.2026 18:09 UTC und 22:27 Leitfaden; Noah «1-5a» 24.11.2026 16:45 und 16:50; Noah «a und b» 24.11.2026 23:38; Noah «1b 2b 3a 4a 5a» 30.11.2026 17:02; Noah 30.11.2026 22:11; Noah «1-5a» 01.12.2026; Noah 06.12.2026 07:55, als Prüfregel bestätigt 08:02.)
Die App soll Noah im Alltag unterstützen. Jede Änderung dient **Klarheit** (man sieht sofort, wo man ist und was man hier tun kann: eine Hauptsache pro Bildschirm, sinnvolle Absprünge, nie stecken bleiben),
**Auffindbarkeit** (Wichtiges oben und mit wenigen Tipps erreichbar, Häufiges vorne, die Suche findet Verstecktes) und dem Leitfaden `docs/leitfaden.md` (bleibt ganz). Andere Ziele sind kein Massstab mehr.
Passt etwas nirgends, fragt der Thread Noah. Der Kurs-Check kommt einmal pro Woche im Sonntags-Brief.
So fühlt sich die App für Nutzer an, auf jeder Seite:
- **Prüfregel vor jedem PR: selbsterklärend, nichts überladen, nichts schlechter** (Noah 06.12.2026 07:55, Vision; per Karte «Ja, als Prüfregel» 08:02 als Prüfregel bestätigt; Wortlaut in `docs/leitfaden.md`, `docs/decisions/selbsterklaerende-app.md`): Die Vision heisst «Eine selbsterklärende App, ohne den Nutzer an irgendeiner Stelle mit Informationen zu überladen oder die aktuelle Nutzer-Experience in irgendeiner Form negativ zu beeinflussen.» **Jeder Thread prüft vor dem PR drei Fragen** an das, was er ändert: (1) **Erklärt sich die Seite selbst?** Man sieht ohne Hilfe, wo man ist und was man hier tun kann. (2) **Ist nichts überladen?** Keine zusätzliche Information, Karte oder Zeile, die den Nutzer an dieser Stelle zu viel sehen lässt. (3) **Ist nichts schlechter geworden?** Die Erfahrung der Nutzer an dieser Stelle und an den Stellen daneben ist nicht schlechter als vorher. Besteht der PR eine Frage nicht, wird zuerst die Änderung angepasst, nicht der PR gemeldet. **Das Ergebnis steht im PR in einer Zeile unter «Selbst entschieden».** Ein PR ohne sichtbare Änderung (Test, Doku, CI) braucht die Zeile nicht, dort genügt «Nichts Sichtbares geändert, nur …». Das ergänzt «Inhalt zuerst» und «Klarheit» (ersetzt nichts) und ist **eine Prüfung des Threads, kein Merge-Stopp**: Der PR geht bei grüner Prüfung online, nur «Ändern» von Noah stoppt ihn (Block 5).
- **Inhalt zuerst:** Hilfe steht nie vor dem Inhalt, nur als geschlossene Zeile und am Seitenende.
- **Alles ist ein Vorschlag** und alles ist selbst änderbar, mit Rückgängig. **Nichts fällt ersatzlos weg**; alte Daten und Adressen bleiben gültig. Die Lösch-Regel steht in `CLAUDE.md`.
- **Nie abgeschnitten** (Noah «a und b» 24.11.2026 23:38, nach einem Fenster, dessen Knopf unten abgeschnitten war): Jedes Fenster und jedes Popup passt in den Bildschirm. **Kopf und Fuss bleiben fest**, im Fuss steht der Hauptknopf («Fertig»); nur die Mitte scrollt, und ein weicher Schatten am unteren Rand zeigt, dass es weitergeht. Kein Knopf ist am Rand angeschnitten. Ein Wächter-Test (Block 7) prüft jedes Fenster bei Handy 390, Laptop 1440×800 und Computer 1440×900: Hauptknopf ganz sichtbar, kein Knopf angeschnitten. Der Code dazu steht in `CLAUDE.md`.
- **Dichte am Computer** (Noah «1-5a» 01.12.2026, auf «überall zu viel Platz für wenig Inhalt», `docs/decisions/dichte-mausmodus.md`): Am Computer (Maus, ab 900 px) nutzen die Seiten den Platz. Knöpfe sind 36 px, Zeilen 40 px hoch, die Abstände eine Stufe enger; **das Handy bleibt bei 44 px**. Die Masse stehen nur als Werte (`--tap`, `--tap-m`, `--row`, `--row-m`, `--tap-sq`, `--w-text`), nie als feste Zahl; Spalten nach Breite mit `src/lib/ui/Cols.svelte`, keine harte Seitenbreite von 480–1000 px. «Heute abhaken» am Computer bleibt, wie es ist. Zwei Wächter (Block 7): die Stilprüfung (`dichte`, `breite`, Altliste nur schrumpfend) und der Laptop-Test `dichte-waechter.spec.js` (Wörter, Knopf- und Zeilenhöhe je Seite, Ratsche); wer eine Seite dichter baut, trägt den neuen Stand ein und sagt im PR warum. Reihenfolge: Grundlage, Heute, Favoriten/Woche/Touren, Auswerten, Velos und Material, Ich und Rest.
- **Update-Fenster** (Noah «1b 2b 3a 4a 5a» 30.11.2026 17:02, `docs/decisions/update-fenster.md`; ersetzt die Karte «Neu seit deinem letzten Besuch» auf Heute vom 27.11.2026): Nach jedem Update geht **ein Fenster von selbst auf**, auf jeder Seite, bei jeder neuen Version, mit den drei neuesten Neuheiten (PR, erster Testschritt, «Zeig mir», «Klappt», «Klappt nicht»). «Fertig» schliesst es für diese Version, «Später» (auch ✕, Escape, Zurück) holt es nach einer Stunde zurück. Es **lädt die App nie von selbst neu** und geht **nie über etwas, womit die Person gerade arbeitet** (anderes Fenster, Tour, Feld mit Cursor, Aufnahme, versteckte Seite). Der Schalter «Meldung nach Updates zeigen» bleibt (Standard an). Keine neue Karte oder Zeile über dem Inhalt von Heute für Neuigkeiten.
- **Nie spürbar neu laden, Zurück an dieselbe Stelle** (Noah 27.11.2026 «die App lädt von alleine immer wieder neu»; erneut gemeldet 30.11.2026 22:11, `docs/decisions/zurueck-stelle-neuladen.md`): Eine sichtbare Seite lädt sich nie von selbst neu. Eine neue Version schaltet sich erst ein, wenn die App 2 Minuten aus dem Blick war und kein Fenster der App sichtbar ist; ein kurzer Abstecher in eine andere App lädt nichts. «Zurück» und «Vor» bringen jede Seite an die Stelle, die man verlassen hat, auch eine Seite, die sich in Schritten aufbaut (Heute).
- Keine Längen-Vorgaben für Seiten; Erklärtexte dort, wo man sich verlieren könnte; einfaches Deutsch, ein Wort pro Sache (`docs/namen.md`).

##### Block 2 · Wie ich mit Noah schreibe

(Noah 26.10.2026 «ruhig» und «Fragen»; 23.11.2026; Noah 24.11.2026 16:29 und 16:31 «mehr antworten, klar sagen, wovon die Rede ist»; 16:45 und 16:50; Noah «b» 03.12.2026 21:37; Noah «1-5a» 05.12.2026 22:34.; Noah «3b» 06.12.2026 08:14.)
- **Wann:** Nur mit Ergebnis, Blocker oder Frage. Dazu zwei feste Rundgänge des Koordinators, **08:00 und 20:00** (der Abend prüft Block 9). Sonst keine Status-Posts. Fragt Noah, was offen ist: höchstens 3 Punkte.
- **Blockierendes sofort mit Benachrichtigung** (Noah «b» 03.12.2026 21:37, nach Zusammenfassung des Koordinators; `docs/decisions/testfixes-ja-sofort-melden.md`): **Jede Karte oder Frage, die etwas blockiert** (zum Beispiel die Daten-Ausnahme, Schliessen, Force-Push, ein gestoppter PR), wird Noah **sofort mit Benachrichtigung** gemeldet, **auch wenn er gerade weg ist**; sie wartet nicht auf den nächsten Rundgang. Das ergänzt «Wann» oben: Ein Blocker ist immer ein Grund zu schreiben.
- **Wie viel:** ausführlich, nicht zu knapp. Was ist passiert, warum, was bedeutet es für Noah, was kommt als Nächstes, in einfachem Deutsch und ganzen Sätzen. Noah ist kein Entwickler; GitHub-Schritte Klick für Klick.
- **Klar, wovon die Rede ist:** Jede Nachricht verlinkt den Thread, nennt das Thema in Worten, erklärt **jede PR-Nummer mit ihrer Bedeutung in Worten** (höchstens 3–4 PR-Nummern pro Nachricht) und benennt den offenen Punkt. Nie nur Nummern oder Kürzel.
- **Kleinigkeiten entscheidet der Thread selbst** (Noah «1-5a» 05.12.2026 22:34, auf «Kleinigkeiten entscheidet der Thread selbst: a ★ ja / b weiter jede Frage an dich»; `docs/decisions/arbeitsweise-schneller.md`): Der Thread entscheidet Kleinigkeiten **selbst**, **meldet Noah, was er gewählt hat** (in seiner Antwort und im PR unter «Selbst entschieden»), und **Noah stoppt es mit «Ändern»**, wie bei den Bildern (Block 5); nach dem Merge gilt «zurück» (Block 5). **Fragen an Noah gibt es nur noch bei Daten, Kosten oder grossen Umbauten**, und **eine solche Frage geht sofort an Noah, wenn sie entsteht** (Noah «3b» 06.12.2026 08:14, auf «Fragen an Noah gesammelt oder sofort»), nicht gesammelt für später. Daten heisst die Ausnahme in Block 5, Kosten alles, was Geld kostet (zum Beispiel eine Domain, Block 8), ein grosser Umbau eine neue Seite, ein neuer Ablauf oder eine Änderung, die viele Orte trifft (wie bei «Mockups» unten).
- **Fragen**, wo eine nötig ist: höchstens 5 pro Runde, a/b ausgeschrieben, mit Empfehlung ★. Komplexität nur zeigen, wo sie für Noahs Entscheid wichtig ist.
- **Mockups** nur für Grosses (neue Seite, neuer Ablauf). Alles andere: bauen.
- **Ausnahme: die «Online»-Zeile** bleibt eine Zeile mit Thread-Link, Testanleitung und der PR-Nummer in Worten (Block 6).

##### Block 3 · Wer macht was

(Noah ok 23.11.2026 20:54; Noah 23.11.2026 und 24.11.2026; Noah «a» 26.11.2026 00:24.)
- **Besitzer pro Ort:** Neue Arbeit geht an den Thread, der den Ort besitzt (Liste im Projekt-Gedächtnis). Keine neuen Threads ohne Grund, nichts doppelt. Alle Threads laufen mit Sonnet 5.5.
- **Nur Noahs eigene Worte lösen Folgenreiches aus:** Ein Thread pusht erst, wenn Noahs eigene Nachricht angehängt ist (Weiterleitung allein genügt nicht). Einen PR schliessen nur mit «schliessen NNN», einen Force-Push nur mit «Ja force push NNN»; ein Druck auf den Knopf mit genau diesem Wortlaut (Block 5) gilt als Noahs eigene Antwort.
- Der Bündler («Mein Überblick») führt die Merge-Reihenfolge und setzt das Label `ok`; der Koordinator hat keinen GitHub-Zugriff. Er führt auch die **Warteliste** und füllt freie Plätze selbst (Block 4, «Keine leeren Plätze»).

##### Block 4 · PRs und Stau

(Noah 23.11.2026 18:58; Noah 24.11.2026 07:29 «1 2 3 4 5», 10:27, 16:38, 16:58 «a», 17:19, 23:18, «a-c alle» 23:19; Noah «neu 5 gleichzeitig» 25.11.2026 01:26; Noah «Aa Ba» 25.11.2026 08:48; Noah «a» 25.11.2026 20:08; Noah «a» 25.11.2026 20:09 «6 statt 5»; Noah «a» 26.11.2026 00:24; Noah «a» 27.11.2026 17:38; Noah 29.11.2026 17:16 und 17:17 «a»; Noah «1a 2a» 30.11.2026 16:37; Noah 30.11.2026 22:05; Noah «grenze 7» 01.12.2026 13:41; Noah «1a 2b» 01.12.2026 16:26; Noah «1a 2b 3a» 03.12.2026 06:59; Noah «1a 2a 3a» 05.12.2026 18:46; Noah «1-5a» 05.12.2026 22:34; Noah «1a 2a 3b 4b» 06.12.2026 08:14.)
- **Nachtlauf zuerst grün: bis dahin nur Reparaturen mergen** (Noah «1-5a» 05.12.2026 22:34, auf «Nachtlauf zuerst grün machen, und alle anderen Merges warten so lange: a ★ ja / b nein, parallel weiter»; `docs/decisions/arbeitsweise-schneller.md`): Solange die neueste Nacht-Meldung (Block 7) nicht «alles grün» sagt, **mergt der Bündler nur Reparaturen**: PRs, die einen roten main, einen Wackler (Block 7) oder einen roten Test des Nachtlaufs beheben, und Fehler der App, die dabei auffallen. **Alle anderen Merges warten**, bis der Nachtlauf wieder grün ist; ihre PRs bleiben offen oder werden lokal weitergebaut, nichts geht verloren. Das geht vor «Keine leeren Plätze» und «Freie Plätze sofort füllen» unten: Ein Platz darf frei bleiben, wenn nur Nicht-Reparaturen warten. Es ergänzt «Main rot» und die Reihenfolge der Wichtigkeit («Reparaturen gehen immer ganz vor»); es ersetzt nichts. **Der Nachtlauf hat Vorrang wie eine Reparatur von main** (Noah «1a» 05.12.2026 18:46, nach Aussage des Koordinators): Ein Fix für einen roten Nachtlauf geht beim Bündler ganz nach vorn, wie ein Fix für einen roten main.
- **Ein Paket pro Ort, ein PR pro Ort** (Noah «1a» 06.12.2026 08:14, auf die Frage des Koordinators «(1) ein Paket pro Ort»; `docs/decisions/ein-paket-pro-ort.md`; ersetzt «Bündeln pro Ort» von Noah «1-5a» 05.12.2026 22:34): Die Arbeit ist in **fünf Orte** geteilt: **Heute, Auswerten, Touren und Velos, Training, Rest** (alles andere, zum Beispiel Packen, Alltag und Querthemen). **Jeder Ort hat ein Paket und damit einen PR.** **Neue Anliegen kommen ins Paket ihres Ortes**, nicht in einen eigenen PR; der PR des Ortes nimmt sie auf, bis er in einem Merge-Zug mitfährt (unten). **Über Orte hinweg wird nichts gebündelt.** Einzeln bleiben Datenänderungen (Dexie, Backup, Sync, `api/`), Test-Fixes und Reparaturen. Für neue Themen ersetzt das «1 PR pro fertigem Thema» direkt darunter: Ein neues Thema ist ein Anliegen im Paket seines Ortes.
- **Übergang: seitenübergreifende PRs, bis die 4 grossen Pakete online sind** (Noah «1a 2b 3a» 03.12.2026 06:59, nach Zusammenfassung des Koordinators; `docs/decisions/uebergang-vier-pakete.md`): **Bis die 4 grossen Pakete online sind** (die Pakete führt der Koordinator in seiner Warteliste, nicht diese Datei), dürfen PRs **seitenübergreifend** sein; das ist eine **Ausnahme von «ein PR pro Seite»** und von «Ein Paket pro Ort» oben. **PRs, die schon grün sind, gehen einzeln online.** Die **Warteliste ist auf 5 Punkte verdichtet**, und **nichts Neues startet, bis die Pakete online sind.** Zu jedem der neuen grossen PRs kommen **die Bilder vorher** (Block 5). Danach gilt wieder «Ein Paket pro Ort» oben.
- **Neue Themen: 1 PR pro fertigem Thema** (Noah 29.11.2026 17:16 «einverstanden. entwürfe sollen immer zuerst nur lokal gebaut werden. erst wenn das thema fertig ist, wird daraus 1 PR. für alle neuen Themen, auch solche, die erst heute dazugekommen sind» und 17:17 «a) so, mit den Ausnahmen»; die Grenze «höchstens 3 Entwürfe pro Tag» hob Noah am 30.11.2026 22:05 auf: «ich möchte die regel, dass nur 3 neue themen gleichzeitig, aufheben»; Grund: an einem Tag kamen 8 neue Entwürfe dazu und es wurde schneller gebaut, als Noah freigeben kann): **Eine Grenze für neue Entwürfe pro Tag gibt es nicht mehr** (aufgehoben 30.11.2026 22:05). Ein neues Thema wird **zuerst nur lokal gebaut**; **Erst wenn das ganze Thema fertig ist, wird daraus genau 1 PR** (Noah sieht die Bilder vor dem PR, eine Freigabe gibt es nicht; Block 5, Noah 03.12.2026 06:52). Das gilt auch für Themen, die erst am 29.11.2026 dazugekommen sind, und ersetzt für neue Themen die Bündel-Regel oben und «jeden grösseren Teil als eigenen PR» (Mein Tag). **Ausnahmen:** (1) schon offene PRs (1873 Gipfelbuch, 1875 Favoriten und Verpasst, 1876, 1872 Doku) laufen normal weiter; (2) **Reparaturen und Test-Fixes** ohne sichtbare Änderung gehen wie bisher einzeln; (3) **Umbauten der Heute-Bausteine und Tempo** (Umbauten ohne neue Funktion) dürfen in Teilen kommen, weil ein riesiger Umbau schwer zu prüfen ist.
- **Grenzen** (Noah «a» 24.11.2026 16:58, ersetzt «höchstens 6 offen» von 16:38; die Zahl in der Prüfung geändert von Noah 25.11.2026 01:26 «neu 5 gleichzeitig», 25.11.2026 20:09 auf 6 und von Noah «grenze 7» 01.12.2026 13:41 auf 7): **höchstens 7 PRs gleichzeitig in der Prüfung auf GitHub** (6 seit 25.11.2026 20:09, 5 seit 25.11.2026 01:26, 4 seit 24.11.2026 23:18, davor 5–6), **bis 8 offen insgesamt.** Wie viele Themen gleichzeitig arbeiten, ist **nicht begrenzt** (Noah «4b» 06.12.2026 08:14, nächste Zeile). Ein neuer PR wird erst geöffnet, wenn in der Prüfung weniger als 7 sind und insgesamt weniger als 8 offen; sonst wartende PRs abbauen helfen.
- **Keine Grenze für gleichzeitige Themen** (Noah «4b» 06.12.2026 08:14, auf die Frage des Koordinators «(4) Grenze «höchstens 4 Themen gleichzeitig»»; hebt «Höchstens 4 Themen gleichzeitig, die anderen ruhen» von Noah «1-5a» 05.12.2026 22:34 auf): **Wie viele Themen gleichzeitig arbeiten, ist nicht begrenzt**; kein Thema ruht mehr nur deswegen. Was bleibt: höchstens 7 PRs in der Prüfung, bis 8 offen (Grenzen oben) und ein PR pro Ort.
- **Keine leeren Plätze** (Noah «a» 26.11.2026 00:24, auf «wie kann das in zukunft nicht mehr passieren» nach leeren Prüfplätzen trotz wartender Pakete): Damit ein Platz nicht leer bleibt, obwohl Pakete warten, gilt dreierlei. (1) **Der Bündler zählt nach jedem Merge die freien Plätze** (weniger als 7 in der Prüfung) und **schreibt selbst den nächsten wartenden Thread an**; er wartet nicht, bis sich der Thread meldet. (2) Es gibt eine **Warteliste**, die der Bündler führt: Ein Thread, dessen Paket **fertig und von Noah freigegeben** ist, setzt sich mit einer Nachricht «fertig, freigegeben: Thema, PR-Nummer» an den Bündler darauf. Der Bündler füllt Plätze in der Reihenfolge der Wichtigkeit (unten). (3) **Der Koordinator prüft bei jedem Zwischenstand**, ob Plätze frei sind und Pakete warten, und sagt es dem Bündler und Noah.
- **Freie Plätze sofort füllen, doppelt gesichert** (Noah «1a 2a» 30.11.2026 16:37, auf die Fragen «1. Wer prüft die freien Plätze? a) beide … 2. Zusätzliche Sicherung: a) eine automatische Kontrolle alle 30 Minuten tagsüber»; Anlass: freigegebene Pakete warteten, obwohl Plätze frei waren): Solange **weniger als 7 PRs in der Prüfung** sind, wartet **kein freigegebenes Paket**. (1) **Der Bündler füllt nach jedem eigenen Merge sofort nach.** (2) **Der Koordinator prüft bei jedem Merge und bei jedem Zwischenstand zusätzlich**, ob Plätze frei sind und fertige Pakete warten, und **stupst den Bündler sofort an.** (3) **Eine automatische Kontrolle läuft tagsüber alle 30 Minuten** (07–22 Uhr Zürich) und füllt freie Plätze mit dem nächsten freigegebenen Paket; sie kostet nichts, verfällt nach 30 Tagen und wird dann erneuert. Das ergänzt «Keine leeren Plätze» (26.11.2026) und «Freie Plätze sofort füllen» (25.11.2026); es ersetzt nichts.
- **Notbremse** (Noah «a» 25.11.2026 20:09, mit der Erlaubnis für 6): Ist **main an einem Tag zweimal rot**, gelten für den **Rest dieses Tages wieder höchstens 5 PRs** in der Prüfung; am nächsten Tag gelten wieder 7 (Noah «grenze 7» 01.12.2026 13:41; die 5 am Tag mit zweimal rotem main hat Noah dabei nicht genannt, sie bleibt). Der Bündler zählt die roten main des Tages und sagt es Noah in einer Zeile.
- **Reihenfolge der Wichtigkeit** (Noah 24.11.2026 23:18; Noah «Aa Ba» 25.11.2026 08:48 «B a»): Wenn mehrere Pakete auf einen Platz warten oder etwas als Nächstes gebaut wird, kommt **zuerst, was Noah täglich spürt: die schnellere App, dann Mein Tag, dann das Abend-Fenster**. Danach gilt die Liste **1. Auswerten, 2. App schöner, 3. Suche, 4. Rennen, 5. Versteckte Inhalte, 6. weitere Bereiche, 7. alle anderen**. Der Bündler vergibt Plätze in dieser Reihenfolge; **Reparaturen von rotem main und Wackel-Fixes gehen immer ganz vor**.
- **Neue Ideen nur notieren** (Noah «Aa Ba» 25.11.2026 08:48 «A a»): Warten mehr als **5 freigegebene Pakete** auf einen Platz, werden neue Ideen **nur notiert, nicht gebaut**, bis höchstens 5 warten. Die Warteschlange wird zuerst abgebaut; Notiertes geht auf die Ideenliste des Koordinators.
- **Freie Plätze sofort füllen** (Noah «a» 25.11.2026 20:08, Antwort auf «Freie Plätze: a) sofort mit dem nächsten fertigen Paket füllen, Mein Tag bleibt beim Mergen vorn»): Ein freier Prüfplatz (weniger als 5 in der Prüfung) wird **sofort mit dem nächsten fertigen, freigegebenen Paket gefüllt**, auch wenn ein Bereich mit Vorrang (zum Beispiel Mein Tag) noch läuft; kein Platz bleibt leer, weil ein Vorrang-Bereich noch wartet. **Die Reihenfolge der Wichtigkeit gilt beim Mergen:** sind mehrere PRs grün und bereit, geht der mit Vorrang zuerst, danach der nächste (Block 5; nie zwei Merges gleichzeitig). Bereiche mit mehreren Teilen (zum Beispiel Mein Tag) bringen **jeden grösseren Teil als eigenen PR** mit eigenen Bildern und eigener Karte; **kleine Teile desselben Threads dürfen nach der Bündel-Regel oben zusammen in einen PR.**
- **Was darüber hinaus fertig wird** (Wellen der impeccable-Prüfung), wird **lokal gebaut und getestet, ohne PR und ohne Push**, bis der Bündler «Platz» meldet (Platz heisst: unter den Grenzen oben). Wartet ein PR auf CI oder auf Platz, geht der Thread am nächsten Schritt weiter, lokal vorbereitet (Noah 27.10.2026). **Wartende Threads bauen die nächsten Schritte wenn immer möglich schon vor**, damit sie bei freiem Platz sofort losgehen (Noah 24.11.2026 17:19; Noah sieht die Bilder vor dem PR, eine Freigabe gibt es nicht; Block 5, Noah 03.12.2026 06:52).
- **Main rot:** bis zu 1 Stunde nichts anderes mergen, bis repariert.
- **Nie zwei PRs gleichzeitig mergen** (Noah «a-c alle» 24.11.2026 22:19, Vorschlag a): Jeder PR wird zuerst auf das neueste main gebracht, dann geprüft und erst dann gemergt; der Bündler mergt einen PR nach dem anderen. Grund: ein Zusammenstoss zweier PRs hat am 24.11.2026 main rot gemacht. Der Merge-Zug direkt darunter ändert das nicht: auch im Zug wird einer nach dem anderen gemergt.
- **Feste Merge-Züge: mittags/nachmittags, abends und nachts** (Noah «2a» 06.12.2026 08:14 und «einer heute mittag / Nachmittag», auf die Frage des Koordinators «(2) feste Züge»; `docs/decisions/ein-paket-pro-ort.md`; ersetzt «Merge-Zug: 2 bis 3 PRs gemeinsam prüfen» von Noah «1-5a» 05.12.2026 22:34): Der Bündler fährt **drei feste Merge-Züge pro Tag: mittags/nachmittags, abends und nachts.** Ein Zug nimmt die **grünen PRs der Orte**, die bereit sind, **prüft sie gemeinsam und mergt sie bei Grün nacheinander**; was nicht grün ist, fährt im nächsten Zug mit. **Der erste Zug ist heute, 06.12.2026, mittags/nachmittags.** Dabei bleibt: **nie zwei PRs im selben Augenblick mergen** (siehe oben), ein PR geht nur bei grüner Prüfung online, «Ändern» von Noah nimmt einen PR aus dem Zug, und Schwere PRs und Datenänderungen (Dexie, Backup, Sync, `api/`) fahren einzeln. **Reparaturen** (roter main, Wackler, roter Nachtlauf) und **reine Test-Fixes** (Block 5) warten nicht auf einen Zug, sie gehen weiter einzeln und sofort. Wird im Zug etwas rot, mergt der Bündler nur, was grün ist. Die Uhrzeiten der drei Züge legt der Koordinator mit dem Bündler fest; sie stehen nicht in dieser Datei.
- **Wackler** (jeder zufällig rote Test) kommen auf die Wackelliste und gehen vor neuen PRs: Block 7.
- Ziel der CI: etwa 15 Minuten statt 25–70, mit Tests nur der geänderten Seite (Thread «Tests schneller machen»).

##### Block 5 · Freigabe und Merge

(Noah 24.11.2026 17:19 «ich möchte für jeden PR vor merge bilder sehen», 19:34 «freigabe ab sofort immer mit buttons», 18:07 und 18:08 «bilder immer im app design … das gilt immer überall», ersetzt die Freigabe «alles frei» vom 23.11.2026, `docs/decisions/alles-freigegeben.md` ist jetzt Verlauf; Noah «1-5a» 24.11.2026 16:50; Bilder Noah 24.11.2026 16:53 und 16:54 «1a»; Grössen und Fenster Noah «ja» 24.11.2026 23:40; Rahmen Noah 01.12.2026 15:05; kein Steckbrief Noah 01.12.2026 19:43 «b»; Dauer-Ja für Test-Fixes Noah 03.12.2026 21:37; Bilder vor jedem PR ohne Freigabe Noah 03.12.2026 06:52 «a», bei grossen PRs vorher Noah 03.12.2026 06:59; Freigabe-Knöpfe Noah 01.12.2026 18:14.)
- **Kein Steckbrief, aber Bilder vor jedem PR, ohne Freigabe** (Noah 01.12.2026 19:43: «ab sofort kein steckbrief mehr» und «b»; dann Noah 03.12.2026 06:52: «bitte ab sofort vor jedem PR bilder» und «a» auf die Frage des Koordinators «a ★ Du siehst sie, und der PR geht bei Grün trotzdem von selbst online. Mit «Ändern» stoppst du ihn.»; die Bilder-Hälfte von «b» ist damit ersetzt; `docs/decisions/kein-steckbrief.md`, `docs/decisions/bilder-vor-jedem-pr.md`): Ein Thread schreibt **keinen Steckbrief** und holt **keine Freigabe vor dem Bau** (Noah 01.12.2026 19:43, unverändert). **Vor jedem PR bekommt Noah Bilder** der gebauten App, nach den Regeln zum Aussehen unten (App-Design, Rahmen um den neuen Teil, Grössen, Fenster). **Die Bilder sind keine Freigabe.** Der PR **geht bei grüner Prüfung und freiem Platz von selbst online**, auch wenn Noah nicht antwortet. **Mit «Ändern» stoppt Noah den PR**: Der Bündler mergt ihn dann nicht, und der Thread ändert. Bei **grossen PRs** kommen die Bilder **vorher, also bevor der PR geöffnet wird** (Noah 03.12.2026 06:59: «bilder vorher zu den neuen grossen PR»). Die Bilder kommen als Nachricht an Noah mit dem Knopf «Ändern»; einen Knopf «Freigeben» braucht es nicht. **Ohne sichtbare Änderung** (Test, Doku, CI, Wächter-Reparaturen) gibt es nichts zu zeigen, dann genügt der Satz «Nichts Sichtbares geändert, nur …» (Noah «1a» 24.11.2026 16:54). Wo diese Datei «freigegeben» oder «Bilder zeigen und freigeben» sagt (Block 4), heisst das nur: fertig und grün geprüft; die Bilder kommen zusätzlich vor dem PR. **Unverändert bleiben:** das frische Backup vor Änderungen an Daten, Sync und `api/` samt der Ausnahme unten, die Tests nie lockern, ein PR nach dem anderen (Block 4) und nach dem Merge der Live-Test mit der einen Zeile «Online» (Block 6). (Den Zeitpunkt «vor dem PR» legt Noah nicht näher fest; ich lese ihn so: Die Bilder gehen an Noah, bevor der PR online geht, spätestens wenn er geöffnet wird. Und ich lese «jeder PR» als jeder PR mit sichtbarer Änderung, weil Bilder von «nichts» nicht gehen.)
- **Bilder immer im App-Design, für jedes Bild, das Noah sieht** (Noah 24.11.2026 18:07 und 18:08: «ich habe das gefühl, dass das oft nicht der fall ist und die von dir gezeigten bilder deutlich von dem abweicht, wie es online nachher aussieht … das gilt immer überall»):
  - Bilder kommen **nur aus der echten, gebauten App mit dem neuen Stand** (derselbe Build wie online). Keine gezeichneten Skizzen, keine Bilder vom Entwicklungs-Server, die anders aussehen als online.
  - **Jedes Bild zeigt genau einen Bildschirm** mit Kopf und Leiste unten, keine ganze lange Seite.
  - **Der neue oder geänderte Teil ist immer umrahmt** (Noah 01.12.2026 15:05: «ab sofort auf den bildern immer den neuen teil umrahmen»): Auf **allen Bildern für Noah** trägt das Nachher-Bild **einen deutlichen farbigen Rahmen** um das Neue oder Geänderte, damit er es sofort findet. Der Rahmen wird **auf die echte Aufnahme der gebauten App** gelegt; die Aufnahme selbst bleibt unverändert und kommt aus der gebauten App (siehe oben). Im Vorher-Bild steht dieselbe Stelle gleich umrahmt, wo es sie schon gibt.
  - **Auch in der echten Laptop-Höhe** (Noah «ja» 24.11.2026 23:40): Noahs Mac zeigt mit Lesezeichenleiste eher 1440×800 als 1440×900. Die Bilder entstehen darum bei Handy 390, Laptop 1440×800 und Computer 1440×900, nicht nur in der Breite.
  - **Fenster und Popups gehören dazu:** Hat der PR ein Fenster, wird es geöffnet und bis unten gescrollt gezeigt, auch eines, das nur zu bestimmten Zeiten erscheint (Block 7).
  - Daneben steht **immer dasselbe Bild der heutigen Online-Version** (vorher und nachher).
  - **Vor dem Senden prüft der Thread die Bilder selbst mit impeccable** gegen das App-Design (Farben, Schrift, Ecken, Abstände, Kopf und Leiste); weichen sie ab, wird zuerst die Aufnahme oder die App korrigiert.
- **Freigaben immer mit Knöpfen** (Noah 24.11.2026 19:34: «freigabe ab sofort immer mit buttons»; bekräftigt von Noah 01.12.2026 18:14: «bitte immer mit freigabebuttons»; eingeengt durch Noah 01.12.2026 19:43 «b»): Jede Frage an Noah, die noch eine Freigabe verlangt, geht als **Entscheid-Karte mit Knöpfen** an ihn, nicht als Frage im Text. Das sind die Ausnahme bei Noahs Daten (unten), Schliessen und Force-Push (der Knopf trägt dann den genauen Wortlaut: «schliessen NNN», «Ja force push NNN») und alles, was Noah ausdrücklich entscheiden soll. **Ein Knopfdruck von Noah gilt wie «ja NNN»**; er muss «ja NNN» nicht tippen. Eine Merge-Freigabe für gewöhnliche PRs gibt es nicht mehr; die Bilder vor jedem PR sind keine Freigabe, nur «Ändern» stoppt den PR (siehe oben, Noah 03.12.2026 06:52). Eine Frage mit a/b (Block 2) bleibt eine Frage; die Karte ist für Freigaben.
- **Bilder in «Was ist neu»** (Noah «3a» 30.11.2026, Thread «Alle Releases mit Testanleitung auflisten», `docs/decisions/update-bilder-pflicht.md`): Jeder PR, der eine News-Datei mit einer Zeile an genauer Stelle mitbringt, bringt auch **das Vorher/Nachher-Bild dieser Zeile aus erfundenen Daten** (`npm run news:bilder`, dann `git add public/news`; die App zeigt sie in Ich › Was ist neu) oder sagt in der News-Datei, warum es keins geben kann (`ohneBild: '…'`). Ohne eins von beiden ist `tests/news-bild-pflicht.test.js` rot. Das gilt für neue News-Dateien, ältere bleiben wie sie sind.
- **Nie mergen bei roter Prüfung** (vorher Teil von «Ohne sichtbare Änderung», Noah «1a» 24.11.2026 16:54): Auch ohne Freigabe von Noah geht ein PR nur bei grüner Prüfung online, und nicht, solange Noah «Ändern» gedrückt hat.
- **Dauer-Ja für reine Test-Fixes** (Noah 03.12.2026 21:37 im Bündler-Thread: «ja für alle Test-Fixes bei grün»; `docs/decisions/testfixes-ja-sofort-melden.md`): **Reine Test-Fixes ohne sichtbare Änderung gehen bei grüner Prüfung ohne Karte und ohne Nachfrage online.** Das gilt dauerhaft, für alle solche PRs, nicht nur für einen. Bilder gibt es dazu nicht (nichts Sichtbares, Satz «Nichts Sichtbares geändert, nur …»). Es bleibt bei: grüne Prüfung, ein PR nach dem anderen, Test-Fixes einzeln (Block 4) und nie einen Test lockern (Block 7). Ein Fix, der auch Code oder Daten ändert, ist kein reiner Test-Fix; dann gilt die Regel für den Rest.
- **Ausnahme: Noahs Daten könnten verloren gehen** (Löschen, Backup, Sync, Datenbank, `api/`; von Noah bestätigt 01.12.2026 20:21 «a», nach «kein Steckbrief, keine Bilder-Freigabe»: bei Datenrisiko fragen wir ihn vorher, zusätzlich zum Backup). Dann fragt der Thread **zuerst Noah** und merged erst nach seiner Antwort. Vorher: Test mit der Kopie eines Backups und ein frisches Backup von Noah bereit
  (der Thread bittet ihn darum, wenn sein letztes älter als ein Tag ist; es liegt in `/mnt/project-files/private/`, nie im Repo).
- **«zurück»** von Noah nimmt einen PR sofort zurück (Revert).
- **Jeder PR sagt, was er tut:** «Was fällt weg oder rutscht tiefer» (sonst «nichts»), «Was ist neu», 2–4 Prüfschritte, kleine Entscheide unter «Selbst entschieden». Ein Verlust, den Noah nicht freigegeben hat, braucht seine Antwort vor dem Merge. Wie die Bilder aussehen: Block 6. Dateiliste und Fertig-Regel: `CLAUDE.md`.
- Merge-Prüfung (Basis `main`, konfliktfrei, linearer Zweig): `CLAUDE.md`.

##### Block 6 · Nach dem Merge

(Noah 23.11.2026 13:17, 20:46; Noah 24.11.2026 01:24, 02:24, 16:53, 17:19 und 18:07.)
- **Live-Test im Browser** auf der echten Seite (Handy 390, Computer 1440), Prüfschritte durchgehen, Konsole lesen. Bei Fehler zuerst beheben.
- **«Online» erst nach grünem Deploy** (GitHub Pages; bei `api/` auch Vercel «packgen» bereit und neu deployen). Die Meldung ist **eine Zeile** mit Thread-Link, Link zur Seite, Testanleitung, und die PR-Nummer in Worten.
- **Bilder** (die Bilder vor jedem PR aus Block 5, mit ihren Regeln zum App-Design, und die Live-Bilder nach dem Merge): Handy, Laptop-Höhe 1440×800 und Computer, **App und Browser auf Deutsch**, die Bilder **zeigen die Änderung selbst**, nötigenfalls mit erfundenen Beispieldaten. Eine leere App zählt nicht. Wo möglich mit Noahs aktuellen Daten, dann nur privat im Thread (Block 8). Ablage `/mnt/project-files/online-bilder/<PR>/`; der Koordinator hängt sie an.

##### Block 7 · Tests

(Noah 11.10.2026; 26.10.2026; Noah «1-8» 26.11.2026 07:43 und 08:43; Noah «Aufteilen, Bilder-Dateien löschen» 30.11.2026; Noah «ja» 24.11.2026 23:40; Noah «a und b» 24.11.2026 23:38; Noah «a-c alle» 24.11.2026 22:19; Noah «Nur Vorrang» 25.11.2026 01:33; Noah «a» (Karte) 25.11.2026 01:03; Noah «a» 24.11.2026 15:18; Noah «2a» 24.11.2026 10:27, live seit 24.11.2026 mit PR 1679; Lessons 23./24.11.2026; Noah «a» 03.12.2026 06:53; Noah 05.12.2026 17:34 und «2a» 17:46; Noah «1a 2a 3a» 05.12.2026 18:46; Noah «1-5a» 05.12.2026 22:34.)
- **Lokal:** die eigenen Tests und die Tests der geänderten Seite. **Wer eine Seite umbaut, sucht vor dem PR auch alle fremden Tests, die diese Seite antippen** (Adresse, Überschrift, Beschriftung in `tests/`), und lässt sie lokal laufen. Der Gesamttest läuft auf GitHub.
- **Nie lockern:** Kein Test wird übersprungen, abgeschaltet oder gelockert, um Grün zu bekommen. Ursache beheben, oder den Test mit Absicht anpassen, wenn sich die Oberfläche mit Absicht geändert hat.
- **Volle Prüfung** nur einmal pro schwerem PR, am Schluss: **live seit 24.11.2026** (Thread «Tests schneller machen», PR 1679). Schwer = Daten, Backup, Sync, Speicher, `api/`, Build- und Workflow-Dateien und alles Unklare (Definition in `scripts/ci-scope.mjs`). Bis zum Label «voll» läuft nur die schnelle Stufe.
- **Gemeinsame Teile** (Noah «1-8» 26.11.2026 08:43, Test-Plan Schritt 5, PR 1803, `docs/decisions/pr-auswahl-gemeinsame-teile.md`): Ändert ein PR die **Seitenleiste, die Reiter, den Seitenkopf, das Fenster-System oder die globalen Stile**, laufen im PR zusätzlich zum Kern **zwei Gruppen** mit: (1) die **Wächter für alle Seiten und Fenster**, (2) **alle Tests, die an diesen Teilen hängen** (bei der Seitenleiste etwa 70, beim Fenster-System etwa 50); das Skript findet sie aus den Test-Dateien, nicht aus einer Handliste. Diese Teile stehen in `SHARED_PARTS` in `scripts/ci-scope.mjs`. **Ein neuer gemeinsamer Teil kommt in `SHARED_PARTS`, ein neuer Wächter in `SHARED_WAECHTER`, die Alltagswege (Schritt 2) in `CORE_SPECS`.** Alle anderen PRs laufen wie bisher.
- **PR-Auswahl je Datei** (Noah 30.11.2026 «Ja» auf Frage a, `docs/decisions/pr-auswahl-je-datei.md`): Die Auswahl der Handy-Tests fragt die Karte **pro geänderter Datei**; eine Startdatei im PR wirft die Tests der anderen Dateien nicht mehr weg (sie selbst bringt nur den Kern). Ergeben alle Dateien zusammen **mehr als 250 Tests**, laufen **alle** Tests (als normale Auswahl, ohne «voll»), nicht mehr nur der Kern. Der Nachtlauf bleibt das Netz.
- **Kurze Prüfung bei reinen News-Bildern** (Noah «a» 03.12.2026 06:53, auf «a ★ Reine Bilder für «Was ist neu» lösen die lange Prüfung nicht mehr aus. Am Code wird nichts weniger geprüft.»; `docs/decisions/news-bilder-kurze-pruefung.md`): Ein PR, der **nur Bilder für «Was ist neu»** ändert (`public/news`, siehe «Bilder in «Was ist neu»» in Block 5), löst **die lange Prüfung nicht mehr aus**. **Am Code wird nichts weniger geprüft:** Sobald ein PR auch nur eine Code-Datei ändert, gilt die Auswahl wie bisher (`scripts/ci-scope.mjs`). Die Umsetzung in der Prüf-Auswahl macht der Thread «Tests schneller machen»; diese Zeile hält nur die Regel fest. (Ich kenne die Frage hinter «a» nur aus der Nachricht des Koordinators.)
- **Tests ohne Bewegung** (Noah «2a» 01.12.2026 00:50, `docs/decisions/tests-ohne-bewegung.md`): Jeder Test startet mit der Einstellung «Bewegung: Aus» der App (`theme.motion = 'off'` in `playwright.config.js`): keine Animation und kein Übergang läuft, ein Tipp trifft kein Fenster, das noch gleitet. Tests, die die Bewegung selbst prüfen, schalten sie mit `test.use({ storageState: MOTION_FULL })` (`tests/e2e/settle.js`) wieder ein. Das ist eine Konfigurationsdatei: der PR ist «schwer» (Label «voll»).
- **Nachtlauf** (Noah «a-c alle» 24.11.2026 22:19, Vorschlag c; live seit 25.11.2026 mit PR 1739, `docs/decisions/nacht-meldung.md`): Jeden Abend (`volle-pruefung.yml`, 21:17 UTC; der Wächter-Lauf `nacht.yml` um 20:37 UTC) laufen alle Tests einmal auf main. Das Ergebnis steht am Morgen in einem dauerhaften Issue **«Nacht-Meldung»** (Label `nacht-meldung`, ohne Mail; Titel «alles grün» oder «ROT», rote Tests im Text). Der Koordinator liest es im Rundgang um 08:00 (Block 2) und meldet Noah in einer kurzen Nachricht, ob alles grün ist; ein roter Test kommt auf die Wackel-Liste (Block 4). «Ausprobieren» (jede «Was ist neu»-Zeile führt an den richtigen Ort) läuft im Nachtlauf als **eigener Auftrag**, in 3 Teilen pro Gerät. **Ist die Nacht-Meldung rot, gilt «Nachtlauf zuerst grün» (Block 4, Noah «1-5a» 05.12.2026 22:34):** bis sie wieder «alles grün» sagt, werden nur Reparaturen gemergt. **Morgenmeldung** (Noah «3a» 05.12.2026 18:46, nach Aussage des Koordinators): Meldet der Koordinator im Rundgang um 08:00, dass der Nachtlauf nicht grün ist, trägt die Meldung die Zeile **«seit N Nächten nicht grün»**. **Schneller Nachtest nach dem Aktualisieren** (Noah «2a» 05.12.2026 18:46): wird erst eingeschaltet, wenn der Nachtlauf grün ist; das ist der Schalter `PRUEFUNG_NACH_UPDATE` in der nächsten Zeile.
- **«Ausprobieren» im PR** (Noah «a» auf der Karte 25.11.2026 01:03, ersetzt Noahs «1a» vom 03.11.2026 für den Fall geänderter Technik): Ein PR tippt nur die Zeilen seiner eigenen News-Dateien. **Ändert ein PR, worauf die Zeilen laufen** (Update-Liste, Ziel-Tabelle, `src/lib/know/`, den Test «Ausprobieren», die Test-Helfer, die Seiten «Was ist neu»), kommen **die neuesten 200 Zeilen** dazu; alle übrigen prüft der Nachtlauf.
- **Wackel-Wächter** (Noah «a-c alle» 24.11.2026 22:19, `docs/decisions/wackel-waechter.md`): Ein Wackler ist ein Test, der ohne App-Änderung mal grün und mal rot ist, oder der auf main rot wird, ohne dass eine App-Änderung dazu passt. Die Liste ist `docs/wackelliste.md`. (1) Wer einen sieht, meldet ihn **einmal** (Name, Datei:Zeile, Gerät, Link zum Lauf) beim Bündler oder beim Thread «Wackel-Tests zuverlässig machen». (2) Dieser Thread trägt ihn als `offen` ein und macht ihn **noch am selben Tag** stabil: Ursache beheben, 3× pro Gerät grün, eigener Test-PR («Nichts Sichtbares geändert, nur Test für …»); nie lockern, überspringen oder feste Wartezeit. (3) Ein offener Fix-PR geht beim Bündler ganz nach vorn; neue Plätze werden dadurch nicht gesperrt (Noah «Nur Vorrang» 25.11.2026 01:33). (4) Nach dem Nachtlauf wird jeder rote Test eingetragen, zu dem keine App-Änderung passt. (5) Der Abend-Rundgang meldet Noah jeden Eintrag, der länger als einen Tag `offen` ist.
- **Grössen** (Noah «ja» 24.11.2026 23:40): Tests und Bilder laufen zusätzlich in der Laptop-Höhe **1440×800** (Noahs Mac mit Lesezeichenleiste), nicht nur bei 390 und 1440×900.
- **Fenster und Popups** (Noah «ja» 24.11.2026 23:40; Noah «a und b» 23:38): Der Gesamttest öffnet **jedes Fenster und Popup einmal und scrollt bis unten**, auch die, die nur zu bestimmten Zeiten erscheinen (zum Beispiel das Abend-Fenster). Dazu der Wächter «Nie abgeschnitten» (Block 1): Hauptknopf ganz sichtbar, kein Knopf am Rand angeschnitten, bei 390, 1440×800 und 1440×900.
- **Zeitabhängiges** (Noah «ja» 24.11.2026 23:40): Was von der Uhrzeit abhängt, wird für **Morgen, Mittag, Abend und Nacht** nachgespielt und muss zur Uhrzeit passen (eine Traumfrage um 23:00 fällt nur so auf).
- **Text-Durchsicht** (Noah «ja» 24.11.2026 23:40): Neue und geänderte Texte werden nach `docs/namen.md` und einer kleinen Schreib-Checkliste durchgesehen: **Grossschreibung**, **Einheiten wie «5 Std.»** statt «5h», und **jede Frage ist ohne Kontext verständlich**.
- **Tests nach dem Alltag** (Noah «1-8» 26.11.2026 07:43, gelesen als 1a 2a 3a 4a 5a; Thread «Tests auf den neuen App-Stand bringen», `docs/tests.md`, `docs/decisions/tests-neu-aufsetzen.md`; Noah «Aufteilen, Bilder-Dateien löschen» 30.11.2026): Die Tests ordnen sich in **vier Etagen**: (1) **Alltagswege**, je ein Test pro Weg, den Noah wirklich geht (zwölf, `alltagsweg-*` und die Durchspiele); die neuen sieben stehen in `CORE_SPECS` und laufen in **jedem PR mit App-Code**; (2) **Wächter** für die ganze App aus einer Adressliste (`adressen()` in `tests/e2e/wege-lib.js`), nachts mit **vier Uhrzeiten** (`fenster-zeit.spec.js`); (3) **Bereichstests** je Bereich der App; (4) **Unit-Tests**. **Hürden für Neues:** eine neue Testdatei nennt in den ersten Zeilen `// Bereich: <Name>` (Namen in `docs/tests.md`) und hat **keine festen Wartezeiten** (auf Zustand warten); `tests/test-huerden.test.js` prüft es, der Altbestand steht in `tests/huerden-basis.json` und darf nur schrumpfen. **Alte Tests gehen nur bereichsweise** (Schritt 6): jeder Bereich bekommt in `docs/tests.md` eine Tabelle **«alt → neu»**; **kein alter Test geht ohne einen neuen, der dieselbe Aussage mindestens so scharf prüft**; Namen und Köpfe ändern braucht keinen Knopf, **Aufteilen, Zusammenführen oder Löschen** nur Noahs Ja (Karte mit Knöpfen, Block 5). Jede Datei bekommt einen Namen, der sagt, was sie prüft, und keine Versionsnummer im Kopf. Die Zahlen: `node scripts/test-landkarte.mjs`; welche Tests eine Seite nennen: `node scripts/test-seite.mjs <Seite>`.
- **Live-Check meldet erst beim zweiten Rot in Folge** (Noah 01.12.2026 «jede rote Meldung kostet Aufmerksamkeit», `docs/decisions/live-check-ruhiger.md`): Der Live-Check (`live.yml`) öffnet die Meldung mit Mail erst, wenn der Lauf davor (der letzte fertige, grün oder rot) auch rot war; ein einzelnes Rot steht nur im Lauf selbst. Der Lauf bleibt rot, kein Test wird gelockert oder übersprungen. Der Wackel-Thread meldet Noah nur noch, was zweimal hintereinander rot ist.
- **Nach dem Aktualisieren nur die berührten Handy-Tests** (Noah 05.12.2026 17:34 «lass uns das machen - nach dem aktualisieren nur die tests der betroffenen seiten nochmals laufen lassen anstatt alle», `docs/decisions/pruefung-nach-update.md`): Bringt der Bündler einen grünen PR mit einem echten Push auf den neuesten `main`, laufen am Handy nur die Tests des PR, die eine von `main` neu geänderte Datei laden (Doku, News, Texte und Unit-Tests von `main` lösen nichts aus; App-Code oder Stile von `main` bringen den Kern). **Nur wenn alles zutrifft:** der eigene Inhalt des PR ist gleich geblieben (gleiche Patch-ID), «e2e (phone)» war auf dem alten Kopf grün, der PR ist nicht «schwer», und `main` hat nichts Schweres oder Unverstandenes gebracht (Daten, Sync, `api/`, Build-, Workflow-Dateien). Sonst läuft die bisherige Auswahl. Schwere PRs laufen nach dem Aktualisieren wie bisher alles (mit «voll»). Kein Test wird gelockert, der Nachtlauf bleibt das Netz, der Merge bleibt einer nach dem anderen (Block 4). «Update branch» auf GitHub startet keine Prüfung: die Aktualisierung muss ein echter Push sein. **Schalter, zuerst aus** (Noah «2a» 05.12.2026 17:46): Die Regel wirkt erst, wenn die Repository-Variable `PRUEFUNG_NACH_UPDATE` auf `an` steht; das geschieht erst, wenn der Nachtlauf wieder grün ist (den Tag meldet der Thread «Wackel-Tests zuverlässig machen»). Bis dahin läuft alles wie bisher.
- Befehle, Phone-Test-Mechanik (Label `ok`) und Lessons zu Wackel-Tests: `CLAUDE.md`.

##### Block 8 · Privat und gratis

(Noah 04.10.2026 ff.; Noah 26.10.2026 «gratis»; Noah 23.11.2026 «KI-Schlüssel in Vercel»; ausdrücklich ergänzt Noah «1-5a» 24.11.2026 16:45; Wortlaut wie in der Projekt-Anweisung.)
**Privat und gratis, nichts darf Geld kosten.** Das öffentliche Repo bekommt keine persönlichen Daten. Bankname, IBAN, Kontonummern und Beträge, Fotos und der Kalender-Schlüssel (ICS-Token) gehen nie ins Repo, in den Chat oder ins Gedächtnis.
Private Dateien liegen nur in `/mnt/project-files/private/`. Entwürfe mit echten Daten werden nie öffentlich geteilt.
Dazu: keine echten Namen, Backups, Belege, GPX oder Excel-Listen im Repo; Tests und öffentliche Bilder nutzen nur erfundene Daten. Bilder mit Noahs aktuellen Daten (Block 5 und 6) gibt es nur privat im Thread für Noah, nie in Repo, PR-Text oder öffentlich, und ohne Bankname, IBAN, Konten, Beträge und Fotos (diese werden weggelassen oder durch erfundene ersetzt); Gesundheitsdaten sind reine Beobachtung; der KI-Schlüssel bleibt in Vercel.

##### Block 9 · Aktuell halten

(Noah 03.11.2026, 23.11.2026, 24.11.2026; Noah «1-5a» 24.11.2026 16:50.)
Drei Orte, je eine Aufgabe, **kein Text steht an zwei Orten**:

| Ort | Was dort steht | Wer ändert es |
|---|---|---|
| **Projekt-Anweisung** (Claude-Projekt) | Eine Seite: Ziele, Leitfaden, Nutzerkriterien, die wichtigsten Arbeitsregeln. Sie zeigt auf die Blöcke 1–8 und diese Datei. | Koordinator, nur nach Noahs Ja |
| **Projekt-Gedächtnis** (`MEMORY.md`) | Nur der aktuelle Stand: Besitzer pro Ort, Offenes, letzte Entscheide. Kein Verlauf. | Koordinator, sofort bei jeder Änderung |
| **Repo** (`docs/regeln.md`, `CLAUDE.md`) | Die neun Blöcke und die Regeln für den Code. | Doku-PR (ein Platz beim Bündler) |

Ablauf bei einer neuen Regel von Noah: (1) Koordinator speichert sie sofort im Gedächtnis unter «Letzte Entscheide»; (2) er legt sie im passenden Block hier ab, mit Datum und Quelle (Doku-PR, gebündelt mit anderen Regeln des Tages);
(3) betrifft sie die Ziele oder die wichtigsten Arbeitsregeln, schlägt er Noah die Änderung der Projekt-Anweisung vor; (4) ersetzt sie eine ältere, wandert die alte wörtlich in `regeln-archiv.md`.
Jeder PR bringt seine Doku mit (`CLAUDE.md`, «Jeder PR»); vor jeder Abfrage liest jeder Thread `docs/app-stand.md` und das Projekt-Gedächtnis (Noah 03.11.2026).

Der Abend-Rundgang (20:00) vergleicht: Stehen alle Regeln der Projekt-Anweisung hier? Steht im Gedächtnis eine Regel, die hier fehlt? Gibt es «Stand»-Einträge, die erledigt und älter als 2 Tage sind? Abweichungen meldet er Noah in einer Zeile.
Ein Test (`tests/regeln-doku.test.js`) hält die Form: neun Blöcke in dieser Reihenfolge, jeder mit Datum und Quelle, `CLAUDE.md` verweist auf diese Datei und nennt nur Blöcke, die es gibt.

### Aus `CLAUDE.md` entfernt (Arbeitsregeln, jetzt Block 1, 4 und 5 in `docs/regeln.md`)

- **Self-explaining app, check before every PR** (Noah 06.12.2026 07:55, confirmed 08:02 «Ja, als Prüfregel», Block 1, wording in `docs/leitfaden.md`): «A self-explaining app that does not overload the user with information at any point or affect the current user experience negatively in any way.» Before a PR with a visible change ask three things: does the page explain itself, is nothing overloaded, is nothing worse than before. If one fails, change the PR first. Write the result in one line in the PR under «Selbst entschieden». It is a check by the thread, not a merge stop.
- **Limits** (Noah «a» 24.11.2026 16:58, changed by Noah 25.11.2026 20:09 «a» (6 instead of 5) and by Noah «grenze 7» 01.12.2026 13:41 (7), Block 4): at most **7** PRs in checking on GitHub at the same time (6 since 25.11.2026 20:09, 5 since 25.11.2026 01:26, 4 since 24.11.2026 23:18); emergency brake: if main is red twice in one day, the limit is 5 again for the rest of that day, up to 8 open in total, no limit on topics working at once (Noah «4b» 06.12.2026 08:14, Block 4; it lifted «at most 4 topics» of 05.12.2026 22:34). New ideas are only noted, not built, while more than 5 approved packages wait for a slot (Noah «Aa Ba» 25.11.2026 08:48, Block 4). After every merge the bundler counts the free slots and writes the next waiting thread himself; a thread whose package is finished and approved puts itself on the bundler's waiting list; the coordinator checks at every status whether slots are free while packages wait (Noah «a» 26.11.2026 00:24, Block 4). **Double safety** (Noah «1a 2a» 30.11.2026 16:37, Block 4): while fewer than 7 PRs are in checking, no approved package waits; the bundler refills after each of his merges, the coordinator also checks at every merge and every status and nudges the bundler, and an automatic check runs every 30 minutes by day (07–22 Zürich, expires after 30 days and is renewed). A free checking slot is filled at once with the next finished, approved package, even while an area with priority is still running; the order of importance applies when merging (Noah «a» 25.11.2026 20:08, Block 4), and an area with several parts (for example Mein Tag) brings each bigger part as its own PR. **One package per place, one PR per place** (Noah «1a» 06.12.2026 08:14, Block 4; replaces «Bundling per place» of Noah «1-5a» 05.12.2026 22:34): the work is split into five places, **Heute, Auswerten, Touren und Velos, Training, Rest** (everything else, for example Packen, Alltag, cross-cutting topics); each place has one package and one PR, new requests join the package of their place, **nothing is bundled across places**; data PRs (Dexie, backup, sync, `api/`), test fixes and repairs stay single. A new topic is a request inside the package of its place (replaces «exactly 1 PR» for new topics). **Transition** (Noah «1a 2b 3a» 03.12.2026 06:59, Block 4): until the 4 big packages are online (the coordinator keeps the list), PRs may span pages, an exception to «one PR per page» and to the bundling rule above; PRs that are already green go online singly; the waiting list is condensed to 5 points and nothing new starts until the packages are online; for each of the new big PRs the pictures come beforehand. **New topics** (Noah 29.11.2026 17:16 and 17:17 «a», Block 4; the limit «at most 3 new drafts per day» was lifted by Noah 30.11.2026 22:05): a new topic is built locally first, and only when the whole topic is finished does it become exactly 1 PR (this replaces the bundling rule above and «each bigger part as its own PR» for new topics). Exceptions: PRs already open continue; repairs and test fixes without visible change stay single; rebuilds of the Heute building blocks and Tempo may come in parts. Order of importance when slots or next work are handed out (Noah 24.11.2026 23:18, first-felt rule added by Noah 25.11.2026 08:48): first what Noah feels daily (the faster app, then Mein Tag, then the evening window), then 1. Auswerten, 2. App schöner, 3. Suche, 4. Rennen, 5. Versteckte Inhalte, 6. other areas, 7. everything else; repairing a red main always goes first. A finished package beyond that is built locally, without PR and push, until the bundler says «Platz».
- **No Steckbrief, but pictures before every PR, without approval** (Noah 01.12.2026 19:43 «ab sofort kein steckbrief mehr»; Noah 03.12.2026 06:52 «bitte ab sofort vor jedem PR bilder» and «a» on the coordinator's question «you see them, and the PR still goes online by itself when green; with «Ändern» you stop it», Block 5): a thread writes no Steckbrief and asks for no approval before building. Before every PR with a visible change Noah gets pictures of the built app, following the picture rules in Block 5 (app design, frame around the new part, sizes 390 / 1440×800 / 1440×900, windows scrolled to the bottom, private data stays in the thread). **The pictures are no approval:** the PR goes online by itself when the checks are green and a slot is free; only «Ändern» from Noah stops it. For big PRs the pictures come beforehand, before the PR is opened (Noah 03.12.2026 06:59). A PR without a visible change needs no picture, only the sentence «Nichts Sichtbares geändert, nur …». Unchanged: a fresh backup before data, sync and `api/` changes and the data exception in Block 5, never loosen a test, one PR after the other, and the live test after the merge with the one line «Online». Wherever this file says «approved», read: finished and green.
- **Approvals with buttons** (Noah 24.11.2026 19:34, «freigabe ab sofort immer mit buttons», confirmed by Noah 01.12.2026 18:14, narrowed by Noah 01.12.2026 19:43 «b», Block 5): every question to Noah that still asks for an approval (the data exception, closing, force-push, anything he should decide himself) goes out as a decision card with buttons (`request_decision`), not as a text question; a press by Noah counts like «ja NNN». The button carries the exact words for closing and force-push («schliessen NNN», «Ja force push NNN»). There is no merge approval for ordinary PRs; the pictures before every PR are no approval, only «Ändern» stops the PR. An a/b question round stays a question; the card is for approvals. **A standing yes for pure test fixes** (Noah 03.12.2026 21:37 «ja für alle Test-Fixes bei grün», Block 5): a test fix without a visible change goes online when green, with no card. **A card or question that blocks something is reported to Noah at once with a notification, even when he is away** (Noah «b» 03.12.2026 21:37, Block 2).
- **One merge at a time** (Noah «a-c alle» 24.11.2026 22:19, Block 4): never merge two PRs at the same time; each PR is first brought up to the latest `main`, then checked, then merged (the bundler merges one after the other). A flaky test that was red **once** goes on the list and is made stable the same day, before new PRs are added (Block 4). The **night run** (`volle-pruefung.yml`) runs all tests on `main` every night; the 08:00 round tells Noah in a short message whether all is green (Block 7).
- **Night run first, merge train** (Noah «1-5a» 05.12.2026 22:34, Block 4): while the latest night report (`Nacht-Meldung`) is not green, the bundler merges only repairs (red main, flaky tests, red night-run tests); everything else waits. A fix for a red night run goes first at the bundler like a fix for a red main, and the morning message carries the line «seit N Nächten nicht grün» while the night run is not green (Noah «1a 2a 3a» 05.12.2026 18:46, Block 4 and 7). **Fixed merge trains** (Noah «2a» 06.12.2026 08:14, Block 4; replaces «2–3 PRs together»): the bundler runs three trains a day, midday/afternoon, evening and night (first one 06.12.2026 midday/afternoon); a train checks the green PRs of the places together and merges them one after the other when green, never two at the same moment; repairs and pure test fixes do not wait for a train; heavy and data PRs stay single.


## Ersetzt am 06.12.2026 13:43: «Drei feste Merge-Züge pro Tag» und «Bilder einmal pro Zug» (Block 4, 5)

(Noah 06.12.2026 13:43: «Ich möchte nicht mehr warten bis 17:30 Uhr, sondern jetzt sofort immer alles online bringen, das fertig ist. Also nicht mehr mit diesen verschiedenen Slots.»; `docs/decisions/keine-merge-zuege.md`. Wörtlich die beiden ersetzten Zeilen aus `docs/regeln.md`:)

- **Drei feste Merge-Züge pro Tag:** mittags/nachmittags, abends, nachts (Uhrzeiten legt der Koordinator mit dem Bündler fest). Ein Zug prüft die grünen PRs der Orte gemeinsam und mergt sie bei Grün nacheinander; was nicht grün ist, fährt im nächsten mit.
- **Bilder vor jedem PR mit sichtbarer Änderung, ohne Freigabe** (`docs/decisions/bilder-vor-jedem-pr.md`): Sie kommen **einmal pro Zug** für alles Sichtbare darin; bei grossen PRs vorher. Ohne Sichtbares genügt der Satz «Nichts Sichtbares geändert, nur …».


## Ergänzt am 07.12.2026 18:44: «Bilder freigegeben heisst: alles darf online» (Block 5)

(Noah 07.12.2026 18:44: «ab sofort darf immer alles online, nachdem ich bilder freigegeben habe»; `docs/decisions/bilder-freigabe-alles-online.md`. Die Zeile «Bilder vor jedem PR … ohne Freigabe» bleibt als Regel bestehen und wird nur ergänzt; hier ihr Wortlaut vor der Ergänzung:)

- **Bilder vor jedem PR mit sichtbarer Änderung, ohne Freigabe** (`docs/decisions/bilder-vor-jedem-pr.md`): Sie kommen **einmal pro PR** für alles Sichtbare darin; bei grossen PRs vorher. Ohne Sichtbares genügt der Satz «Nichts Sichtbares geändert, nur …».
- **Nach dem Aktualisieren, nur mit Schalter** (ersetzt 07.12.2026 durch Noah «1a»): «Laufen am Handy nur die berührten Tests, aber erst wenn der Schalter `PRUEFUNG_NACH_UPDATE` auf `an` steht, also erst bei grünem Nachtlauf.» Jetzt immer an, der Schalter `aus` schaltet es ab.

## Ergänzt am 07.12.2026 23:12: Bilder-Freigabe gilt zugleich als «ok», kleine PRs nur betroffene Tests (Block 5 und 7)

(Noah «1a 2a» 07.12.2026 23:12; `docs/decisions/kleine-pruefung-bilder-ok.md`. Beide Zeilen sind neu; keine frühere Regel wurde ersetzt. Vorher galt, dass Noahs «ok NNNN» getrennt von der Bilder-Freigabe kam, siehe «Ergänzt am 07.12.2026 18:44» oben.)

## Ersetzt am 08.12.2026: «Nie zwei PRs im selben Augenblick mergen» ohne Neu-Aktualisieren vor jedem Merge (Block 4)

(Noah «b» 08.12.2026; `docs/decisions/kette-selbst-anstossen.md`. Die Zeile bleibt als Regel, nur der Zusatz zum Aktualisieren fällt weg; hier ihr Wortlaut davor:)

- **Nie zwei PRs im selben Augenblick mergen:** Jeder PR wird zuerst auf das neueste `main` gebracht, geprüft, dann gemergt.

## Ersetzt am 08.12.2026 14:14: «1a 2a 3a 4a» (Block 5, 2 und 4)

(Noah «1a 2a 3a 4a» 08.12.2026 14:14, Antwort auf die Vorschläge des Koordinators; `docs/decisions/noah-1a-4a-08-12.md`. Ersetzt sind die erste und die zweite Zeile; die Zeilen zu «Fragen» und zu neuen Ideen sind neu. Hier der Wortlaut davor:)

- **Bilder-Freigabe ist zugleich das «ok»** (Noah «2a» 07.12.2026 23:12, `docs/decisions/kleine-pruefung-bilder-ok.md`): Schreibt Noah im Thread, dass er die Bilder freigibt, gilt das zugleich als «ok» für diesen PR; er muss nicht noch «ok NNNN» schreiben. Der Bündler setzt das Label `ok` dann selbst.
- **Wann:** nur mit Ergebnis, Blocker oder Frage, dazu die Rundgänge des Koordinators um 08:00 und 20:00. Sonst keine Status-Posts.

## Ergänzt am 10.12.2026 03:18: Konflikte mischt der Bündler selbst ein (Block 3 und 4)

(Noah «3a» 10.12.2026 03:18, Antwort auf die Frage des Koordinators zum Bündeln; `docs/decisions/konflikt-buendler-mischt.md`. Die Regel in Block 4 ist neu; in Block 3 kam nur die Ausnahme in der Klammer dazu. Hier der Wortlaut der Block-3-Zeile davor:)

- **Nur Noahs eigene Worte lösen Folgenreiches aus:** Pushen erst mit Noahs angehängter Nachricht (Weiterleitung allein genügt nicht), einen PR schliessen nur mit «schliessen NNN», einen Force-Push nur mit «Ja force push NNN». Ein Druck auf den Knopf mit genau diesem Wortlaut gilt als Noahs Antwort.

## Ersetzt am 12.12.2026 19:53: «Neue Ideen bis 21.12.2026 nur auf die Liste» (Block 4)

(Noah 12.12.2026 19:50 und 19:53: «testphase ist abgeschlossen … der funktionsstopp ist somit aufgehoben» und «Funktionsstopp ist aufgehoben»; `docs/decisions/funktionsstopp-aufgehoben.md`. Hier der Wortlaut davor:)

- **Neue Ideen bis 21.12.2026 nur auf die Liste** (Noah «4a» 08.12.2026 14:14, `docs/decisions/noah-1a-4a-08-12.md`): Bis 21.12. wird nichts Neues umgesetzt; neue Ideen kommen auf die Liste «nach dem 21.12.», damit das Fertigmachen nicht gestört wird. Angefangene und fertige Pakete, Reparaturen und Test-Fixes laufen weiter.

## Ersetzt am 16.12.2026 19:24: «Funktionsstopp aufgehoben» (Block 4)

(Noah 16.12.2026 19:24: «funktionsstopp aufgehoben» und, auf die Frage nach dem Einfrieren, «a»; `docs/decisions/funktionsstopp-aufgehoben-16-12.md`. Die Zeile blieb vom 12.12. bis hierher stehen; hier ihr Wortlaut davor:)

- **Funktionsstopp aufgehoben** (Noah 12.12.2026 19:50 und 19:53, `docs/decisions/funktionsstopp-aufgehoben.md`): Die Testphase ist abgeschlossen, der Funktionsstopp ist aufgehoben, und alles Geplante wird wieder gebaut, auch die Ideen der Liste «nach dem 21.12.». Der Plan «am 21.12. fertig und wartungsfrei» bleibt nach Angabe des Koordinators bestehen.

(Der Funktionsstopp vom 17.12.2026 18:00 stand nie in `docs/regeln.md`. Nach der Zusammenfassung des Koordinators lautete er: «Noah 14.12. 17:47: bis 17.12. nur testen/polieren, keine neuen Funktionen «bis auf weiteres»; Funktionsstopp 17.12. 18:00, Einfrieren 18./19.12., wartungsfrei 21.12.» Das ist nicht Noahs Wortlaut, sondern die Kurzfassung des Koordinators.)

## Ersetzt am 18.12.2026 18:31: Zeile «Nie zwei PRs im selben Augenblick mergen» (Block 4)

(Noah «a» 18.12.2026 18:31, Antwort auf die Frage des Koordinators zum Einmischen von `main`; `docs/decisions/main-nur-bei-konflikt.md`. Die Zeile bleibt, ihr zweiter Teil ist neu gefasst; hier der Wortlaut davor:)

- **Nie zwei PRs im selben Augenblick mergen** (Noah «b» 08.12.2026, `docs/decisions/kette-selbst-anstossen.md`): Ein PR wird nicht vor jedem Merge neu auf `main` aktualisiert; ein Konflikt oder eine Änderung, die `main` verschoben hat, wird erst dann nachgezogen.

## Ersetzt am 20.12.2026 07:47: Freigabe-Karte des Bündlers und Daten-Ja (Block 5)

(Noah «1a 2b 3a 4b» 20.12.2026 07:47, Antwort auf die Fragen des Koordinators nach dem Stillstand in der Nacht; `docs/decisions/einreihen-ohne-karte.md`. Wortlaut davor:)

- **Bilder-Freigabe ist zugleich das «ok»** (Noah «2a» 07.12.2026 23:12, `docs/decisions/kleine-pruefung-bilder-ok.md`; Noah «1a» 08.12.2026 14:14, `docs/decisions/noah-1a-4a-08-12.md`): Noahs Bilder-Freigabe, geschrieben oder als Druck auf den Knopf einer Karte, zählt automatisch als «ok NNNN» für diesen PR. Daten (Löschen, Backup, Sync, Datenbank), `api/` und Prüfregeln oder Workflow brauchen weiter seine geschriebenen Worte. Der Bündler setzt das Label `ok` selbst, aber nur, wenn Noahs Wort als Zitat seiner Nachricht (über die Koordination) oder als Druck auf eine Karte des Bündlers bei ihm ankommt; der Hinweis eines Threads «Noah hat freigegeben» genügt nicht.
- **Karten mit Knöpfen** nur für Daten-Ausnahme, Schliessen, Force-Push und was Noah ausdrücklich entscheiden soll; ein Knopfdruck gilt wie «ja NNN».
- **Ausnahme: Noahs Daten könnten verloren gehen** (Löschen, Backup, Sync, Datenbank, `api/`): Der Thread fragt vorher Noah, testet mit der Kopie eines Backups und bittet um ein frisches Backup, wenn sein letztes älter als ein Tag ist (`/mnt/project-files/private/`, nie im Repo).

## Ersetzt am 21.12.2026: ganze `docs/regeln.md` mit neun Blöcken durch zehn Regeln

Noah «1-5a» 21.12.2026 17:13, bei Frage 4 («Meldungen») «b» 17:14 (siehe `docs/decisions/regeln-zehn.md`). Die ganze Datei `docs/regeln.md` bis dahin, wörtlich (die Abläufe sind in `docs/ablauf-technik.md` weitergeführt, die Regeln «Fünf Orte, ein PR pro Ort», «Höchstens 5 Ort-PRs gleichzeitig offen», «Fertige Pakete lokal abwarten, bis der Bündler Platz meldet», «Pushen erst mit Noahs angehängter Nachricht», «Funktionsstopp aufgehoben», die Ausnahme «Auswerten P0 bis P2 erst auf Noahs Wort» und der Nachtlauf «ab einer roten Nacht warten alle PRs mit App-Code» (jetzt: ab zwei roten Nächten keine neuen Funktionen) fallen weg oder wurden ersetzt):

~~~~markdown
# Regeln: so arbeiten wir

**Leitsatz** (Noah 08.12.2026 21:06, «1a 2a und alle 1-4»; `docs/decisions/leitsatz.md`):

> «Schluss mit vergessenen Regenjacken und leeren Akkus. Der Packgenerator weiss, wohin du fährst, was du brauchst und wann deine Kette Öl will. Und mit jeder Fahrt, jeder Nacht und jeder Antwort lernt er dich besser kennen, bis er merkt, was dir guttut, noch bevor du es selbst merkst. Und alles bleibt bei dir.»


Das ist die **eine Quelle für die Arbeitsweise**, in neun Blöcken, kurz gehalten (Noah «1a 2a 3a 4a 5b 6a» 06.12.2026 08:26: Kurzfassung, jede Regel höchstens drei Sätze).
Jeder Block nennt sein Datum und seine Quelle. Es steht keine Versionsnummer und keine «Stand:»-Zeile hier (Regel «Versionsnummer beim Merge» in `CLAUDE.md`).

**Rangfolge:** Noahs neuste Nachricht im Thread > diese Datei > `CLAUDE.md` (Regeln im Code, Technisches zu PRs und Tests) > alles andere.
Verlauf, Wortlaut, Fragetexte und PR-Nummern stehen in `docs/decisions/<name>.md`. Alle früheren Fassungen stehen wörtlich in [regeln-archiv.md](regeln-archiv.md), nie mehr als Regel.

---

## Block 1 · Massstab

(Noah 23.11.2026 Leitfaden; Noah «1-5a» 24.11.2026 16:50; Noah 06.12.2026 07:55, als Prüfregel bestätigt 08:02; Noah «1a 2a 3a 4a 5b 6a» 06.12.2026 08:26; Noah «1a» 13.12.2026 14:41.)
- **Ziel:** Die App unterstützt Noah im Alltag. Jede Änderung dient **Klarheit** (man sieht sofort, wo man ist und was man tun kann), **Auffindbarkeit** (Wichtiges oben, Häufiges vorne, die Suche findet Verstecktes) und dem Leitfaden `docs/leitfaden.md`. Passt etwas nirgends, fragt der Thread Noah.
- **Prüfregel vor jedem PR mit sichtbarer Änderung** (`docs/decisions/selbsterklaerende-app.md`): (1) Erklärt sich die Seite selbst? (2) Ist nichts überladen? (3) Ist nichts schlechter geworden? Besteht der PR eine Frage nicht, wird zuerst die Änderung angepasst. Das Ergebnis steht in einer Zeile im PR unter «Selbst entschieden»; es ist eine Prüfung des Threads, kein Merge-Stopp.
- **Inhalt zuerst:** Hilfe steht nie vor dem Inhalt, nur als geschlossene Zeile und am Seitenende.
- **Alles ist ein Vorschlag**, selbst änderbar und mit Rückgängig. Nichts fällt ersatzlos weg; alte Daten und Adressen bleiben gültig. Die Lösch-Regel steht in `CLAUDE.md`.
- **Verhalten, das überall gilt** (nie abgeschnittene Fenster, Dichte am Computer, Update-Fenster, nie spürbar neu laden, «Zurück» an dieselbe Stelle): steht als Produktbeschluss in `docs/app-stand.md`, Abschnitt «Verhalten, das überall gilt». Die Wächter-Tests dazu stehen in Block 7.
- **Höchstens zwei Tipps bis zu jeder Funktion** (Noah «1a» 13.12.2026 14:41, `docs/decisions/navigation-zwei-tipps.md`): Gezählt ab dem Ort, an dem man ist; der Tipp auf die Leiste oder auf «Ich» zählt nicht mit.
- **Einfaches Deutsch**, ein Wort pro Sache (`docs/namen.md`), Erklärtexte dort, wo man sich verlieren könnte.

## Block 2 · Wie ich mit Noah schreibe

(Noah 26.10.2026; Noah 24.11.2026 16:29 bis 16:50; Noah «b» 03.12.2026 21:37; Noah «1-5a» 05.12.2026 22:34; Noah «3b» 06.12.2026 08:14; Noah «2a 3a» 08.12.2026 14:14.)
- **Wann** (Noah «3a» 08.12.2026 14:14, `docs/decisions/noah-1a-4a-08-12.md`): nur mit Ergebnis, Blocker oder Frage, dazu die Rundgänge des Koordinators um 08:00 und 20:00. Der Koordinator meldet sich ausserdem von selbst um 12:00 und 18:00 mit einem kurzen Stand; sonst nur bei Fertigem oder wenn es Noah braucht, keine weiteren Status-Posts.
- **Wie:** ausführlich, in einfachem Deutsch und ganzen Sätzen: was passiert ist, warum, was es für Noah bedeutet, was als Nächstes kommt. GitHub-Schritte Klick für Klick.
- **Klar, wovon die Rede ist:** Jede Nachricht verlinkt den Thread, nennt das Thema in Worten und erklärt jede PR-Nummer in Worten (höchstens 3–4 pro Nachricht). Nie nur Nummern oder Kürzel.
- **Blockierendes sofort:** Jede Karte oder Frage, die etwas blockiert, geht sofort mit Benachrichtigung an Noah, auch wenn er weg ist (`docs/decisions/testfixes-ja-sofort-melden.md`).
- **Kleinigkeiten entscheidet der Thread selbst** (`docs/decisions/arbeitsweise-schneller.md`): Er meldet, was er gewählt hat (Antwort und «Selbst entschieden»), «Ändern» von Noah stoppt es. Fragen an Noah gibt es nur bei Daten, Kosten oder grossen Umbauten, und sie gehen sofort raus.
- **Fragen:** höchstens 5 pro Runde, a/b ausgeschrieben, mit Empfehlung ★. Mockups nur für Grosses (neue Seite, neuer Ablauf); alles andere wird gebaut.
- **Eine Fragerunde morgens, eine abends** (Noah «2a» 08.12.2026 14:14, `docs/decisions/noah-1a-4a-08-12.md`): Der Koordinator bringt höchstens eine Runde mit den wichtigsten offenen Fragen. Eine Frage ohne Antwort nach 3 Tagen gilt mit der ★-Wahl als entschieden, ausser bei Daten, Kosten, Schliessen und Force-Push, die Noahs ausdrückliches Ja brauchen.

## Block 3 · Wer macht was

(Noah 23.11.2026 20:54; Noah 24.11.2026; Noah «a» 26.11.2026 00:24; Noah «3a» 10.12.2026 03:18.)
- **Besitzer pro Ort:** Neue Arbeit geht an den Thread, der den Ort besitzt (Liste im Projekt-Gedächtnis). Keine neuen Threads ohne Grund, nichts doppelt.
- **Nur Noahs eigene Worte lösen Folgenreiches aus:** Pushen erst mit Noahs angehängter Nachricht (Weiterleitung allein genügt nicht; Ausnahme: der Konflikt-Merge des Bündlers, Block 4), einen PR schliessen nur mit «schliessen NNN», einen Force-Push nur mit «Ja force push NNN». Ein Druck auf den Knopf mit genau diesem Wortlaut gilt als Noahs Antwort.
- **Bündler und Koordinator:** Der Bündler («Mein Überblick») führt die Reihenfolge, mergt bei Grün einen PR nach dem anderen und setzt das Label `ok`; der Koordinator hat keinen GitHub-Zugriff und führt die Warteliste.

## Block 4 · So kommt eine Änderung online

(Noah «1-5a» 05.12.2026 22:34; Noah «1a 2a 3b 4b» 06.12.2026 08:14; Noah «1a 2a 3a 4a 5b 6a» 06.12.2026 08:26; Noah «1a 2a 3a» 06.12.2026 10:33; Noah 06.12.2026 13:43 «keine Slots mehr»; Noah «b» 08.12.2026; Noah «4a» 08.12.2026 14:14; Noah «3a» 10.12.2026 03:18; Noah 12.12.2026 19:50 und 19:53; Noah «Bündeln 1a» 13.12.2026 15:00 und «1a» 15:01; Noah «a» 18.12.2026 18:31; frühere Grenzen und Listen: `docs/regeln-archiv.md`.)
- **Fünf Orte, ein PR pro Ort** (`docs/decisions/ein-paket-pro-ort.md`): **Heute, Auswerten, Touren und Velos, Training, Rest** (alles andere). Jeder Ort hat ein Paket und damit einen PR; neue Anliegen kommen ins Paket ihres Ortes, über Orte hinweg wird nichts gebündelt. Datenänderungen (Dexie, Backup, Sync, `api/`), Reparaturen und Test-Fixes bleiben einzeln.
- **Neue Pakete: von Anfang an ein PR pro Ort** (Noah «Bündeln 1a» 13.12.2026 15:00 und «1a» 15:01, `docs/decisions/buendeln-waechter-handy.md`): Die Regel gilt ab jetzt für neue Pakete; schon offene PRs bleiben einzeln. Daten-, Server- und Reparatur-PRs bleiben einzeln.
- **Höchstens 5 Ort-PRs gleichzeitig offen** (`docs/decisions/kurzfassung-regeln.md`); Einzel-PRs kommen dazu. Wie viele Themen gleichzeitig arbeiten, ist nicht begrenzt. Fertige Pakete wartet man lokal weiterbauend ab, bis der Bündler «Platz» meldet.
- **Alles, was fertig ist, geht sofort online** (Noah 06.12.2026 13:43, `docs/decisions/keine-merge-zuege.md`): Es gibt keine Merge-Züge und keine festen Zeiten; bei Grün geht ein PR nach dem anderen online.
- **Konflikte mischt der Bündler selbst ein** (Noah «3a» 10.12.2026 03:18, `docs/decisions/konflikt-buendler-mischt.md`): Hat ein PR einen Konflikt mit `main`, mischt der Bündler `main` selbst in den PR-Branch (Merge, nie Rebase oder Force-Push), statt auf den Thread zu warten, dem der PR gehört. Er sagt dem Thread danach in einem Satz, was er gemischt hat; ist der Konflikt nicht eindeutig lösbar, geht er an diesen Thread zurück.
- **Nie zwei PRs im selben Augenblick mergen; main nur bei echtem Konflikt einmischen** (Noah «b» 08.12.2026, «a» 18.12.2026 18:31, `docs/decisions/kette-selbst-anstossen.md`, `docs/decisions/main-nur-bei-konflikt.md`): Ein grüner PR mit Freigabe geht ohne neuen Lauf online, auch wenn `main` inzwischen weiter ist. Der Bündler holt `main` nur dann in den PR, wenn sich zwei PRs wirklich in denselben Zeilen in die Quere kommen (Regel «Konflikte mischt der Bündler selbst ein»). Was einzeln grün war, aber zusammen nicht passt, zeigt der Nachtlauf; die Reparatur geht dann ganz nach vorn.
- **Die Kette stösst sich selbst an** (Noah «b» 08.12.2026, `docs/decisions/kette-selbst-anstossen.md`): Bleibt nach einem Merge der Build-Lauf auf `main` aus, startet die Kette ihn nach 10 Minuten selbst. Der Wächter meldet auch, wenn eine Stunde lang nichts gemergt wurde, obwohl grüne PRs mit `ok` bereitliegen.
- **Reparaturen sofort:** Ein Fix für roten `main`, einen Wackler oder einen roten Nachtlauf geht ganz nach vorn. Ist `main` rot, wird bis zu 1 Stunde nichts anderes gemergt.
- **Wächter-Runde und Weckrufe** (Noah «1a 2a 3a» 06.12.2026 10:33, `docs/decisions/waechter-runde-weckrufe.md`): Alle 30 Minuten schaut eine Aufgabe nach roten PRs und rotem `main` und weckt bei Rot den zuständigen Thread; der Bündler hat Weckrufe für seine Kette. Noah hört nur von einer Reparatur, die länger als 1 Stunde hängt.
- **Nachtlauf zuerst grün** (`docs/decisions/arbeitsweise-schneller.md`): Ist die neueste Nacht-Meldung nicht grün, warten **nur PRs mit App-Code**. Doku, Regeln und Tests fahren trotzdem mit, Reparaturen gehen sofort.
- **Funktionsstopp aufgehoben, nichts friert ein** (Noah 12.12.2026 19:50 und 19:53, «funktionsstopp aufgehoben» 16.12.2026 19:24 und «a» 19:24, `docs/decisions/funktionsstopp-aufgehoben-16-12.md`): Es gibt keinen Funktionsstopp, weder am 12.12. noch am 17.12. um 18:00, und alles Geplante wird gebaut, auch die Ideen der Liste «nach dem 21.12.». Auch «Einfrieren» und «wartungsfrei ab 21.12.» entfallen: Es wird weitergebaut, bis Noah es anders sagt. Ausnahme nur für ein Thema: Die Pakete P0 bis P2 von «Auswerten» gehen erst auf Noahs Wort online (Noah 16.12. «1a 2b 3b»).
- **Wackler** (jeder zufällig rote Test) kommen auf die Wackelliste und gehen vor neuen PRs (Block 7).

## Block 5 · Freigabe und Merge

(Noah 24.11.2026 17:19 bis 19:34; Noah 01.12.2026 19:43; Noah 03.12.2026 06:52, 06:59 und 21:37; Noah «5b» 06.12.2026 08:26; Noah 07.12.2026 18:44; Noah «2a» 07.12.2026 23:12; Noah «1a» 08.12.2026 14:14; Noah «1a 2b 3a 4b» 20.12.2026 07:47.)
- **Keine Merge-Freigabe, auch nicht für Regel-PRs:** Ein PR geht bei grüner Prüfung und freiem Platz von selbst online; nur «Ändern» von Noah stoppt ihn. Das gilt auch für PRs an `docs/regeln.md`, `CLAUDE.md` und `docs/leitfaden.md`. Nur die Projekt-Anweisung ändert der Koordinator erst nach Noahs Ja.
- **Kein Steckbrief, kein Warten vor dem Bau** (`docs/decisions/kein-steckbrief.md`).
- **Bilder vor jedem PR mit sichtbarer Änderung, ohne Freigabe** (`docs/decisions/bilder-vor-jedem-pr.md`): Sie kommen **einmal pro PR** für alles Sichtbare darin; bei grossen PRs vorher. Ohne Sichtbares genügt der Satz «Nichts Sichtbares geändert, nur …».
- **Bilder freigegeben heisst: alles darf online** (Noah 07.12.2026 18:44, `docs/decisions/bilder-freigabe-alles-online.md`): Hat Noah die Bilder freigegeben, geht der PR ohne weitere Rückfrage online, sobald die Prüfung grün ist. Die Daten-Ausnahme unten bleibt.
- **Bilder gezeigt heisst: sofort einreihen, ohne zweite Karte** (Noah «1a 2b 3a 4b» 20.12.2026 07:47, `docs/decisions/einreihen-ohne-karte.md`): Hat ein Thread Noah die Bilder gezeigt, reiht der Bündler den PR sofort selbst ein (auch nachts), ohne eigene Karte und ohne Wartezeit; nur «Ändern» stoppt ihn. Reparaturen und reine Tests reiht er sofort ein, auch mit neuem Wächter. Auch Daten, Backup, Sync und `api/` brauchen kein Ja mehr, müssen aber mit der Kopie eines Backups getestet sein.
- **Bild-Regeln:** nur aus der echten gebauten App im App-Design; ein Bildschirm pro Bild, mit Kopf und Leiste; der neue Teil umrahmt; Handy 390, Laptop 1440×800 und Computer 1440×900; Fenster bis unten gescrollt; daneben dasselbe Bild der heutigen Online-Version; vor dem Senden mit impeccable geprüft.
- **«Was ist neu»-Bilder:** Eine News-Datei mit Zeile an genauer Stelle bringt das Vorher/Nachher-Bild (`npm run news:bilder`) oder sagt mit `ohneBild`, warum keins geht (`docs/decisions/update-bilder-pflicht.md`).
- **Dauer-Ja für reine Test-Fixes:** Sie gehen bei Grün ohne Karte online. Ein Fix, der auch Code oder Daten ändert, ist kein reiner Test-Fix.
- **Karten mit Knöpfen** nur noch für Schliessen, Force-Push, Workflow-Dateien und was Noah ausdrücklich entscheiden soll; ein Knopfdruck gilt wie «ja NNN».
- **Nie mergen bei roter Prüfung.** «zurück» von Noah nimmt einen PR sofort zurück (Revert).
- **Wenn Noahs Daten verloren gehen könnten** (Löschen, Backup, Sync, Datenbank, `api/`): Der Thread testet mit der Kopie eines Backups und bittet um ein frisches Backup, wenn sein letztes älter als ein Tag ist (`/mnt/project-files/private/`, nie im Repo).
- **Jeder PR sagt, was er tut:** «Was fällt weg oder rutscht tiefer» (sonst «nichts»), «Was ist neu», 2–4 Prüfschritte, «Selbst entschieden». Ein Verlust, den Noah nicht freigegeben hat, braucht seine Antwort vor dem Merge. Dateiliste und Fertig-Regel: `CLAUDE.md`.

## Block 6 · Nach dem Merge

(Noah 23.11.2026 13:17 und 20:46; Noah 24.11.2026 01:24 bis 18:07.)
- **Live-Test** auf der echten Seite (Handy 390, Computer 1440): Prüfschritte durchgehen, Konsole lesen; bei Fehler zuerst beheben.
- **«Online» erst nach grünem Deploy** (bei `api/` auch Vercel «packgen» bereit): eine Zeile mit Thread-Link, Link zur Seite, Testanleitung und der PR-Nummer in Worten; ohne Sichtbares «nichts Sichtbares».
- **Live-Bilder** (Handy, 1440×800, Computer; App und Browser auf Deutsch) zeigen die Änderung selbst, nötigenfalls mit erfundenen Daten; Noahs Daten nur privat im Thread (Block 8). Ablage `/mnt/project-files/online-bilder/<PR>/`.

## Block 7 · Tests

(Noah 11.10.2026; Noah «1-8» 26.11.2026; Noah «ja» und «a und b» 24.11.2026 23:38 und 23:40; Noah «a» 03.12.2026 06:53; Noah 05.12.2026 17:34; Noah «1a 2a 3a» 05.12.2026 18:46; Noah «ja» 06.12.2026 (Zahlen); Noah «1a» 07.12.2026 23:12; Noah «5a» 13.12.2026 14:41; Noah «Wächter 1a» 13.12.2026 15:00; Noah «a» 16.12.2026 (Doppel-Wächter); Wortlaut je Regel in `docs/decisions/`.)
- **Lokal:** die eigenen Tests und alle Tests, die die geänderte Seite antippen (`node scripts/test-seite.mjs <Seite>`). Der Gesamttest läuft auf GitHub.
- **Nie lockern:** Kein Test wird übersprungen, abgeschaltet oder gelockert, um Grün zu bekommen.
- **Volle Prüfung** nur einmal pro schwerem PR (Daten, Backup, Sync, Speicher, `api/`, Build- und Workflow-Dateien, alles Unklare), am Schluss mit Label «voll» (`scripts/ci-scope.mjs`). Gemeinsame Teile (Seitenleiste, Reiter, Seitenkopf, Fenster, globale Stile) ziehen zusätzlich alle Wächter und deren Tests nach; die Auswahl je Datei und die kurze Prüfung bei reinen News-Bildern stehen in `docs/decisions/`.
- **Kleine PRs nur mit den betroffenen Tests** (Noah «1a» 07.12.2026 23:12, bestätigt 22.11.2026, `docs/decisions/kleine-pruefung-bilder-ok.md`): Ein kleiner PR läuft nur durch die wenigen Tests, die seine Seiten betreffen, plus Wächter und Kern; die volle Prüfung über alles läuft nachts auf `main`. Schwere PRs bleiben davon ausgenommen (siehe «Volle Prüfung»).
- **Handy-Wächter bei jedem PR mit Sichtbarem** (Noah «Wächter 1a» 13.12.2026 15:00, `docs/decisions/buendeln-waechter-handy.md`): Die Handy-Breite (live und look), die Handy-Dichte und die Bausteine-Wächter laufen bei jedem PR mit Sichtbarem mit, etwa 5 Minuten mehr, weil sie sonst `main` rot machen. Das gilt auch für kleine PRs (Ausnahme zu «nur die betroffenen Tests»); die Änderung am Workflow bespricht der Bündler mit dem Test-Thread.
- **Wächter:** «Nie abgeschnitten» (jedes Fenster bei 390, 1440×800, 1440×900, Hauptknopf ganz sichtbar), Dichte am Computer (Stilprüfung und `dichte-waechter.spec.js`, nur schrumpfende Altliste), Zeitabhängiges für Morgen, Mittag, Abend, Nacht, und die Text-Durchsicht nach `docs/namen.md`.
- **Doppel-Wächter** (Noah «a» 16.12.2026, `docs/decisions/aktivitaeten-nicht-doppelt.md`): `tests/doppel-waechter.test.js` läuft bei jedem PR und gibt dieselbe Einheit aus Fitbit, Strava, Garmin und als Haken in alle Listen und Summen; steht sie irgendwo zweimal, ist der PR rot. Eine neue Liste oder Summe über Einheiten kommt in diesen Test. `node scripts/doppel-pruefung.mjs <Backup>` prüft echte Daten (nur in `/mnt/project-files/private/`) und gehört in den täglichen Test.
- **«Als Nächstes» als Pflicht** (Noah «5a» 13.12.2026 14:41, `docs/decisions/navigation-zwei-tipps.md`): Ein Wächter-Test macht jede neue Seite ohne «Als Nächstes» rot. Den Test baut der Navigationstest-Thread; bis er steht, prüft der Thread es selbst.
- **Neue Tests:** erste Zeilen `// Bereich: <Name>` (Namen in `docs/tests.md`), keine festen Wartezeiten, Tests ohne Bewegung (`theme.motion = 'off'`, `docs/decisions/tests-ohne-bewegung.md`).
- **Neue Zahl nur an der gemeinsamen Stelle:** Eine Zahl, die an mehr als einem Ort steht (Wocheneinheiten und -stunden, Touren mit offenem Rückblick, «n von 100 Tagen», Schlaf), rechnet genau eine Stelle; neue Seiten lesen sie dort und sagen, was sie zählt (`tests/zahlen-stellen.test.js`, `docs/decisions/zahlen-eine-stelle.md`). Der Zahlen-Wächter (Nachtlauf, `tests/e2e/gesamttest/zahlen-waechter*.spec.js`) vergleicht jede Zahl an allen Orten mit erfundenen Daten in Noahs Form; ein noch offener Widerspruch steht mit Grund in `KNOWN`, nie gelockert, und die Liste `tests/zahlen-bekannt-basis.json` wird nur kürzer.
- **Wackel-Wächter:** Ein Wackler (ohne App-Änderung mal grün, mal rot) wird einmal gemeldet, steht auf `docs/wackelliste.md` und wird noch am selben Tag stabil gemacht (nie lockern, nie feste Wartezeit); sein Fix-PR geht beim Bündler ganz nach vorn.
- **Nachtlauf:** Jede Nacht laufen alle Tests auf `main`; das Ergebnis steht im Issue «Nacht-Meldung». Der Koordinator meldet um 08:00 in einer Zeile, ob alles grün ist, bei Rot mit «seit N Nächten nicht grün» (`scripts/nacht-meldung.mjs`); was rot ist, kommt auf die Wackelliste.
- **Nach dem Aktualisieren** laufen am Handy nur die berührten Tests; das gilt seit Noah «1a» 07.12.2026 immer (der Schalter `PRUEFUNG_NACH_UPDATE` auf `aus` schaltet es ab, `docs/decisions/pruefung-nach-update.md`).
- **Umsetzung der Kurzprüfung** (Noah «1a» 07.12.2026, `docs/decisions/pruefung-klein.md`): Höchstens etwa 60 Handy-Tests für einen PR, der nicht schwer ist: Kern, eigene Tests, Tests, die die geänderte Datei einbinden, und die nächstliegenden nach Namen und Adressen (`scripts/ci-scope.mjs`). Kein Test wird gelockert, der Rest läuft nachts.
- Befehle, Phone-Test-Mechanik (Label `ok`) und Lessons zu Wackel-Tests: `CLAUDE.md`.

## Block 8 · Privat und gratis

(Noah 04.10.2026 ff.; Noah 26.10.2026 «gratis»; Noah 23.11.2026; Noah «1-5a» 24.11.2026 16:45.)
- **Nichts darf Geld kosten**; was Geld kostet (zum Beispiel eine Domain), braucht Noahs ausdrückliches Ja.
- **Das öffentliche Repo bekommt keine persönlichen Daten:** keine echten Namen, Backups, Belege, Fotos, GPX oder Excel-Listen; Bankname, IBAN, Konten, Beträge und der Kalender-Schlüssel (ICS-Token) gehen nie ins Repo, in den Chat oder ins Gedächtnis. Private Dateien liegen nur in `/mnt/project-files/private/`.
- **Tests und öffentliche Bilder** nutzen nur erfundene Daten; Bilder mit Noahs Daten gibt es nur privat im Thread. Gesundheitsdaten sind reine Beobachtung; der KI-Schlüssel bleibt in Vercel.

## Block 9 · Aktuell halten

(Noah 03.11.2026, 23.11.2026, 24.11.2026; Noah «1-5a» 24.11.2026 16:50; Noah «1a 2a 3a 4a 5b 6a» 06.12.2026 08:26; Noah «1a 2b 3a 4a 5a» 06.12.2026 08:19, nach Angabe des Threads «Projektstand überall aktuell halten».)
Drei Orte, je eine Aufgabe, **kein Text steht an zwei Orten**:

| Ort | Was dort steht | Wer ändert es |
|---|---|---|
| **Projekt-Anweisung** (Claude-Projekt) | Eine Seite: Ziele, Leitfaden, Nutzerkriterien, die wichtigsten Arbeitsregeln. Sie zeigt auf diese Datei. | Koordinator, nur nach Noahs Ja |
| **Projekt-Gedächtnis** (`MEMORY.md`) | Nur der aktuelle Stand: Besitzer pro Ort, Offenes, letzte Entscheide. Kein Verlauf. | Koordinator, sofort bei jeder Änderung |
| **Repo** (`docs/regeln.md`, `CLAUDE.md`) | Die neun Blöcke und die Regeln für den Code. | Doku-PR |

- **Neue Regel von Noah:** (1) Der Koordinator speichert sie sofort im Gedächtnis; (2) sie kommt mit Datum und Quelle in den passenden Block (Doku-PR, ohne Karte); (3) betrifft sie Ziele oder die wichtigsten Arbeitsregeln, schlägt er Noah die Änderung der Projekt-Anweisung vor; (4) die ersetzte Regel wandert wörtlich in `docs/regeln-archiv.md`.
- **Kurz bleiben:** Jede Regel hat höchstens drei Sätze; Verlauf und Wortlaut gehören in `docs/decisions/`. Der Abend-Rundgang (20:00) meldet Noah in einer Zeile, wenn eine Regel zu lang, überholt oder nur an einem Ort zu finden ist, oder wenn «Stand»-Einträge erledigt und älter als 2 Tage sind.
- **Jeder PR bringt seine Doku mit** (`CLAUDE.md`, «Jeder PR»); vor jeder Abfrage liest jeder Thread `docs/app-stand.md` und das Projekt-Gedächtnis.
- **Wöchentlich mit dem Sonntagsbrief** (nach Angabe des Threads «Projektstand überall aktuell halten», `docs/decisions/projekt-beschrieb-chatverlauf.md`): `docs/stand-und-plan.md` nachführen, Wochenseite des Chatverlaufs schreiben (privat), Gedächtnis kopieren, `docs/projekt-beschrieb.md` prüfen.
- Ein Test (`tests/regeln-doku.test.js`) hält die Form: neun Blöcke in dieser Reihenfolge, jeder mit Datum und Quelle; `CLAUDE.md` verweist auf diese Datei und nennt nur Blöcke, die es gibt.
~~~~

## Ersetzt am 21.12.2026 18:13: «Kleinigkeiten entscheide ich selbst» (Regel 3), dazu Regel 2 und 4 leicht geändert

Noah «1a 2a und b 3a 4a» 21.12.2026 18:13 auf vier Fragen des Koordinators, nachdem er schrieb: «ich möchte ab sofort aktiver an der ideen generierung mitwirken. aktuell machst du zu viel von alleine und stellst mir zu wenige abcd fragen» (18:11; `docs/decisions/ideen-mitwirken.md`). Die Fassung der Regeln 2 bis 4 vom 21.12.2026 17:14 (Regel 2 trug noch «höchstens 5 Fragen pro Runde, a/b mit ★»), wörtlich:

~~~~markdown
2. **So schreibe ich dir.** Ausführlich in einfachem Deutsch und ganzen Sätzen (was passiert ist, warum, was es für dich heisst, was als Nächstes kommt), mit Thread-Link und jede PR-Nummer in Worten. Gemeldet wird wie bisher mit Ergebnis, Blocker oder Frage (höchstens 5 Fragen pro Runde, a/b mit ★), dazu schreibt der Koordinator um 12 und um 18 Uhr einen kurzen Stand. (Noah 24.11.2026 16:29 bis 16:50; Noah «3a» 08.12.2026 14:14; Noah «1-5a» 21.12.2026 17:14, Meldungen «wie bisher»)
3. **Kleinigkeiten entscheide ich selbst.** Ich melde, was ich gewählt habe, und «Ändern» von dir stoppt es. Ich frage dich nur bei Kosten, grossen Umbauten oder wenn Daten verloren gehen könnten. (Noah 26.10.2026; `docs/decisions/arbeitsweise-schneller.md`)
4. **Selbständig weiter.** Jedes Thema macht nach jedem Schritt selbst weiter, und der Koordinator geht alle zwei Stunden durch und stösst an, was stillsteht. Neue Arbeit geht an das Thema, das den Ort besitzt (Liste im Projekt-Gedächtnis), nichts wird doppelt gemacht. (Noah «a» 20.12.2026 08:57; Noah 23.11.2026 20:54)
~~~~

## Ergänzt am 22.12.2026 11:34: Reparatur bei rotem `main` (Regel 5)

Noah «a» 22.12.2026 11:34 (`docs/decisions/main-rot-vorrang.md`). Satz in Regel 5 bis dahin, wörtlich: «Reparaturen und reine Tests gehen gleich nach vorn; ohne Sichtbares genügt der Satz «Nichts Sichtbares geändert, nur …».»

## Ersetzt am 29.12.2026 19:07: Bilder nur bei sichtbaren Änderungen (Regel 5)

Noah 29.12.2026 19:07: «ab sofort möchte ich für jeden PR bilder sehen bevor es live geht» (`docs/decisions/bilder-fuer-jeden-pr.md`). Satz in Regel 5 bis dahin, wörtlich: «Bei sichtbaren Änderungen zeigt der Thread dir zuerst die Bilder (echte App, Handy 390, Laptop 1440×800, Computer 1440×900, neuer Teil umrahmt), und danach reiht der Bündler den PR sofort ein, einen nach dem anderen und nur bei grüner Prüfung. Reparaturen und reine Tests gehen gleich nach vorn, und bricht `main` einen Test, hat die Reparatur sofort Vorrang vor allem anderen; ohne Sichtbares genügt «Nichts Sichtbares geändert, nur …».»

## Ergänzt am 29.12.2026 21:24: «Nur 3 gleichzeitig voll prüfen» (Regel 5)

Noah «Nur 3 gleichzeitig prüfen» 29.12.2026 21:24 auf der Karte «Wie sollen wir den Stau bei den Prüfungen auf GitHub verhindern?» (`docs/decisions/pruefung-drei-gleichzeitig.md`). Satzteil in Regel 5 bis dahin, wörtlich: «einen nach dem anderen und nur bei grüner Prüfung.» Früher gab es schon Grenzen für gleichzeitige Prüfungen («keine Slots mehr», Noah 06.12.2026 13:43); sie standen in den alten Blöcken 4 und 5 weiter oben in diesem Archiv.

## Ergänzt am 02.01.2027 15:00: «Online» sofort im Projekt-Chat (Regel 8)

Noah 02.01.2027 15:00: «bitte sag mir hier immer, wenn ein PR online gegangen ist. das hat bis jetzt nur schlecht geklappt.» (`docs/decisions/online-sofort-melden.md`). Regel 8 bis dahin, wörtlich:

8. **Nach dem Merge.** Der Thread testet live auf der echten Seite (Handy 390, Computer 1440) und meldet dann eine Zeile «Online» mit Link und Testanleitung, oder «nichts Sichtbares». Bei `api/` wartet «Online», bis Vercel «packgen» bereit ist. (Noah 23.11.2026 13:17 und 20:46; Noah 24.11.2026 01:24 bis 18:07)
