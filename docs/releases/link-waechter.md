# Link-Wächter für «Was ist neu»

PR (offen) · 30.11.2026 · Auftrag: Noah «1a 2a» (Thread «Alle Releases mit Testanleitung auflisten»)

Nichts Sichtbares geändert, nur ein neuer Test: Er prüft, dass jeder Link, den «Zeig mir», «Ausprobieren» und die Testschritte in «Was ist neu» zeigen können, an eine Stelle der App führt, die es gibt.

## Was ist neu
- **`tests/news-links.test.js`** (Vitest, rund 3 Sekunden): liest die Links aller Neuheiten (`src/lib/news/*.js`, auch die ältesten), der älteren Zeilen (`newsgo-map.js`) und der Funktionen (`features.js`). Die Seite hinter dem Link muss es geben (sonst öffnet die App still Heute), und jeder Teil nach dem «?» (`tab=`, `view=`, `open=`, ein Schalter) muss im Code der App vorkommen.
- Der Test prüft sich selbst: «#/velos», «?tab=carr» und «?view=wearr» müssen rot werden.
- `docs/app-landkarte.md` nennt den Wächter neben `tests/links.test.js`.

## Was fällt weg oder rutscht tiefer
- nichts

## Selbst entschieden
- Der Teil nach dem «?» wird gegen den Text des App-Codes geprüft (ohne News-Dateien, Übersetzungen und `newsgo-map.js`), nicht gegen die Seiten einzeln: das fängt Tippfehler und umgebaute Namen, ohne bei jeder neuen Seite eine Liste nachzuführen. Ein Wert, den die App nur berechnet, würde auffallen und bekäme dann ein Wort im Test.
- Kein Browser-Lauf: die ersten 200 Zeilen öffnet «Ausprobieren» (`ausprobieren.spec.js`) schon im Browser, alle Adressen der Wege-Wächter in der Nacht.
- Keine News-Datei: nichts Sichtbares (Patch-Nummer).

## Entscheide (eigene Datei `docs/decisions/link-waechter.md`)
- 30.11.2026: Noah «1a 2a»: Kommentar später, Link-Wächter jetzt.

## Stand im Plan (roadmap.md / vorhaben.md)
- «Alle Releases in der App»: Teil 4 (Link-Wächter) gebaut. Offen: Kommentar pro Neuheit (später).
