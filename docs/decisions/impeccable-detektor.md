# Impeccable-Detektor läuft im Nachtbericht mit

01.01.2027 · Auftrag: Noah «ja einbauen» (Thread «Impeccable-Detektor in die Tests einbauen»)

- Der automatische Detektor von Impeccable (npm-Paket `impeccable`, Apache-2.0, 63 feste Regeln zu Kontrast, Karte in Karte, Farbverlauf in Schrift, farbigen Seitenstreifen, Abständen, Schriftgrössen und Tippflächen) ist ein Entwicklungs-Paket (`devDependency`, genau eine Version, Lockdatei mit Prüfsumme). Nichts davon liegt als Kopie im Repo.
- Er läuft im bestehenden nächtlichen Impeccable-Bericht (`tests/e2e/impeccable/detektor.spec.js`): dieselben Adressen, dieselben drei Grössen (Handy 390, Laptop 1440×800, Computer 1440×900) und dieselben erfundenen Daten wie `sweep.spec.js`. Er schaut die fertig gezeichnete Seite an, dazu öffnet der Test den Debug-Anschluss des Browsers nur mit `IMPECCABLE=1` (`playwright.config.js`).
- **Nie rot** (Noah: erst soll er die Funde sehen): der Test hat kein `expect`, die Funde stehen nur als Block «Design-Detektor» im Nachtbericht (`scripts/impeccable-bericht.mjs`, «messbar» vor «Stil»). Ein Pull Request führt ihn nie aus.
- **Nichts geht nach draussen:** `DO_NOT_TRACK=1`, `IMPECCABLE_OFFLINE=1`, kein Konto, keine Daten von Noah (nur `tests/fixtures/gesamttest`).
- Die Nachtdatei `impeccable-nacht.yml` bleibt unverändert (sie führt schon den ganzen Ordner aus); eine Workflow-Änderung wäre nur mit Noahs Wort gekommen (Regel 6).
- Der tägliche 4:40-Test der Threads und ihre impeccable-Tests starten denselben Detektor ohne Einbau in der Live-App: `npx impeccable@4.13.22 detect <Adresse> --viewport 390x844` (Chrome nötig). Ob das Urteil «klar und schön?» weiter von Hand kommt: ja, der Detektor misst nur Muster.
- Noah «1a 2a» 01.01.2027: «häufige Schriftart» und «Cremefarbe» kommen in die Zeile «Gilt überall», nicht in die Tabelle (`UEBERALL` in `scripts/impeccable-bericht.mjs`); nach der ersten echten Nacht schlägt der Thread die Reparaturen der messbaren Funde als a/b-Frage vor, repariert wird erst nach Noahs Wahl.
