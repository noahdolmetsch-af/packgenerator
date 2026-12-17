# Rast nutzt die gespeicherten Orte

PR #<Nummer> · 17.12.2026 · Auftrag: Noah «Ja, nur lesen» auf die Karte im Thread «Karte speichern in der Live-Karte reparieren»

## Was ist neu
- «Karte speichern» legt die Orte entlang der Strecke schon lange ab (`poi-search:route:<Tour>` in `db.meta`), aber die Live-Seite las nur ihren eigenen Speicher (`race-poi:<Tour>`). Jetzt liest sie den ersten zusätzlich: «Rast», die Liste der nächsten Stopps und die Orte auf der Karte zeigen sie, auch ohne Empfang.
- Nur lesen: nichts wird neu gespeichert, verschoben oder ins Backup gelegt (`src/lib/live/gemerkt.js`). Es zählt nur eine Antwort, die zur selben Strecke gehört (gleicher Fingerabdruck der Linie).

## Was fällt weg oder rutscht tiefer
- nichts

## Selbst entschieden
- Camping zählt wie auf der Live-Seite als «Schlafen»; Arten, die die Live-Seite nicht kennt (Aussicht, Spital, Wäscherei, eigene Arten), bleiben draussen.
- Ein gespeicherter Ort, der in der Nähe (rund 150 m) eines schon bekannten Ortes derselben Art liegt, wird nicht doppelt gezeigt; er gibt ihm höchstens Öffnungszeiten und Telefon.
- Selbsterklärend: keine neue Zeile, kein neuer Text; es erscheinen nur mehr Orte in der bestehenden Liste.

## Entscheide (eigene Datei)
- 17.12.2026: Noah «Ja, nur lesen» (Karte im Thread): `docs/decisions/rast-gespeicherte-orte.md`

## Stand im Plan
- unverändert

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Live-Seite einer Tour mit Route öffnen, «Karte speichern» tippen und warten, bis «Gespeichert» steht.
2. Internet ausschalten, Fahrt starten, «Rast suchen» tippen: Orte entlang der Strecke erscheinen.
