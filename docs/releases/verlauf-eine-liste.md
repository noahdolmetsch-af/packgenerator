# Verlauf als eine Liste

PR 2782 · 29.12.2026 · Auftrag: Noah «4a» (Thread «Kette geölt schnell erfassen», Schritt 2 von 2)

## Was ist neu
- Der **Verlauf** eines Velos (Karte «Verlauf» auf der Pflege-Seite) zeigt jetzt **alles, was am Velo gemacht wurde**, in einer Liste mit der neuesten Zeile zuerst: Pflege (Kette geölt, Velo gewaschen, Dichtmilch, Reifen, Etwas anderes, Prüfungen eines Teils, mit Öl oder Wachs und km), Reparaturen, Werkstatt, ersetzte Teile und Checks.
- Neue Chips **«Pflege»** und **«Reparaturen»** neben «Service», «Checks» und «Teile»; Jahr und Summe der Preise wie bisher.
- Das zugeklappte **«Logbuch: alles, was gemacht wurde»** unter «Mehr» ist darin aufgegangen.

## Was fällt weg oder rutscht tiefer
- Das Logbuch unter «Mehr» auf der Pflege-Seite eines Velos fällt weg; alles steht im Verlauf.
- Eigene Wartungen (zum Beispiel Kette geölt) stehen unter «Pflege» statt unter «Teile».

## Selbst entschieden
- Pflege und Reparaturen haben in der Liste keinen Preis (es wird keiner erfasst), die Summe bleibt gleich wie «Kosten».
- Der Verlauf steht schon auf der Velo-Seite, deshalb gibt es keine zweite Stelle; die Karte zeigt zugeklappt die drei neuesten Zeilen, «Ganzer Verlauf» öffnet alles.
- Self-explaining-Prüfung: Die Seite wird kürzer (ein zugeklappter Block weniger), nichts wird schlechter; kein neuer Block über dem Inhalt.

## Entscheide (eigene Datei `docs/decisions/verlauf-eine-liste.md`)
- 29.12.2026: Log und Verlauf zu einer Liste.

## Stand im Plan (roadmap.md / vorhaben.md)
- Velopflege: «Kette geölt schnell erfassen» ist mit diesem Schritt fertig.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Velos und Material › Pflege › ein Velo: die Karte «Verlauf» zeigt die neuesten drei Zeilen, auch Wäschen und «Kette geölt».
2. «Ganzer Verlauf» öffnen: Chips «Pflege», «Reparaturen», «Service», «Teile», «Checks».
3. Unter «Mehr» gibt es kein «Logbuch» mehr.
