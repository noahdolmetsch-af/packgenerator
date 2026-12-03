# Eine Tennisstunde als Gutschein verschenken

PR #<Nummer> · 03.12.2026 · Auftrag: Noah «jetzt» (Thread «Tennis-Gutscheine erstellen und einlösen»)

## Was ist neu
- Neuer Tab «Gutscheine» unter Ich › Tennis (`#/me/tennis/gifts`): «Neuer Gutschein» mit Angebot, Anlass (nur für dich), für wen, Art und Personen, gültig bis (vorgeschlagen: ein Jahr) und einer Nachricht. Die App bereitet die Nachricht mit dem Link vor (WhatsApp oder Link kopieren); gesendet wird von Hand.
- Die Person öffnet den Link auf der Buchungsseite (`/buchen/#g-…`), ohne App und ohne Konto. Sie löst einmal ein: Ort, bis zu zwei Wunschtage (frühestens in 14 Tagen) mit Tageszeit, Name, Telefon oder E-Mail.
- Die Anfrage steht oben im Tab unter «Eingelöst: Platz suchen» und als Zeile auf Heute. «Termin eintragen» speichert den gebuchten Termin und bereitet die Antwort vor; «Anderer Tag» bereitet die Frage nach einem anderen Wunsch vor.
- Ein offener Gutschein lässt sich zurückziehen (mit Rückgängig) und wieder gültig machen; jeder lässt sich nach Rückfrage löschen. Auf dem Angebot gibt es die Schaltfläche «Gutschein verschenken».
- Server (`api/booking.js`): sieben neue Schritte (giftCreate, gift, giftRedeem, gifts, giftAnswer, giftRevoke, giftRemove); der Server speichert nur den Hash des Codes, die Einlösung ist durch eine Sperre einmalig, falsche Codes werden gebremst.

## Was fällt weg oder rutscht tiefer
- nichts. Der alte «Gutschein» im Kundenblatt bleibt, wie er ist. Der Tab «Gutscheine» steht als vierter Tab neben Angebote, Kunden und Flyer.

## Selbst entschieden
- Noahs fünf Fragen vom 26.11. blieben unbeantwortet; «jetzt» gilt als Ja zum Bauen, der Rest nach den Empfehlungen: Wunschtag frühestens in 14 Tagen; gültig bis ein Jahr ab heute (änderbar im Datumsfeld); eine Art und 1 bis 4 Personen vom Angebot; eigene Nachricht pro Gutschein (freiwillig).
- Der Code gehört in die App und nicht ins Repo tennisnoah: dort ist die Seite statisch und kann nichts speichern.
- Die Anfrage läuft nicht über die bestehenden Wunschanfragen (deren Grenze ist 15 Tage und sie sind nicht einmalig); der Gutschein hat eigene Speicherschlüssel. Die bestehenden Buchungen, Wünsche und Rechnungen bleiben unberührt.
- Tageszeit statt Uhrzeit: Vormittags, Nachmittags, Abends. Noah trägt die gebuchte Uhrzeit selbst ein.
- «Löschen» ist endgültig (nach Rückfrage, ohne Rückgängig): Name und Kontakt der Person sollen danach sofort vom Server verschwinden. Das Zurückziehen eines offenen Gutscheins hat Rückgängig.
- Eingelöste und abgelaufene Gutscheine vergisst der Server 60 Tage danach (wie Buchungen).
- Kein Betrag und kein Bezahlen (Noah 26.11.); die Domain wurde nicht angefasst.
- Das Wort «Gutschein» trägt nun auch der Kundenblatt-Gutschein; ob er «Guthaben» heissen soll, geht in den Wochenbrief (`docs/namen.md` Nr. 102).

## Entscheide (eigene Datei `docs/decisions/tennis-gutschein.md`)
- 03.12.2026: Variante B gebaut, Code in der App, Link nicht erratbar, einmal einlösbar, 14 Tage Vorlauf.

## Stand im Plan (roadmap.md / vorhaben.md)
- Tennis-Gutschein: gebaut; Variante A (feste, schon gebuchte Zeiten) später.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Ich › Tennis › Gutscheine › «Neuer Gutschein», Namen eintragen, «Gutschein erstellen»: Link und Nachricht erscheinen.
2. Den Link in einem privaten Fenster öffnen, einlösen (erfundener Name, Wunschtag in über 14 Tagen).
3. Denselben Link nochmals öffnen: «schon eingelöst». In der App: Zeile auf Heute, Anfrage im Tab, «Termin eintragen» bereitet die Antwort vor.
