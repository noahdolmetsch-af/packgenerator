# Ich ruhiger: Funde des Impeccable-Tests gebaut

01.01.2027 · Auftrag: Noah «alle Befunde lösen F1-F7, 1-5a» (01.01.2027 13:29, Thread «Ich-Seite mit impeccable testen»), Bericht `notes/impeccable-ich-2027-01-01/bericht.md`.

- **Suche findet die Zeilen der Seite** (Frage 1a, F1): `PAGE_ROWS` in `src/lib/suche/ort.js` (17 Zeilen mit Suchwörtern auf Deutsch und Englisch) stehen vor den Funktionen; `groupOfHref` gibt jedem Funktionstreffer die Überschrift der Seite statt des Bereichsnamens der Funktionenliste («Daten und App», «Vor der Tour»); ein Titel steht nur einmal. Wohnort öffnet das Fenster (`#/me?wohnort`), Sprache springt zur Zeile (`data-row="lang"`). Verworfen: nur die Bereichsnamen umbenennen (1b), Feld umbenennen (1c).
- **Eine Chipreihe** (2a, F2): nur die drei Sprünge (`hints.js`); «Was mir gut tut» und «Tastenkürzel» stehen als Chips bei «Weitere Orte» (Noah 26.10.2026 wollte sie unter Ich sichtbar), die Tasten nur mit `pointer: fine`. Verworfen: beide in einer Reihe mit Trennstrich (2b), nur am Handy ausblenden (2c).
- **Oben weniger** (3a, F3): «Strava verbinden» als Karte entfällt, die Zeile «Verbindungen» trägt den Zustand; die zwei «Suchst du …?»-Kästen sind eine Zeile am Ende; «Alles erledigt.» nur, wenn Daten da sind. Verworfen: nur die Kästen zusammenlegen (3b), nur «Alles erledigt.» ersetzen (3c).
- **Version einmal** (4a, F4): nur in `VersionRow` («Version … auf diesem Gerät»); der Live-Check liest die Versionsnummer weiter aus dem Text von Ich (`tests/e2e/live/live.spec.js`), die Zeile liefert sie.
- **«Die App»** (5a, F6): Überschrift wie der Sprungchip; der Satz darunter («Version … · Neu in …») entfällt. Verworfen: Chip «Hilfe» (5b).
- **Ohne Frage (Regel 3, Kleinigkeiten an Gewähltem)**: Hinweiskasten mit Info- statt Warnzeichen (F5); Wohnort kurz und deutsch über `shortPlace` (F7); «Daten behalten» heisst auf Deutsch «Nicht löschen lassen» (F7, sagt, was der Knopf tut: der Browser darf die Daten nicht löschen).
