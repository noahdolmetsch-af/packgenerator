# Dein Rückblick-Satz findet seine Teile

PR folgt · 22.12.2026 · Auftrag: Noah «einverstanden mit allem 1-5» 21.12.2026 (Klicktest 4.3, Thread «Ganze Tour-Reise live durchklicken»)

## Was ist neu
- In «Meist vergessen» (Packseite, Planen) zeigt ein langer Satz aus dem Rückblick («Bizeli zu kalt: wärmere handschuhe und fleece jacke») jetzt darunter die Teile deines Materials, die er nennt (`src/lib/pack/forgotparts.js`).
- Ein Tipp nimmt das Teil auf die Liste; steht schon ein dünneres Teil derselben Art drauf («Handschuhe dünn»), tauscht der Knopf es aus («Handschuhe warm statt Handschuhe dünn»), mit Rückgängig.

## Was fällt weg oder rutscht tiefer
- Nichts. Der Satz und «Zum Vorabend» bleiben, wie sie waren.

## Selbst entschieden
- Selbsterklärend: ja; überladen: nein, die Knöpfe erscheinen nur, wenn der Satz ein Teil nennt; schlechter: nein.
- Gefunden wird ein Teil, wenn jedes Wort seines Namens wie ein Wort des Satzes beginnt (erste 5 Buchstaben, Umlaute gleich); höchstens 3, das genauere zuerst («Fleece-Jacke» vor «Fleece»).
- Keine Datenänderung ausser der Liste der Tour auf Tipp.

## Entscheide (eigene Datei `docs/decisions/klicktest-paket4e.md`)
- 22.12.2026: Satz mit Teilen verknüpfen (Klicktest 4.3).

## Stand im Plan (roadmap.md / vorhaben.md)
- Klicktest Tour-Reise: Paket 4, 4.3.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Eine Tour öffnen, deren Reiseart einen Rückblick-Satz in «Meist vergessen» hat (Packseite, Planen).
2. Unter dem Satz stehen die genannten Teile; Tipp nimmt sie dazu oder tauscht; Rückgängig.
