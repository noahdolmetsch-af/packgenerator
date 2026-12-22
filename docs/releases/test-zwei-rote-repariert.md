# Zwei rote Prüfungen nach «Mein Fortschritt» und «Was bewirkt dieser Haken?» repariert

PR #<Nummer> · 22.12.2026 · Auftrag: Koordinator «main ist rot seit PR 2602» (Thread «Auswerten und Trainingsfortschritt live prüfen»)

## Was ist neu
- Nichts in der App. Die Prüfung AG-1 in `tests/e2e/auswerten-gruppen.spec.js` erwartete unter dem Reiter «Verlauf» fünf Chips. Seit «Mein Fortschritt» (Noah «1a» 21.12.2026) sind es sechs: Verlauf, Mein Fortschritt, Form, Körperwerte, Gewicht, Eigenes Diagramm. Die Prüfung zählt jetzt sechs.
- Die Prüfung `tippzahl.spec.js` (jede Funktion höchstens 3 Tipps von Heute) meldete «Was bewirkt dieser Haken?» als zu weit weg, weil als Heimat-Seite die geöffnete Gruppe `#/me/wohl?offen=haken` eingetragen war, die kein Link von aussen erreicht. Die Heimat-Seite ist jetzt `#/me/wohl` (Gut tut), wo die Gruppe «Was ein Haken bewirkt» als Zeile sichtbar steht und von Heute in 2 Tipps erreichbar ist. Der Link der Funktion (Suche, «Was die App kann») öffnet die Gruppe weiter gleich offen.

## Was fällt weg oder rutscht tiefer
- nichts

## Selbst entschieden
- Keine Prüfung gelockert oder übersprungen: die Chip-Prüfung zählt genau diese Chips (jetzt sechs), die Tipp-Prüfung bleibt unverändert; der Weg dorthin wurde kürzer, nicht die Prüfung.
- Das ist ein Fehler aus meinem eigenen Paket «Mein Fortschritt»: ich hatte diese Prüfung vor dem Merge nicht mit gelaufen. Künftig suche ich bei neuen Chips unter einem Reiter vorher mit `node scripts/test-seite.mjs` alle Prüfungen, die den Reiter zählen.

## Stand im Plan (roadmap.md / vorhaben.md)
- keine Änderung

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Gut tut öffnen: die Zeile «Was ein Haken bewirkt» steht dort und lässt sich aufklappen.
2. Die Prüfungen AG-1 (`auswerten-gruppen.spec.js`) und `tippzahl.spec.js` laufen auf `main` wieder grün.
