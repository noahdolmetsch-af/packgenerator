# Zahlen-Wächter: «Zeit draussen» stimmt an allen Orten

05.12.2026 · Auftrag: Noah «1-5a» auf die Datenanalyse (Datenfluss, 03.12.2026); Thread «Wie geht's-Fragen täglich sichtbar machen»; Ziel «der App vertrauen». Nichts Sichtbares geändert, nur Tests.

## Was ist neu
- Schritt 1 des Datenflusses («Was mir gut tut» liest die echten Draussen-Minuten der Challenge) ist schon online: der Challenge-Thread hat ihn im Paket «Challenge Draussen aus einem Guss» (`outdoorMinutes`, `minutesByDay`) mitgebaut, während dieses Paket auf «Platz» wartete. Der eigene Code dieses Pakets (`tageszeile.js`) fiel deshalb weg, damit nichts doppelt gerechnet wird.
- Neu bleibt der Zahlen-Wächter `tests/tageszeile.test.js`: die Zeit draussen von «Was mir gut tut» ist Tag für Tag dieselbe Zahl wie auf der Karte von Heute und bei der Challenge (`dayOf`); ohne Challenge bleibt jede Zahl wie vorher.
- Neuer Browser-Test `tests/e2e/wohl-draussen.spec.js`: eine Challenge mit Handminuten zeigt in «Was mir gut tut» «über 90 Min» und «bis 30 Min» statt der groben Stufen der Antwort.

## Was fällt weg oder rutscht tiefer
- nichts.

## Selbst entschieden
- Keine «Was ist neu»-Zeile und kein Eintrag in `app-stand.md`: nichts Sichtbares ist neu, die Umstellung steht schon in der Neuheit der Challenge.
- Kein Backup nötig: kein Datenformat, keine Tabelle, keine Einstellung geändert.
- Die Bilder vom 04.12. (vorher/nachher) zeigen die Wirkung, die jetzt durch den Challenge-Schritt online ist.

## Entscheide
- `docs/decisions/datenfluss-draussen.md`

## Stand im Plan
- Datenfluss «1-5a»: Schritt 1 (Draussen-Minuten, Was mir gut tut) online, Wächter dazu. Offen: «Für heute» und «Challenge» auf dieselbe Tageszeile, «Was die App über dich weiss», zentrale Rückmeldungen, Wetter und Wochentag nur als Hinweis.
