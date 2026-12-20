# Und die Freude?

PR (Nummer folgt) · 19.12.2026 · Auftrag: Noah «1-5a», Frage 1a (Thread «Lücken in meinen Daten erfassen»)

## Was ist neu
- Aktiv › «Wie war's?»: Nach dem Wort (leicht, gut, hart) fragt dieselbe Zeile einmal «Und die Freude?» mit drei Gesichtern (wenig, gut, viel) oder «Weiter». Die Antwort zeigt 8 Sekunden «Gespeichert» mit «Rückgängig». Gilt für Strava-Aktivitäten und Trainings der Uhr, jede Sportart.
- Ich › Was die App über dich weiss: neue Gruppe «Was dir am meisten Freude macht» mit der Zeile «Am meisten Freude machen dir: …» (bis drei Sportarten mit Schnitt von 3), ab fünf Antworten je Sportart und erst bei zwei Sportarten. Die Zeile sagt, woher sie kommt, und hat «Stimmt» und «Stimmt nicht» wie jede Zeile dort.

## Was fällt weg oder rutscht tiefer
- nichts

## Selbst entschieden
- Prüfregel (Block 1): Erklärt sich die Seite selbst? Ja, die Frage steht in der Zeile, die gerade beantwortet wurde, und nur einmal. Überladen? Nein, die Reihe erscheint erst nach der ersten Antwort und verschwindet nach dem Tipp. Schlechter geworden? Nein, wer nicht will, tippt «Weiter» oder lässt sie stehen; nach dem Neuladen fragt sie nicht nochmals.
- Die Freude steht als eigenes Feld `joy` (1 bis 3) an der Aktivität, bei der Uhr im selben Eintrag wie das Wort (`training.healthfeel`). Sie zählt nicht in die vier Skalen des Tour-Rückblicks (Spass, Natur, Fluss, Begleitung, je 1 bis 5): andere Skala, andere Frage; beide bleiben getrennt lesbar.
- Abgehakte Sportarten ohne Aufzeichnung (nur Haken, ohne Strava und ohne Uhr) werden nicht gefragt, weil «Wie war's?» sie heute auch nicht fragt.
- Strava-Abruf und Abgleich behalten das Feld `joy` (`KEEP` in `training.js`, eigene Felder im Abgleich).

## Stand im Plan (roadmap.md / vorhaben.md)
- keine Änderung

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Aktiv öffnen, in «Wie war's?» ein Training mit «gut» beantworten: Die Zeile fragt «Und die Freude?». Ein Gesicht tippen: «Gespeichert: Freude «…»» mit «Rückgängig».
2. Nach je fünf Antworten für zwei Sportarten: Ich › Was die App über dich weiss zeigt «Was dir am meisten Freude macht».
