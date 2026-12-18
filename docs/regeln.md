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

(Noah 24.11.2026 17:19 bis 19:34; Noah 01.12.2026 19:43; Noah 03.12.2026 06:52, 06:59 und 21:37; Noah «5b» 06.12.2026 08:26; Noah 07.12.2026 18:44; Noah «2a» 07.12.2026 23:12; Noah «1a» 08.12.2026 14:14.)
- **Keine Merge-Freigabe, auch nicht für Regel-PRs:** Ein PR geht bei grüner Prüfung und freiem Platz von selbst online; nur «Ändern» von Noah stoppt ihn. Das gilt auch für PRs an `docs/regeln.md`, `CLAUDE.md` und `docs/leitfaden.md`. Nur die Projekt-Anweisung ändert der Koordinator erst nach Noahs Ja.
- **Kein Steckbrief, kein Warten vor dem Bau** (`docs/decisions/kein-steckbrief.md`).
- **Bilder vor jedem PR mit sichtbarer Änderung, ohne Freigabe** (`docs/decisions/bilder-vor-jedem-pr.md`): Sie kommen **einmal pro PR** für alles Sichtbare darin; bei grossen PRs vorher. Ohne Sichtbares genügt der Satz «Nichts Sichtbares geändert, nur …».
- **Bilder freigegeben heisst: alles darf online** (Noah 07.12.2026 18:44, `docs/decisions/bilder-freigabe-alles-online.md`): Hat Noah die Bilder freigegeben, geht der PR ohne weitere Rückfrage online, sobald die Prüfung grün ist. Die Daten-Ausnahme unten bleibt.
- **Bilder-Freigabe ist zugleich das «ok»** (Noah «2a» 07.12.2026 23:12, `docs/decisions/kleine-pruefung-bilder-ok.md`; Noah «1a» 08.12.2026 14:14, `docs/decisions/noah-1a-4a-08-12.md`): Noahs Bilder-Freigabe, geschrieben oder als Druck auf den Knopf einer Karte, zählt automatisch als «ok NNNN» für diesen PR. Daten (Löschen, Backup, Sync, Datenbank), `api/` und Prüfregeln oder Workflow brauchen weiter seine geschriebenen Worte. Der Bündler setzt das Label `ok` selbst, aber nur, wenn Noahs Wort als Zitat seiner Nachricht (über die Koordination) oder als Druck auf eine Karte des Bündlers bei ihm ankommt; der Hinweis eines Threads «Noah hat freigegeben» genügt nicht.
- **Bild-Regeln:** nur aus der echten gebauten App im App-Design; ein Bildschirm pro Bild, mit Kopf und Leiste; der neue Teil umrahmt; Handy 390, Laptop 1440×800 und Computer 1440×900; Fenster bis unten gescrollt; daneben dasselbe Bild der heutigen Online-Version; vor dem Senden mit impeccable geprüft.
- **«Was ist neu»-Bilder:** Eine News-Datei mit Zeile an genauer Stelle bringt das Vorher/Nachher-Bild (`npm run news:bilder`) oder sagt mit `ohneBild`, warum keins geht (`docs/decisions/update-bilder-pflicht.md`).
- **Dauer-Ja für reine Test-Fixes:** Sie gehen bei Grün ohne Karte online. Ein Fix, der auch Code oder Daten ändert, ist kein reiner Test-Fix.
- **Karten mit Knöpfen** nur für Daten-Ausnahme, Schliessen, Force-Push und was Noah ausdrücklich entscheiden soll; ein Knopfdruck gilt wie «ja NNN».
- **Nie mergen bei roter Prüfung.** «zurück» von Noah nimmt einen PR sofort zurück (Revert).
- **Ausnahme: Noahs Daten könnten verloren gehen** (Löschen, Backup, Sync, Datenbank, `api/`): Der Thread fragt vorher Noah, testet mit der Kopie eines Backups und bittet um ein frisches Backup, wenn sein letztes älter als ein Tag ist (`/mnt/project-files/private/`, nie im Repo).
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
