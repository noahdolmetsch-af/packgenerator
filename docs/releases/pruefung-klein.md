# Kleine PRs: wenige Tests am Handy, der Rest nachts

PR (Nummer steht im PR) · 07.12.2026 · Auftrag: Noah «1a» auf die Frage «Kurze Prüfung für kleine PRs» (Thread «App doppelt so schnell machen»)

## Was ist neu
Nichts Sichtbares in der App, nur die Prüfung auf GitHub (`scripts/ci-scope.mjs`, `scripts/ci-map.mjs`, `.github/workflows/deploy.yml`). Kosten: keine, es laufen weniger Tests.

- **Warum ein PR 25 bis 30 Minuten brauchte:** Nachgerechnet an den letzten 70 Merges: Der Median ist schon klein (33 Handy-Tests, ein Teil), aber etwa jeder dritte PR lief alle 5 Teile mit 226 bis 990 Tests, weil Seiten wie «Flow», «Ich» und «Touren» eine Adresse mit über 200 Tests teilen und ab 250 sogar alles lief. «voll» und die Warteschlange waren nicht die Hauptursache.
- **Neu:** Ein PR, der nicht schwer ist, lässt höchstens etwa 60 Handy-Tests laufen (etwa 3 Teile): der Kern, seine eigenen Tests, die Tests, die die geänderte Datei einbinden, und die nächstliegenden nach Namen und Adressen. Der Rest läuft nachts über alles. Die Kurzprüfung eines schweren PR (vor «voll») ist gleich gedeckelt; «voll» läuft alles.
- **Nach dem Aktualisieren** laufen nur die berührten Tests: ab jetzt immer (die Bedingung «erst bei grünem Nachtlauf» entfällt, Schalter `PRUEFUNG_NACH_UPDATE` = `aus` schaltet es ab).
- Gemessen auf den letzten 70 Merges: Handy-Tests insgesamt 10'897 → 2'428 (−78 %), grösster PR 990 → 114, Teile insgesamt 204 → 147.
- Kein Test wird gelockert, übersprungen oder geändert; was nicht im PR läuft, läuft nachts.

## Was fällt weg oder rutscht tiefer
- Nachbar-Tests eines grossen PR laufen nicht mehr vor dem Merge, sondern im Nachtlauf (ein Fehler dort fällt erst am Morgen auf; von Noah mit «1a» so gewählt).

## Selbst entschieden
- Obergrenze 60 (etwa 3 Teile) und Mindestzahl 12 Nachbarn: klein genug für etwa 10 Minuten je Teil, gross genug für die Nachbarn einer Seite.
- Eine Datei, die mehr als 25 Tests einbinden (zum Beispiel der Index der deutschen Texte), nennt keinen Test im Besonderen und füllt die Auswahl nicht.
- Gemeinsame Teile (Seitenleiste, Reiter, Fenster, Stile) bleiben ausserhalb der Obergrenze: ihre Wächter wurden am 26.11.2026 aus gutem Grund nachgezogen.
- Die Kurzprüfung schwerer PRs ist gleich gedeckelt, weil «voll» am Ende ohnehin alles prüft.
- Nicht angefasst: Nachtlauf, Wächter-Läufe auf `main`, Labels, die Regel «erst pushen, dann `voll`», die Menü-Dateien.

## Entscheide (eigene Datei `docs/decisions/pruefung-klein.md`)
- 07.12.2026: Obergrenze für kleine PRs, Auswahl nach Nähe; «nach dem Aktualisieren» immer an.

## Stand im Plan (roadmap.md / vorhaben.md)
- keine Änderung

## Prüfschritte (nach dem Merge)
Nichts für Noah zu testen. Zu beobachten: Ein PR auf einer grossen Seite (zum Beispiel unter «Flow») hat nach `ok` höchstens etwa 3 Handy-Teile (Aufgabe `scope` nennt `parts`), und der Nachtlauf bleibt der Netz. Ein Push nach dem Aktualisieren nennt `update=yes`.
