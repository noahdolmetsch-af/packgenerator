# Das Ziel in Tagen gegen den Plan, die Strecke gegen das Buch

Auftrag: Noah 14.12.2026 21:30 und 22:38 «1-5a». Thread «Routenbuch für das Hope1000 erstellen». Drittes von vier Paketen.

## Was ist neu
- **Der Plan richtet sich nach deinem Ziel in Tagen.** Braucht der Plan mehr Tage, rechnet er mit längeren Fahrtagen (bis höchstens 16 Std.), solange du die Fahrstunden pro Tag nicht selbst gesetzt hast. Die Box «Start und Ziel» (Strategie) und «In kurz» (Plan) sagen es: «Für 12 Tage fährt der Plan bis zu 13 Std. am Tag (deine Annahme: 11 Std.).» Ab 12 Std. als Warnung. Schafft er es nicht, steht «Der Plan braucht 14 Tage, dein Ziel sind 12.»
- Eine Annahme, die vom Ziel kommt, trägt die Quelle «für dein Ziel».
- Rennkarte, Anstiege, Unterwegs, Danach, Routenbuch und «Live» rechnen den Plan an derselben Stelle (`planFor`).
- Ist ein Routenbuch aus einer Datei anders lang als die Strecke des Rennens, steht es oben auf der Buchseite mit einem Link zu «Vorbereiten».

## Was fällt weg oder rutscht tiefer
- Nichts.

## Selbst entschieden
- Grenze 16 Std. am Tag und Schritte von 0,5 Std.; Warnung ab 12 Std. (Noah «3a»: Plan streckt, Warnung ab 12 Std.).
- Prüfregel (Block 1): ein Satz in der Box, kein neuer Block, nichts schlechter.

## Entscheide (eigene Datei `docs/decisions/rennen-ziel-gegen-plan.md`)
- 14.12.2026: Noah «1-5a» (3a, 4a).

## Stand im Plan (roadmap.md / vorhaben.md)
- Nichts geändert.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Rennen › Strategie › «Start und Ziel»: «Ziel: Tage» kleiner als der Plan braucht setzen; ein Satz nennt die längeren Fahrtage, der Reiter «Plan» zeigt dieselben Tage.
2. «Ziel: Tage» auf 2 setzen: der Satz sagt, wie viele Tage der Plan braucht.
3. Hope 1000 › Routenbuch: passt die Buchdatei nicht zur Strecke, steht oben ein Hinweis mit «Vorbereiten ›».
