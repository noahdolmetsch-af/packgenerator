# «Machbar» für morgen und das Wochenende

PR · 12.12.2026 · Auftrag: Noah «1-5a» (Ausbau der Tourenvorschläge, Idee 4); Thread «Mehr schwere MTB-Touren»

## Was ist neu
- Unter «Für dich» gibt es neben «Heute machbar» zwei Knöpfe: «Morgen machbar» und «Am Wochenende machbar». Gewählt bleiben nur Touren, deren ganzer Tag (Anreise und Fahrt) in die freie Zeit dieses Tages passt: von 7 Uhr bis Sonnenuntergang, gekürzt um deine Termine (Kalender und Mein Tag). Am Wochenende reicht es, wenn Samstag oder Sonntag passt.
- Unter den Knöpfen sagt eine Zeile, wann du an dem Tag frei bist («Am Sa., 19.12.: frei von 07:00 bis 16:31 (9 h 30)»). Auf den Karten steht «Morgen machbar» oder «Am Wochenende nicht machbar».
- «Zurücksetzen» löscht jetzt auch diesen Knopf (vorher blieb «Heute machbar» stehen).

## Was fällt weg oder rutscht tiefer
- nichts.

## Selbst entschieden
- Siehe `docs/decisions/machbar-tage.md`. Für morgen und das Wochenende gibt es noch keine Antwort aus «Form und Erholung»; die Form zählt nur für heute.

## Entscheide (eigene Datei `docs/decisions/machbar-tage.md`)
- 12.12.2026: Noah «1-5a».

## Stand im Plan (roadmap.md / vorhaben.md)
- keine Änderung.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Tourenvorschläge öffnen, die Filter öffnen, unter «Für dich» «Am Wochenende machbar» tippen: die Liste wird kürzer oder bleibt gleich, die Zeile darunter nennt die freie Zeit von Samstag und Sonntag.
2. Einen eigenen Termin am Samstag über den ganzen Tag eintragen (Woche): die Liste wird für den Samstag leerer.
3. Den Knopf nochmals tippen: alles ist wieder da.
