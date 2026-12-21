# Eine geplante Tour zählt erst, wenn du sie gefahren bist

PR folgt · 21.12.2026 · Auftrag: Noah «1b 2d 3a 4b» (Thread «Vergangene geplante Touren nachfragen»)

## Was ist neu
- Eine geplante Tour, deren letzter Tag vorbei ist, zählt **nirgends mehr als gefahren**, bis du «Ja» sagst (Rückblick, Jahresübersicht, Serien, Sportarten, Gipfelbuch, Rückblick-Liste).
- Die App fragt «Bist du gefahren?» für **jede** offene Tour: auf Heute in «Jetzt dran», auf der Tour-Seite (Band) und in der Touren-Liste. Antworten: Ja · Nicht gefahren · Anders … (Verschoben auf einen neuen Tag, Nur ein Teil der Tage). Jede Antwort hat Rückgängig.
- Hat die App an den Tagen eine Fahrt gesehen (Strava, Uhr, Datei, Aufnahme), nennt sie sie: «Ja, das war sie».
- Am Morgen nach dem letzten Tag kommt eine leise Mitteilung «Bist du gefahren?» (ausschaltbar unter Erinnerungen aufs Handy).
- Nach 14 Tagen ohne Antwort fragt die App nicht mehr; die Tour sagt «Nicht bestätigt» und zählt weiter nicht.

## Was fällt weg oder rutscht tiefer
- Die Frage «Wie war …? Alles gut» auf Heute für eine Tour, die du nie bestätigt hast: erst kommt «Bist du gefahren?».
- Eine Tour mit vorbeigegangenem Datum wird nicht mehr automatisch «Abgeschlossen».

## Selbst entschieden
- Siehe `docs/decisions/tour-nachfragen.md` («Nur ein Teil», «Verschoben», «Nicht bestätigt» berechnet, nicht gespeichert).
- Selbsterklärend-Prüfung: Die Frage steht dort, wo man sie braucht, in einer Zeile mit drei Knöpfen; es kommt kein Block über den Inhalt. Nichts ist schlechter geworden: wer die Frage nicht beantwortet, verliert nichts, die Tour bleibt sichtbar.

## Entscheide
- 21.12.2026: `docs/decisions/tour-nachfragen.md`.

## Stand im Plan
- Kein Eintrag in roadmap oder vorhaben.

## Prüfschritte
1. Eine geplante Tour mit gestrigem Datum: Heute fragt in «Jetzt dran» «Bist du gefahren?».
2. «Anders …» › Verschoben: neuer Tag, die Tour ist wieder geplant, Rückgängig stellt zurück.
3. «Ja»: die Tour zählt, die Packliste ist fest, der Rückblick folgt.
4. Rückblick › Touren: eine unbeantwortete Tour wird nicht gezählt.
