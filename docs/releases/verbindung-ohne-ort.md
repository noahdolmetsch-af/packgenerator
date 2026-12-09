# Der Ort steht über dem Titel nur einmal

PR #<Nummer> · 09.12.2026 · Auftrag: Noah «jetzt: gesamt navigationstest, kleine fehler direkt beheben» (Thread «Täglichen impeccable-Test um 4:40 einrichten», Gesamt-Navigationstest 09.12.)

## Was ist neu
- Auf Touren-Seiten wie «Verpflegung» steht über dem Titel «‹ Touren › Verpflegung» und rechts davon «Hängt zusammen mit: …». Dort stand «Touren» noch einmal als letztes Glied. Jetzt kommt ein Glied, das schon im Weg steht, nicht mehr in «Hängt zusammen mit» (`ohneWeg` in `src/lib/nav/verbindung.js`, benutzt in `PfadZeile.svelte`).
- Die Liste der Seiten (`nav/weiter.js`) ist unverändert: «Weiter zu» am Seitenende und die Zeile auf Seiten ohne Pfadzeile nennen den Ort weiter.

## Was fällt weg oder rutscht tiefer
- Das zweite «Touren» in «Hängt zusammen mit» auf den Touren-Seiten (Verpflegung, Stopps, Tour-Pfad, Vergleich, Pässe, Sammel-Wand und weitere).

## Selbst entschieden
- Die Regel gilt für alle Glieder, die im Weg stehen (nicht nur für «Touren»), auch für das Glied «Zurück zu …».
- Kein neuer Entscheid, nur eine Reparatur der Regel «kein Wort doppelt» (`docs/decisions/menue-namen-weg.md`).
- Test: `tests/verbindung-ohne-weg.test.js` (Funktion) und `tests/e2e/weiter-zu.spec.js` (jede Seite der Liste: die Links der Zeile sind die Liste ohne das, was im Weg steht).

## Entscheide (eigene Datei `docs/decisions/<name>.md`)
- keine neuen

## Stand im Plan (roadmap.md / vorhaben.md)
- Menü klarer machen: kleine Nacharbeit aus dem Gesamt-Navigationstest; nichts im Plan ändert sich.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Am Handy `#/trips/fuel` öffnen: über dem Titel «‹ Touren › Verpflegung», dahinter «Hängt zusammen mit:» mit «Weg zum Ziel» und «Stopps in der Nähe», ohne «Touren».
2. `#/stopps` und `#/trips/pfad` öffnen: ebenso kein «Touren» in der Zeile.
3. `#/trips/weg` öffnen: die Zeile nennt weiter «Tour-Pfad», «Verpflegung und Wasser» und «Stopps in der Nähe».
