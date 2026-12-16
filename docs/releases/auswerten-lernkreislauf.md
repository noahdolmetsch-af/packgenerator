# Ein behaltener Versuch wird nachgeprüft, und eine Erkenntnis zeigt, was ihr Test ergab

PR #(folgt) · 16.12.2026 · Auftrag: Noah «3b» auf den Entwurf «Auswerten Soll-Ist» (P2 «Lernkreislauf»), gebaut im Thread «Bereich Auswerten verbessern». **Entwurf: online erst auf Noahs Wort.**

## Was ist neu
- **Experiment mit Ende:** Ein Versuch mit Tageswert, den du mit «Behalten» abgeschlossen hast, sagt zuerst «Am 30.9.2026 prüft die App nach, ob es noch hält.» Ab 4 Wochen nach dem Ende steht «5 Wochen später nachgeprüft» mit «Vor dem Versuch» gegen «Jetzt (letzte 14 Tage)» und «Hält», «Verblasst» oder «Gekippt».
- **Gut tut › Zusammenhänge:** Hat eine Erkenntnis schon einen abgeschlossenen Test, steht statt «Teste es 14 Tage» «Ausprobiert 14.9.2026 – 27.9.2026: Behalten», darunter der Wert im Versuch gegen davor und, wenn schon nachgeprüft, «hält bis heute».
- Rechnung an einer Stelle: `src/lib/ruhig/nachpruefung.js` (gleiche Regel «deutlich» wie `versuch-wert.js`).

## Was fällt weg oder rutscht tiefer
- Bei einer schon getesteten Erkenntnis fällt der Knopf «Teste es 14 Tage» weg; «Nochmals ab heute» bleibt im Versuch selbst (Link «Test öffnen»).

## Selbst entschieden
- Fahrtwerte (Gefühl, Trittfrequenz, Tempo, W/kg) werden nicht nachgeprüft: Fahrten sind dünn und werden Fahrt gegen Fahrt verglichen.
- Nur «Behalten» wird nachgeprüft; «Anpassen» und «Loslassen» nicht.
- Prüfung: Die Seiten erklären sich (der Kreis von Erkenntnis über Test zu Nachprüfung ist sichtbar), nichts überladen (eine Zeile in Gut tut, ein Kästchen im fertigen Versuch), nichts schlechter.

## Entscheide (eigene Datei `docs/decisions/auswerten-lernkreislauf.md`)
- 16.12.2026: Noah «3b» (P2 jetzt bauen, online erst auf sein Wort); Karte «a) Erst nur Ansehen» (nichts Neues speichern).

## Stand im Plan (roadmap.md / vorhaben.md)
- unverändert (Rennannahme aus einer Erkenntnis nur auf Noahs Wort)

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Ich › Ruhig › Experiment mit Ende: ein behaltener Versuch mit Messwert zeigt den Tag der Nachprüfung oder «n Wochen später nachgeprüft».
2. Auswerten › Gut tut › Zusammenhänge: eine getestete Erkenntnis zeigt «Ausprobiert …» statt «Teste es 14 Tage».
