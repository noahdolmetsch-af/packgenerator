# Das Gipfelbuch liest auch deine Touren

PR (Nummer beim Öffnen) · 18.12.2026 · Auftrag: Noah «albispass wurde nicht erkannt - warum nicht. sicherstellen, dass das besser auch für vergangene touren funktioniert» (Thread «Albispass im Gipfelbuch erkennen»)

## Warum der Albispass nicht erkannt wurde
- Das Gipfelbuch las bisher nur zwei Quellen: Strava-Aktivitäten und hochgeladene GPX-Dateien (`db.activities`, `db.rides`). Eine Tour der App («Neuland-Runde: Albispass») und die eigenen Aufnahmen der App (`db.tracks`, «Aufnahme» auf der Live-Karte) las es nicht. Neuland las sie schon lange; das Gipfelbuch nicht. Solange Strava die Fahrt nicht gebracht hatte, gab es dort keinen Vorschlag, und auf der Gipfel-Karte blieb der Pass «offen».

## Was ist neu
- Neue reine Funktion `pathSources` in `src/lib/gipfelkatalog.js`: gibt die eigenen Aufnahmen (in Teilen, wenn sie pausierte) und die Strecke einer eintägigen Tour ab ihrem Starttag als «Fahrt» zurück (Ref `rec:<id>` und `trip:<id>`). Dieselbe Regel wie Neuland: nicht übersprungen, keine Test-Tour, nicht in der Zukunft.
- Die Suche nach Pässen und Gipfeln (`catalogSuggestions`) liest diese Linien mit; die Seiten Gipfelbuch und Ort laden dafür Touren und Aufnahmen. Es gilt für vergangene Touren genauso: sie stehen in derselben Liste.
- Ein Ort an einem Tag ist ein Vorschlag, auch wenn mehrere Quellen ihn sehen: Strava vor Datei vor Aufnahme vor Strecke der Tour. Steht der Ort für diesen Tag schon im Buch, kommt kein zweiter Vorschlag.
- Ein Vorschlag aus der Strecke einer Tour sagt «nach der Strecke deiner Tour»; die Ort-Seite nennt die Herkunft «Aufnahme der App» oder «Strecke deiner Tour».

## Was fällt weg oder rutscht tiefer
- nichts. Mehrtägige Touren bleiben draussen (ihre Strecke hat keinen Tag je Ort).

## Selbst entschieden
- Es zählt nur die Strecke einer Tour, wenn es dafür weder eine Datei noch eine Aufnahme gibt (die echte Fahrt gewinnt).
- Nichts wird ohne Tipp ins Buch geschrieben: auch diese Funde sind Vorschläge («Ins Gipfelbuch» / «Nicht dabei»), wie bei Strava.
- Selbsterklärend-Prüfung: keine neue Karte und kein neuer Block, nur mehr Treffer in der bestehenden Zeile «Gefunden in deinen Fahrten»; nichts wird schlechter.
- Fertig-Regel: keine neue Funktion, daher kein neuer Eintrag in `features.js`; `app-stand.md` ist ergänzt.

## Entscheide (eigene Datei `docs/decisions/gipfelbuch-touren.md`)
- 18.12.2026: Das Gipfelbuch liest Touren und Aufnahmen wie Neuland.

## Stand im Plan (roadmap.md / vorhaben.md)
- Gipfelbuch: unverändert, nur die Quellen sind breiter.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Auswerten › Erreicht › Gipfelbuch: die Zeile «Vorschläge aus deinen Fahrten» öffnen; der Albispass steht mit dem Tag der Neuland-Runde da (Hinweis «nach der Strecke deiner Tour», wenn Strava die Fahrt noch nicht gebracht hat).
2. «Ins Gipfelbuch» tippen: der Albispass steht im Buch und auf der Gipfel-Karte gefüllt.
