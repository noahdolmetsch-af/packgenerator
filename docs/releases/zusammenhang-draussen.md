# Zusammenhänge kennen die Minuten draussen

05.12.2026 · Auftrag: Noah «1-5a» auf die Datenanalyse (Datenfluss, 03.12.2026), Schritt 2; Thread «Wie geht's-Fragen täglich sichtbar machen»; Ziel «was mir gut tut» und «der App vertrauen». Bilder von Noah freigegeben.

## Was ist neu
- Ich › Zusammenhänge (`Insights.svelte`, auch die Karten auf Heute, in «Wi gaht's?» und die Zeile «Was passt»): die Minuten draussen der Challenge (Strava, Uhr, von Hand; `outdoorMinutes`, dieselben wie auf Heute) sind eine neue Reihe `outdoor` und werden mit Stimmung, Zufriedenheit und Akku desselben Tages verglichen (`PAIRS`: `outdoor-mood`, `outdoor-sat`, `outdoor-battery`). Beispiel: «An Tagen mit mehr als 65 Min draussen war deine Stimmung im Schnitt 8, sonst 5.»
- Die Reihe ist ein Hebel («Probier es heute: etwas Zeit draussen»). Nur Beobachtung, nie eine Ursache.
- Die Minuten kommen mit dem Tageswerte-Laden (`loadDayData`) zu allen fünf Stellen, die Zusammenhänge rechnen; heute zählt nicht mit (nicht fertig).
- Der Satz bei «Ebenfalls verglichen» am Seitenende nennt die Minuten draussen.

## Was fällt weg oder rutscht tiefer
- nichts. Ohne Challenge erscheint nichts Neues.

## Selbst entschieden
- Befund vor dem Bau: «Für heute» und die Challenge lesen schon dieselben Minuten (Wächter `tests/tageszeile.test.js`), eine Empfehlung mit denselben Zahlen würde die Zeile darunter doppeln (Heute: jede Sache nur einmal). Darum Schritt 2 = Zusammenhänge, die einzige Stelle, die die Minuten noch nicht kannte.
- Drei Paare (Stimmung, Zufriedenheit, Akku am selben Tag); Schlaf der Nacht danach bewusst nicht, das kann später folgen.
- Nichts wird gespeichert, kein Backup nötig; keine neue Tabelle, kein Datenformat geändert.
- Kein Eintrag in `features.js`: keine neue Funktion, sondern eine Reihe in der bestehenden Seite.

## Entscheide
- `docs/decisions/zusammenhang-draussen.md`

## Stand im Plan
- Datenfluss «1-5a»: Schritt 1 (Was mir gut tut, Balance) und Schritt 2 (Zusammenhänge) online. Offen: «Was die App über dich weiss», zentrale Rückmeldungen, Wetter und Wochentag nur als Hinweis.
