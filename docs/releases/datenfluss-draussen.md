# Was mir gut tut: «Zeit draussen» zählt die echten Minuten

04.12.2026 · Auftrag: Noah «1-5a» auf die Datenanalyse (Datenfluss, 03.12.2026), Bilder am 04.12.2026 22:35 freigegeben (Schritt 1); Thread «Wie geht's-Fragen täglich sichtbar machen»; Ziel Klarheit und «der App vertrauen»

## Was ist neu
- Ich › Was mir gut tut (`Wohl.svelte`) und die Zeile am Fuss der Auswertung (`CheckLine.svelte`) rechnen die Draussen-Minuten eines Tages jetzt aus den Rohdaten der Challenge: Strava, Uhr und von Hand eingetragene Minuten, dieselbe Zahl wie auf Heute und bei der Challenge (`src/lib/tageszeile.js`, `outdoor.js dayOf().total`). Vorher stand dort die grobe Antwort der Tagesfrage (keine, bis 30, 30–90, über 90 Min).
- Die Tageszeile wird nie gespeichert, sie wird jedes Mal neu aus den Rohdaten gerechnet. Fehlen Challenge-Daten für einen Tag, gilt weiter die Antwort der Tagesfrage.
- Neuer Zahlen-Wächter `tests/tageszeile.test.js` (alte gegen neue Zahl, drei Orte stimmen überein) und `tests/e2e/wohl-draussen.spec.js`.

## Was fällt weg oder rutscht tiefer
- nichts (die Antwort der Tagesfrage bleibt der Ersatz, wenn es keine Challenge-Minuten gibt).

## Selbst entschieden
- Ein Backup vorher war nicht nötig: kein Datenformat, keine Tabelle und keine Einstellung ändern sich, es wird nur gelesen.
- Die Seiten «Für heute» und «Challenge» lasen schon dieselben Minuten; ihre Umstellung auf die gemeinsame Tageszeile folgt in einem späteren Schritt.
- Kein neues Bauteil und kein neuer Text auf der Seite (Content first), deshalb kein `features.js`-Eintrag.

## Entscheide
- `docs/decisions/datenfluss-draussen.md`

## Stand im Plan
- Datenfluss «1-5a»: Schritt 1 (Draussen-Minuten, Was mir gut tut) umgesetzt. Offen: «Was die App über dich weiss», zentrale Rückmeldungen, Wetter und Wochentag nur als Hinweis.
