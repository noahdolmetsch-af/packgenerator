# Eine freiwillige Erinnerung aufs Handy

PR #<Nummer> · Auftrag: Noah «1-5a» vom 30.11.2026 (Thread «Wie geht's-Fragen täglich sichtbar machen»), Teil D der Datenanalyse («Eine freiwillige Erinnerung aufs Handy»)

## Was ist neu
- Heute › «Frage des Moments»: Am Abend, wenn die Fragen beantwortet sind und du an drei Abenden geantwortet hast, steht einmal die Zeile «Dich jeden Abend um 20:30 erinnern? Eine Mitteilung, ein Tipp, sonst nichts.» mit «Ja, erinnern» und «Nein, danke». Die Zeit liegt 15 Minuten vor deiner üblichen Antwortzeit (Schritt 15 Minuten, zwischen 18:00 und 22:45). «Nein, danke» fragt nach 30 Tagen wieder.
- Ich › Erinnerungen aufs Handy › Alltag: neuer Schalter «Frage am Abend» (aus, bis du ihn einschaltest) mit einer Zeile «Zeit der Mitteilung». Die Mitteilung heisst «Wie geht’s?», der Text «Ein Tipp: Wie war dein Tag?». Ein Tag, an dem du schon eine Abendfrage beantwortet hast, bekommt keine.
- Neue Dateien `src/lib/abfragen/erinnerung.js` (Regeln, ohne Netz) und `src/lib/momentpush.js` (Schalter wie bei der Draussen-Challenge); der Server (`api/push.js`) bleibt unverändert, die Liste kommt wie bei den anderen Mitteilungen vom Gerät.

## Was fällt weg oder rutscht tiefer
- nichts

## Selbst entschieden
- Das Angebot steht nur am Abend im Zustand «alles beantwortet», nie über einer offenen Frage (Content first).
- Ohne gelernte Zeit gilt 20:30, die Zeit der Abendrunde.
- Die Zeit steht im Eintrag in `momentRemind` (Backup und Gerätesync wie die anderen Einstellungen).
- Fertig-Regel: kein neuer Eintrag in `features.js` (die Funktion ist ein Schalter der bestehenden Seite), Absprung ist die Zeile auf Heute und die Seite Erinnerungen aufs Handy.

## Entscheide (eigene Datei `docs/decisions/frage-erinnerung.md`)
- 30.11.2026: freiwillig, einmal angeboten, nach «Nein, danke» erst nach 30 Tagen wieder.

## Stand im Plan (roadmap.md / vorhaben.md)
- Datenanalyse: Thema A, B (erster Schritt) und C gemergt oder in Prüfung; Teil D hier; «Hat es gepasst?», «Was die App über dich weiss» und Tagestabelle folgen.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Die Abendfragen (Stimmung, Zufriedenheit) an drei Abenden beantworten.
2. Am dritten Abend steht nach dem letzten Tipp «Dich jeden Abend um … erinnern?»; «Nein, danke» legt es weg.
3. Unter Ich › Erinnerungen aufs Handy › Alltag lässt sich «Frage am Abend» einschalten und die Zeit ändern.
