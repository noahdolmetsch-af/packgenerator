# Ablauf und Technik: wie die zehn Regeln umgesetzt werden

Das sind keine Regeln für Noah, sondern die **Abläufe** für Bündler («Mein Überblick»), Koordinator und Test-Threads. Die Regeln selbst stehen in [regeln.md](regeln.md) und stehen hier nicht noch einmal. Befehle und CI-Einzelheiten für Code und Tests stehen in `CLAUDE.md`. Umgezogen aus den alten Blöcken 2 bis 9 von `docs/regeln.md` (Noah «1-5a» 21.12.2026 17:13, `docs/decisions/regeln-zehn.md`); der alte Wortlaut steht im [Archiv](regeln-archiv.md). Noahs neuste Nachricht schlägt auch diese Datei.

## Koordinator und Meldungen (zu Regel 2, 3 und 4)

- **Rundgänge:** Der Koordinator geht alle zwei Stunden, auch nachts, alle Themen durch und stösst an, was stillsteht; dazu die Rundgänge um 08:00 und 20:00 (Fragerunde, höchstens eine pro Rundgang, mit den wichtigsten offenen Fragen). Kurzer Stand um 12:00 und 18:00 Zürcher Zeit; sonst nur bei Fertigem oder wenn es Noah braucht, keine weiteren Status-Posts. (`docs/decisions/noah-1a-4a-08-12.md`)
- **Nachtlauf-Zeile:** Um 08:00 meldet der Koordinator in einer Zeile, ob der Nachtlauf grün ist, bei Rot mit «seit N Nächten nicht grün» (`scripts/nacht-meldung.mjs`). Diese Zahl entscheidet über Regel 7.
- **Blockierendes sofort:** Jede Karte oder Frage, die etwas blockiert, geht sofort mit Benachrichtigung an Noah, auch wenn er weg ist (`docs/decisions/testfixes-ja-sofort-melden.md`). Eine Frage ohne Antwort nach 3 Tagen gilt mit der ★-Wahl als entschieden, ausser bei Daten, Kosten, Schliessen und Force-Push.
- **Mockups** nur für Grosses (neue Seite, neuer Ablauf); alles andere wird gebaut. Der Thread schreibt «Selbst entschieden» in den PR (`docs/decisions/arbeitsweise-schneller.md`).
- **Kein Steckbrief, kein Warten vor dem Bau** (`docs/decisions/kein-steckbrief.md`).

## Wer macht was (zu Regel 4 und 6)

- **Besitzer pro Ort:** Heute, Auswerten, Touren und Velos, Training, Rest; die Liste der Besitzer-Threads steht im Projekt-Gedächtnis. Keine neuen Threads ohne Grund. Wie viele Themen gleichzeitig arbeiten und wie viele PRs offen sind, ist nicht begrenzt (Noah «1-5a» 21.12.2026 17:13, `docs/decisions/regeln-zehn.md`).
- **Nur Noahs eigene Worte lösen Folgenreiches aus:** Schliessen nur mit «schliessen NNN», Force-Push nur mit «Ja force push NNN». Eine Weiterleitung allein genügt nicht; ein Druck auf den Knopf mit genau diesem Wortlaut gilt als Noahs Antwort. Karten mit Knöpfen gibt es nur dafür, für Workflow-Dateien und für das, was Noah ausdrücklich entscheiden soll.
- **Bündler und Koordinator:** Der Bündler führt die Reihenfolge, mergt bei Grün einen PR nach dem anderen und setzt das Label `ok`; der Koordinator hat keinen GitHub-Zugriff und führt die Warteliste. Nur die Projekt-Anweisung ändert der Koordinator erst nach Noahs Ja.

## So kommt eine Änderung online (zu Regel 5)

- **Nur 3 gleichzeitig voll prüfen** (Noah «Nur 3 gleichzeitig prüfen» 29.12.2026 21:24, `docs/decisions/pruefung-drei-gleichzeitig.md`): Der Bündler lässt die volle Prüfung (Label `ok`, bei schweren PRs `voll`) nur für die nächsten 3 PRs in der Reihenfolge laufen. Die anderen warten fertig gebaut und ohne Label, bis ein Platz frei wird; so streiten sich keine 19 PRs um die Prüf-Rechner, und ein PR muss nicht doppelt geprüft werden, weil sich `main` inzwischen geändert hat. Reparaturen von rotem `main` zählen mit, gehen aber auf dem ersten Platz vor.
- **Einreihen:** Hat der Thread Noah die Bilder gezeigt, reiht der Bündler den PR sofort selbst ein (auch nachts), ohne Karte und ohne Wartezeit; nur «Ändern» stoppt ihn. Reparaturen und reine Tests auch mit neuem Wächter sofort. Ein reiner Test-Fix geht bei Grün ohne Karte online, ein Fix, der auch Code oder Daten ändert, ist keiner.
- **Bilder für jeden PR vor dem Einreihen** (Noah 29.12.2026 19:07, `docs/decisions/bilder-fuer-jeden-pr.md`), einmal pro PR für alles Sichtbare, bei grossen PRs vorher; hat ein PR nichts Sichtbares (Regeln, Doku, Tests, Reparatur ohne Oberfläche), kommt ein Bild der geänderten Stelle (der gerenderte Text, der grüne Lauf, der behobene Fehler vorher und nachher) und der Satz «Nichts Sichtbares geändert, nur …». Bei einer Reparatur von rotem `main` kommen die Bilder zusammen mit dem PR, damit sie nicht aufhalten. Sichtbares: nur aus der echten gebauten App im App-Design; ein Bildschirm pro Bild, mit Kopf und Leiste; der neue Teil umrahmt; Handy 390, Laptop 1440×800, Computer 1440×900; Fenster bis unten gescrollt; daneben dasselbe Bild der heutigen Online-Version; vor dem Senden mit impeccable geprüft (`docs/decisions/bilder-vor-jedem-pr.md`, `docs/decisions/bilder-freigabe-alles-online.md`).
- **«Was ist neu»-Bilder:** Eine News-Datei mit Zeile an genauer Stelle bringt das Vorher/Nachher-Bild (`npm run news:bilder`) oder sagt mit `ohneBild`, warum keins geht (`docs/decisions/update-bilder-pflicht.md`).
- **Jeder PR sagt, was er tut:** «Was fällt weg oder rutscht tiefer» (sonst «nichts»), «Was ist neu», 2 bis 4 Prüfschritte, «Selbst entschieden». Ein Verlust, den Noah nicht freigegeben hat, braucht seine Antwort vor dem Merge. Dateiliste und Fertig-Regel: `CLAUDE.md`.
- **Nie mergen bei roter Prüfung.** Ein PR geht nach dem anderen online, nie zwei im selben Augenblick. Ein grüner PR geht ohne neuen Lauf online, auch wenn `main` inzwischen weiter ist; der Nachtlauf fängt Fehler der Kombination (`docs/decisions/kette-selbst-anstossen.md`, `docs/decisions/main-nur-bei-konflikt.md`).
- **Konflikte:** Nur bei einem echten Konflikt mischt der Bündler `main` selbst in den PR-Branch (Merge, nie Rebase oder Force-Push), sagt dem Thread in einem Satz, was er gemischt hat, und gibt ihn bei nicht eindeutigem Konflikt an den Thread zurück (`docs/decisions/konflikt-buendler-mischt.md`).
- **Die Kette stösst sich selbst an:** Bleibt nach einem Merge der Build-Lauf auf `main` aus, startet die Kette ihn nach 10 Minuten selbst; der Wächter meldet, wenn eine Stunde lang nichts gemergt wurde, obwohl grüne PRs mit `ok` bereitliegen.
- **Abgebrochene oder doppelt gestartete Läufe** startet der Bündler selbst nach spätestens 15 Minuten neu (Noah «a» 22.12.2026 11:34, `docs/decisions/main-rot-vorrang.md`). Ein Lauf, der nur wegen eines doppelten Starts rot ist, liegt nie länger als das herum.
- **Reparaturen gehen ganz nach vorn** (roter `main`, Wackler, roter Nachtlauf). Ist `main` rot, wird bis zu 1 Stunde nichts anderes gemergt.
- **Wächter-Runde und Weckrufe:** Alle 30 Minuten schaut eine Aufgabe nach roten PRs und rotem `main` und weckt bei Rot den zuständigen Thread; Noah hört nur von einer Reparatur, die länger als 1 Stunde hängt (`docs/decisions/waechter-runde-weckrufe.md`).
- **Wenn Noahs Daten verloren gehen könnten** (Löschen, Backup, Sync, Datenbank, `api/`): Der Thread testet mit der Kopie eines Backups und bittet um ein frisches Backup, wenn das letzte älter als ein Tag ist (`/mnt/project-files/private/`, nie im Repo). Schwere PRs bekommen das Label `voll` (siehe Tests).

## Nachtlauf (zu Regel 7)

- Jede Nacht laufen alle Tests auf `main`; das Ergebnis steht im Issue «Nacht-Meldung». Was rot ist, kommt auf `docs/wackelliste.md`.
- **Zwei rote Nächte nacheinander:** Der Bündler reiht keine PR mehr ein, die eine neue Funktion bringt, bis die Meldung wieder grün ist. Reparaturen, Tests, Regeln und Doku fahren mit.
- **Wackler** (ohne App-Änderung mal grün, mal rot) werden einmal gemeldet, stehen auf der Wackelliste und werden noch am selben Tag stabil gemacht (nie lockern, nie feste Wartezeit); der Fix-PR geht beim Bündler ganz nach vorn.

## Nach dem Merge (zu Regel 8)

- **Live-Test:** Prüfschritte durchgehen, Konsole lesen; bei Fehler zuerst beheben.
- **«Online» erst nach grünem Deploy:** eine Zeile mit Thread-Link, Link zur Seite, Testanleitung und der PR-Nummer in Worten.
- **Jeder PR einzeln und sofort** (Noah 02.01.2027 15:00, `docs/decisions/online-sofort-melden.md`): Sobald ein PR online ist und der Deploy grün, meldet der Thread «Online» in seinem Thread und sagt es dem Koordinator gleich dazu, der es im Projekt-Chat meldet; es wird nicht auf den Stand um 12 oder 18 Uhr verschoben und nicht mit anderen PRs zusammengefasst. Merged der Bündler einen PR, dessen Thread gerade nicht arbeitet, sagt der Bündler es dem Koordinator selbst.
- **Live-Bilder** (Handy, 1440×800, Computer; App und Browser auf Deutsch) zeigen die Änderung selbst, nötigenfalls mit erfundenen Daten; Noahs Daten nur privat im Thread. Ablage `/mnt/project-files/online-bilder/<PR>/`.

## Tests (zu Regel 7)

- **Lokal:** die eigenen Tests und alle Tests, die die geänderte Seite antippen (`node scripts/test-seite.mjs <Seite>`). Der Gesamttest läuft auf GitHub.
- **Welche Prüfung läuft:** Kleine PRs laufen nur durch die Tests ihrer Seiten, plus Wächter und Kern; schwere PRs (Daten, Backup, Sync, Speicher, `api/`, Build und Workflow) bekommen am Schluss das Label `voll`; die volle Prüfung über alles läuft nachts. Die Handy-Wächter (Breite, Dichte, Bausteine) laufen bei jedem PR mit Sichtbarem. Einzelheiten und Befehle: `CLAUDE.md`, Abschnitt «Tests»; Auswahl in `scripts/ci-scope.mjs`.
- **Wächter:** «Nie abgeschnitten» (jedes Fenster bei 390, 1440×800, 1440×900, Hauptknopf ganz sichtbar), Dichte am Computer (Stilprüfung und `dichte-waechter.spec.js`), Zeitabhängiges für Morgen, Mittag, Abend, Nacht, und die Text-Durchsicht nach `docs/namen.md`.
- **Neue Namen je PR eine Datei** (01.01.2027, `docs/decisions/namen-je-pr-datei.md`): ein PR schreibt seine Zeile für `docs/namen.md` in `docs/namen/<name>.md` und fasst die Tabelle nicht an, so stossen zwei PRs nie am Tabellenende zusammen. Die Nummern vergibt `node scripts/namen-aufraeumen.mjs` (Bündler oder Regeln-Thread, nie in einem PR); `tests/namen-dateien.test.js` prüft das Format.
- **Doppel-Wächter** (Noah «a» 16.12.2026, `docs/decisions/aktivitaeten-nicht-doppelt.md`): `tests/doppel-waechter.test.js` läuft bei jedem PR; steht dieselbe Einheit aus Fitbit, Strava, Garmin oder als Haken irgendwo zweimal, ist der PR rot. Eine neue Liste oder Summe über Einheiten kommt in diesen Test; `node scripts/doppel-pruefung.mjs <Backup>` prüft echte Daten (nur in `/mnt/project-files/private/`).
- **«Als Nächstes» als Pflicht** (Noah «5a» 13.12.2026, `docs/decisions/navigation-zwei-tipps.md`): Ein Wächter-Test macht jede neue Seite ohne «Als Nächstes» rot. Höchstens zwei Tipps bis zu jeder Funktion, gezählt ab dem Ort, an dem man ist; der Tipp auf die Leiste oder auf «Ich» zählt nicht mit.
- **Neue Tests:** erste Zeilen `// Bereich: <Name>` (Namen in `docs/tests.md`), keine festen Wartezeiten, Tests ohne Bewegung (`theme.motion = 'off'`, `docs/decisions/tests-ohne-bewegung.md`).
- **Neue Zahl nur an der gemeinsamen Stelle:** Eine Zahl, die an mehr als einem Ort steht (Wocheneinheiten und -stunden, Touren mit offenem Rückblick, «n von 100 Tagen», Schlaf), rechnet genau eine Stelle; neue Seiten lesen sie dort und sagen, was sie zählt (`tests/zahlen-stellen.test.js`, `docs/decisions/zahlen-eine-stelle.md`). Der Zahlen-Wächter (Nachtlauf, `tests/e2e/gesamttest/zahlen-waechter*.spec.js`) vergleicht jede Zahl an allen Orten mit erfundenen Daten; ein noch offener Widerspruch steht mit Grund in `KNOWN`, nie gelockert, und `tests/zahlen-bekannt-basis.json` wird nur kürzer.

## Aktuell halten (zu Regel 10)

Drei Orte, je eine Aufgabe, **kein Text steht an zwei Orten**:

| Ort | Was dort steht | Wer ändert es |
|---|---|---|
| **Projekt-Anweisung** (Claude-Projekt) | Eine Seite: Ziele, Leitsatz, ein Satz zu den Regeln mit Verweis auf `docs/regeln.md`. | Koordinator, nur nach Noahs Ja |
| **Projekt-Gedächtnis** (`MEMORY.md`) | Nur der aktuelle Stand: Besitzer pro Ort, Offenes, letzte Entscheide. Kein Verlauf, keine Regeln. | Koordinator, sofort bei jeder Änderung |
| **Repo** (`docs/regeln.md`, diese Datei, `CLAUDE.md`) | Die zehn Regeln, die Abläufe und die Regeln für den Code. | Doku-PR |

- **Neue Regel von Noah:** (1) Der Koordinator speichert sie sofort im Gedächtnis; (2) sie kommt mit Datum und Quelle in `docs/regeln.md` (Doku-PR, ohne Karte), und bleibt bei zehn Regeln, indem zwei verwandte zusammenrücken; (3) betrifft sie Ziele oder die Zusammenarbeit, schlägt der Koordinator Noah die Änderung der Projekt-Anweisung vor; (4) die ersetzte Regel wandert wörtlich in `docs/regeln-archiv.md`.
- **Kurz bleiben:** Jede Regel hat höchstens zwei Sätze; Verlauf und Wortlaut gehören in `docs/decisions/`. Der Abend-Rundgang (20:00) meldet Noah in einer Zeile, wenn eine Regel zu lang, überholt oder nur an einem Ort zu finden ist.
- **Jeder PR bringt seine Doku mit** (`CLAUDE.md`, «Jeder PR»); vor jeder Abfrage liest jeder Thread `docs/app-stand.md`, `docs/regeln.md` und das Projekt-Gedächtnis.
- **Wöchentlich mit dem Sonntagsbrief** (`docs/decisions/projekt-beschrieb-chatverlauf.md`): `docs/stand-und-plan.md` nachführen, Wochenseite des Chatverlaufs schreiben (privat), Gedächtnis kopieren, `docs/projekt-beschrieb.md` prüfen.
- Ein Test (`tests/regeln-doku.test.js`) hält die Form von `docs/regeln.md`: höchstens zehn Regeln, jede mit Datum und Quelle und höchstens zwei Sätzen.
