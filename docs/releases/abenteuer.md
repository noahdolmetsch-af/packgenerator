# Abenteuer

PR (nach Freigabe) · 29.11.2026 · Auftrag: Noah «1b 2b 3b 4a, alles als 1 Paket» (Thread «Abenteuer wieder aufnehmen»)

## Was ist neu
- Der Reiter «Träume» von Touren heisst «Abenteuer», mit den Chips «Erlebt», «Als Nächstes» und «Träume». Träume und alle alten Adressen bleiben.
- «Erlebt»: Challenges zuerst, die Zeile «Nächstes Abenteuer · Los», die Karte «Abenteuer festhalten» (Fenster mit Name, Foto, eine Zeile, «Würdest du das wieder machen?»), das Abenteuer-Jahr mit der Sammel-Wand und «Zum Ansehen» (Heatmap, Neuland, Sportjahr, Meilensteine).
- «Als Nächstes»: die Woche in einer Reihe (Nebelmeer, Runde, Kurz, Nass, Erholen), der beste Tag, «Los» (Fenster, das auflistet, was angelegt wird), «Träume mit Auslöser», das Ziel «alle Gemeinden», das Abenteuer des Monats.
- Träume mit Auslöser (Nebel unter einer Grenze, freie Stunden, früh frei, Form kein Erholungstag) und auf Heute eine ruhige Zeile «Dein Traum passt heute / morgen».
- Ein Tag wird an einer Stelle gerechnet (`src/lib/abenteuer/tageslage.js`), bereit für die Tagesempfehlung auf Heute.

## Was fällt weg oder rutscht tiefer
- nichts. Der Reiter «Träume» heisst nur anders; die Träume-Seite ist der dritte Chip, `#/trips/dreams` und seine Unterseiten gelten wie zuvor.

## Selbst entschieden
- Der Nebel ist nur für heute und zwei Tage voraus bekannt (die Luftschichten der App decken 3 Tage); weiter weg sagt ein Nebel-Auslöser «kann passen», die Reihe zeigt dort keinen Nebelmeer-Tag.
- Der Sonnenaufgangs-Kaffee ist nicht in der Reihe; der «Zug hin» ist nicht im «Los» (der Fahrplan bleibt in «Neue Gemeinden»); «+3 neue Gemeinden» bei Fahrten und «Einstellen ›» in der Reihe fehlen.
- «Los» legt die Packliste nicht als eigenen Teil an: sie gehört zur Tour (wie bei «Ausfahrt heute»); abwählbar sind Tour, Erinnerung und Traum-Markierung. Ist die Tour abgewählt, wird kein Traum verknüpft.
- Die Erinnerung ist ein Merken-Eintrag mit Fälligkeit am Fahrtag und Erinnerung um 18:00 am Vorabend.
- Festgehaltene Abenteuer liegen in der Einstellung `abenteuer` (Foto verkleinert auf 900 px, wie bei Träumen), also in jeder Sicherung; Löschen fragt zuerst und bietet dann «Rückgängig».
- Eine Fahrt wird zum Festhalten angeboten ab 15 km, aus den letzten 14 Tagen, höchstens drei.
- Die Zeile auf Heute liest nur eine kleine Antwort (`abenteuer.passt` in `db.meta`); nur wenn sie alt ist und ein Traum einen Auslöser hat, rechnet Heute einmal in Ruhe nach (Tempo-Regel).
- Der beste Tag braucht trockenes Wetter und mindestens drei freie Stunden (Nebelmeer: zwei Stunden, Nebel mit Sonne darüber).

## Entscheide (eigene Datei `docs/decisions/<name>.md`)
- 29.11.2026: Abenteuer als Reiter mit drei Chips, «Los», «Festhalten», Träume mit Auslöser (siehe `docs/decisions/abenteuer.md`)

## Stand im Plan (roadmap.md / vorhaben.md)
- Abenteuer (Leitfaden: «Abenteuer, Meilensteine, neue Routenvorschläge»): umgesetzt in diesem Paket; die witzige Statistik bleibt zurückgestellt.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Touren öffnen: der zweite Reiter heisst «Abenteuer» mit den Chips «Erlebt», «Als Nächstes», «Träume».
2. «Erlebt»: bei einer Fahrt «Festhalten», Namen und Foto wählen, «Fertig»: es steht im Abenteuer-Jahr.
3. «Als Nächstes»: einen Tag antippen, «Los»: das Fenster listet die Teile; einen abwählen, «Anlegen»; «Rückgängig» nimmt alles zurück.
4. Einen Traum antippen, «Freie Stunden im Kalender» einschalten, speichern: Heute zeigt eine Zeile, sobald ein Tag passt.
