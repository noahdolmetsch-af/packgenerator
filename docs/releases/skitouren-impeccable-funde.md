# Skitouren: neun Funde aus dem Impeccable-Test

PR (Nummer folgt) · 29.12.2026 · Auftrag: Noah «1a 2b 3a 4a 5a, alle Befunde lösen» (Thread «Skitouren-Bereich mit impeccable testen»). F1 (Rucksack-Check) ist PR 2745 und nicht Teil dieses PR.

## Was ist neu
- **Routenseite (F2, F9):** Die drei Knöpfe stehen direkt unter dem Titel (am Handy im ersten Bildschirm), «Als Nächstes» am Ende ist ein Knopf und hat Abstand zu den White-Risk-Chips.
- **Tour planen (F3, F10):** Zeiten aus dem Zug stehen grau in den leeren Feldern, ein Tipp übernimmt sie (mit «Rückgängig»); der Knopf «Zeiten einsetzen» fällt weg; der Knopf am Ende heisst «Zu den Skitouren».
- **Tour-Seite (F4):** Die Karte «Skitour in vier Schritten» fällt weg; der Tag steht nur noch im Statuschip; «Letzte Tour» heisst «Liste von der letzten Tour».
- **Zählweise (F5):** Das Wachs eines Skis zählt Höhenmeter (5'000 m, wie Saison-Pflege), gelesen aus `hmOf`; alte Zeilen «alle 10 Einsätze» werden beim Lesen so gedeutet.
- **Karte (F6):** «Karte mit steilen Hängen» öffnet ohne Tour bei der nächsten Skitour, sonst beim Heimatort.
- **Kleinigkeiten (F7, F8):** Die Zeile «Nullgradgrenze und Neuschnee: erscheint hier …» nur in den 16 Tagen vor der Tour; Saison-Pflege nennt «n fällig» einmal im Kopf der Phase.

## Was fällt weg oder rutscht tiefer
- Weg: die Karte «Skitour in vier Schritten» (Tour-Seite), der Knopf «Zeiten einsetzen» (Tour planen), die sieben gleichen «fällig»-Marken (Saison-Pflege), die Zeile «Nullgradgrenze …» bei fernen Touren.
- Tiefer: die Karte der Route auf der Routenseite rutscht unter die drei Knöpfe.

## Selbst entschieden
- Seite erklärt sich selbst, nichts überladen, nichts schlechter: Jede Änderung nimmt etwas weg oder stellt das Wichtige nach oben; neue Elemente gibt es nur als graue Zeit im Feld, wo vorher ein leeres Feld und ein Knopf standen.
- Der Fahrplan wird in «Tour planen» beim Öffnen abgefragt (vorher nur auf Tipp), nur mit Heimbahnhof und bekannter Route; nur der Startort geht hinaus. Folge von Noahs «2b», in `docs/decisions/skitouren-impeccable-funde.md` festgehalten.
- Saison-Pflege: Marke im Kopf ab drei fälligen Aufgaben (Grenze von mir gewählt), das Wachs behält seine Marke immer.
- Fertig-Regel: keine neue Funktion; Zeilen in `docs/app-stand.md` angepasst (Tour planen, Hauptausrüstung, Karte, Skitouren, Skitouren-Vorschläge, Packliste).
- Tests angepasst, nicht gelockert: «Tour planen» (graue Zeiten statt Knopf), Saison-Pflege (Marke im Kopf statt in der Zeile), Tour-Seite (keine zweite Schrittkarte).

## Entscheide (eigene Datei `docs/decisions/<name>.md`)
- `docs/decisions/skitouren-impeccable-funde.md`

## Stand im Plan (roadmap.md / vorhaben.md)
- unverändert

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Am Handy `#/trips/vorschlaege/ski` → eine Route: die drei Knöpfe stehen unter dem Titel.
2. `#/ski/plan/<Tour>` mit Heimbahnhof: graue Zeiten, ein Tipp übernimmt, «Rückgängig» nimmt zurück; Knopf am Ende «Zu den Skitouren».
3. Tour-Seite einer Skitour: nur die Leiste der Schritte.
4. `#/equipment` → deine Ski: «Belag wachsen» zählt Hm.
5. `#/mountain/map` ohne Tour: öffnet bei deiner nächsten Skitour oder beim Heimatort.
6. `#/ski/care` am Handy: «n fällig» im Kopf der Phase.
