# Abend-Mitteilung mit zwei Knöpfen

Auftrag: Noah «C» 29.12.2026 (Thread «Erholungsnote und Langzeit-Analysen bauen»)

## Was ist neu
- Die Abend-Mitteilung «Wie geht's?» hat zwei Knöpfe, «Guter Tag» und «Schwerer Tag». Ein Tipp genügt, die App muss nicht geöffnet werden.
- In Ich › Erinnerungen aufs Handy steht bei «Frage am Abend» (hinter «Mehr»), dass die Mitteilung diese zwei Knöpfe hat.
- Technik: `public/push-sw.js` (`eveningActions`, `QUICK_EVENING`), Test `tests/push-abend-knoepfe.test.js`.

## Was fällt weg oder rutscht tiefer
- nichts

## Selbst entschieden
- Kein Bild der Mitteilung selbst: Mitteilungen auf dem Handy lassen sich im Cloud-Container nicht abbilden; die Bilder zeigen den Hinweistext in der App.
- Nur die Abend-Mitteilung bekommt Knöpfe, nicht die Mittagsrunde (siehe Entscheid).

## Entscheide (eigene Datei `docs/decisions/abend-knoepfe.md`)
- 29.12.2026: Knöpfe «Guter Tag» (8) und «Schwerer Tag» (3), gespeichert wie die Morgen-Knöpfe.

## Stand im Plan (roadmap.md / vorhaben.md)
- Analysen-Liste Idee 4 «Antworten weiter erleichtern»: gebaut.

## Prüfschritte (nach dem Merge auf dem Handy)
1. Ich › Erinnerungen aufs Handy › «Frage am Abend» einschalten; der Hinweistext nennt die zwei Knöpfe.
2. Wenn die Mitteilung am Abend kommt, sind «Guter Tag» und «Schwerer Tag» zu sehen; ein Tipp, dann die App öffnen: Die Antwort steht im Streifen von heute.
