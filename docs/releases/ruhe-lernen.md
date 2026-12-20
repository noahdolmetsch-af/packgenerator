# Ruhe-Tage: die App fragt nach und lernt

PR #2547 · 20.12.2026 · Auftrag: Noah «1a 2a 3a 4b 5b» (Thread «Meditation merkt, wann Ruhe guttut»), Schritt 2 von 2; Noah 19.12.2026 22:24 «kannst du damit schon beginnen?»

## Was ist neu
- Am Morgen nach einem Ruhe-Tag mit Meditation fragt die Karte «Für heute» einmal «Gestern: «Atem 3», 3 Min. Ruhe. Hat es geholfen?» mit «Ja» und «Eher nicht» (Rückgängig in der Meldung). Was laut deinen Antworten nicht geholfen hat, schlägt die App danach zuletzt vor.
- Im Meditations-Rückblick nennt «Was dir hilft» pro Anlass (kurze Nacht, tiefe HFV, hoher Ruhepuls, leerer Akku, aktive Woche, Abend vor einer Tour) die Übung, die an solchen Tagen am besten tat, mit Anzahl, Tiefe und «geholfen n von m».
- Die Erinnerung «Meditation» um 6:45 sagt an einem schon bekannten Ruhe-Tag «Heute passen 10 Minuten Ruhe.», nie mit einem Wert.

## Was fällt weg oder rutscht tiefer
- An einem bekannten Ruhe-Tag ersetzt der Satz «Heute passen 10 Minuten Ruhe.» den eigenen Satz der Meditations-Erinnerung («early morning sitting 15 mins – ERLEDIGT?»).

## Selbst entschieden
- Prüfregel: die Seite erklärt sich selbst (eine Frage, zwei Antworten), nichts kommt dazu (eine Zeile in der bestehenden Karte, eine Zeile pro Anlass im bestehenden «Was dir hilft»), nichts wird schlechter (ohne Ruhe-Tag bleibt alles gleich).
- Die Erinnerung kennt nur, was beim Planen der Erinnerungen schon feststeht (aktive Woche, oder der Tag stand schon auf der Karte); eine kurze Nacht desselben Morgens kommt zu spät dafür.
- Die Frage und die Rechnung für die Erinnerung laden mit `import()` (der Start bleibt klein: 4,81 von 5,1 MB).
- Fertig-Regel: keine neue Seite, keine neue Funktion in `features.js` (Ausbaustufe von «Für heute» und dem Rückblick).

## Entscheide (eigene Datei `docs/decisions/ruhe-vorschlag.md`)
- Schritt 2 ergänzt.

## Stand im Plan
- Als Nächstes (Schritt 3): die geführten Übungen aus Hören (`GUIDED`, seit dem Hören-Ausbau online) als Vorschläge an Ruhe-Tagen.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Am Morgen nach einem Ruhe-Tag, an dem du meditiert hast, Heute öffnen: die Karte fragt «Hat es geholfen?»; «Ja» tippen, die Zeile ist weg.
2. Meditation › Rückblick: «Was dir hilft» hat eine Zeile pro Anlass, zum Beispiel «Nach einer kurzen Nacht».
3. Ich › Erinnerungen aufs Handy: mit eingeschalteter Meditation kommt an einem bekannten Ruhe-Tag um 6:45 «Heute passen 10 Minuten Ruhe.»
