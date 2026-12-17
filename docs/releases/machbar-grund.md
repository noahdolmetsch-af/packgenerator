# «Heute nicht machbar» sagt, warum

PR · 17.12.2026 · Auftrag: Noah «Alle touren sind heute nicht machbar. Fehler?!» (Thread «Prüfen, warum keine Tour heute machbar ist»)

## Was ist neu
- In den Tourenvorschlägen steht auf der Karte «Heute nicht machbar: deine Form sagt Ruhetag» oder «Heute nicht machbar: nur 2 h frei, der Tag braucht 4 h 40». Vorher stand nur «Heute nicht machbar» und man musste raten.

- **Reparatur:** eine am Morgen halb gelieferte Nacht (Fitbit 6 h 35, die App erst 2 h 54) löst keinen Ruhetag mehr aus. Der Schlaf von heute zählt vor 11 Uhr nicht für Form, Hinweiszeile und «Bereit für heute?», solange er unter 5 h liegt. «Dein Körper heute» zeigt ihn weiter und sagt, dass die Nacht vielleicht noch nicht ganz da ist.

## Was fällt weg oder rutscht tiefer
- nichts.

## Selbst entschieden
- Siehe `docs/decisions/machbar-grund.md` und `docs/decisions/nacht-unvollstaendig.md` (Grenzen 5 h und 11 Uhr). Selbsterklärend geprüft: der Satz wird länger, aber nur dort, wo er sonst Fragen auslöste; nichts wird überladen und nichts ist schlechter.

## Entscheide (eigene Datei `docs/decisions/machbar-grund.md`)
- 17.12.2026: Noah-Frage «Fehler?!»; der Grund wird genannt.

## Stand im Plan (roadmap.md / vorhaben.md)
- keine Änderung.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Tourenvorschläge öffnen: steht auf einer Karte «Heute nicht machbar», nennt derselbe Satz den Grund.
2. Früh am Morgen, wenn Fitbit die Nacht erst halb geliefert hat: kein «Ruhetag», die Karte «Dein Körper heute» sagt, dass die Nacht vielleicht noch nicht ganz da ist.
3. Mit einem Termin am Vormittag (Mein Tag) wird aus dem Grund «nur … frei».
